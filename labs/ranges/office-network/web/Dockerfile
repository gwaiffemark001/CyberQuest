FROM python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
WORKDIR /app
COPY app.py /app/app.py
COPY healthcheck.py /app/healthcheck.py
COPY fixtures /app/fixtures
ENV PYTHONDONTWRITEBYTECODE=1 CQ_LAB_CONTAINER=1 CQ_LAB_PORT=8080
USER 65532:65532
EXPOSE 8080
CMD ["python", "/app/app.py"]
