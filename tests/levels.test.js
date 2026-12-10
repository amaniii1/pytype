// Checks the practice content in data/levels.js.
// Run with:  npm test
const test = require("node:test");
const assert = require("node:assert");
const { LEVELS, TRACKS } = require("./load");

const text = (item) => (Array.isArray(item) ? item[0] : item.text);
const info = (item) => (Array.isArray(item) ? item[1] : item.info);
const arabic = (item) => (Array.isArray(item) ? item[2] : item.ar);

test("every level has a unique id", () => {
  const ids = Array.from(LEVELS, (l) => l.id); // Array.from makes a normal Node list
  assert.deepStrictEqual(ids, [...new Set(ids)]);
});

test("every level has the fields the app needs", () => {
  for (const l of LEVELS) {
    assert.ok(TRACKS.some((t) => t.id === l.track), `${l.id}: unknown track ${l.track}`);
    assert.ok(["words", "lines", "snippets"].includes(l.type), `${l.id}: unknown type ${l.type}`);
    assert.ok(l.name && l.description, `${l.id}: needs a name and description`);
    assert.ok(l.targetWpm > 0, `${l.id}: needs a targetWpm`);
    assert.ok(l.items.length >= 5 || l.type === "snippets", `${l.id}: needs at least 5 items`);
  }
});

test("every item has text and an explanation for Learn mode", () => {
  for (const l of LEVELS) {
    for (const item of l.items) {
      assert.ok(text(item) && text(item).trim(), `${l.id}: empty item`);
      assert.ok(info(item) && info(item).trim(), `${l.id}: "${text(item)}" has no explanation`);
    }
  }
});

test("every item has an Arabic explanation", () => {
  for (const l of LEVELS) {
    for (const item of l.items) {
      const ar = arabic(item);
      assert.ok(ar && /[\u0600-\u06FF]/.test(ar), `${l.id}: "${text(item)}" needs an Arabic explanation`);
    }
  }
});

test("every topic has Arabic and English names", () => {
  for (const t of TRACKS) assert.ok(t.name && t.ar && t.desc, `${t.id}: needs name, ar and desc`);
});

test("items only use characters you can type on a normal keyboard", () => {
  for (const l of LEVELS) {
    for (const item of l.items) {
      const bad = [...text(item)].filter((c) => c !== "\n" && (c < " " || c > "~"));
      assert.deepStrictEqual(bad, [], `${l.id}: "${text(item)}" has characters that can't be typed`);
    }
  }
});

test("no item has spaces at the end of a line (they are invisible but must be typed)", () => {
  for (const l of LEVELS) {
    for (const item of l.items) {
      for (const line of text(item).split("\n")) {
        assert.strictEqual(line, line.trimEnd(), `${l.id}: "${line}" ends with a space`);
      }
    }
  }
});

test("code snippets are indented with multiples of 4 spaces", () => {
  for (const l of LEVELS.filter((l) => l.type === "snippets")) {
    for (const item of l.items) {
      for (const line of text(item).split("\n")) {
        const indent = line.match(/^ */)[0].length;
        assert.strictEqual(indent % 4, 0, `${l.id}: "${line}" is indented by ${indent} spaces`);
      }
    }
  }
});

test("Keyboard Basics lessons only use keys taught so far", () => {
  const home = "asdfghjkl;";
  const top = home + "qwertyuiop";
  const bottom = top + "zxcvbnm,./";
  for (const [id, allowed] of [["homerow", home], ["toprow", top], ["bottomrow", bottom]]) {
    const level = LEVELS.find((l) => l.id === id);
    for (const item of level.items) {
      const bad = [...text(item)].filter((c) => c !== " " && !allowed.includes(c));
      assert.deepStrictEqual(bad, [], `${id}: "${text(item)}" uses keys not taught yet`);
    }
  }
});
