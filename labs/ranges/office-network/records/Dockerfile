FROM python:3.12-alpine@sha256:3ed2b2d6f92e4b4fce1ae0ea0e6759f05799626387ec288962e947565ab7d3dc
WORKDIR /app
COPY server.py /app/server.py
ENV PYTHONDONTWRITEBYTECODE=1
USER 65532:65532
EXPOSE 9000
CMD ["python", "/app/server.py"]
