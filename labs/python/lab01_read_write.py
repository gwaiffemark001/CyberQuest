"""Read a fictional log, count one event, and write a separate text report."""

from pathlib import Path


LAB_DIRECTORY = Path(__file__).resolve().parent
INPUT_FILE = LAB_DIRECTORY / "sample_auth.log"
OUTPUT_DIRECTORY = LAB_DIRECTORY / "lab_output"
OUTPUT_FILE = OUTPUT_DIRECTORY / "auth_summary.txt"


def main() -> None:
    try:
        lines = INPUT_FILE.read_text(encoding="utf-8").splitlines()
    except FileNotFoundError:
        print(f"Sample file not found: {INPUT_FILE.name}. Keep it beside this script.")
        return

    failed_events = [line for line in lines if "Failed password" in line]
    report = (
        "FIELDNOTES PRACTICE REPORT\n"
        "Source: fictional sample_auth.log\n"
        f"Lines read: {len(lines)}\n"
        f"Failed sign-in events: {len(failed_events)}\n"
    )

    OUTPUT_DIRECTORY.mkdir(exist_ok=True)
    OUTPUT_FILE.write_text(report, encoding="utf-8")
    print(report, end="")
    print(f"Report written to {OUTPUT_FILE.relative_to(LAB_DIRECTORY)}")


if __name__ == "__main__":
    main()
