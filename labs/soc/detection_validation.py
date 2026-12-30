#!/usr/bin/env python3
"""Run the real YARA CLI against CyberQuest's fixed benign positive/negative samples."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
RULE = ROOT / "labs/soc/rules/cyberquest-marker-strict.yar"
POSITIVE = ROOT / "labs/soc/samples/benign-marker.txt"
NEGATIVE = ROOT / "labs/soc/samples/benign-marker-negative.txt"
EXPECTED_RULE = "CyberQuest_Strict_Training_Marker"
TIMEOUT_SECONDS = 30


class DetectionValidationError(ValueError):
    """Raised when the YARA validation setup or output is invalid."""


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def run_command(command: list[str], runner=subprocess.run):
    try:
        return runner(
            command,
            text=True,
            capture_output=True,
            check=False,
            timeout=TIMEOUT_SECONDS,
        )
    except subprocess.TimeoutExpired as error:
        raise DetectionValidationError(f"YARA timed out after {TIMEOUT_SECONDS} seconds.") from error
    except OSError as error:
        raise DetectionValidationError(f"Unable to execute YARA: {error}") from error


def validate_yara(yara_binary: str = "yara", runner=subprocess.run) -> dict[str, Any]:
    executable = shutil.which(yara_binary)
    if executable is None:
        raise DetectionValidationError("YARA CLI was not found. Install YARA and rerun; no detection was simulated.")
    for path in (RULE, POSITIVE, NEGATIVE):
        if not path.is_file() or path.is_symlink():
            raise DetectionValidationError(f"Required fixed CyberQuest detection asset is missing or unsafe: {path.name}")

    version = run_command([executable, "--version"], runner)
    if version.returncode != 0:
        raise DetectionValidationError("YARA did not return a usable version string.")
    positive = run_command([executable, "-w", str(RULE), str(POSITIVE)], runner)
    negative = run_command([executable, "-w", str(RULE), str(NEGATIVE)], runner)
    positive_match = positive.returncode == 0 and EXPECTED_RULE in (positive.stdout or "").split()
    negative_clean = negative.returncode == 0 and not (negative.stdout or "").strip()
    status = "pass" if positive_match and negative_clean else "fail"
    return {
        "schema_version": 1,
        "status": status,
        "engine": "YARA",
        "engine_version": (version.stdout or version.stderr).strip(),
        "rule_name": EXPECTED_RULE,
        "positive_control": {
            "file": POSITIVE.name,
            "matched_expected_rule": bool(positive_match),
            "engine_exit_code": positive.returncode,
            "sha256": sha256_file(POSITIVE),
        },
        "negative_control": {
            "file": NEGATIVE.name,
            "matched_no_rule": bool(negative_clean),
            "engine_exit_code": negative.returncode,
            "sha256": sha256_file(NEGATIVE),
        },
        "rule_file": RULE.name,
        "rule_sha256": sha256_file(RULE),
        "generated_at_utc": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "limitations": [
            "This validates one harmless fixed training rule against two small synthetic files.",
            "It does not validate malware detection coverage, false-negative rates, production policy or endpoint integrations.",
            "A YARA match is a rule result and requires analyst context; it is not a malware verdict.",
        ],
    }


def write_private_json(path: Path, report: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(report, indent=2, sort_keys=True) + "\n"
    try:
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError as error:
        raise DetectionValidationError(f"Refusing to overwrite report: {path}") from error
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except Exception:
        path.unlink(missing_ok=True)
        raise


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Execute the real YARA CLI against CyberQuest's fixed benign positive and negative samples."
    )
    parser.add_argument("--output", type=Path, help="Optional new private JSON validation report")
    return parser


def main(argv: list[str] | None = None) -> int:
    os.umask(0o077)
    args = build_parser().parse_args(argv)
    try:
        report = validate_yara()
        if args.output:
            write_private_json(args.output, report)
    except (DetectionValidationError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2
    print(f"YARA validation: {report['status'].upper()}")
    print(f"Engine: {report['engine_version']}")
    print(f"Positive control: {report['positive_control']['matched_expected_rule']}")
    print(f"Negative control: {report['negative_control']['matched_no_rule']}")
    if args.output:
        print(f"Report: {args.output}")
    return 0 if report["status"] == "pass" else 1


if __name__ == "__main__":
    raise SystemExit(main())
