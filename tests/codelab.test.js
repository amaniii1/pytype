// Checks the Code Lab exercises in data/codelab.js.
// Every exercise is run with real Python, and its output must match exactly.
// Run with:  npm test
const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const { CODELAB, LAB_UNITS } = require("./load");

const hasArabic = (s) => typeof s === "string" && /[؀-ۿ]/.test(s);

function findPython() {
  for (const cmd of ["python3", "python"]) {
    try {
      execFileSync(cmd, ["--version"], { stdio: "ignore" });
      return cmd;
    } catch { /* try the next name */ }
  }
  return null;
}
const python = findPython();

test("every exercise has a unique id and a known unit", () => {
  const ids = Array.from(CODELAB, (e) => e.id);
  assert.deepStrictEqual(ids, [...new Set(ids)]);
  for (const e of CODELAB) assert.ok(LAB_UNITS.some((u) => u.id === e.unit), `${e.id}: unknown unit ${e.unit}`);
});

test("every exercise has English and Arabic text", () => {
  for (const e of CODELAB) {
    for (const k of ["title", "concept", "explain", "challenge"]) {
      assert.ok(e[k] && e[k].trim(), `${e.id}: needs ${k}`);
      assert.ok(hasArabic(e[k + "_ar"]), `${e.id}: needs ${k}_ar in Arabic`);
    }
    assert.ok(hasArabic(e.quiz.q_ar), `${e.id}: needs quiz.q_ar in Arabic`);
  }
});

test("every quiz has a valid right answer and no repeated options", () => {
  for (const e of CODELAB) {
    const { options, answer } = e.quiz;
    assert.ok(options.length >= 2, `${e.id}: needs at least 2 options`);
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length, `${e.id}: answer is not one of the options`);
    assert.strictEqual(new Set(options).size, options.length, `${e.id}: two options are the same`);
  }
});

test("code can be typed: plain keyboard characters, 4-space indents, no spaces at line ends", () => {
  for (const e of CODELAB) {
    for (const line of e.code.split("\n")) {
      const bad = [...line].filter((c) => c < " " || c > "~");
      assert.deepStrictEqual(bad, [], `${e.id}: "${line}" has characters that can't be typed`);
      assert.strictEqual(line, line.trimEnd(), `${e.id}: "${line}" ends with a space`);
      assert.strictEqual(line.match(/^ */)[0].length % 4, 0, `${e.id}: "${line}" is not indented by a multiple of 4`);
    }
  }
});

test("each exercise prints exactly its expected output (runs real Python)", { skip: !python && "Python is not installed" }, () => {
  for (const e of CODELAB) {
    const out = execFileSync(python, ["-I", "-c", e.code], { encoding: "utf8" }).replace(/\r\n/g, "\n").replace(/\n$/, "");
    assert.strictEqual(out, e.output, `${e.id}: the output in codelab.js doesn't match what Python prints`);
  }
});
