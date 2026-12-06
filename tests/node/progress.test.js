// Z-134 a, b: brány z content/story.js přes PROG, jedny hodiny CLOCK (dev posun o den).
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const base = {
  v2: 1,
  v3: 1,
  v4: 1,
  v5: 1,
  v6: 1,
  v7: 1,
  v8: 1,
  v9: 1,
  v10: 1,
  v11: 1,
  v12: 1,
  v11: 1,
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 100,
};
const fresh = (c, extra = {}) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base, ...c } },
    srs: {},
    ...extra,
  });

test("brány budov a mazlíčka z jednoho místa", () => {
  const G = fresh({ ch: 2, lv: 9 });
  assert.equal(G.PROG.gate("zoo"), 2);
  assert.equal(G.PROG.gate("farm"), 3);
  assert.equal(G.PROG.open("market"), true);
  assert.equal(G.PROG.open("farm"), false);
  assert.equal(G.PROG.next().id, "farm");
  assert.equal(G.needLv({ id: "shop" }), 6); // Z-158 kap. 4+ posunuté
  assert.equal(G.needLv({ id: "nic" }), 99);
});

test("hodiny: dnešní den a dev posun na další den", () => {
  const G = fresh({ ch: 1, lv: 2 }, { dev: true });
  const d0 = G.CLOCK.today();
  assert.match(d0, /^\d{4}-\d{2}-\d{2}$/);
  G.CLOCK.skip(1);
  assert.notEqual(G.CLOCK.today(), d0);
  assert.ok(G.CLOCK.now() > Date.now());
});
