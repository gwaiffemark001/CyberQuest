#!/usr/bin/env bash
set -Eeuo pipefail
if [[ $# -ne 3 ]]; then printf 'Usage: %s {create|verify} EVIDENCE_DIRECTORY MANIFEST_PATH\n' "$0" >&2; exit 64; fi
action=$1 evidence_dir=$2 manifest=$3
[[ -d "$evidence_dir" ]] || { printf 'Evidence directory not found: %s\n' "$evidence_dir" >&2; exit 66; }
case "$action" in
  create)
    mkdir -p -- "$(dirname -- "$manifest")"
    (cd -- "$evidence_dir" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum) > "$manifest"
    printf 'Created manifest outside evidence: %s\n' "$manifest"
    ;;
  verify)
    [[ -f "$manifest" ]] || { printf 'Manifest not found: %s\n' "$manifest" >&2; exit 66; }
    (cd -- "$evidence_dir" && sha256sum --check --strict "$manifest")
    ;;
  *) printf 'Action must be create or verify.\n' >&2; exit 64 ;;
esac
