#!/usr/bin/env bash
set -Eeuo pipefail
if [[ $# -lt 1 || $# -gt 2 ]]; then printf 'Usage: %s NGINX_ACCESS_LOG [OUTPUT_DIRECTORY]\n' "$0" >&2; exit 64; fi
log_file=$1
output_dir=${2:-/tmp/reports/IR-2026-014}
[[ -f "$log_file" && -r "$log_file" ]] || { printf 'Readable log file required: %s\n' "$log_file" >&2; exit 66; }
mkdir -p -- "$output_dir"
summary="$output_dir/nginx-summary.txt"
awk '
  # Nginx combined format for this fixture; confirm log_format before reuse.
  NF >= 9 { total++; status=$9; by_status[status]++; by_source_status[$1 SUBSEP status]++ }
  END {
    printf "Requests parsed: %d\n\nStatus counts:\n", total
    for (status in by_status) printf "%d\t%s\n", by_status[status], status
    printf "\nSource/status counts:\n"
    for (key in by_source_status) { split(key, fields, SUBSEP); printf "%d\t%s\t%s\n", by_source_status[key], fields[1], fields[2] }
  }
' "$log_file" > "$summary"
cat "$summary"
