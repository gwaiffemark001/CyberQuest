# Additional real Bash investigation case

This beginner case uses CyberQuest's existing shared analyst workstation. It does not create a second container engine or duplicate the range topology.

Start the Office Network range using the application's Labs & practice controls. From the repository root, enter the already-running analyst workstation:

```bash
docker compose -f labs/ranges/office-network/compose.yaml exec analyst bash
```

For a compatible Podman Compose provider, use `podman compose` with the same manifest.

Inside the workstation:

```bash
cd /lab/evidence/CQ-IR-004
sha256sum -c SHA256SUMS
python3 /lab-tools/analyze-auth-incident.py --auth auth.log --nginx nginx_access.log --output /tmp/reports/CQ-IR-004/report.json
```

The case uses synthetic OpenSSH authentication messages, Nginx access records and a fictional host inventory. Its workflow teaches evidence preservation, checksum verification, GNU Awk aggregation, grep, sort, uniq, jq and a reproducible Python summary.

## Evidence standard

- Preserve supplied evidence unchanged.
- Write output to /tmp/reports, not the source directory.
- Record commands, tool versions and UTC collection time.
- Separate observed facts, inferences and unknowns.
- A failed login is not proof of compromise; an IP address does not identify a person.
- The OpenSSH syslog timestamps omit year and timezone. Case metadata supplies context; production investigations must verify the source clock and timezone.

The shared workstation is a container, not a VM. It shares the host kernel and is not intended for kernel exploitation, unknown malware or Windows/Active Directory work. See labs/analyst-workstation/README.md and labs/PROFESSIONAL_REAL_WORLD_LABS.md.
