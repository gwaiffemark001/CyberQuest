"""Solution: calculate SHA-256 in bounded-size chunks."""
import hashlib
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent.parent


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as evidence_file:
        for chunk in iter(lambda: evidence_file.read(4096), b""):
            digest.update(chunk)
    return digest.hexdigest()


if __name__ == "__main__":
    path = LAB_DIRECTORY / "sample_evidence.txt"
    print(f"File: {path.name}")
    print(f"SHA-256: {sha256_file(path)}")
