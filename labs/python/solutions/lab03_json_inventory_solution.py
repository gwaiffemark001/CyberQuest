"""Reference solution for the fictional JSON inventory exercise."""

import json
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent.parent
INPUT_FILE = LAB_DIRECTORY / "practice_assets.json"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "asset_summary.txt"
assets = json.loads(INPUT_FILE.read_text(encoding="utf-8"))

classifications: dict[str, int] = {}
for asset in assets:
    classification = str(asset.get("classification", "unspecified"))
    classifications[classification] = classifications.get(classification, 0) + 1

report_lines = ["FIELDNOTES FICTIONAL ASSET SUMMARY", f"Assets reviewed: {len(assets)}"]
report_lines.extend(f"{name}: {count}" for name, count in sorted(classifications.items()))
OUTPUT_DIRECTORY.mkdir(exist_ok=True)
OUTPUT_FILE.write_text("\n".join(report_lines) + "\n", encoding="utf-8")
print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")
