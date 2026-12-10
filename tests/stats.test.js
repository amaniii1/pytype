// Checks the scoring rules in js/stats.js.
// Run with:  npm test
const test = require("node:test");
const assert = require("node:assert");
const { Stats } = require("./load");

test("stars: below 90% accuracy means not passed", () => {
  assert.strictEqual(Stats.stars(80, 89, 25, 90), 0);
});

test("stars: passing gives 1, faster and more accurate gives 2 or 3", () => {
  assert.strictEqual(Stats.stars(10, 92, 25, 90), 1);
  assert.strictEqual(Stats.stars(18, 95, 25, 90), 2); // 70% of the target speed, 94%+ accuracy
  assert.strictEqual(Stats.stars(25, 97, 25, 90), 3); // target speed, 97%+ accuracy
  assert.strictEqual(Stats.stars(60, 96, 25, 90), 2); // very fast but not accurate enough for 3
});

test("today() uses the local date in YYYY-MM-DD form", () => {
  assert.strictEqual(Stats.today(new Date(2026, 0, 5)), "2026-01-05");
});

test("streak counts days in a row, ending today or yesterday", () => {
  const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return Stats.today(d);
  };
  assert.strictEqual(Stats.streak([]), 0);
  assert.strictEqual(Stats.streak([day(0), day(1), day(2)]), 3);
  assert.strictEqual(Stats.streak([day(1), day(2)]), 2); // not practised yet today: still counts
  assert.strictEqual(Stats.streak([day(0), day(2)]), 1); // a gap breaks the streak
  assert.strictEqual(Stats.streak([day(3)]), 0);
});

test("weakKeys puts often-missed keys first and ignores keys with too little data", () => {
  const keys = {
    a: { n: 50, miss: 0, ms: 5000, timed: 50 },
    k: { n: 40, miss: 10, ms: 8000, timed: 40 },
    z: { n: 2, miss: 2, ms: 0, timed: 0 }, // only 4 presses: not enough data
  };
  const weak = Array.from(Stats.weakKeys(keys, 3), (w) => w.ch);
  assert.deepStrictEqual(weak, ["k", "a"]);
});

test("every badge has an id, icon, name and description", () => {
  const ids = new Set();
  for (const b of Stats.BADGES) {
    assert.ok(b.id && b.icon && b.name && b.desc);
    assert.ok(!ids.has(b.id), `duplicate badge ${b.id}`);
    ids.add(b.id);
  }
});
