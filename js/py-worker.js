/*
 * Runs Python in the background (a "Web Worker"), using Pyodide: real Python
 * compiled to run inside the browser. Because it runs in the background, a program
 * that never ends can't freeze the page: the app simply stops this worker.
 *
 * Messages in:   { type: "run", code, input: ["line", ...] }
 * Messages out:  { type: "status", text }  loading progress
 *                { type: "ready" }
 *                { type: "out", text }      a line printed by the program
 *                { type: "err", text }      an error message
 *                { type: "done", ok, ms }   finished (ok = no error)
 */
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

// Python helper code: runs the learner's program as "main.py" and shows
// friendly tracebacks that hide the helper's own lines.
const SETUP = `
import builtins, sys, traceback

_lines = []

def _input(prompt=""):
    print(prompt, end="")
    if not _lines:
        print()
        raise EOFError("input() needs an answer: type it in the Input box, one answer per line")
    value = _lines.pop(0)
    print(value)
    return value

builtins.input = _input

def _run(src, lines):
    global _lines
    _lines = list(lines)
    namespace = {"__name__": "__main__"}
    try:
        exec(compile(src, "main.py", "exec"), namespace)
    except SystemExit:
        pass
    except BaseException as e:
        tb = e.__traceback__.tb_next if e.__traceback__ else None
        sys.stderr.write("".join(traceback.format_exception(type(e), e, tb)))
        return False
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
    return True
`;

let pyodide = null;

async function load() {
  postMessage({ type: "status", text: "Downloading Python…" });
  importScripts(PYODIDE_URL + "pyodide.js");
  pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
  pyodide.setStdout({ batched: (text) => postMessage({ type: "out", text }) });
  pyodide.setStderr({ batched: (text) => postMessage({ type: "err", text }) });
  pyodide.runPython(SETUP);
  postMessage({ type: "ready" });
}
const loading = load().catch((e) => {
  postMessage({ type: "status", text: "" });
  postMessage({ type: "err", text: "Python could not be downloaded. Check your internet connection and try again." });
  postMessage({ type: "done", ok: false, failed: true, detail: String(e) });
  throw e;
});

onmessage = async (e) => {
  if (e.data.type !== "run") return;
  try {
    await loading;
  } catch {
    return;
  }
  // download libraries the code imports, like numpy, pandas or scikit-learn
  try {
    await pyodide.loadPackagesFromImports(e.data.code, {
      messageCallback: (msg) => { if (/^Loading /.test(msg)) postMessage({ type: "status", text: msg + "…" }); },
      errorCallback: () => {},
    });
  } catch {
    /* unknown modules are reported by Python itself when the program runs */
  }
  const start = performance.now();
  postMessage({ type: "started" });
  const run = pyodide.globals.get("_run");
  const lines = pyodide.toPy(e.data.input || []);
  let ok = false;
  try {
    ok = run(e.data.code, lines);
  } finally {
    lines.destroy();
    run.destroy();
  }
  postMessage({ type: "done", ok, ms: Math.round(performance.now() - start) });
};
