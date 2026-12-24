#!/usr/bin/env python3
"""Inventory a fixed allow-list of cybersecurity tools without network access.

The script never invokes a shell, accepts arbitrary executable names, or contacts
external services. Run it inside the CyberQuest analyst workstation.
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

# name, fixed version arguments, capability group
BUNDLED_TOOLS = (
    ("bash", ("--version",), "Shell and scripting"),
    ("git", ("--version",), "Source control"),
    ("rg", ("--version",), "Log and source search"),
    ("grep", ("--version",), "Log and source search"),
    ("awk", ("-W", "version"), "Log analysis"),
    ("python3", ("--version",), "Automation"),
    ("nmap", ("--version",), "Network inventory"),
    ("tshark", ("--version",), "Packet analysis"),
    ("tcpdump", ("--version",), "Packet analysis"),
    ("curl", ("--version",), "HTTP diagnostics"),
    ("jq", ("--version",), "JSON analysis"),
    ("yara", ("--version",), "File-pattern triage"),
    ("openssl", ("version",), "Cryptography and certificates"),
    ("sha256sum", ("--version",), "Evidence integrity"),
    ("sqlite3", ("-version",), "Local data inspection"),
    ("ip", ("-Version",), "Network diagnostics"),
    ("dig", ("-v",), "DNS diagnostics"),
    ("file", ("--version",), "File identification"),
    ("lsof", ("-v",), "Process and socket inspection"),
    ("strace", ("--version",), "System-call observation"),
)

OPTIONAL_TOOLS = (
    ("semgrep", ("--version",), "Application security / SAST"),
    ("trivy", ("--version",), "Vulnerability and SBOM analysis"),
    ("gitleaks", ("version",), "Secret scanning"),
    ("suricata", ("--build-info",), "Network IDS"),
    ("zeek", ("--version",), "Network security monitoring"),
    ("sqlmap", ("--version",), "Authorized web testing"),
    ("ffuf", ("-V",), "Authorized web content discovery"),
    ("terraform", ("--version",), "Cloud infrastructure as code"),
    ("checkov", ("--version",), "Cloud and IaC policy checks"),
    ("aws", ("--version",), "AWS administration and audit"),
    ("az", ("version", "--output", "json"), "Azure administration and audit"),
    ("kubectl", ("version", "--client", "--output=yaml"), "Kubernetes administration"),
    ("helm", ("version", "--short"), "Kubernetes package management"),
)


def first_line(value: str) -> str | None:
    for line in value.splitlines():
        cleaned = line.strip()
        if cleaned:
            return cleaned[:180]
    return None


def inspect_tool(name: str, args: tuple[str, ...], group: str, required: bool) -> dict:
    executable = shutil.which(name)
    result = {
        "name": name,
        "group": group,
        "required_in_workstation": required,
        "installed": bool(executable),
        "version": None,
        "probe": "not-installed",
    }
    if not executable:
        return result

    try:
        completed = subprocess.run(
            [executable, *args],
            capture_output=True,
            text=True,
            errors="replace",
            timeout=3,
            check=False,
            shell=False,
        )
    except subprocess.TimeoutExpired:
        result["probe"] = "timed-out"
        return result
    except OSError:
        result["probe"] = "failed-to-start"
        return result

    result["version"] = first_line(completed.stdout) or first_line(completed.stderr)
    result["probe"] = "available" if completed.returncode == 0 else "version-command-warning"
    return result


def build_report() -> dict:
    tools = [
        inspect_tool(name, args, group, True)
        for name, args, group in BUNDLED_TOOLS
    ]
    tools.extend(
        inspect_tool(name, args, group, False)
        for name, args, group in OPTIONAL_TOOLS
    )
    missing_required = [tool["name"] for tool in tools if tool["required_in_workstation"] and not tool["installed"]]
    return {
        "generated_utc": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "scope": "Local executable inventory only; no network scans, package installs or external requests.",
        "required_tool_count": len(BUNDLED_TOOLS),
        "optional_tool_count": len(OPTIONAL_TOOLS),
        "missing_required_tools": missing_required,
        "tools": tools,
    }


def write_reports(report: dict, output_dir: Path) -> tuple[Path, Path]:
    output_dir.mkdir(parents=True, exist_ok=True)
    json_path = output_dir / "tool-inventory.json"
    markdown_path = output_dir / "tool-inventory.md"
    json_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# CyberQuest analyst workstation tool inventory",
        "",
        f"Generated (UTC): {report['generated_utc']}",
        "",
        report["scope"],
        "",
        f"Required tools: {report['required_tool_count'] - len(report['missing_required_tools'])}/{report['required_tool_count']} present",
        f"Optional tools: {sum(1 for item in report['tools'] if not item['required_in_workstation'] and item['installed'])}/{report['optional_tool_count']} present",
        "",
        "| Tool | Capability | Status | Version |",
        "|---|---|---|---|",
    ]
    for item in report["tools"]:
        status = "installed" if item["installed"] else "not installed"
        version = (item["version"] or item["probe"]).replace("|", "/")
        lines.append(f"| {item['name']} | {item['group']} | {status} | {version} |")
    lines.extend([
        "",
        "A missing optional tool is not a workstation failure. A missing required tool means the image differs from the CyberQuest workstation specification.",
        "This report checks local executable presence and version output only. It does not prove that a tool is correctly configured or safe for a particular task.",
        "",
    ])
    markdown_path.write_text("\n".join(lines), encoding="utf-8")
    return json_path, markdown_path


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("/tmp/reports/tool-inventory"))
    args = parser.parse_args()
    report = build_report()
    json_path, markdown_path = write_reports(report, args.output_dir)
    missing = report["missing_required_tools"]
    print(f"Required tools present: {len(BUNDLED_TOOLS) - len(missing)}/{len(BUNDLED_TOOLS)}")
    print(f"Optional tools present: {sum(1 for item in report['tools'] if not item['required_in_workstation']) - sum(1 for item in report['tools'] if not item['required_in_workstation'] and not item['installed'])}/{len(OPTIONAL_TOOLS)}")
    print(f"JSON: {json_path}")
    print(f"Markdown: {markdown_path}")
    if missing:
        print("Missing required tools: " + ", ".join(missing))
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
