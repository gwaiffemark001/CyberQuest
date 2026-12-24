"""Solution: parse and count failed authentication sources."""
from collections import Counter
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent.parent
INPUT_FILE = LAB_DIRECTORY / "sample_auth.log"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"


def main() -> None:
    lines = INPUT_FILE.read_text(encoding="utf-8").splitlines()
    failed_sources: Counter[str] = Counter()
    for line in lines:
        if "Failed password" in line:
            parts = line.split()
            if "from" in parts:
                failed_sources[parts[parts.index("from") + 1]] += 1
    report = ["FICTIONAL AUTHENTICATION TRIAGE", f"Failed events: {sum(failed_sources.values())}"]
    report.extend(f"{address}: {count}" for address, count in failed_sources.most_common())
    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    (OUTPUT_DIRECTORY / "auth_triage.txt").write_text("\\n".join(report) + "\\n", encoding="utf-8")
    print("\\n".join(report))


if __name__ == "__main__":
    main()
