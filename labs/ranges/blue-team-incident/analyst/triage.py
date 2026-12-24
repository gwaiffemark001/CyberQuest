import json
from collections import Counter
from urllib.request import urlopen


EVENTS_URL = "http://events:9001/events"

with urlopen(EVENTS_URL, timeout=3) as response:
    events = json.loads(response.read())

if not isinstance(events, list) or any(not isinstance(event, dict) for event in events):
    raise SystemExit("The fixed synthetic event source returned an invalid data shape.")

failures = [event for event in events if event.get("event_type") == "signin_failure"]
accounts = sorted({str(event.get("username", "unknown")) for event in failures})
sources = Counter(str(event.get("source_ip", "unknown")) for event in failures)

print(f"Events reviewed: {len(events)}")
print(f"Failed sign-ins: {len(failures)}")
print(f"Affected synthetic accounts: {', '.join(accounts) if accounts else 'none'}")
print("Failed sign-ins by source:")
for source, count in sources.most_common():
    print(f"  {source}: {count}")
print("Next: preserve the fixed event data, verify identity-owner reports, then choose a proportionate response.")
