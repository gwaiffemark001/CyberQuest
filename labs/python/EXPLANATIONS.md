# Python lab code explanations

This guide explains the six runnable Python exercises in the order a beginner should study them. The scripts use only the Python standard library and fictional input files. Run them from this folder with `python3 lab_name.py` (Linux) or `py lab_name.py` (Windows).

## A few Python ideas used in every lab

- `import` makes code from a standard-library module available to your script.
- `from pathlib import Path` imports a class for working with file and folder paths. It avoids manually joining path strings with operating-system-specific separators.
- `Path(__file__).resolve().parent` means: find the full path to this script, then take the folder containing it. The sample files are located relative to that folder, not relative to whichever folder the terminal happens to be in.
- `def main() -> None:` defines a function named `main`. The `-> None` annotation says that the function is not intended to return a useful value.
- `if __name__ == "__main__":` means that `main()` runs when this file is started directly. It does not automatically run if another Python file imports it as a module.
- A `try`/`except` block handles an expected problem, such as a missing sample file, without displaying an uncontrolled traceback.
- Indentation is part of Python syntax. Statements indented under a function, loop or condition belong to that block.

## Lab 01 — read a log and write a report (`lab01_read_write.py`)

1. `from pathlib import Path` imports path handling from Python's standard library.
2. `LAB_DIRECTORY = Path(__file__).resolve().parent` finds the directory containing the script.
3. `INPUT_FILE = LAB_DIRECTORY / "sample_auth.log"` constructs the input path. The `/` operator on a `Path` joins path components; it does not divide numbers here.
4. `OUTPUT_DIRECTORY` defines a separate folder called `lab_output` so the original fixture is not overwritten.
5. `OUTPUT_FILE` defines the report filename inside that output folder.
6. `main()` is the entry point. The script reads the sample file using UTF-8 text decoding.
7. `read_text(...).splitlines()` reads the whole small sample and splits it into individual lines.
8. The list comprehension `[line for line in lines if "Failed password" in line]` keeps only records containing that exact phrase. It is a text filter, not a complete authentication-log parser.
9. `len(lines)` counts all records; `len(failed_events)` counts the selected failure records.
10. The report string is built from ordinary text plus f-strings such as `f"Lines read: {len(lines)}\n"`. `\n` represents a line break.
11. `OUTPUT_DIRECTORY.mkdir(exist_ok=True)` creates the output folder. `exist_ok=True` means no error is raised if it already exists.
12. `write_text(report, encoding="utf-8")` writes the report. It replaces an existing report with the same name.
13. `print` displays the report and the location where it was written.

**Try next:** Count successful sign-ins separately. Explain why an event count is not the same as a count of distinct users.

## Lab 02 — summarize CSV into JSON (`lab02_csv_summary.py`)

1. `import csv` loads Python's CSV parser. CSV is not always safely parsed by splitting on commas because a quoted field can itself contain a comma.
2. `import json` provides JSON parsing and serialization.
3. `csv.DictReader(sample_file)` reads the first row as column names and provides each later row as a dictionary.
4. `required_columns` defines the column names that this exercise expects.
5. `reader.fieldnames` is checked before processing. If a required field is missing, the program prints an explanation and stops.
6. `result_counts: dict[str, int] = {}` creates an empty dictionary whose keys will be result labels and whose values will be counts.
7. The `for row in reader` loop processes one CSV record at a time.
8. `result = row["result"]` retrieves the result field from the current row.
9. `result_counts[result] = result_counts.get(result, 0) + 1` means: read the existing count, or use zero when this label has not appeared; add one; save the new count.
10. `FileNotFoundError` is handled if the expected CSV file is not beside the script.
11. `json.dump(summary, report_file, indent=2)` writes a formatted JSON object into the report file. `indent=2` controls indentation for readability.
12. `report_file.write("\n")` adds a final newline after the JSON text.

**Expected sample counts:** `REVIEW: 2` and `OK: 2`.

**Try next:** Add a second dictionary that counts events by `event_type`. Explain what happens when a new result label appears.

## Lab 03 — summarize a JSON inventory (`lab03_json_inventory.py`)

1. `import json` provides the JSON decoder.
2. `json.loads(INPUT_FILE.read_text(...))` first reads the file as text, then converts that text into Python objects. A JSON array becomes a Python list; each object becomes a dictionary.
3. `FileNotFoundError` handles a missing fixture. `json.JSONDecodeError` handles malformed JSON text.
4. `isinstance(assets, list)` checks that the top-level JSON value is a list. The second check ensures every entry in the list is a dictionary.
5. `classifications: dict[str, int] = {}` creates an empty counter dictionary.
6. `for asset in assets` processes one inventory record at a time.
7. `asset.get("classification", "unspecified")` retrieves the classification field. If it is absent, the script records `unspecified` instead of crashing.
8. `str(...)` ensures the resulting dictionary key is text.
9. `classifications[classification] = classifications.get(classification, 0) + 1` increments the count for that classification.
10. `sorted(classifications.items())` produces classification/count pairs in alphabetical key order for a predictable report.
11. `report_lines.extend(...)` adds one formatted line for each classification.
12. `"\n".join(report_lines)` joins separate text lines using actual newline characters. The final `+ "\n"` makes the file end with a newline.

**Expected sample counts:** `internal: 2`, `training: 1`, `restricted: 1`.

**Try next:** Add a count of assets by `type`. Explain why an inventory classification label does not itself enforce access control.

## Lab 04 — triage fictional authentication events (`lab04_auth_triage.py`)

1. `from collections import Counter` imports a specialized dictionary for counting repeated values.
2. The sample log is read as text and split into lines.
3. `failed_sources: Counter[str] = Counter()` starts an empty frequency counter.
4. `for line in lines` processes each event record.
5. `if "Failed password" not in line: continue` skips records that are not the failure type used in this fixture. `continue` jumps to the next loop iteration.
6. `parts = line.split()` separates the sample record on whitespace. This simple method works for the supplied fixture; other log formats may need a dedicated parser.
7. `if "from" in parts` checks that the expected field marker exists.
8. `parts.index("from") + 1` locates the token immediately after the word `from`, which this fixture defines as the source address.
9. `failed_sources[source] += 1` adds one to that address's count.
10. `sum(failed_sources.values())` adds all source counts to report the total number of selected failure events.
11. `most_common()` orders addresses from most frequent to least frequent.
12. The report lines are written to `lab_output/auth_triage.txt` and displayed in the terminal.

**Try next:** Count by username too. Repeated failures alone do not identify an attacker or prove malicious intent; correlate with time, endpoint, account context and other evidence.

## Lab 05 — count indicator frequency (`lab05_ioc_frequency.py`)

1. `Counter` stores how many times each distinct value appears.
2. The list comprehension reads the file, calls `strip()` to remove surrounding whitespace and ignores empty lines.
3. `counts = Counter(indicators)` counts each distinct indicator value.
4. `len(counts)` is the number of unique values, not the total number of lines.
5. `counts.most_common()` returns value/count pairs from highest count to lowest count.
6. The loop appends a line for each indicator and its frequency.
7. `"\n".join(report)` builds readable separate lines; `write_text` stores them in the output folder.

**Expected sample:** three unique indicator values; the fictional address `198.51.100.23` appears three times.

**Try next:** List only indicators that appear at least twice. Explain why repeated values are leads for correlation, not proof of compromise.

## Lab 06 — calculate a SHA-256 digest (`lab06_evidence_hash.py`)

1. `import hashlib` makes cryptographic hash functions available.
2. `hashlib.sha256()` creates a new SHA-256 digest object.
3. `path.open("rb")` opens the file in binary mode. Hashes operate on bytes, not decoded text characters.
4. `evidence_file.read(4096)` reads at most 4,096 bytes at a time. Processing chunks avoids loading a very large file entirely into memory.
5. `iter(lambda: evidence_file.read(4096), b"")` repeatedly reads chunks until the empty byte string `b""` signals end-of-file.
6. `digest.update(chunk)` incorporates each chunk into the running digest in the same order as the original file.
7. `digest.hexdigest()` returns the final digest as a hexadecimal string.
8. The script prints the filename and SHA-256 value, then explains the limit of the result.

A matching digest is strong evidence that the byte content was unchanged between two checks. It does not prove that a file is safe, identify its author, or prove that the source computer was uncompromised.

**Try next:** Hash the same supplied file twice, change one byte in a temporary copy, and compare the digests. Never edit the original evidence fixture.

## Common beginner errors

- Running a script from the wrong folder and then assuming the script should find an arbitrary copy of its data. These scripts deliberately look beside themselves.
- Typing `python` when the system uses `python3` or the Windows `py` launcher. Check the interpreter version first.
- Confusing `=` (assignment) with `==` (comparison).
- Forgetting the `+ 1` when incrementing a counter.
- Treating `dict.get(key, 0)` as if it increments the value. It only retrieves a value; the addition and assignment perform the update.
- Using `"\\n"` when the intention is a real line break. In Python source, `"\n"` is the newline character; `"\\n"` is a backslash followed by the letter `n`.
- Assuming that a hash proves safety or authenticity. It is an integrity comparison tool with a limited claim.
