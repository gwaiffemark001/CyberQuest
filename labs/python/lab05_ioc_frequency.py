"""Count repeated indicators in a fictional text file."""
from collections import Counter
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent
INPUT_FILE = LAB_DIRECTORY / "sample_iocs.txt"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "ioc_frequency.txt"


def main() -> None:
    try:
        indicators = [
            line.strip()
            for line in INPUT_FILE.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]
    except FileNotFoundError:
        print(f"Sample file not found: {INPUT_FILE.name}")
        return

    counts = Counter(indicators)
    report = ["FICTIONAL INDICATOR FREQUENCY", f"Unique indicators: {len(counts)}"]
    # Counter.most_common() orders entries by descending frequency.
    for indicator, count in counts.most_common():
        report.append(f"{indicator}: {count}")

    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    OUTPUT_FILE.write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))
    print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")


if __name__ == "__main__":
    main()
