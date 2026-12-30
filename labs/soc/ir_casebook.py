#!/usr/bin/env python3
"""Append-only, hash-chained incident decision ledger for CyberQuest SOC labs.

This utility records approvals and verification. It never locks accounts,
isolates hosts, changes firewall rules or performs containment.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CASE_FILE = "case.json"
EVENT_FILE = "events.jsonl"
EVIDENCE_DIR = "evidence"
ZERO_HASH = "0" * 64
CASE_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{2,63}$")
ACTION_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$")
EVENT_TYPES = {
    "alert_validated", "incident_declared", "evidence_acquired",
    "containment_proposed", "containment_approved", "containment_executed",
    "containment_verified", "eradication_verified", "recovery_verified",
    "lessons_logged", "incident_closed",
}
MAX_CASE_BYTES = 2 * 1024 * 1024
MAX_EVENTS_BYTES = 32 * 1024 * 1024
MAX_EVIDENCE_BYTES = 2 * 1024 * 1024 * 1024


class CasebookError(ValueError):
    """Raised when case metadata, ledger sequence or evidence is invalid."""


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _timestamp(value: Any, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise CasebookError(f"{label} must be a timezone-aware ISO-8601 timestamp.")
    raw = value.strip()
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    try:
        parsed = datetime.fromisoformat(raw)
    except ValueError as error:
        raise CasebookError(f"{label} is not a valid ISO-8601 timestamp.") from error
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise CasebookError(f"{label} must include a timezone.")
    return parsed.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _json_bytes(value: Any) -> bytes:
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode("utf-8")


def _write_new(path: Path, payload: bytes, mode: int = 0o600) -> None:
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        descriptor = os.open(path, flags, mode)
    except FileExistsError as error:
        raise CasebookError(f"Refusing to overwrite existing case material: {path.name}") from error
    try:
        with os.fdopen(descriptor, "wb") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except Exception:
        path.unlink(missing_ok=True)
        raise


def _read_regular(path: Path, label: str, maximum: int) -> bytes:
    try:
        info = path.lstat()
    except OSError as error:
        raise CasebookError(f"Cannot inspect {label}: {error}") from error
    if stat.S_ISLNK(info.st_mode) or not stat.S_ISREG(info.st_mode):
        raise CasebookError(f"{label} must be a regular non-symlink file.")
    if info.st_size > maximum:
        raise CasebookError(f"{label} exceeds the {maximum} byte limit.")
    flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        descriptor = os.open(path, flags)
        with os.fdopen(descriptor, "rb") as stream:
            return stream.read(maximum + 1)
    except OSError as error:
        raise CasebookError(f"Cannot read {label}: {error}") from error


def create_case(case_dir: Path, case_id: str, mode: str, title: str,
                owner: str, authorised_scope: list[str]) -> dict[str, Any]:
    if not CASE_ID_RE.fullmatch(case_id):
        raise CasebookError("Case ID must use 3-64 letters, digits, underscores or hyphens.")
    if mode not in {"synthetic", "live-lab"}:
        raise CasebookError("Mode must be synthetic or live-lab.")
    for label, value in (("title", title), ("owner", owner)):
        if not isinstance(value, str) or not value.strip():
            raise CasebookError(f"{label} must be a non-empty string.")
    if not isinstance(authorised_scope, list) or not authorised_scope:
        raise CasebookError("Provide at least one explicitly authorised scope item.")
    if any(not isinstance(item, str) or not item.strip() for item in authorised_scope):
        raise CasebookError("Every authorised scope item must be a non-empty string.")

    target = Path(case_dir)
    if target.exists() or target.is_symlink():
        raise CasebookError(f"Case directory already exists: {target}")
    try:
        parent = target.parent.resolve(strict=True)
        target = parent / target.name
        target.mkdir(mode=0o700)
        (target / EVIDENCE_DIR).mkdir(mode=0o700)
    except OSError as error:
        raise CasebookError(f"Cannot create private case directory: {error}") from error

    metadata = {
        "schema_version": 1,
        "case_id": case_id,
        "mode": mode,
        "title": title.strip(),
        "owner": owner.strip(),
        "authorised_scope": [item.strip() for item in authorised_scope],
        "opened_at_utc": _utc_now(),
        "handling": "private-lab-evidence",
        "ledger_file": EVENT_FILE,
        "evidence_directory": EVIDENCE_DIR,
        "actions_performed_by_casebook": [],
    }
    try:
        _write_new(target / CASE_FILE, _json_bytes(metadata))
        _write_new(target / EVENT_FILE, b"")
    except Exception:
        for child in (target / CASE_FILE, target / EVENT_FILE):
            child.unlink(missing_ok=True)
        (target / EVIDENCE_DIR).rmdir()
        target.rmdir()
        raise
    return metadata


def _load_case(case_dir: Path) -> dict[str, Any]:
    raw = _read_regular(case_dir / CASE_FILE, "case metadata", MAX_CASE_BYTES)
    try:
        value = json.loads(raw)
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise CasebookError(f"Case metadata is invalid JSON: {error}") from error
    if not isinstance(value, dict) or value.get("schema_version") != 1:
        raise CasebookError("Unsupported or malformed case metadata.")
    if value.get("mode") not in {"synthetic", "live-lab"}:
        raise CasebookError("Case metadata has an invalid mode.")
    return value


def _load_events(case_dir: Path) -> list[dict[str, Any]]:
    raw = _read_regular(case_dir / EVENT_FILE, "event ledger", MAX_EVENTS_BYTES)
    events: list[dict[str, Any]] = []
    previous = ZERO_HASH
    previous_time: datetime | None = None
    for line_number, line in enumerate(raw.splitlines(), 1):
        if not line.strip():
            continue
        try:
            record = json.loads(line)
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise CasebookError(f"Ledger line {line_number} is invalid JSON.") from error
        if not isinstance(record, dict):
            raise CasebookError(f"Ledger line {line_number} is not a JSON object.")
        if record.get("sequence") != len(events) + 1:
            raise CasebookError(f"Ledger sequence is invalid at line {line_number}.")
        if record.get("previous_hash") != previous:
            raise CasebookError(f"Ledger hash chain is broken at line {line_number}.")
        supplied_hash = record.get("event_hash")
        body = {key: value for key, value in record.items() if key != "event_hash"}
        expected_hash = hashlib.sha256(_json_bytes(body).rstrip(b"\n")).hexdigest()
        if not isinstance(supplied_hash, str) or supplied_hash != expected_hash:
            raise CasebookError(f"Ledger event hash does not match at line {line_number}.")
        current_time = datetime.fromisoformat(_timestamp(record.get("timestamp_utc"), "ledger timestamp").replace("Z", "+00:00"))
        if previous_time is not None and current_time < previous_time:
            raise CasebookError(f"Ledger timestamps go backwards at line {line_number}.")
        previous_time = current_time
        previous = supplied_hash
        events.append(record)
    return events


def _require_text(details: dict[str, Any], key: str) -> str:
    value = details.get(key)
    if not isinstance(value, str) or not value.strip():
        raise CasebookError(f"{key} must be a non-empty string in event details.")
    return value.strip()


def _apply_transition(state: dict[str, Any], event_type: str, action_id: str | None,
                      details: dict[str, Any], approver: str | None,
                      approval_reference: str | None) -> None:
    if state["closed"]:
        raise CasebookError("The case is closed; no further events may be appended.")

    actions = state["actions"]
    if event_type == "alert_validated":
        _require_text(details, "alert_reference")
        _require_text(details, "raw_event_reference")
        outcome = details.get("validation_outcome")
        if outcome not in {"confirmed", "benign", "inconclusive"}:
            raise CasebookError("validation_outcome must be confirmed, benign or inconclusive.")
        state["alert_validated"] = True
        state["validation_outcome"] = outcome
    elif event_type == "incident_declared":
        if not state["alert_validated"]:
            raise CasebookError("Validate the alert before declaring an incident.")
        _require_text(details, "decision_criteria")
        _require_text(details, "severity")
        _require_text(details, "impact")
        state["incident_declared"] = True
    elif event_type == "evidence_acquired":
        for field in ("source", "description", "acquisition_method"):
            _require_text(details, field)
    elif event_type == "containment_proposed":
        if not state["incident_declared"]:
            raise CasebookError("A containment proposal requires a declared in-scope incident.")
        if not action_id or not ACTION_ID_RE.fullmatch(action_id) or action_id in actions:
            raise CasebookError("A new valid action_id is required for each containment proposal.")
        for field in ("target", "rationale", "side_effects", "verification_plan"):
            _require_text(details, field)
        actions[action_id] = {"proposed": True, "approved": False, "executed": False, "verified": False}
    elif event_type == "containment_approved":
        if action_id not in actions or not actions[action_id]["proposed"] or actions[action_id]["approved"]:
            raise CasebookError("Containment approval must reference one unapproved proposed action.")
        if not isinstance(approver, str) or not approver.strip() or not isinstance(approval_reference, str) or not approval_reference.strip():
            raise CasebookError("Containment approval requires an approver and approval_reference.")
        actions[action_id]["approved"] = True
    elif event_type == "containment_executed":
        if action_id not in actions or not actions[action_id]["approved"] or actions[action_id]["executed"]:
            raise CasebookError("Containment execution requires prior approval and may be recorded only once.")
        _require_text(details, "execution_result")
        actions[action_id]["executed"] = True
    elif event_type == "containment_verified":
        if action_id not in actions or not actions[action_id]["executed"] or actions[action_id]["verified"]:
            raise CasebookError("Containment verification requires a recorded execution.")
        if details.get("verification_passed") is not True:
            raise CasebookError("A containment_verified event requires verification_passed=true.")
        _require_text(details, "verification_evidence")
        actions[action_id]["verified"] = True
    elif event_type == "eradication_verified":
        if not state["incident_declared"]:
            raise CasebookError("Eradication verification requires a declared incident.")
        _require_text(details, "root_cause")
        if details.get("retest_result") != "pass":
            raise CasebookError("Eradication verification requires retest_result=pass.")
        state["eradication_verified"] = True
    elif event_type == "recovery_verified":
        if not state["eradication_verified"]:
            raise CasebookError("Verify eradication before recording recovery.")
        _require_text(details, "service")
        if details.get("benign_control_passed") is not True:
            raise CasebookError("Recovery requires benign_control_passed=true.")
        _require_text(details, "monitoring_window")
        state["recovery_verified"] = True
    elif event_type == "lessons_logged":
        tasks = details.get("actions")
        if not isinstance(tasks, list) or not tasks:
            raise CasebookError("Lessons learned must include at least one owned follow-up action.")
        for task in tasks:
            if not isinstance(task, dict):
                raise CasebookError("Each follow-up action must be an object.")
            for field in ("action", "owner", "due_date"):
                _require_text(task, field)
        state["lessons_logged"] = True
    elif event_type == "incident_closed":
        disposition = details.get("disposition")
        if disposition == "resolved":
            if not state["eradication_verified"] or not state["recovery_verified"] or not state["lessons_logged"]:
                raise CasebookError("Resolved closure requires eradication, recovery and lessons-learned verification.")
            if any(not action["verified"] for action in actions.values()):
                raise CasebookError("Resolved closure requires verification of every proposed containment action.")
        elif disposition == "false_positive":
            if state["validation_outcome"] != "benign":
                raise CasebookError("False-positive closure requires alert validation outcome=benign.")
            _require_text(details, "false_positive_rationale")
        elif disposition == "accepted_risk":
            if not state["incident_declared"]:
                raise CasebookError("Accepted-risk closure requires a declared incident.")
            for field in ("risk_owner", "risk_approval_reference", "review_date"):
                _require_text(details, field)
        else:
            raise CasebookError("Closure disposition must be resolved, false_positive or accepted_risk.")
        state["closed"] = True
        state["disposition"] = disposition


def _derive_state(events: list[dict[str, Any]]) -> dict[str, Any]:
    state: dict[str, Any] = {
        "actions": {}, "alert_validated": False, "validation_outcome": None,
        "incident_declared": False, "eradication_verified": False,
        "recovery_verified": False, "lessons_logged": False,
        "closed": False, "disposition": None,
    }
    for record in events:
        event_type = record.get("event_type")
        if event_type not in EVENT_TYPES:
            raise CasebookError(f"Unknown ledger event type: {event_type!r}")
        details = record.get("details")
        if not isinstance(details, dict):
            raise CasebookError("Every ledger event must have an object-valued details field.")
        if event_type == "evidence_acquired" and not record.get("evidence"):
            raise CasebookError("An evidence_acquired event must reference a hashed evidence file.")
        _apply_transition(state, event_type, record.get("action_id"), details,
                          record.get("approver"), record.get("approval_reference"))
    return state


def _evidence_record(case_dir: Path, raw_path: str | None) -> dict[str, Any] | None:
    if raw_path is None:
        return None
    if not isinstance(raw_path, str) or not raw_path.strip():
        raise CasebookError("Evidence path must be a non-empty relative path.")
    relative = Path(raw_path)
    if relative.is_absolute() or ".." in relative.parts or not relative.parts or relative.parts[0] != EVIDENCE_DIR:
        raise CasebookError("Evidence path must stay inside the case evidence/ directory.")
    current = case_dir
    info = None
    for part in relative.parts:
        current = current / part
        try:
            info = current.lstat()
        except OSError as error:
            raise CasebookError(f"Cannot inspect evidence path: {error}") from error
        if stat.S_ISLNK(info.st_mode):
            raise CasebookError("Symlinks are not allowed in evidence paths.")
    if info is None or not stat.S_ISREG(info.st_mode) or info.st_size > MAX_EVIDENCE_BYTES:
        raise CasebookError("Evidence must be a regular file no larger than 2 GiB.")
    digest = hashlib.sha256()
    flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    descriptor = os.open(current, flags)
    with os.fdopen(descriptor, "rb") as stream:
        opened = os.fstat(stream.fileno())
        if (opened.st_dev, opened.st_ino, opened.st_size, opened.st_mtime_ns) != (
            info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns
        ):
            raise CasebookError("Evidence file changed while it was being opened.")
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return {"path": relative.as_posix(), "size_bytes": info.st_size, "sha256": digest.hexdigest()}


def append_event(case_dir: Path, event_type: str, operator: str, details: dict[str, Any],
                 *, action_id: str | None = None, approver: str | None = None,
                 approval_reference: str | None = None, evidence_path: str | None = None,
                 timestamp: str | None = None) -> dict[str, Any]:
    if event_type not in EVENT_TYPES:
        raise CasebookError(f"Unsupported event type. Choose from: {', '.join(sorted(EVENT_TYPES))}.")
    if not isinstance(operator, str) or not operator.strip():
        raise CasebookError("operator must be a non-empty name or role.")
    if not isinstance(details, dict):
        raise CasebookError("details must be a JSON object.")
    case_dir = Path(case_dir)
    if case_dir.is_symlink() or not case_dir.is_dir():
        raise CasebookError("Case directory must be an ordinary directory, not a symlink.")
    _load_case(case_dir)
    events = _load_events(case_dir)
    state = _derive_state(events)
    evidence = _evidence_record(case_dir, evidence_path)
    if event_type == "evidence_acquired" and evidence is None:
        raise CasebookError("An evidence_acquired event requires --evidence-path beneath evidence/.")
    _apply_transition(state, event_type, action_id, details, approver, approval_reference)
    previous_hash = events[-1]["event_hash"] if events else ZERO_HASH
    body = {
        "sequence": len(events) + 1,
        "timestamp_utc": _timestamp(timestamp or _utc_now(), "event timestamp"),
        "event_type": event_type,
        "operator": operator.strip(),
        "action_id": action_id,
        "approver": approver.strip() if isinstance(approver, str) else None,
        "approval_reference": approval_reference.strip() if isinstance(approval_reference, str) else None,
        "details": details,
        "evidence": evidence,
        "previous_hash": previous_hash,
    }
    event_hash = hashlib.sha256(_json_bytes(body).rstrip(b"\n")).hexdigest()
    record = {**body, "event_hash": event_hash}
    flags = os.O_WRONLY | os.O_APPEND
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    descriptor = os.open(case_dir / EVENT_FILE, flags)
    with os.fdopen(descriptor, "ab") as stream:
        stream.write(_json_bytes(record))
        stream.flush()
        os.fsync(stream.fileno())
    return record


def verify_case(case_dir: Path) -> dict[str, Any]:
    case_dir = Path(case_dir)
    if case_dir.is_symlink() or not case_dir.is_dir():
        raise CasebookError("Case directory must be an ordinary directory, not a symlink.")
    metadata = _load_case(case_dir)
    events = _load_events(case_dir)
    state = _derive_state(events)
    for record in events:
        evidence = record.get("evidence")
        if evidence:
            expected = _evidence_record(case_dir, evidence.get("path"))
            if expected != evidence:
                raise CasebookError(f"Evidence integrity mismatch for {evidence.get('path')}.")
    return {
        "case_id": metadata["case_id"],
        "mode": metadata["mode"],
        "events_verified": len(events),
        "ledger_head_sha256": events[-1]["event_hash"] if events else ZERO_HASH,
        "closed": state["closed"],
        "disposition": state["disposition"],
        "eradication_verified": state["eradication_verified"],
        "recovery_verified": state["recovery_verified"],
        "lessons_logged": state["lessons_logged"],
        "actions": state["actions"],
        "automation_performed": [],
        "limitations": [
            "The hash chain detects changes only when its head hash is preserved independently.",
            "The casebook records decisions and evidence references; it performs no containment or recovery action.",
            "A verified evidence hash does not prove source authenticity, collection completeness or correct interpretation."
        ],
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Record and verify a private, append-only CyberQuest SOC incident decision ledger.")
    commands = parser.add_subparsers(dest="command", required=True)
    init = commands.add_parser("init", help="Create a new private incident case.")
    init.add_argument("--case-dir", required=True, type=Path)
    init.add_argument("--case-id", required=True)
    init.add_argument("--mode", choices=("synthetic", "live-lab"), required=True)
    init.add_argument("--title", required=True)
    init.add_argument("--owner", required=True)
    init.add_argument("--scope-item", action="append", required=True)
    add = commands.add_parser("event", help="Append one validated case event.")
    add.add_argument("--case-dir", required=True, type=Path)
    add.add_argument("--event-type", choices=sorted(EVENT_TYPES), required=True)
    add.add_argument("--operator", required=True)
    add.add_argument("--details", default="{}", help="JSON object with event-specific facts; never include secrets.")
    add.add_argument("--action-id")
    add.add_argument("--approver")
    add.add_argument("--approval-reference")
    add.add_argument("--evidence-path", help="Optional relative path beneath case-dir/evidence/.")
    verify = commands.add_parser("verify", help="Verify the event hash chain and referenced evidence.")
    verify.add_argument("--case-dir", required=True, type=Path)
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    try:
        if args.command == "init":
            result = create_case(args.case_dir, args.case_id, args.mode, args.title, args.owner, args.scope_item)
            print(f"Case created: {result['case_id']} ({result['mode']})")
            print(f"Directory: {args.case_dir}")
            return 0
        if args.command == "event":
            try:
                details = json.loads(args.details)
            except json.JSONDecodeError as error:
                raise CasebookError(f"--details is invalid JSON: {error}") from error
            record = append_event(
                args.case_dir, args.event_type, args.operator, details,
                action_id=args.action_id, approver=args.approver,
                approval_reference=args.approval_reference, evidence_path=args.evidence_path,
            )
            print(f"Recorded event {record['sequence']}: {record['event_type']}")
            print(f"Event SHA-256: {record['event_hash']}")
            return 0
        result = verify_case(args.case_dir)
    except (CasebookError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(json.dumps(result, indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
