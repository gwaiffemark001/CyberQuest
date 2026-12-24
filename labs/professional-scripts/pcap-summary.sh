#!/usr/bin/env bash
set -Eeuo pipefail
if [[ $# -lt 1 || $# -gt 2 ]]; then printf 'Usage: %s PCAP_FILE [OUTPUT_DIRECTORY]\n' "$0" >&2; exit 64; fi
pcap=$1 output_dir=${2:-/tmp/reports/IR-2026-014}
[[ -f "$pcap" && -r "$pcap" ]] || { printf 'Readable PCAP required: %s\n' "$pcap" >&2; exit 66; }
command -v tshark >/dev/null || { printf 'Install tshark in the analyst workstation.\n' >&2; exit 69; }
mkdir -p -- "$output_dir"
tshark -r "$pcap" -q -z io,phs | tee "$output_dir/protocol-hierarchy.txt"
tshark -r "$pcap" -Y 'dns || http' -T fields -E header=y -E separator=$'\t' -E quote=d -e frame.time_utc -e ip.src -e ip.dst -e dns.qry.name -e http.request.method -e http.request.uri -e http.response.code | tee "$output_dir/pcap-dns-http.tsv"
