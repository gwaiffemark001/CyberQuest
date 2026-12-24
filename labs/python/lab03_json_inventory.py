"""Read a fictional JSON inventory and write a text summary."""

import json
from pathlib import Path


LAB_DIRECTORY = Path(__file__).resolve().parent
INPUT_FILE = LAB_DIRECTORY / "practice_assets.json"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "asset_summary.txt"


def main() -> None:
    try:
        assets = json.loads(INPUT_FILE.read_text(encoding="utf-8"))
    except FileNotFoundError:
        print(f"Sample file not found: {INPUT_FILE.name}. Keep it beside this script.")
        return
    except json.JSONDecodeError as error:
        print(f"The sample JSON could not be read: {error}")
        return

    if not isinstance(assets, list) or not all(isinstance(asset, dict) for asset in assets):
        print("The sample JSON must contain a list of asset records.")
        return

    classifications: dict[str, int] = {}
    for asset in assets:
        classification = str(asset.get("classification", "unspecified"))
        # Count how many assets have each classification.
        classifications[classification] = classifications.get(classification, 0) + 1

    report_lines = ["FIELDNOTES FICTIONAL ASSET SUMMARY", f"Assets reviewed: {len(assets)}"]
    report_lines.extend(
        f"{classification}: {count}"
        for classification, count in sorted(classifications.items())
    )
    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    OUTPUT_FILE.write_text("\n".join(report_lines) + "\n", encoding="utf-8")
    print("\n".join(report_lines))
    print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")


if __name__ == "__main__":
    main()
