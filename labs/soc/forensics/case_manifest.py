#!/usr/bin/env python3
"""Create and verify read-only SHA-256 inventories of CyberQuest evidence folders."""
from __future__ import annotations

import argparse
import csv
import hashlib
import os
import stat
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

CHUNK_SIZE = 1024 * 1024
FIELDS = ("path", "size", "mtime_utc", "sha256")


class ManifestError(ValueError):
    """Raised when an evidence inventory cannot be created or verified safely."""


def _is_relative_to(path: Path, parent: Path) -> bool:
    try:
        path.relative_to(parent)
        return True
    except ValueError:
        return False


def _reject_symlink_components(root: Path, candidate: Path) -> None:
    relative = candidate.relative_to(root)
    current = root
    for part in relative.parts:
        current = current / part
        try:
            info = current.lstat()
        except FileNotFoundError as error:
            raise ManifestError(f"Evidence path disappeared: {candidate}") from error
        if stat.S_ISLNK(info.st_mode):
            raise ManifestError(f"Symlinks are not permitted in evidence paths: {candidate}")


def iter_evidence_files(root: Path) -> Iterator[Path]:
    """Yield regular files below root without following symbolic links."""
    root = root.resolve(strict=True)
    if not root.is_dir():
        raise ManifestError(f"Evidence source is not a directory: {root}")

    for directory, dirnames, filenames in os.walk(root, topdown=True, followlinks=False):
        directory_path = Path(directory)
        kept_dirs = []
        for name in sorted(dirnames):
            child = directory_path / name
            try:
                info = child.lstat()
            except FileNotFoundError as error:
                raise ManifestError(f"Evidence changed during inventory: {child}") from error
            if stat.S_ISDIR(info.st_mode) and not stat.S_ISLNK(info.st_mode):
                kept_dirs.append(name)
        dirnames[:] = kept_dirs

        for name in sorted(filenames):
            candidate = directory_path / name
            try:
                info = candidate.lstat()
            except FileNotFoundError as error:
                raise ManifestError(f"Evidence changed during inventory: {candidate}") from error
            if stat.S_ISREG(info.st_mode):
                _reject_symlink_components(root, candidate)
                yield candidate


def hash_regular_file(path: Path) -> tuple[str, os.stat_result]:
    """Hash a regular file and reject symlinks or changes during reading."""
    try:
        before = path.lstat()
    except OSError as error:
        raise ManifestError(f"Cannot inspect evidence file {path}: {error}") from error
    if not stat.S_ISREG(before.st_mode) or stat.S_ISLNK(before.st_mode):
        raise ManifestError(f"Evidence path is not a regular file: {path}")

    flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    try:
        file_descriptor = os.open(path, flags)
    except OSError as error:
        raise ManifestError(f"Cannot open evidence file without following links: {path}: {error}") from error

    digest = hashlib.sha256()
    try:
        with os.fdopen(file_descriptor, "rb") as stream:
            opened = os.fstat(stream.fileno())
            if not stat.S_ISREG(opened.st_mode):
                raise ManifestError(f"Opened evidence object is not a regular file: {path}")
            while chunk := stream.read(CHUNK_SIZE):
                digest.update(chunk)
            after_read = os.fstat(stream.fileno())
    except OSError as error:
        raise ManifestError(f"Cannot read evidence file {path}: {error}") from error

    try:
        after_path = path.lstat()
    except OSError as error:
        raise ManifestError(f"Evidence file disappeared while hashing: {path}") from error

    before_identity = (before.st_dev, before.st_ino, before.st_size, before.st_mtime_ns)
    opened_identity = (opened.st_dev, opened.st_ino, opened.st_size, opened.st_mtime_ns)
    after_identity = (after_read.st_dev, after_read.st_ino, after_read.st_size, after_read.st_mtime_ns)
    path_identity = (after_path.st_dev, after_path.st_ino, after_path.st_size, after_path.st_mtime_ns)
    if not (before_identity == opened_identity == after_identity == path_identity):
        raise ManifestError(f"Evidence file changed while being hashed: {path}")

    return digest.hexdigest(), after_read


def _utc_mtime(timestamp: float) -> str:
    return datetime.fromtimestamp(timestamp, timezone.utc).isoformat()


def create_manifest(evidence_dir: Path, output: Path) -> int:
    root = evidence_dir.resolve(strict=True)
    if not root.is_dir():
        raise ManifestError(f"Evidence source is not a directory: {root}")

    output = output.resolve(strict=False)
    if output == root or _is_relative_to(output, root):
        raise ManifestError("Store the manifest outside the evidence directory.")

    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_name(output.name + ".tmp")
    count = 0
    try:
        with temporary.open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=FIELDS)
            writer.writeheader()
            for path in iter_evidence_files(root):
                digest, info = hash_regular_file(path)
                writer.writerow(
                    {
                        "path": path.relative_to(root).as_posix(),
                        "size": info.st_size,
                        "mtime_utc": _utc_mtime(info.st_mtime),
                        "sha256": digest,
                    }
                )
                count += 1
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, output)
    except Exception:
        temporary.unlink(missing_ok=True)
        raise
    return count


def verify_manifest(evidence_dir: Path, manifest_path: Path) -> tuple[int, list[str]]:
    root = evidence_dir.resolve(strict=True)
    if not root.is_dir():
        raise ManifestError(f"Evidence source is not a directory: {root}")

    manifest_path = manifest_path.resolve(strict=True)
    if _is_relative_to(manifest_path, root):
        raise ManifestError("The manifest must be stored outside the evidence directory.")

    errors: list[str] = []
    expected_paths: set[str] = set()
    checked = 0

    try:
        stream = manifest_path.open("r", encoding="utf-8", newline="")
    except OSError as error:
        raise ManifestError(f"Cannot open manifest {manifest_path}: {error}") from error

    with stream:
        reader = csv.DictReader(stream)
        if tuple(reader.fieldnames or ()) != FIELDS:
            raise ManifestError("Manifest columns do not match the expected schema.")

        for line_number, row in enumerate(reader, start=2):
            relative_text = row.get("path", "")
            relative = Path(relative_text)
            if not relative_text or relative.is_absolute() or ".." in relative.parts:
                errors.append(f"Unsafe relative path on manifest row {line_number}: {relative_text!r}")
                continue
            normalized = relative.as_posix()
            if normalized in expected_paths:
                errors.append(f"Duplicate manifest path: {normalized}")
                continue
            expected_paths.add(normalized)

            path = root / relative
            try:
                _reject_symlink_components(root, path)
                digest, info = hash_regular_file(path)
                checked += 1
            except (OSError, ManifestError) as error:
                if (
                    isinstance(error, FileNotFoundError)
                    or isinstance(error.__cause__, FileNotFoundError)
                ):
                    continue
                errors.append(f"{normalized}: {error}")
                continue

            try:
                expected_size = int(row.get("size", ""))
            except ValueError:
                errors.append(f"Invalid size in manifest for {normalized}")
                continue

            if info.st_size != expected_size:
                errors.append(f"Size mismatch: {normalized}")
            if digest.lower() != row.get("sha256", "").lower():
                errors.append(f"SHA-256 mismatch: {normalized}")

    actual_paths = {
        path.relative_to(root).as_posix()
        for path in iter_evidence_files(root)
    }
    for added in sorted(actual_paths - expected_paths):
        errors.append(f"Unlisted evidence file: {added}")
    for missing in sorted(expected_paths - actual_paths):
        if not any(error.startswith(missing + ":") for error in errors):
            errors.append(f"Missing evidence file: {missing}")

    return checked, errors


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Create or verify a SHA-256 inventory of a CyberQuest evidence folder."
    )
    commands = parser.add_subparsers(dest="command", required=True)

    create = commands.add_parser("create", help="Create a manifest outside the evidence folder.")
    create.add_argument("evidence_dir", type=Path)
    create.add_argument("--output", required=True, type=Path)

    verify = commands.add_parser("verify", help="Verify evidence against an existing manifest.")
    verify.add_argument("evidence_dir", type=Path)
    verify.add_argument("--manifest", required=True, type=Path)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        if args.command == "create":
            count = create_manifest(args.evidence_dir, args.output)
            print(f"Manifest created: {args.output} ({count} files)")
            return 0

        checked, errors = verify_manifest(args.evidence_dir, args.manifest)
        if errors:
            for error in errors:
                print(f"FAIL: {error}", file=sys.stderr)
            print(f"Verification failed: {checked} files checked, {len(errors)} issue(s).")
            return 1
        print(f"Verification passed: {checked} files checked.")
        return 0
    except (OSError, ManifestError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
