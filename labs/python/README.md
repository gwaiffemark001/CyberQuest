# Python security-library and event-processing lab

The runnable utility in event_normalizer.py reads local JSON Lines event records, redacts credential-like fields, converts timezone-aware timestamps and produces a hashed processing summary.

## Run

From the CyberQuest repository root:

~~~bash
python3 labs/python/event_normalizer.py \
  --input labs/python/synthetic-events.jsonl \
  --output evidence/CQ-PYTHON-001/sanitised-events.jsonl \
  --summary evidence/CQ-PYTHON-001/summary.json \
  --errors evidence/CQ-PYTHON-001/errors.jsonl
~~~

Expected: three events processed and zero malformed records. The +03:00 timestamp is converted to UTC. Password, authorization and cookie values are replaced with [REDACTED].

## Test

~~~bash
python3 -m unittest discover -s tests -p 'test_event_normalizer.py' -v
~~~

All tests should pass. The utility is standard-library-only, makes no network requests and must not be treated as a production SIEM parser.
