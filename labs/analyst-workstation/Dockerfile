FROM --platform=linux/amd64 debian:bookworm-20261218-slim@sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b

ARG DEBIAN_FRONTEND=noninteractive
ARG CQ_RANGE=office-network
ARG CQ_DEBIAN_SNAPSHOT=20261218T000000Z

# Digest-pinned Debian Bookworm 12.15 (linux/amd64) plus an immutable APT snapshot.
# The slim base has no CA bundle; APT authenticates the bootstrap packages with Debian's signed repository metadata.
RUN set -eux; \
    rm -f /etc/apt/sources.list /etc/apt/sources.list.d/debian.sources; \
    printf '%s\n' \
      "deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/${CQ_DEBIAN_SNAPSHOT}/ bookworm main" \
      "deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/${CQ_DEBIAN_SNAPSHOT}/ bookworm-updates main" \
      "deb [check-valid-until=no] http://snapshot.debian.org/archive/debian-security/${CQ_DEBIAN_SNAPSHOT}/ bookworm-security main" \
      > /etc/apt/sources.list; \
    echo "wireshark-common wireshark-common/install-setuid boolean false" | debconf-set-selections; \
    apt-get -o Acquire::Check-Valid-Until=false update; \
    apt-get install -y --no-install-recommends ca-certificates; \
    sed -i 's#http://snapshot.debian.org/#https://snapshot.debian.org/#g' /etc/apt/sources.list; \
    apt-get -o Acquire::Check-Valid-Until=false update; \
    apt-get install -y --no-install-recommends \
      bash ca-certificates coreutils findutils grep ripgrep gawk sed mawk \
      git sqlite3 yara util-linux procps psmisc lsof strace binutils \
      iproute2 iputils-ping dnsutils curl wget jq nmap tshark tcpdump \
      file less vim-tiny python3 openssl xxd netcat-openbsd; \
    apt-get clean; \
    rm -rf /var/lib/apt/lists/*; \
    groupadd --gid 65532 cyberquest; \
    useradd --uid 65532 --gid 65532 --no-create-home --home-dir /tmp --shell /bin/bash cyberquest; \
    install -d -m 0755 /usr/share/cyberquest; \
    { \
      printf 'Base image: debian:bookworm-20261218-slim@sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b\n'; \
      printf 'APT snapshot: %s\n' "$CQ_DEBIAN_SNAPSHOT"; \
      printf 'Target platform: linux/amd64\n'; \
      printf 'Installed packages (binary package and exact Debian version):\n'; \
      dpkg-query -W -f='${binary:Package}\t${Version}\n' | sort; \
    } > /usr/share/cyberquest/build-manifest.txt; \
    chmod 0444 /usr/share/cyberquest/build-manifest.txt

WORKDIR /lab
COPY labs/professional-evidence/IR-2026-014/ /lab/evidence/IR-2026-014/
COPY labs/professional-evidence/vulnerability-management/ /lab/evidence/vulnerability-management/
COPY labs/real-world/evidence/auth-incident/ /lab/evidence/CQ-IR-004/
COPY labs/real-world/scripts/analyze_auth_incident.py /lab-tools/analyze-auth-incident.py
COPY labs/professional-scripts/ /lab-tools/
COPY labs/ranges/office-network/analyst/network-check.py /tmp/network-check-office.py
COPY labs/ranges/blue-team-incident/analyst/network-check.py /tmp/network-check-blue.py
COPY labs/ranges/blue-team-incident/analyst/triage.py /lab-tools/triage.py

RUN set -eux; \
    case "$CQ_RANGE" in \
      office-network) cp /tmp/network-check-office.py /lab-tools/network-check.py ;; \
      blue-team-incident) cp /tmp/network-check-blue.py /lab-tools/network-check.py ;; \
      *) echo "Unsupported CQ_RANGE" >&2; exit 64 ;; \
    esac; \
    rm -f /tmp/network-check-office.py /tmp/network-check-blue.py; \
    chmod 0555 /lab-tools/*.sh /lab-tools/*.py; \
    chmod -R a-w /lab/evidence

ENV HOME=/tmp \
    PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin \
    TERM=xterm-256color \
    PYTHONDONTWRITEBYTECODE=1 \
    CQ_ANALYST_RANGE=${CQ_RANGE}

USER 65532:65532
CMD ["/usr/bin/sleep", "infinity"]
