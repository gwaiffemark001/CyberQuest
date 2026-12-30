#!/usr/bin/env python3
"""Build evidence-backed SOC triage cases from local JSONL telemetry exports.

The tool performs offline parsing/correlation only. It does not query a SIEM,
block hosts, disable accounts, kill processes, or modify source evidence. It
stores normalized metadata and detection labels, never raw event payloads or
full command lines. Reports are created with owner-only permissions.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import sys
from collections import Counter, defaultdict, deque
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable

SOURCES = {
    "wazuh", "suricata", "zeek-conn", "zeek-dns", "zeek-http",
    "sysmon", "windows-security", "windows-system", "linux-auth", "auditd",
}
MAX_FILE_BYTES = 256 * 1024 * 1024
MAX_EVENTS = 1_000_000
FAILURE_WINDOW = timedelta(minutes=10)


class TriageError(ValueError):
    """Raised when an evidence input or requested analysis is invalid."""


def _first(event: dict[str, Any], paths: Iterable[str]) -> Any:
    for path in paths:
        if path in event:
            value = event[path]
        else:
            value = event
            for part in path.split("."):
                if not isinstance(value, dict) or part not in value:
                    value = None
                    break
                value = value[part]
        if value not in (None, "", [], {}):
            return value
    return None


def parse_timestamp(value: Any) -> datetime | None:
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        try:
            return datetime.fromtimestamp(float(value), timezone.utc)
        except (OverflowError, OSError, ValueError):
            return None
    if not isinstance(value, str) or not value.strip():
        return None
    raw = value.strip()
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    try:
        result = datetime.fromisoformat(raw)
    except ValueError:
        return None
    if result.tzinfo is None or result.utcoffset() is None:
        return None
    return result.astimezone(timezone.utc)


def _normalise_ip(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    candidate = value.strip()
    if not candidate or candidate in {"-", "0.0.0.0", "::"}:
        return None
    # Avoid importing an IP literal normalizer that could throw on hostnames;
    # this remains a presentation field, not a routing decision.
    try:
        import ipaddress
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        return candidate[:128]


def _text(value: Any, maximum: int = 256) -> str | None:
    if value is None:
        return None
    if isinstance(value, (dict, list)):
        return None
    text = str(value).strip()
    if not text:
        return None
    return text[:maximum]


def _event_code(value: Any) -> str | None:
    if value is None:
        return None
    if isinstance(value, dict):
        value = value.get("id") or value.get("code")
    return _text(value, 80)


def _severity(value: Any) -> int | None:
    if value is None:
        return None
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    return number if 0 <= number <= 100 else None


def _stable_event_id(source: str, index: int, raw: dict[str, Any]) -> str:
    supplied = _first(raw, ("event_id", "id", "_id", "uid", "win.system.eventRecordID"))
    candidate = _text(supplied, 96)
    if candidate:
        return f"{source}:{candidate}"
    return f"{source}:line-{index}"


def normalize_event(source: str, raw: dict[str, Any], index: int) -> dict[str, Any]:
    timestamp = parse_timestamp(_first(raw, (
        "timestamp", "@timestamp", "ts", "time", "datetime", "TimeCreated", "UtcTime",
        "win.system.time_created", "win.system.systemTime", "event.created",
    )))
    journal_time = _first(raw, ("__REALTIME_TIMESTAMP",))
    if timestamp is None and isinstance(journal_time, str) and journal_time.isdigit():
        timestamp = parse_timestamp(int(journal_time) / 1_000_000)
    host = _text(_first(raw, (
        "agent.name", "host.name", "hostname", "computer", "Computer", "_HOSTNAME",
        "win.system.computer", "host", "observer.name",
    )), 128) or "unknown-host"
    user = _text(_first(raw, (
        "data.dstuser", "user.name", "username", "user", "account", "acct",
        "TargetUserName", "SubjectUserName", "win.eventdata.targetusername",
        "win.eventdata.subjectusername", "audit_user",
    )), 128)
    src_ip = _normalise_ip(_first(raw, (
        "data.srcip", "source.ip", "src_ip", "srcip", "id.orig_h",
        "SourceAddress", "IpAddress", "win.eventdata.ipaddress",
    )))
    dst_ip = _normalise_ip(_first(raw, (
        "destination.ip", "dest_ip", "dst_ip", "id.resp_h", "DestinationIp",
    )))
    event_code = _event_code(_first(raw, (
        "win.system.eventID", "EventID", "Id", "event.code", "event_code", "event_id",
        "eventid", "rule.id", "data.win.system.eventID",
    )))
    event_type = _text(_first(raw, (
        "event_type", "event.action", "type", "category", "rule.description",
        "data.win.system.channel",
    )), 160) or source
    severity = _severity(_first(raw, (
        "rule.level", "alert.severity", "severity", "event.severity",
        "win.system.level",
    )))
    message = _text(_first(raw, (
        "message", "MESSAGE", "full_log", "msg", "rule.description", "alert.signature",
        "data.win.eventdata.subjectusername",
    )), 400)
    if source == "linux-auth" and message:
        auth_match = re.search(r"(?:Failed password for (?:invalid user )?|Accepted (?:password|publickey) for )(?P<user>[A-Za-z0-9_.@$-]+) from (?P<ip>[0-9a-fA-F:.]+)", message)
        if auth_match:
            user = user or auth_match.group("user")
            src_ip = src_ip or _normalise_ip(auth_match.group("ip"))
    if source == "auditd" and message:
        account_match = re.search(r'\bacct="(?P<user>[^"]+)"', message)
        address_match = re.search(r'\baddr=(?P<ip>[0-9a-fA-F:.]+)', message)
        if account_match:
            user = user or account_match.group("user")
        if address_match:
            src_ip = src_ip or _normalise_ip(address_match.group("ip"))
    process = _text(_first(raw, (
        "process.name", "Image", "NewProcessName", "win.eventdata.image",
        "process", "exe",
    )), 160)
    parent_process = _text(_first(raw, (
        "process.parent.name", "ParentImage", "ParentProcessName",
        "win.eventdata.parentimage", "parent_process",
    )), 160)
    command = _text(_first(raw, (
        "process.command_line", "CommandLine", "ProcessCommandLine",
        "win.eventdata.commandline", "command_line", "cmdline",
    )), 4096) or ""
    group_name = _text(_first(raw, (
        "GroupName", "TargetGroupName", "group.name",
    )), 160)
    member_name = _text(_first(raw, (
        "MemberName", "member.name", "win.eventdata.membername",
    )), 160)
    if event_code in {"4728", "4729", "4732", "4733", "4756", "4757"} and not group_name:
        group_name = _text(_first(raw, ("TargetUserName", "TargetGroupName", "win.eventdata.targetusername")), 160)
    service_name = _text(_first(raw, (
        "ServiceName", "service.name", "win.eventdata.servicename",
    )), 160)
    service_image = _text(_first(raw, (
        "ImagePath", "ServiceFileName", "service.executable",
        "win.eventdata.imagepath",
    )), 256)
    event_id = _stable_event_id(source, index, raw)
    category = _text(_first(raw, ("event.category", "category", "eventType")), 80)
    if source == "windows-security" and event_code in {"4728", "4729", "4732", "4733", "4756", "4757"}:
        actor = _text(_first(raw, (
            "SubjectUserName", "win.eventdata.subjectusername", "subject.user.name",
        )), 128)
        if actor:
            user = actor
    return {
        "event_id": event_id,
        "source": source,
        "timestamp": timestamp,
        "timestamp_utc": timestamp.isoformat().replace("+00:00", "Z") if timestamp else None,
        "host": host,
        "user": user,
        "source_ip": src_ip,
        "destination_ip": dst_ip,
        "event_code": event_code,
        "event_type": event_type,
        "category": category,
        "severity": severity,
        "message": message,
        "process": process,
        "parent_process": parent_process,
        "command_line": command,
        "group_name": group_name,
        "member_name": member_name,
        "service_name": service_name,
        "service_image": service_image,
    }


def read_jsonl(source: str, path: Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]], str]:
    try:
        info = path.lstat()
    except OSError as error:
        raise TriageError(f"Cannot inspect {source} input {path}: {error}") from error
    if stat.S_ISLNK(info.st_mode) or not stat.S_ISREG(info.st_mode):
        raise TriageError(f"{source} input must be a regular non-symlink file: {path}")
    if info.st_size > MAX_FILE_BYTES:
        raise TriageError(f"{source} input exceeds the {MAX_FILE_BYTES // (1024 * 1024)} MiB limit.")
    digest = hashlib.sha256()
    records: list[dict[str, Any]] = []
    errors: list[dict[str, Any]] = []
    try:
        with path.open("rb") as raw_stream:
            for line_number, raw_line in enumerate(raw_stream, start=1):
                digest.update(raw_line)
                if len(records) + len(errors) >= MAX_EVENTS:
                    raise TriageError(f"{source} input exceeds the {MAX_EVENTS} record limit.")
                if not raw_line.strip():
                    continue
                try:
                    line = raw_line.decode("utf-8")
                    event = json.loads(line)
                except (UnicodeDecodeError, json.JSONDecodeError):
                    errors.append({"line": line_number, "reason": "invalid_json_or_utf8"})
                    continue
                if not isinstance(event, dict):
                    errors.append({"line": line_number, "reason": "record_not_object"})
                    continue
                records.append(normalize_event(source, event, line_number))
    except OSError as error:
        raise TriageError(f"Cannot read {source} input {path}: {error}") from error
    return records, errors, digest.hexdigest()


def _priority(rank: int) -> str:
    return {1: "P1", 2: "P2", 3: "P3", 4: "P4"}[rank]


def _make_case(rule_id: str, title: str, rank: int, confidence: str,
               event_list: list[dict[str, Any]], rationale: str,
               next_steps: list[str]) -> dict[str, Any]:
    ordered = sorted((event for event in event_list if event), key=lambda event: (
        event["timestamp"] or datetime.min.replace(tzinfo=timezone.utc), event["event_id"]
    ))
    first = ordered[0] if ordered else {}
    hosts = sorted({event["host"] for event in ordered if event.get("host")})
    users = sorted({event["user"] for event in ordered if event.get("user")})
    source_ips = sorted({event["source_ip"] for event in ordered if event.get("source_ip")})
    timeline = [{
        "event_id": event["event_id"],
        "source": event["source"],
        "timestamp_utc": event["timestamp_utc"],
        "host": event["host"],
        "event_code": event["event_code"],
        "event_type": event["event_type"],
        "process": event["process"],
        "parent_process": event.get("parent_process"),
        "group_name": event.get("group_name"),
        "member_name": event.get("member_name"),
        "service_name": event.get("service_name"),
        "service_image": event.get("service_image"),
        "source_ip": event["source_ip"],
    } for event in ordered]
    return {
        "case_id": rule_id,
        "title": title,
        "priority": _priority(rank),
        "priority_rank": rank,
        "confidence": confidence,
        "status": "open-for-analyst-review",
        "first_seen_utc": first.get("timestamp_utc"),
        "last_seen_utc": ordered[-1].get("timestamp_utc") if ordered else None,
        "hosts": hosts,
        "users": users,
        "groups": sorted({event["group_name"] for event in ordered if event.get("group_name")}),
        "members": sorted({event["member_name"] for event in ordered if event.get("member_name")}),
        "services": sorted({event["service_name"] for event in ordered if event.get("service_name")}),
        "source_ips": source_ips,
        "related_event_count": len(ordered),
        "related_event_ids": [event["event_id"] for event in ordered],
        "timeline": timeline,
        "rationale": rationale,
        "next_steps": next_steps,
        "automation_performed": [],
    }


def _is_failed_auth(event: dict[str, Any]) -> bool:
    code = event.get("event_code")
    msg = (event.get("message") or "").lower()
    kind = (event.get("event_type") or "").lower()
    return (event["source"] == "windows-security" and code == "4625") or (
        event["source"] == "sysmon" and code == "4625"
    ) or (
        event["source"] in {"linux-auth", "auditd"}
        and any(term in (msg + " " + kind).lower() for term in ("failed password", "authentication failure", "invalid user", "failed publickey", "res=failed"))
    )


def _is_success_auth(event: dict[str, Any]) -> bool:
    code = event.get("event_code")
    msg = (event.get("message") or "").lower()
    kind = (event.get("event_type") or "").lower()
    return (event["source"] == "windows-security" and code == "4624") or (
        event["source"] in {"linux-auth", "auditd"}
        and any(term in (msg + " " + kind).lower() for term in ("accepted password", "accepted publickey", "successful login", "user_login", "res=success"))
    )


def _account_key(event: dict[str, Any]) -> tuple[str, str, str]:
    return (event.get("host") or "unknown-host", (event.get("user") or "unknown-user").lower(), event.get("source_ip") or "unknown-source")


def _process_detection(event: dict[str, Any]) -> tuple[str, str] | None:
    command = event.get("command_line") or ""
    lowered = command.lower()
    if not command:
        return None
    if re.search(r"(?:^|\s)-(?:enc|encodedcommand)(?:\s|:|$)", lowered):
        return "powershell_encoded_command", "Encoded PowerShell command-line indicator"
    if ("powershell" in lowered or "pwsh" in lowered) and any(token in lowered for token in ("downloadstring", "invoke-webrequest", " iwr ", "start-bitstransfer")) and any(token in lowered for token in ("iex", "invoke-expression", "-command")):
        return "powershell_download_execution", "PowerShell download-plus-execution pattern"
    if "certutil" in lowered and any(token in lowered for token in ("-urlcache", "-decode")):
        return "certutil_transfer_or_decode", "Certutil URL-cache/decode pattern"
    if "mshta" in lowered and ("http://" in lowered or "https://" in lowered or "javascript:" in lowered):
        return "mshta_remote_or_script", "MSHTA remote/script execution pattern"
    if re.search(r"(?:curl|wget)[^\n|]{0,240}\|\s*(?:sh|bash)\b", lowered):
        return "download_pipe_to_shell", "Network download piped directly to a shell"
    return None


def build_cases(events: list[dict[str, Any]], minimum_wazuh_level: int = 10,
                suricata_max_severity: int = 2) -> list[dict[str, Any]]:
    if not 0 <= minimum_wazuh_level <= 15:
        raise TriageError("Minimum Wazuh level must be between 0 and 15.")
    if not 1 <= suricata_max_severity <= 3:
        raise TriageError("Suricata maximum alert severity must be 1, 2 or 3.")
    usable = [event for event in events if event.get("timestamp") is not None]
    ordered = sorted(usable, key=lambda item: item["timestamp"])
    cases: list[dict[str, Any]] = []
    seen_alerts: set[str] = set()

    # Wazuh/Suricata detections create cases but remain evidence requiring review.
    for event in ordered:
        source = event["source"]
        if source == "wazuh" and event.get("severity") is not None and event["severity"] >= minimum_wazuh_level:
            if event["event_id"] not in seen_alerts:
                cases.append(_make_case(
                    f"SOC-WAZUH-{event['event_id']}", "High-level Wazuh alert requires validation", 2, "medium", [event],
                    f"Wazuh rule level {event['severity']} met the configured threshold. Vendor severity alone does not establish compromise.",
                    ["Open the original Wazuh alert and raw source event.", "Confirm the endpoint, identity, rule mapping and sensor time window.", "Search adjacent endpoint and network telemetry for corroboration."],
                ))
                seen_alerts.add(event["event_id"])
        if source == "suricata" and "alert" in (event.get("event_type") or "").lower() and event.get("severity") is not None and event["severity"] <= suricata_max_severity:
            cases.append(_make_case(
                f"SOC-SURICATA-{event['event_id']}", "Suricata network alert requires packet validation", 2 if event["severity"] == 1 else 3, "medium", [event],
                f"Suricata alert severity {event['severity']} met the configured threshold. Validate the signature and inspect the matching packet/capture context.",
                ["Retrieve the matching EVE record and the relevant PCAP packet range.", "Verify the signature, direction, flow and target service.", "Check Zeek and endpoint events for the same time window."],
            ))

    # Failed authentication followed by a success for the same endpoint/account/source.
    windows: dict[tuple[str, str, str], deque[dict[str, Any]]] = defaultdict(deque)
    for event in ordered:
        key = _account_key(event)
        if _is_failed_auth(event):
            queue = windows[key]
            while queue and event["timestamp"] - queue[0]["timestamp"] > FAILURE_WINDOW:
                queue.popleft()
            queue.append(event)
        elif _is_success_auth(event):
            queue = windows[key]
            while queue and event["timestamp"] - queue[0]["timestamp"] > FAILURE_WINDOW:
                queue.popleft()
            if len(queue) >= 3:
                cases.append(_make_case(
                    "SOC-AUTH-BURST-" + hashlib.sha256("|".join(key).encode()).hexdigest()[:12],
                    "Successful authentication after repeated failures", 2, "medium",
                    list(queue) + [event],
                    f"At least {len(queue)} failed authentication events preceded a successful event for the same host, account and source within ten minutes. This pattern is suspicious but can have benign causes.",
                    ["Validate the source address, logon type, account owner and expected activity.", "Check whether the success belongs to the same session and endpoint.", "Review MFA/identity-provider records and subsequent process/network activity.", "Escalate under the organisation's incident policy if unauthorised access is corroborated."],
                ))
                queue.clear()

    # Group membership changes are not automatically privileged. Determine
    # severity from the parsed target group and preserve actor/member context.
    group_codes = {"4728", "4729", "4732", "4733", "4756", "4757"}
    privileged_group_names = {
        "domain admins", "enterprise admins", "schema admins",
        "administrators", "account operators", "backup operators",
        "server operators",
    }
    for event in ordered:
        if event["source"] in {"windows-security", "sysmon", "wazuh"} and event.get("event_code") in group_codes:
            group_name = (event.get("group_name") or "").strip().lower()
            privileged = group_name in privileged_group_names
            title = "Privileged group membership change" if privileged else "Security group membership change"
            rank = 2 if privileged else 3
            cases.append(_make_case(
                f"SOC-GROUP-{event['event_id']}", title, rank, "medium", [event],
                f"Windows security event {event['event_code']} records a security-enabled group membership change. Group context: {event.get('group_name') or 'not parsed'}. Validate the group scope, member, actor and approval record.",
                ["Inspect the original event fields for group, member and subject SID.", "Confirm whether the change was approved and ticketed.", "Review adjacent logon and directory-service events."],
            ))

    # Service installation is a persistence/configuration event requiring review,
    # not proof that the installed service is malicious.
    for event in ordered:
        if event["source"] in {"windows-system", "windows-security", "sysmon", "wazuh"} and event.get("event_code") in {"7045", "4697"}:
            cases.append(_make_case(
                f"SOC-SERVICE-INSTALL-{event['event_id']}",
                "New Windows service installation requires validation",
                2, "medium", [event],
                "A Windows service-installation event was recorded. Validate the service name, executable path, service account, start mode, signer, change ticket and subsequent process activity.",
                ["Inspect the original System/Security event and service registry configuration.", "Verify the executable path, file hash, publisher and ACLs.", "Correlate service creation with logon, process and network telemetry.", "Confirm the change owner and approved maintenance window."],
            ))

    # Suspicious process execution patterns, without retaining full command lines.
    for event in ordered:
        detection = _process_detection(event)
        if detection:
            detection_id, title = detection
            cases.append(_make_case(
                f"SOC-PROCESS-{detection_id}-{event['event_id']}", title, 2, "medium", [event],
                "A process command line matched a review pattern. The raw command line is intentionally not copied into the case report; retrieve it from the source endpoint under evidence-handling procedures.",
                ["Retrieve the original process event from the endpoint with secret values redacted.", "Validate parent process, user, image path, signature and file hash.", "Correlate DNS, proxy, Zeek and Suricata events around process start time."],
            ))

    # Add nearby telemetry from the same endpoint or address to each case. This
    # creates a compact cross-source investigation timeline without claiming
    # that temporal proximity alone proves causation.
    event_by_id = {event["event_id"]: event for event in ordered}
    enriched = []
    for case in cases:
        anchors = [event_by_id[event_id] for event_id in case["related_event_ids"] if event_id in event_by_id]
        if not anchors:
            enriched.append(case)
            continue
        anchor_times = [event["timestamp"] for event in anchors]
        start = min(anchor_times) - timedelta(minutes=5)
        end = max(anchor_times) + timedelta(minutes=5)
        anchor_hosts = {event["host"] for event in anchors if event["host"] != "unknown-host"}
        anchor_ips = {value for event in anchors for value in (event["source_ip"], event["destination_ip"]) if value}
        neighbours = []
        for event in ordered:
            if not start <= event["timestamp"] <= end:
                continue
            same_host = event["host"] != "unknown-host" and event["host"] in anchor_hosts
            same_ip = bool(anchor_ips.intersection({event["source_ip"], event["destination_ip"]} - {None}))
            if same_host or same_ip:
                neighbours.append(event)
        combined = {event["event_id"]: event for event in [*anchors, *neighbours]}
        # Retain every detection event and at most 50 surrounding context events.
        all_rows = sorted(combined.values(), key=lambda event: (event["timestamp"], event["event_id"]))
        if len(all_rows) > 50:
            anchor_ids = {event["event_id"] for event in anchors}
            context = [event for event in all_rows if event["event_id"] not in anchor_ids]
            context = sorted(context, key=lambda event: min(abs((event["timestamp"] - at).total_seconds()) for at in anchor_times))[:max(0, 50 - len(anchors))]
            all_rows = sorted([*anchors, *context], key=lambda event: (event["timestamp"], event["event_id"]))
        rebuilt = _make_case(case["case_id"], case["title"], case["priority_rank"],
                             case["confidence"], all_rows, case["rationale"], case["next_steps"])
        rebuilt["correlation_window_minutes"] = 5
        rebuilt["correlation_sources"] = sorted({event["source"] for event in all_rows})
        enriched.append(rebuilt)

    # Deterministic case ordering by priority and first-seen timestamp.
    enriched.sort(key=lambda case: (case["priority_rank"], case.get("first_seen_utc") or "", case["case_id"]))
    return enriched


def _write_private(path: Path, payload: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    if path.parent.is_symlink() or not path.parent.is_dir():
        raise TriageError("Report parent must be an ordinary directory, not a symlink.")
    try:
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError as error:
        raise TriageError(f"Refusing to overwrite report: {path}") from error
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except Exception:
        path.unlink(missing_ok=True)
        raise


def run_triage(inputs: list[tuple[str, Path]], output: Path, *,
               minimum_wazuh_level: int = 10, suricata_max_severity: int = 2) -> dict[str, Any]:
    if not inputs:
        raise TriageError("Provide at least one --input source=path JSONL file.")
    sources_seen = set()
    all_events: list[dict[str, Any]] = []
    input_meta = []
    malformed = []
    for source, path in inputs:
        if source not in SOURCES:
            raise TriageError(f"Unsupported source {source!r}; choose from {', '.join(sorted(SOURCES))}.")
        if source in sources_seen:
            raise TriageError(f"Only one input file per source is accepted in a single run: {source}.")
        sources_seen.add(source)
        rows, issues, digest = read_jsonl(source, path)
        all_events.extend(rows)
        malformed.extend({"source": source, **item} for item in issues)
        input_meta.append({"source": source, "file": path.name, "sha256": digest, "records": len(rows), "malformed": len(issues)})
    if len(all_events) > MAX_EVENTS:
        raise TriageError(f"Combined input exceeds {MAX_EVENTS} events.")
    cases = build_cases(all_events, minimum_wazuh_level, suricata_max_severity)
    timestamps = [event["timestamp"] for event in all_events if event["timestamp"]]
    report = {
        "schema_version": 1,
        "generated_at_utc": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "status": "review-required" if cases or malformed else "no-detections-in-selected-rules",
        "input_sources": sorted(sources_seen),
        "input_files": input_meta,
        "records_read": len(all_events),
        "records_without_parseable_timestamp": sum(event["timestamp"] is None for event in all_events),
        "malformed_records": malformed,
        "event_counts_by_source": dict(sorted(Counter(event["source"] for event in all_events).items())),
        "event_time_range_utc": {
            "first": min(timestamps).isoformat().replace("+00:00", "Z") if timestamps else None,
            "last": max(timestamps).isoformat().replace("+00:00", "Z") if timestamps else None,
        },
        "case_counts_by_priority": dict(sorted(Counter(case["priority"] for case in cases).items())),
        "cases": cases,
        "limitations": [
            "This is a triage aid, not a SIEM replacement, incident verdict or automated response system.",
            "The selected rules are deliberately transparent training heuristics; false positives and false negatives are expected.",
            "Only the listed input exports were analysed. Missing records may reflect collection, parsing, retention, clock or sensor-visibility gaps.",
            "Raw messages and full process command lines are not copied into the report. Retrieve originals through controlled evidence procedures.",
            "No host isolation, account disablement, firewall change, process termination or other containment action was performed.",
        ],
    }
    output_json = output
    output_md = output.with_suffix(".md")
    if output_json.resolve(strict=False) == output_md.resolve(strict=False):
        raise TriageError("JSON and Markdown report paths must be different.")
    payload = json.dumps(report, indent=2, sort_keys=True) + "\n"
    _write_private(output_json, payload)
    report["report_files"] = {"json": output_json.name, "markdown": output_md.name,
                              "json_sha256": hashlib.sha256(output_json.read_bytes()).hexdigest()}
    md = ["# CyberQuest SOC triage report", "", f"- Generated UTC: {report['generated_at_utc']}",
          f"- Status: {report['status']}", f"- Records read: {report['records_read']}",
          f"- Malformed records: {len(malformed)}", f"- Cases: {len(cases)}", "",
          "## Cases", "", "| Priority | Case | Confidence | Host(s) | User(s) | Events |", "|---|---|---|---|---|---:|"]
    for case in cases:
        md.append(f"| {case['priority']} | {case['title']} (`{case['case_id']}`) | {case['confidence']} | {', '.join(case['hosts'])} | {', '.join(case['users'])} | {case['related_event_count']} |")
        md.extend(["", case["rationale"], "", "Next steps:", *[f"- {step}" for step in case["next_steps"]], ""])
    md.extend(["## Limitations", "", *[f"- {item}" for item in report["limitations"]], ""])
    _write_private(output_md, "\n".join(md))
    report["report_files"]["markdown_sha256"] = hashlib.sha256(output_md.read_bytes()).hexdigest()
    return report


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Correlate local SOC JSONL exports into evidence-backed triage cases.")
    parser.add_argument("--input", action="append", required=True, metavar="SOURCE=PATH",
                        help="Repeat for each source: wazuh, suricata, zeek-conn, zeek-dns, zeek-http, sysmon, windows-security, windows-system, linux-auth, auditd")
    parser.add_argument("--output", required=True, type=Path, help="New JSON report path; Markdown is written beside it")
    parser.add_argument("--minimum-wazuh-level", type=int, default=10)
    parser.add_argument("--suricata-max-severity", type=int, default=2)
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    inputs = []
    for entry in args.input:
        source, separator, filename = entry.partition("=")
        if not separator or not source or not filename:
            print(f"ERROR: invalid --input {entry!r}; expected SOURCE=PATH.", file=sys.stderr)
            return 2
        inputs.append((source, Path(filename)))
    try:
        report = run_triage(inputs, args.output,
                            minimum_wazuh_level=args.minimum_wazuh_level,
                            suricata_max_severity=args.suricata_max_severity)
    except (OSError, TriageError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(f"SOC triage status: {report['status']}")
    print(f"Events read: {report['records_read']}; cases: {len(report['cases'])}")
    print(f"JSON report: {report['report_files']['json']}")
    print(f"Markdown report: {report['report_files']['markdown']}")
    return 1 if report["malformed_records"] else 0


if __name__ == "__main__":
    raise SystemExit(main())