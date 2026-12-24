# CyberQuest real-world analyst workstation

This is an additive practical pack. It does not replace the existing curriculum or claim that container practice is equivalent to a VM.

## Start on Ubuntu or Kali Linux

Install Docker Engine or Podman with Compose support using the distribution's official instructions. Then:

```bash
cd labs/real-world
docker compose build
docker compose run --rm analyst
```

Inside the container:

```bash
cd /evidence/auth-incident
sha256sum -c SHA256SUMS
python3 /opt/cyberquest/analyze_auth_incident.py \
  --auth auth.log --nginx nginx_access.log \
  --output /work/output/CQ-IR-004/report.json
```

The JSON output is a reproducible summary, not a final incident conclusion. Read the workflow guide and write a human-reviewed report.

The workstation uses actual Debian GNU/Linux packages: Bash, GNU coreutils, findutils, GNU grep, GNU Awk, sed, jq, Nmap, tcpdump, TShark, iproute2, DNS utilities, OpenSSH client, file, binutils, strace, lsof and Python 3. Tool versions are whatever the pinned Debian release repositories supply at image build time; record them in the report.

The container is non-root, read-only except temporary/work output, has dropped Linux capabilities, no-new-privileges, resource limits, no Docker socket, no published ports and one internal-only network. It is still a shared-kernel container, not a VM. Do not use it for kernel exploitation or unknown malware.
