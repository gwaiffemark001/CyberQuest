#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"

# The web/records Alpine base remains digest-pinned. The analyst image currently
# uses debian:bookworm-slim; Docker Compose pulls that base and its APT packages.
docker pull python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
docker compose -f compose.yaml build

archive="$(pwd)/cyberquest-office-range-images.tar"
docker image save -o "$archive" \
  cyberquest/office-web:1.0 \
  cyberquest/office-records:1.0 \
  cyberquest/office-analyst:2.0
sha256sum "$archive" > "$archive.sha256"

printf '\nOffline image archive created: %s\n' "$archive"
printf 'SHA-256 manifest created: %s.sha256\n' "$archive"
printf 'On the offline computer, verify with: sha256sum --check %s.sha256\n' "$archive"
