# Real-world Linux workstation pack

The new `labs/real-world/` pack provides genuine command-line practice in a disposable Debian workstation. It is deliberately separate from the browser command simulator.

Start with [the lab README](labs/real-world/README.md), then follow [the SSH authentication investigation](labs/real-world/workflows/auth-incident.md).

## What is genuine

The workstation image installs distribution packages for Bash, GNU coreutils, findutils, GNU grep, GNU Awk, sed, jq, Nmap, tcpdump, TShark, iproute2, DNS utilities, OpenSSH client, file, binutils, strace, lsof and Python 3. Commands execute in the container's actual Linux userland. Their behavior is not reimplemented in JavaScript.

## First case: CQ-IR-004

The case includes synthetic OpenSSH authentication messages, Nginx access records and host inventory. It teaches evidence hashing, event counts, source/account aggregation, log-format limitations, correlation, uncertainty and professional reporting. The supplied Python parser is tested and writes a JSON derivative without altering original evidence.

## Security boundary

This is a non-root container with dropped capabilities, no-new-privileges, resource limits, read-only evidence, no host Docker socket, no published ports and an internal-only network. Containers share the host kernel; this pack is not a substitute for a disposable VM for kernel exploits, malware or Windows/Active Directory labs.

## Tests

The root `npm test` command now also runs the Python parser tests under `labs/real-world/tests`. Docker/Podman image builds and runtime isolation tests must still be run on the learner's machine.
