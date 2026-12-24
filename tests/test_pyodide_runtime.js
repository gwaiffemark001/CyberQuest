const assert = require("node:assert/strict");
const path = require("node:path");
const { loadPyodide } = require("pyodide");

async function main() {
  const indexURL = `${path.dirname(require.resolve("pyodide"))}${path.sep}`;
  const pyodide = await loadPyodide({
    indexURL,
    jsglobals: Object.create(null),
    packages: []
  });
  const stdout = [];
  const input = ["fictional learner"];
  pyodide.FS.mkdirTree("/workspace");
  pyodide.FS.chdir("/workspace");
  pyodide.setStdout({ batched: (line) => stdout.push(line) });
  pyodide.setStdin({ stdin: () => input.shift() ?? null, isatty: false, autoEOF: true });

  await pyodide.runPythonAsync(`
from pathlib import Path
name = input("Name: ")
Path("practice.txt").write_text(f"Hello, {name}", encoding="utf-8")
print("pyodide-runtime-ok")
print(Path("practice.txt").read_text(encoding="utf-8"))
`);
  assert.equal(pyodide.FS.readFile("/workspace/practice.txt", { encoding: "utf8" }), "Hello, fictional learner");
  const capturedOutput = stdout.join("\n");
  assert.ok(capturedOutput.includes("pyodide-runtime-ok"));
  assert.ok(capturedOutput.includes("Hello, fictional learner"));

  let hostGlobalAvailable = true;
  try {
    await pyodide.runPythonAsync("from js import fetch");
  } catch {
    hostGlobalAvailable = false;
  }
  assert.equal(hostGlobalAvailable, false, "The Pyodide worker must not expose JavaScript globals to learner code");
  console.log("Pyodide runtime checks passed: Python 3 execution, stdin/stdout, virtual files and hidden host globals.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
