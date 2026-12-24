# Acceptance tests for the real-world analyst workstation

Run from `labs/real-world`.

1. Build the analyst image with Compose.
2. Confirm the container runs as UID 10001, not root: `id`.
3. Confirm real tool paths and versions: `bash --version`, `find --version`, `grep --version`, `awk --version` (GNU Awk), `jq --version`, `nmap --version`, `tshark --version`, `sha256sum --version`.
4. Confirm evidence is read-only: attempt to create a file under `/evidence`; it must fail.
5. Confirm output is writable: create and remove a test file under `/work/output`.
6. Confirm no Docker socket is mounted: `test ! -S /var/run/docker.sock`.
7. Confirm the container has no external network route. The Compose network must be declared `internal: true`; do not rely only on a ping failure.
8. Verify `sha256sum -c SHA256SUMS` succeeds.
9. Run every workflow command and compare counts to a human-reviewed expected result.
10. Stop the lab and verify the container is removed by `docker compose down`.

Do not claim isolation is proven by static YAML inspection alone. Run negative boundary tests on the actual host and engine. A container shares the host kernel and is not a VM.
