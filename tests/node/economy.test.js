// Z-182 ekonomická tabulka, žebříček vylepšení a zakázky podle velikosti farmy.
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
  v16: 1,
  onb: 9,
  coins: 500,
  ch: 4,
  lv: 17,
};
const fresh = (c = {}) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base, slots: { farm: 2, market: 1 }, b: {}, ...c } },
    srs: {},
    dev: true,
  });

const done = (G, keys) => keys.forEach((k) => ((G.C().quiz || (G.C().quiz = {}))[k] = 1));

test("Z-182 b: každé další vylepšení budovy je dražší; koupit jde jen nejbližší", () => {
  const G = fresh({ coins: 99999 });
  for (const b of ["farm", "zoo", "market"]) {
    const L_ = G.upgLadder(b).map((u) => G.upgPrice(u.id));
    for (let i = 1; i < L_.length; i++) assert.ok(L_[i] > L_[i - 1], `${b}: ${L_}`);
  }
  assert.equal(G.upgPrice("tractor"), 1000);
  assert.equal(G.upgNext("farm").id, "irrigation");
  G.upgSet("irrigation");
  assert.equal(G.upgNext("farm").id, "greenhouse");
  assert.match(G.upgBar("market"), /data-upg="stall"/);
});

test("Z-182 b: efekty vylepšení", () => {
  const G = fresh();
  const tom = G.CROPS.find((x) => x.id === "tomato"),
    pum = G.CROPS.find((x) => x.id === "pumpkin");
  assert.equal(G.cropT(tom).y, 2);
  G.upgSet("irrigation");
  assert.equal(G.cropT(tom).y, 3);
  G.upgSet("greenhouse");
  assert.equal(G.cropT(tom).y, 3, "skleník jen střední a pomalé");
  assert.equal(G.cropT(pum).y, 9);
  assert.equal(G.upgOrdMax(), 3);
  G.upgSet("stall");
  assert.equal(G.upgOrdMax(), 4);
  const o = { n: 4 };
  const p0 = G.ordPay(o);
  G.upgSet("till");
  assert.ok(G.ordPay(o) > p0);
});

test("Z-182 d: kusy v zakázce podle polí; zboží jen z odemčených plodin", () => {
  const G = fresh();
  for (let i = 0; i < 50; i++) {
    const a = G.ordPcs(2),
      b = G.ordPcs(4),
      c = G.ordPcs(8);
    assert.ok(a >= 2 && a <= 3 && b >= 3 && b <= 5 && c >= 5 && c <= 8, `${a} ${b} ${c}`);
  }
  done(G, ["farm", G.tKey("market", 0)]);
  const known = new Set(G.farmState().crops.map((x) => x.id));
  const pool = G.orderPool("market");
  assert.ok(pool.length > 0);
  pool.forEach((g) => assert.ok(known.has(g.id), g.id));
  assert.ok(!pool.some((g) => g.id === "pumpkin"), "dýně je zamčená");
  // asi třetina zakázek na plodinu, která teď neroste
  G.farm2().fields[0] = { crop: "potato", t: G.CLOCK.now() };
  G.farm2().fields[1] = { crop: "carrot", t: G.CLOCK.now() };
  let off = 0;
  for (let i = 0; i < 300; i++) if (!["potato", "carrot"].includes(G.ordPick(pool).id)) off++;
  assert.ok(off > 60 && off < 150, `neroste: ${off}/300`);
});

test("Z-182 c: fáze podle kapitoly", () => {
  const G = fresh({ ch: 7 });
  assert.equal(G.econPh().id, "mid");
  assert.equal(G.econPh(0).id, "start");
  assert.equal(G.econPh(10).id, "late");
});
