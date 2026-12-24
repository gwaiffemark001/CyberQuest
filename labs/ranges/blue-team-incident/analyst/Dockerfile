FROM python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
WORKDIR /lab-tools
COPY --chown=65532:65532 network-check.py triage.py /lab-tools/
USER 65532:65532
CMD ["sh", "-c", "while true; do sleep 3600; done"]
