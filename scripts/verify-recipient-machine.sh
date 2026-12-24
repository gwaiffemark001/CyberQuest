#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

runtime=""
build_desktop=0
run_browser=0
while (($#)); do
  case "$1" in
    --runtime)
      [[ $# -ge 2 ]] || { echo "--runtime requires docker or podman" >&2; exit 2; }
      runtime="$2"
      shift 2
      ;;
    --desktop)
      build_desktop=1
      shift
      ;;
    --browser)
      run_browser=1
      shift
      ;;
    --help|-h)
      cat <<'USAGE'
CyberQuest clean-recipient verification helper

Usage:
  bash scripts/verify-recipient-machine.sh
  bash scripts/verify-recipient-machine.sh --runtime podman
  bash scripts/verify-recipient-machine.sh --runtime docker --desktop
  bash scripts/verify-recipient-machine.sh --browser

Default:
  - Checks Linux/amd64 and required host tools.
  - Installs the exact npm lockfile dependencies with npm ci.
  - Runs JS syntax, Python compilation, shell syntax and the full test suite.
  - Builds the offline desktop frontend and validates the asset allow-list.

Optional:
  --runtime docker|podman  Validate both Compose manifests and build all range images.
  --desktop                Build the Linux .deb using the installed Tauri/Rust toolchain.
  --browser                Run Playwright tests (browser binaries must already be installed).

This script does not install OS packages, enable services, change permissions,
create VMs, modify firewall settings, add the user to docker, or start long-lived ranges.
Windows/AD VM creation is documented separately in labs/windows-ad/README.md.
USAGE
      exit 0
      ;;
    *)
      printf 'Unknown argument: %s\n' "$1" >&2
      exit 2
      ;;
  esac
done

if [[ "$(uname -s)" != "Linux" ]]; then
  echo "This verification helper targets a Linux recipient machine." >&2
  exit 2
fi
if [[ "$(uname -m)" != "x86_64" ]]; then
  printf 'This build is currently pinned for linux/amd64; detected %s. Do not claim architecture support.\n' "$(uname -m)" >&2
  exit 2
fi

for tool in git node npm python3 bash; do
  command -v "$tool" >/dev/null 2>&1 || {
    printf 'Missing required program: %s\n' "$tool" >&2
    exit 127
  }
done

printf '\n[1/7] Host information\n'
cat /etc/os-release | sed -n '1,8p'
printf 'Architecture: %s\n' "$(uname -m)"
node --version
npm --version
python3 --version
bash --version | head -n 1

printf '\n[2/7] Exact JavaScript dependencies\n'
npm ci

printf '\n[3/7] JavaScript syntax\n'
npm run check:js

printf '\n[4/7] Python syntax\n'
npm run check:python

printf '\n[5/7] Shell syntax\n'
npm run check:shell

printf '\n[6/7] Complete project tests\n'
npm test

printf '\n[7/7] Offline desktop frontend assets\n'
npm run build:desktop-assets

if [[ -n "$runtime" ]]; then
  case "$runtime" in
    docker)
      command -v docker >/dev/null 2>&1 || { echo "docker is not installed." >&2; exit 127; }
      docker_endpoint="${DOCKER_HOST:-}"
      if [[ -z "$docker_endpoint" ]]; then
        docker_context="$(docker context show)"
        docker_endpoint="$(docker context inspect "$docker_context" --format '{{(index .Endpoints "docker").Host}}')"
      fi
      case "$docker_endpoint" in
        unix://*|tcp://127.0.0.1:*|tcp://localhost:*) ;;
        *)
          printf 'Refusing non-local Docker endpoint: %s\n' "$docker_endpoint" >&2
          exit 2
          ;;
      esac
      docker info >/dev/null
      compose=(docker compose)
      ;;
    podman)
      command -v podman >/dev/null 2>&1 || { echo "podman is not installed." >&2; exit 127; }
      if [[ -n "${CONTAINER_CONNECTION:-}" ]]; then
        echo "Refusing a selected Podman remote connection. Use the local rootless engine." >&2
        exit 2
      fi
      container_host="${CONTAINER_HOST:-}"
      if [[ -n "$container_host" && "$container_host" != unix://* ]]; then
        printf 'Refusing non-local Podman endpoint: %s\n' "$container_host" >&2
        exit 2
      fi
      rootless="$(podman info --format '{{.Host.Security.Rootless}}')"
      [[ "$rootless" == "true" ]] || {
        echo "Podman is not rootless. Stop and configure rootless Podman; do not use sudo." >&2
        exit 2
      }
      compose=(podman compose)
      ;;
    *)
      echo "--runtime must be docker or podman." >&2
      exit 2
      ;;
  esac

  printf '\nCompose manifest validation and immutable workstation image build (%s)\n' "$runtime"
  "${compose[@]}" -f labs/ranges/office-network/compose.yaml config >/dev/null
  "${compose[@]}" -f labs/ranges/blue-team-incident/compose.yaml config --quiet
  "${compose[@]}" -f labs/ranges/office-network/compose.yaml build analyst
  "${compose[@]}" -f labs/ranges/blue-team-incident/compose.yaml build analyst
  printf 'Compose configuration and both analyst image builds completed. Start each range in CyberQuest to validate live isolation and loopback publication.\n'
fi

if ((build_desktop)); then
  printf '\nLinux desktop package build\n'
  npm run tauri:build -- --bundles deb
fi

if ((run_browser)); then
  printf '\nBrowser and accessibility tests\n'
  npm run test:browser
fi

printf '\nRECIPIENT CHECK COMPLETE\n'
printf 'Static/unit tests and requested optional builds completed. This does not replace live range checks, the AD VM workflow, manual browser review, or a clean Tauri install test.\n'
