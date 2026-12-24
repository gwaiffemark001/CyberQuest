FROM debian:bookworm-slim
ARG DEBIAN_FRONTEND=noninteractive
ARG CQ_RANGE=office-network
RUN echo "wireshark-common wireshark-common/install-setuid boolean false" | debconf-set-selections  && apt-get update  && apt-get install -y --no-install-recommends bash ca-certificates coreutils findutils grep ripgrep gawk sed mawk git sqlite3 yara util-linux procps psmisc lsof strace binutils iproute2 iputils-ping dnsutils curl wget jq nmap tshark tcpdump file less vim-tiny python3 openssl xxd netcat-openbsd  && rm -rf /var/lib/apt/lists/*  && groupadd --gid 65532 cyberquest  && useradd --uid 65532 --gid 65532 --no-create-home --home-dir /tmp --shell /bin/bash cyberquest
WORKDIR /lab
COPY labs/professional-evidence/IR-2026-014/ /lab/evidence/IR-2026-014/
COPY labs/professional-evidence/vulnerability-management/ /lab/evidence/vulnerability-management/
COPY labs/real-world/evidence/auth-incident/ /lab/evidence/CQ-IR-004/
COPY labs/real-world/scripts/analyze_auth_incident.py /lab-tools/analyze-auth-incident.py
COPY labs/professional-scripts/ /lab-tools/
COPY labs/ranges/office-network/analyst/network-check.py /tmp/network-check-office.py
COPY labs/ranges/blue-team-incident/analyst/network-check.py /tmp/network-check-blue.py
COPY labs/ranges/blue-team-incident/analyst/triage.py /lab-tools/triage.py
RUN case "$CQ_RANGE" in office-network) cp /tmp/network-check-office.py /lab-tools/network-check.py ;; blue-team-incident) cp /tmp/network-check-blue.py /lab-tools/network-check.py ;; *) echo "Unsupported CQ_RANGE" >&2; exit 64 ;; esac  && rm -f /tmp/network-check-office.py /tmp/network-check-blue.py  && chmod 0555 /lab-tools/*.sh /lab-tools/*.py  && chmod -R a-w /lab/evidence
ENV HOME=/tmp PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin TERM=xterm-256color PYTHONDONTWRITEBYTECODE=1 CQ_ANALYST_RANGE=$CQ_RANGE
USER 65532:65532
CMD ["/usr/bin/sleep","infinity"]
