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
  assert.equal(G.PROG.gate("zoo"), 0.75); // Z-206 zoo po kap. 1 L3
  assert.equal(G.PROG.gate("farm"), 3);
  assert.equal(G.PROG.open("market"), true);
  assert.equal(G.PROG.open("farm"), false);
  assert.equal(G.PROG.next().id, "farm");
  assert.equal(G.needLv({ id: "shop" }), 6); // Z-158 kap. 4+ posunuté
  assert.equal(G.needLv({ id: "nic" }), 99);
});

test("Z-161 postup se zlomky v každé kapitole", () => {
  assert.equal(fresh({ ch: 0, lv: 3 }).progV(), 0.5);
  assert.equal(fresh({ ch: 1, lv: 5 }).progV(), 1); // kap. 2 ještě bez hotového levelu
  assert.equal(fresh({ ch: 1, lv: 7 }).progV(), 1.5);
  assert.equal(fresh({ ch: 1, lv: 9 }).progV(), 1.75); // všechny 4 levely, test ještě ne → max 0.75
  assert.equal(fresh({ ch: 2, lv: 9 }).progV(), 2);
});

test("hodiny: dnešní den a dev posun na další den", () => {
  const G = fresh({ ch: 1, lv: 2 }, { dev: true });
  const d0 = G.CLOCK.today();
  assert.match(d0, /^\d{4}-\d{2}-\d{2}$/);
  G.CLOCK.skip(1);
  assert.notEqual(G.CLOCK.today(), d0);
  assert.ok(G.CLOCK.now() > Date.now());
});

test("Z-206 zoo: stavba se nabídne po kap. 1 L3, ne dřív; texty „po 3. lekci kapitoly 1“", () => {
  const before = fresh({ ch: 0, lv: 3 }); // hotové L1, L2
  assert.equal(before.PROG.open("zoo"), false);
  assert.ok(!before.avail({ id: "zoo" }));
  const after = fresh({ ch: 0, lv: 4 }); // hotová L3
  assert.equal(after.progV(), 0.75);
  assert.equal(after.PROG.open("zoo"), true);
  assert.ok(after.avail({ id: "zoo" }), "rozehraná hra: nabídka stavby hned");
  assert.equal(after.gateTxt(0.75), "po 3. lekci kapitoly 1");
  assert.match(after.unlockTxt(0.75), /^Otevře se po 3\. lekci kapitoly 1 – /);
  assert.equal(after.TGATE.zoo[0], 0.75);
  // cíl „zoo“ před L3: kolik lekcí zbývá
  const g = before.nextGoals().find((x) => /zoo/.test(x.t));
  assert.ok(g, "cíl zoo");
  assert.match(before.goalMiss(g), /ještě 1 lekce v hlavní budově \(po 3\. lekci kapitoly 1\)/);
  // ostatní budovy beze změny
  assert.equal(after.PROG.gate("market"), 2);
  assert.equal(after.PROG.gate("farm"), 3);
});
