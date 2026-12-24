"""Read fictional CSV rows and write a JSON summary."""

import csv
import json
from pathlib import Path


LAB_DIRECTORY = Path(__file__).resolve().parent
INPUT_FILE = LAB_DIRECTORY / "training_events.csv"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "event_summary.json"


def main() -> None:
    try:
        with INPUT_FILE.open("r", encoding="utf-8", newline="") as sample_file:
            reader = csv.DictReader(sample_file)
            required_columns = {"event_id", "event_type", "result"}
            if not reader.fieldnames or not required_columns.issubset(reader.fieldnames):
                print("The sample CSV is missing a required column.")
                return

            result_counts: dict[str, int] = {}
            for row in reader:
                # Count each value in the row's "result" column.
                result = row["result"]
                result_counts[result] = result_counts.get(result, 0) + 1

    except FileNotFoundError:
        print(f"Sample file not found: {INPUT_FILE.name}. Keep it beside this script.")
        return

    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    summary = {"fictional_sample": True, "events_by_result": result_counts}
    with OUTPUT_FILE.open("w", encoding="utf-8") as report_file:
        json.dump(summary, report_file, indent=2)
        report_file.write("\n")

    print(json.dumps(summary, indent=2))
    print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")


if __name__ == "__main__":
    main()
