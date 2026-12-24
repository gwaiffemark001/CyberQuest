#!/usr/bin/env bash
set -Eeuo pipefail
if [[ $# -lt 1 || $# -gt 2 ]]; then
  printf 'Usage: %s AUTH_LOG [OUTPUT_DIRECTORY]\n' "$0" >&2
  exit 64
fi
log_file=$1
output_dir=${2:-/tmp/reports/IR-2026-014}
[[ -f "$log_file" && -r "$log_file" ]] || { printf 'Readable log file required: %s\n' "$log_file" >&2; exit 66; }
mkdir -p -- "$output_dir"
normalized="$output_dir/ssh-auth-normalized.tsv"
summary="$output_dir/ssh-source-summary.txt"
awk '
  /sshd\[[0-9]+\]:/ && /(Failed password|Accepted password|Accepted publickey)/ {
    outcome = ($0 ~ /Failed password/) ? "FAIL" : "ACCEPT"
    account = "unknown"; source = "unknown"
    for (i = 1; i <= NF; i++) {
      if ($i == "for") {
        j = i + 1
        if ($(j) == "invalid" && $(j + 1) == "user") j += 2
        account = $(j)
      }
      if ($i == "from") source = $(i + 1)
    }
    printf "%s %s %s\t%s\t%s\t%s\n", $1, $2, $3, source, account, outcome
  }
' "$log_file" > "$normalized"
{
  printf 'SSH authentication summary\nSource: %s\n\n' "$log_file"
  printf 'Failed events grouped by source:\n'
  awk -F '\t' '$4 == "FAIL" && $2 != "unknown" { count[$2]++ }
    END { for (source in count) printf "%d\t%s\n", count[source], source }' "$normalized" | LC_ALL=C sort -k1,1nr -k2,2
  printf '\nEvents grouped by account and outcome:\n'
  awk -F '\t' '{ key=$3 "\t" $4; count[key]++ }
    END { for (key in count) printf "%d\t%s\n", count[key], key }' "$normalized" | LC_ALL=C sort -k2,2 -k1,1nr
} | tee "$summary"
printf '\nNormalized records: %s\nSummary: %s\n' "$normalized" "$summary"
