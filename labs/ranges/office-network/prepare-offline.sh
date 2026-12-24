#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
docker pull python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
docker compose -f compose.yaml build
docker image save -o cyberquest-office-range-images.tar cyberquest/office-web:1.0 cyberquest/office-records:1.0 cyberquest/office-analyst:1.0
printf '\nOffline image archive created: %s\n' "$(pwd)/cyberquest-office-range-images.tar"
