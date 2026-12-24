"use strict";

importScripts("./vendor/pyodide/pyodide.js");

const OUTPUT_LIMIT = 65536;
const SAMPLE_FILES = [
  "sample_auth.log",
  "training_events.csv",
  "practice_assets.json",
  "sample_iocs.txt",
  "sample_evidence.txt"
];

let pyodide;
let runtimePromise;
let activeRunId = 0;
let inputLines = [];
let outputLength = 0;
let outputTruncated = false;

function emitOutput(type, text) {
  if (activeRunId === 0 || !text) return;
  const remaining = OUTPUT_LIMIT - outputLength;
  if (remaining > 0) {
    const boundedText = text.slice(0, remaining);
    outputLength += boundedText.length;
    self.postMessage({ type, runId: activeRunId, text: boundedText });
  }
  if (text.length > remaining && !outputTruncated) {
    outputTruncated = true;
    self.postMessage({ type: "output-limit", runId: activeRunId });
  }
}

async function initializeRuntime() {
  if (!runtimePromise) {
    self.postMessage({ type: "loading" });
    runtimePromise = (async () => {
      const indexURL = new URL("./vendor/pyodide/", self.location.href).href;
      pyodide = await loadPyodide({
        indexURL,
        jsglobals: Object.create(null),
        packages: []
      });

      pyodide.FS.mkdirTree("/workspace/lab_output");
      for (const filename of SAMPLE_FILES) {
        const url = new URL(`./labs/python/${filename}`, self.location.href);
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Could not load local practice file: ${filename}.`);
        pyodide.FS.writeFile(`/workspace/${filename}`, await response.text());
      }
      pyodide.runPython("import os; os.chdir('/workspace')");
      self.postMessage({ type: "ready" });
      return pyodide;
    })();
  }
  return runtimePromise;
}

async function runPython(message) {
  activeRunId = message.runId;
  inputLines = message.stdin.split(/\r?\n/);
  outputLength = 0;
  outputTruncated = false;
  await initializeRuntime();

  pyodide.setStdin({
    stdin: () => inputLines.length ? inputLines.shift() : null,
    isatty: false,
    autoEOF: true
  });
  pyodide.setStdout({
    batched: (text) => emitOutput("stdout", `${text}\n`),
    isatty: false
  });
  pyodide.setStderr({
    batched: (text) => emitOutput("stderr", `${text}\n`),
    isatty: false
  });

  try {
    const result = await pyodide.runPythonAsync(message.code);
    if (result && typeof result.destroy === "function") result.destroy();
    self.postMessage({ type: "finished", runId: activeRunId });
  } catch (error) {
    emitOutput("stderr", `${error.message || String(error)}\n`);
    self.postMessage({ type: "finished", runId: activeRunId, failed: true });
  } finally {
    activeRunId = 0;
    inputLines = [];
  }
}

self.addEventListener("message", (event) => {
  const message = event.data;
  if (message?.type !== "run" || typeof message.code !== "string" || typeof message.stdin !== "string") return;
  void runPython(message).catch((error) => {
    self.postMessage({ type: "error", runId: message.runId, text: error.message || String(error) });
  });
});

void initializeRuntime().catch((error) => {
  self.postMessage({ type: "error", phase: "load", text: error.message || String(error) });
});
