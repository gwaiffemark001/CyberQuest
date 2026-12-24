"""Parse fictional authentication events and summarize failed attempts."""
from collections import Counter
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent
INPUT_FILE = LAB_DIRECTORY / "sample_auth.log"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "auth_triage.txt"


def main() -> None:
    try:
        lines = INPUT_FILE.read_text(encoding="utf-8").splitlines()
    except FileNotFoundError:
        print(f"Sample file not found: {INPUT_FILE.name}")
        return

    failed_sources: Counter[str] = Counter()
    for line in lines:
        if "Failed password" not in line:
            continue
        # The source address follows the word "from" in this sample format.
        parts = line.split()
        if "from" in parts:
            source = parts[parts.index("from") + 1]
            failed_sources[source] += 1

    report = ["FICTIONAL AUTHENTICATION TRIAGE", f"Failed events: {sum(failed_sources.values())}"]
    report.extend(f"{address}: {count}" for address, count in failed_sources.most_common())
    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    OUTPUT_FILE.write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))
    print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")


if __name__ == "__main__":
    main()
