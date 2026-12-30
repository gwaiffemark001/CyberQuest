# Python event-normalisation practical

This directory contains a standard-library-only command-line utility and a synthetic JSON Lines event file. It reads local files only and makes no network requests.

## Run the practical

From the CyberQuest repository root:

~~~bash
python3 labs/python/event_normalizer.py \
  --input labs/python/synthetic-events.jsonl \
  --output evidence/CQ-PYTHON-001/sanitised-events.jsonl \
  --summary evidence/CQ-PYTHON-001/summary.json \
  --errors evidence/CQ-PYTHON-001/errors.jsonl
~~~

The utility:
- reads one JSON object per input line;
- redacts values whose key names contain password, token, authorization, cookie, secret, api_key or private_key;
- converts timezone-aware ISO 8601 timestamps to UTC;
- does not assume a timezone for naive timestamps;
- writes a sanitised JSONL file;
- records event-type counts, malformed-record count and SHA-256 digests;
- writes parse errors without echoing the source record;
- returns exit code 1 when malformed lines were found, 2 for an input/output error and 0 when processing completed without malformed lines.

Expected sample outcome: three events processed, zero malformed records. The first timestamp is converted from +03:00 to UTC. Password, authorization and cookie fields are replaced with [REDACTED]. The output and summary are private files because the program applies an owner-only umask.

## Explore the source

~~~bash
sed -n '1,260p' labs/python/event_normalizer.py
python3 labs/python/event_normalizer.py --help
~~~

Modify only a copy of the sample. Try:
- a line with no timestamp;
- a timezone-free timestamp;
- a malformed JSON line;
- a nested secret field;
- an additional event_type value.

Record what changes in the output and summary. Do not add a real password, API token, customer identifier or private log to the sample.

## Run automated tests

~~~bash
python3 -m unittest tests.test_event_normalizer -v
~~~

The repository-wide suite also discovers this test through unittest discovery.
