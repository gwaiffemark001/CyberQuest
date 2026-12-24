FROM debian:bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    bash ca-certificates coreutils findutils grep gawk sed jq less file \
    procps iproute2 iputils-ping dnsutils curl wget openssh-client \
    nmap tcpdump tshark binutils strace lsof python3 python3-venv \
    && rm -rf /var/lib/apt/lists/*
RUN useradd --create-home --uid 10001 --shell /bin/bash analyst \
    && mkdir -p /evidence /work/output /opt/cyberquest \
    && chown -R analyst:analyst /work
WORKDIR /work
USER analyst
ENV HOME=/home/analyst
CMD ["bash", "--noprofile", "--norc"]
