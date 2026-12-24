#!/usr/bin/env bash
set -Eeuo pipefail

if [[ $# -ne 3 ]]; then
  printf 'Usage: %s {create|verify} EVIDENCE_DIRECTORY MANIFEST_PATH\n' "$0" >&2
  exit 64
fi

action=$1
evidence_dir=$2
manifest=$3

[[ -d "$evidence_dir" ]] || {
  printf 'Evidence directory not found: %s\n' "$evidence_dir" >&2
  exit 66
}
[[ ! -L "$manifest" ]] || {
  printf 'Refusing a symbolic-link manifest path: %s\n' "$manifest" >&2
  exit 64
}

evidence_real=$(cd -- "$evidence_dir" && pwd -P)
manifest_real=$(realpath -m -- "$manifest") || {
  printf 'Could not resolve manifest path: %s\n' "$manifest" >&2
  exit 64
}

case "$manifest_real" in
  "$evidence_real"|"$evidence_real"/*)
    printf 'Manifest must be outside the evidence source directory.\n' >&2
    exit 64
    ;;
esac

manifest_dir_real=$(dirname -- "$manifest_real")

case "$action" in
  create)
    mkdir -p -- "$manifest_dir_real"
    (cd -- "$evidence_real" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum) > "$manifest_real"
    printf 'Created manifest outside evidence: %s\n' "$manifest_real"
    ;;
  verify)
    [[ -f "$manifest_real" ]] || {
      printf 'Manifest not found: %s\n' "$manifest_real" >&2
      exit 66
    }
    (cd -- "$evidence_real" && sha256sum --check --strict "$manifest_real")
    ;;
  *)
    printf 'Action must be create or verify.\n' >&2
    exit 64
    ;;
esac
