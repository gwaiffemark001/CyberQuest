from urllib.error import URLError
from urllib.request import urlopen


TARGETS = (
    ("dashboard", "http://dashboard:8080/healthz"),
    ("events", "http://events:9001/events"),
)

for name, url in TARGETS:
    try:
        with urlopen(url, timeout=2) as response:
            print(f"{name}: reachable at {url.split('/')[2]}")
    except (OSError, URLError) as error:
        print(f"{name}: not reachable ({type(error).__name__})")
