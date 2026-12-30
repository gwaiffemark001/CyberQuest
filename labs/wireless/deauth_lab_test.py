#!/usr/bin/env python3
"""Five-frame, single-client management-frame resilience test for an owned AP.

Default mode verifies the monitor interface, AP BSSID/SSID/channel and the
single client association from a bounded airodump-ng capture. Actual frame
transmission requires --execute plus two explicit owner/impact confirmations.
Broadcast deauthentication and wildcard clients are not supported.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

MAC_RE = re.compile(r"^(?:[0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$")
MAX_DEAUTH_FRAMES = 5
CAPTURE_SECONDS = 7


class WirelessLabError(ValueError):
    """Raised when the owned-AP test cannot be verified or safely executed."""


def validate_mac(value: str, label: str) -> str:
    if not isinstance(value, str) or not MAC_RE.fullmatch(value):
        raise WirelessLabError(f"{label} must be one explicit six-octet MAC address.")
    octets = bytes(int(part, 16) for part in value.split(":"))
    if octets[0] & 1 or octets == b"\xff" * 6 or octets == b"\x00" * 6:
        raise WirelessLabError(f"{label} must be a unicast, non-broadcast MAC address.")
    return value.lower()


def validate_channel(value: int) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= 196:
        raise WirelessLabError("Channel must be an explicit integer between 1 and 196.")
    return value


def validate_frame_count(value: int) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= MAX_DEAUTH_FRAMES:
        raise WirelessLabError(f"Frame count must be between 1 and {MAX_DEAUTH_FRAMES}; larger bursts are not supported.")
    return value


def inspect_monitor_interface(interface: str, runner=subprocess.run) -> str:
    if not isinstance(interface, str) or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,32}", interface):
        raise WirelessLabError("Interface must be an explicit local interface name.")
    result = runner(["iw", "dev", interface, "info"], text=True, capture_output=True,
                    check=False, timeout=8)
    if result.returncode != 0 or not re.search(r"^\s*type\s+monitor\s*$", result.stdout or "", re.M):
        raise WirelessLabError(f"{interface} is not verified as a monitor-mode interface. Set and verify monitor mode first.")
    return interface


def parse_capture_csv(path: Path, expected_bssid: str, expected_client: str,
                      expected_ssid: str, expected_channel: int) -> dict[str, Any]:
    if not path.is_file() or path.is_symlink():
        raise WirelessLabError("The bounded airodump-ng capture did not create a regular CSV file.")
    try:
        with path.open("r", encoding="utf-8", errors="replace", newline="") as stream:
            rows = list(csv.reader(stream))
    except OSError as error:
        raise WirelessLabError(f"Cannot read bounded AP/client capture: {error}") from error
    access_point_seen = False
    station_seen = False
    for row in rows:
        if not row:
            continue
        first = row[0].strip().lower()
        if first == expected_bssid:
            channel = row[3].strip() if len(row) > 3 else ""
            ssid = row[13].strip() if len(row) > 13 else ""
            if channel == str(expected_channel) and ssid == expected_ssid:
                access_point_seen = True
        if first == expected_client and len(row) > 5 and row[5].strip().lower() == expected_bssid:
            station_seen = True
    if not access_point_seen:
        raise WirelessLabError("The capture did not verify the exact AP BSSID, SSID and channel. No frames were sent.")
    if not station_seen:
        raise WirelessLabError("The capture did not verify the one test client associated with that AP. No frames were sent.")
    return {"ap_bssid_verified": True, "client_association_verified": True,
            "ssid_verified": True, "channel_verified": True}


def verify_owned_ap(interface: str, bssid: str, client: str, ssid: str,
                    channel: int, *, runner=subprocess.run) -> dict[str, Any]:
    monitor = inspect_monitor_interface(interface, runner=runner)
    bssid = validate_mac(bssid, "AP BSSID")
    client = validate_mac(client, "test-client MAC")
    channel = validate_channel(channel)
    if not isinstance(ssid, str) or not ssid or len(ssid.encode("utf-8")) > 32 or any(ord(ch) < 32 for ch in ssid):
        raise WirelessLabError("SSID must be an exact, non-empty printable SSID of at most 32 bytes.")
    binary = shutil.which("airodump-ng")
    timeout_binary = shutil.which("timeout")
    if binary is None or timeout_binary is None:
        raise WirelessLabError("airodump-ng and the timeout utility are required; no capture was simulated.")
    with tempfile.TemporaryDirectory(prefix="cq-wireless-verify-") as temporary:
        prefix = Path(temporary) / "owned-ap"
        command = [binary, "--output-format", "csv", "--write", str(prefix),
                   "--write-interval", "1", "--bssid", bssid, "--channel", str(channel), monitor]
        runner([timeout_binary, "--signal=INT", str(CAPTURE_SECONDS), *command],
               text=True, capture_output=True, check=False, timeout=CAPTURE_SECONDS + 3)
        csv_path = Path(str(prefix) + "-01.csv")
        evidence = parse_capture_csv(csv_path, bssid, client, ssid, channel)
    return {"interface": monitor, "bssid": bssid, "client_mac": client,
            "ssid": ssid, "channel": channel, **evidence}


def write_private_json(path: Path, report: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    if path.parent.is_symlink() or not path.parent.is_dir():
        raise WirelessLabError("Evidence output directory must be an ordinary directory, not a symlink.")
    payload = json.dumps(report, indent=2, sort_keys=True) + "\n"
    try:
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError as error:
        raise WirelessLabError(f"Refusing to overwrite evidence: {path}") from error
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except Exception:
        path.unlink(missing_ok=True)
        raise


def run_test(interface: str, bssid: str, client: str, ssid: str, channel: int,
             packets: int, *, execute: bool = False, confirm_owned_ap: bool = False,
             confirm_client_impact: bool = False, output: Path | None = None,
             runner=subprocess.run) -> dict[str, Any]:
    packets = validate_frame_count(packets)
    if output is not None:
        output.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        if output.parent.is_symlink() or not output.parent.is_dir():
            raise WirelessLabError("Evidence output directory must be an ordinary directory, not a symlink.")
        if output.exists() or output.is_symlink():
            raise WirelessLabError(f"Refusing to run a test when the evidence path already exists: {output}")
    if not confirm_owned_ap:
        raise WirelessLabError("Refused: pass --confirm-owned-ap only after verifying that both the AP and test client belong to you.")
    if validate_mac(bssid, "AP BSSID") == validate_mac(client, "test-client MAC"):
        raise WirelessLabError("AP BSSID and test-client MAC must identify two different radios.")
    verified = verify_owned_ap(interface, bssid, client, ssid, channel, runner=runner)
    sent = False
    result_code = None
    if execute:
        if not confirm_client_impact:
            raise WirelessLabError("Transmission requires --confirm-client-impact after verifying the single test client can be briefly disconnected.")
        binary = shutil.which("aireplay-ng")
        if binary is None:
            raise WirelessLabError("aireplay-ng was not found. Install aircrack-ng; no frames were sent.")
        command = [binary, "--deauth", str(packets), "-a", verified["bssid"],
                   "-c", verified["client_mac"], verified["interface"]]
        try:
            result = runner(command, text=True, capture_output=True, check=False, timeout=15)
        except subprocess.TimeoutExpired as error:
            raise WirelessLabError("The bounded deauthentication command timed out; stop the lab and inspect the test client/AP state.") from error
        if result.returncode != 0:
            detail = (result.stderr or result.stdout or "no diagnostic output").strip()[:1000]
            raise WirelessLabError(f"aireplay-ng returned {result.returncode}: {detail}")
        sent, result_code = True, result.returncode
    report = {
        "schema_version": 1,
        "test": "single-client-management-frame-resilience",
        "generated_at_utc": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        **verified,
        "execution_mode": "executed" if sent else "verification-only",
        "owned_ap_confirmation": True,
        "client_impact_confirmation": bool(confirm_client_impact),
        "deauthentication_frames_requested": packets if sent else 0,
        "command_executable": "aireplay-ng" if sent else None,
        "command_return_code": result_code,
        "command_arguments": ["--deauth", str(packets), "-a", verified["bssid"], "-c", verified["client_mac"], verified["interface"]] if sent else [],
        "limitations": [
            "This is a brief resilience check, not an authentication bypass or password test.",
            "Only the one verified client MAC and one verified AP BSSID were named; broadcast and wildcard-client modes are not implemented.",
            "A successful frame transmission does not guarantee the client disconnected; observe the controlled client and AP logs.",
            "Restore the AP/client connection and monitor-mode interface immediately after the test.",
        ],
    }
    if output:
        write_private_json(output, report)
        report["report_file"] = output.name
        report["report_sha256"] = hashlib.sha256(output.read_bytes()).hexdigest()
    return report


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Verify and optionally perform a five-frame maximum deauthentication resilience test against one owned AP and one owned client.")
    parser.add_argument("--interface", required=True, help="Dedicated monitor-mode interface")
    parser.add_argument("--bssid", required=True, help="Exact BSSID of the AP you own")
    parser.add_argument("--client", required=True, help="Exact MAC of your one test client")
    parser.add_argument("--ssid", required=True, help="Exact SSID of your owned AP")
    parser.add_argument("--channel", type=int, required=True)
    parser.add_argument("--packets", type=int, default=3)
    parser.add_argument("--execute", action="store_true", help="Actually transmit the bounded frames; default is verification-only")
    parser.add_argument("--confirm-owned-ap", action="store_true")
    parser.add_argument("--confirm-client-impact", action="store_true")
    parser.add_argument("--output", type=Path, default=Path("evidence/wireless/deauth-resilience.json"))
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    try:
        report = run_test(args.interface, args.bssid, args.client, args.ssid, args.channel,
                          args.packets, execute=args.execute,
                          confirm_owned_ap=args.confirm_owned_ap,
                          confirm_client_impact=args.confirm_client_impact,
                          output=args.output)
    except (OSError, WirelessLabError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(f"Wireless test mode: {report['execution_mode']}")
    print(f"AP/client association verified: {report['ap_bssid_verified']}/{report['client_association_verified']}")
    if report["execution_mode"] == "executed":
        print(f"Requested frames: {report['deauthentication_frames_requested']}")
    print(f"Evidence: {report.get('report_file', args.output)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())