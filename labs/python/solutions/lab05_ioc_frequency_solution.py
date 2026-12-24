"""Solution: count repeated fictional indicators."""
from collections import Counter
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent.parent
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"


def main() -> None:
    indicators = [line.strip() for line in (LAB_DIRECTORY / "sample_iocs.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
    counts = Counter(indicators)
    report = ["FICTIONAL INDICATOR FREQUENCY", f"Unique indicators: {len(counts)}"]
    report.extend(f"{indicator}: {count}" for indicator, count in counts.most_common())
    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    (OUTPUT_DIRECTORY / "ioc_frequency.txt").write_text("\\n".join(report) + "\\n", encoding="utf-8")
    print("\\n".join(report))


if __name__ == "__main__":
    main()
