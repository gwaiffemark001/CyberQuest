# Offline Python security practice pack

These labs use Python 3's standard library and fictional training data. They do not connect to a network, inspect unrelated folders, or modify the supplied examples. Generated reports go into `lab_output/`.

## Run a lab

1. Keep the scripts and sample files together in this folder.
2. Check Python: `python3 --version` (Windows: `py --version`).
3. Run a script, for example: `python3 lab04_auth_triage.py`.
4. Inspect the generated report in `lab_output/`.
5. For the original TODO exercises, edit one TODO at a time and rerun the script.
6. Compare your work with the files in `solutions/` after attempting the exercise.

No package installation, administrator privileges, or internet access is needed.

## Learning sequence

| Lab | Skill | Main concepts |
|---|---|---|
| 01 | Read and write a text report | `Path`, text files, lists, filtering |
| 02 | Summarize CSV as JSON | `csv.DictReader`, dictionaries, JSON serialization |
| 03 | Summarize JSON inventory | JSON parsing, lists, dictionaries, counting |
| 04 | Triage authentication events | string parsing, `Counter`, event grouping |
| 05 | Count repeated indicators | normalization, frequency analysis, sorting |
| 06 | Hash evidence | SHA-256, binary file reading, chunking, integrity |

## Suggested deeper exercises

### Lab 01 — authentication log
Extend the report to count successful sign-ins separately from failed sign-ins. Explain why an event count is not the same as a count of distinct users.

### Lab 02 — CSV
Complete the TODO so the result counts are `REVIEW: 2` and `OK: 2`. Then add a count grouped by event type.

### Lab 03 — JSON
Complete the TODO so the report counts assets by classification. Then explain why a classification label is not a substitute for access control.

### Lab 04 — authentication triage
Inspect how the script extracts the source address after `from`. Add a second count grouped by username. What information would you need before deciding that repeated failures are malicious?

### Lab 05 — indicator frequency
Add a filter that excludes blank lines and a report section that lists only indicators seen at least twice. Explain why a repeated indicator needs context and validation.

### Lab 06 — evidence hashing
The script reads a file in chunks rather than loading the entire file into memory. Change the chunk size and explain why the resulting SHA-256 digest should remain the same.

## Safe handling

Python file operations can overwrite data. These examples intentionally write only to `lab_output/`. Use copies and approved sample data when adapting file-handling code. A matching SHA-256 digest is strong evidence that contents did not change between two checks; it does not prove a file is harmless, identify its author, or prove the source system was uncompromised.
