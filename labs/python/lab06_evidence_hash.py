"""Calculate a SHA-256 digest for a supplied fictional evidence file."""
import hashlib
from pathlib import Path

LAB_DIRECTORY = Path(__file__).resolve().parent
INPUT_FILE = LAB_DIRECTORY / "sample_evidence.txt"


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as evidence_file:
        # Chunked reads avoid loading a large evidence file into memory at once.
        for chunk in iter(lambda: evidence_file.read(4096), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> None:
    if not INPUT_FILE.exists():
        print(f"Evidence sample not found: {INPUT_FILE.name}")
        return
    print(f"File: {INPUT_FILE.name}")
    print(f"SHA-256: {sha256_file(INPUT_FILE)}")
    print("A matching digest is evidence of unchanged contents, not proof that a file is safe.")


if __name__ == "__main__":
    main()
