#!/usr/bin/env bash
set -Eeuo pipefail
output_dir=${1:-/tmp/reports/office-network}
mkdir -p -- "$output_dir"
command -v nmap >/dev/null || { printf 'Nmap is not installed.\n' >&2; exit 69; }
for target in web records; do
  getent ahostsv4 "$target" >/dev/null || { printf 'In-range alias did not resolve: %s\n' "$target" >&2; exit 69; }
  nmap -n -Pn -sT -sV --version-light --reason -p 22,80,443,8080,9000 --max-retries 1 --host-timeout 15s -oN "$output_dir/$target.nmap" "$target"
done
printf 'Results: %s\n' "$output_dir"
