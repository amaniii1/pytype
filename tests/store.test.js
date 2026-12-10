// Checks saving, upgrading and progress codes in js/store.js.
// Run with:  npm test
const test = require("node:test");
const assert = require("node:assert");
const { Store, APP_VERSION, CHANGELOG } = require("./load");

test("progress from the first version is upgraded", () => {
  const p = Store.clean({ unlocked: 5, best: { homerow: { wpm: 20, acc: 95, passed: true } } });
  assert.strictEqual(p.best.homerow.stars, 1);
  assert.strictEqual(p.unlocked, undefined);
  assert.strictEqual(p.settings.lang, "both");
});

test("a progress code survives the round trip", () => {
  const p = Store.clean({ rounds: 7, best: { keywords: { wpm: 30, acc: 98, stars: 3 } }, lab: { hello: { done: true, quiz: true } }, daySeconds: { "2026-12-10": 300 } });
  const back = Store.decode(Store.encode(p));
  assert.strictEqual(back.rounds, 7);
  assert.strictEqual(back.best.keywords.stars, 3);
  assert.strictEqual(back.lab.hello.quiz, true);
  assert.strictEqual(back.daySeconds["2026-12-10"], 300);
});

test("broken or tampered data is cleaned", () => {
  const p = Store.clean({
    rounds: "<script>", best: { x: { stars: 99, acc: 500 } }, days: ["2026-12-10", "not a day"],
    lab: { hello: { done: true }, made_up: { done: true } }, badges: { first: 1, fake: 1 },
    settings: { theme: "neon", goal: 999, name: 123, sound: "yes" },
  });
  assert.strictEqual(p.rounds, 0);
  assert.strictEqual(p.best.x.stars, 3);
  assert.strictEqual(p.best.x.acc, 100);
  assert.deepStrictEqual(Array.from(p.days), ["2026-12-10"]);
  assert.deepStrictEqual(Object.keys(p.lab), ["hello"]);
  assert.deepStrictEqual(Object.keys(p.badges), ["first"]);
  assert.strictEqual(p.settings.theme, "system");
  assert.strictEqual(p.settings.goal, 10);
  assert.strictEqual(p.settings.name, "");
  assert.strictEqual(p.settings.sound, false);
});

test("codes that aren't PyType codes are refused", () => {
  assert.throws(() => Store.decode("hello"));
  assert.throws(() => Store.decode("PYTYPE1:!!!"));
});

test("the version number matches the newest What's new entry", () => {
  assert.match(APP_VERSION, /^\d+\.\d+\.\d+$/);
  assert.strictEqual(CHANGELOG[0].version, APP_VERSION);
});
