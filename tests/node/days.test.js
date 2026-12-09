// Z-171 dokončené dny a odznaky: +1 jen jednou za den, nikdy neklesá, vynechaný den nic nemění, odznaky za dny.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const fresh = (c) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { v11: 1, v12: 1, onb: 9, stSkip: 1, part: "w", coins: 100, ch: 0, lv: 2, ...c } },
    srs: {},
    dev: true,
  });
// uzavřít dnešní den (zámek dne) a započítat
const closeDay = (G) => {
  G.dayS().lock = 1;
  return G.dayClose();
};

test("Z-171 daysDone: +1 jen jednou za den, neklesá, vynechaný den nic nemění", () => {
  const G = fresh({ pet: { kind: "dog", name: "Rex" } });
  const n0 = G.daysDone();
  assert.equal(G.dayClose(), null); // den ještě není uzavřený
  assert.equal(G.daysDone(), n0);
  closeDay(G);
  assert.equal(G.daysDone(), n0 + 1);
  closeDay(G);
  G.dayClose();
  assert.equal(G.daysDone(), n0 + 1, "stejný den se nepočítá dvakrát");
  G.CLOCK.skip(1);
  assert.equal(G.daysDone(), n0 + 1, "nový den bez uzavření nic nepřidá");
  G.CLOCK.skip(3); // vynechané dny
  assert.equal(G.daysDone(), n0 + 1, "vynechání nic neubere");
  closeDay(G);
  assert.equal(G.daysDone(), n0 + 2);
});

test("Z-171 odznaky: 1., 7., 10. den, pak 20…100 a každých 50", () => {
  const G = fresh({ pet: { kind: "dog", name: "Rex" }, daysDone: 0 });
  const got = [];
  for (let i = 0; i < 12; i++) {
    const b = closeDay(G);
    if (b) got.push(b);
    G.CLOCK.skip(1);
  }
  assert.deepEqual(got, [1, 7, 10]);
  assert.deepEqual(Object.keys(G.C().badges).map(Number), [1, 7, 10]);
  assert.equal(
    JSON.stringify(G.badgeList(210).slice(0, 12)),
    "[1,7,10,20,30,40,50,75,100,150,200,250]",
  );
  assert.equal(G.badgeLbl(7), "První týden");
  assert.equal(G.badgeLbl(10), "10 dní");
  assert.match(G.badgesHTML(), /ještě 8 dní/); // další odznak 20 – zbývá 8
});

test("Z-171 velká truhla každý 7. dokončený den, bez série", () => {
  const G = fresh({ pet: { kind: "dog", name: "Rex" }, daysDone: 6 });
  assert.equal(G.dayOrdinal(), 7);
  closeDay(G);
  assert.equal(G.dayOrdinal(), 7, "uzavřený dnešek je pořád 7. den");
  G.CLOCK.skip(1);
  assert.equal(G.dayOrdinal(), 8);
});

test("Z-171 pochvala se nestřídá stejná dva dny po sobě", () => {
  const G = fresh({ pet: { kind: "dog", name: "Rex" } });
  let prev = G.praiseToday();
  for (let i = 0; i < 20; i++) {
    G.CLOCK.skip(1);
    const p = G.praiseToday();
    assert.notEqual(p, prev);
    prev = p;
  }
});
