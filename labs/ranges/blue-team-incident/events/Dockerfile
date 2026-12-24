FROM python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
WORKDIR /app
COPY --chown=65532:65532 server.py events.json /app/
USER 65532:65532
EXPOSE 9001
CMD ["python", "-B", "/app/server.py"]
