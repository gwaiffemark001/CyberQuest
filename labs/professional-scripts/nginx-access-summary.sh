#!/usr/bin/env bash
set -Eeuo pipefail
if [[ $# -lt 1 || $# -gt 2 ]]; then
  printf 'Usage: %s NGINX_ACCESS_LOG [OUTPUT_DIRECTORY]\n' "$0" >&2
  exit 64
fi
log_file=$1
output_dir=${2:-${TMPDIR:-/tmp}/reports/IR-2026-014}
[[ -f "$log_file" && -r "$log_file" ]] || {
  printf 'Readable log file required: %s\n' "$log_file" >&2
  exit 66
}
mkdir -p -- "$output_dir"
summary="$output_dir/nginx-summary.txt"

awk '
  {
    source = $1
    # Nginx combined format has spaces inside both [time] and "request".
    # Parse response status after the closing request quote rather than
    # relying on unstable whitespace field numbers.
    timestamp_end = index($0, "] \"")
    if (!timestamp_end) next
    request = substr($0, timestamp_end + 3)
    request_end = index(request, "\" ")
    if (!request_end) next
    request_line = substr(request, 1, request_end - 1)
    split(request_line, request_fields, " ")
    response_fields_text = substr(request, request_end + 2)
    split(response_fields_text, response_fields, " ")
    status = response_fields[1]
    if (status !~ /^[0-9][0-9][0-9]$/) next
    total++
    by_status[status]++
    by_source_status[source SUBSEP status]++
    by_source_path[source SUBSEP request_fields[2] SUBSEP status]++
  }
  END {
    printf "Requests parsed: %d\n\nStatus counts:\n", total
    for (status in by_status) printf "%d\t%s\n", by_status[status], status
    printf "\nSource/status counts:\n"
    for (key in by_source_status) {
      split(key, fields, SUBSEP)
      printf "%d\t%s\t%s\n", by_source_status[key], fields[1], fields[2]
    }
    printf "\nSource/path/status counts:\n"
    for (key in by_source_path) {
      split(key, fields, SUBSEP)
      printf "%d\t%s\t%s\t%s\n", by_source_path[key], fields[1], fields[2], fields[3]
    }
  }
' "$log_file" > "$summary"
cat "$summary"
printf '\nReport: %s\n' "$summary"
