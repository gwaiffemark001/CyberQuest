"""Reference solution for the fictional CSV summary exercise."""

import csv
import json
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent.parent
INPUT_FILE = LAB_DIRECTORY / "training_events.csv"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "event_summary.json"

with INPUT_FILE.open("r", encoding="utf-8", newline="") as sample_file:
    reader = csv.DictReader(sample_file)
    result_counts: dict[str, int] = {}
    for row in reader:
        result = row["result"]
        result_counts[result] = result_counts.get(result, 0) + 1

OUTPUT_DIRECTORY.mkdir(exist_ok=True)
with OUTPUT_FILE.open("w", encoding="utf-8") as report_file:
    json.dump({"fictional_sample": True, "events_by_result": result_counts}, report_file, indent=2)
    report_file.write("\n")

print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")
