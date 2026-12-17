// Z-196 ⭐ = produkce farmy a zoo: +1 ⭐ za den s péčí, −1 ⭐ za den bez péče, 1–5 ⭐, ±10 % produkce,
// poptávka zakázek nezávislá na ⭐.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const base = {
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16].map((n) => ["v" + n, 1])),
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 500,
  daysDone: 5,
  ch: 4,
  lv: 17,
  pet: { kind: "dog", name: "Rex", fed: "2000-01-01" },
  slots: { zoo: 0, market: 1, farm: 2 },
  b: {},
};
const mk = () => {
  const G = load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base } },
    srs: {},
    dev: true,
  });
  Object.assign(G.sb, { setTimeout: () => {} });
  const z = G.zoo2();
  z.own.fox = 1;
  z.bought = { fox: G.CLOCK.now() - 5 * 864e5 };
  G.ecoTick();
  return G;
};
const care = (G, ids = ["farm", "zoo"]) => ids.forEach((id) => (G.bfFed()[id] = G.CLOCK.today()));
const nextDay = (G, n = 1) => {
  G.CLOCK.skip(n);
  G.ecoTick();
};

test("Z-196 b: start 3 ⭐, den s péčí +1, den bez péče −1, rozsah 1–5, trh a obchod bez ⭐", () => {
  const G = mk();
  assert.equal(G.stars("farm"), 3);
  assert.equal(G.stars("zoo"), 3);
  assert.equal(G.stars("market"), 0);
  care(G);
  nextDay(G);
  assert.equal(G.stars("farm"), 4);
  assert.equal(G.stars("zoo"), 4);
  for (let i = 0; i < 4; i++) {
    care(G);
    nextDay(G);
  }
  assert.equal(G.stars("zoo"), 5, "nejvýš 5");
  care(G, ["farm"]); // zoo dnes bez péče
  nextDay(G);
  assert.equal(G.stars("zoo"), 4);
  nextDay(G, 10); // dlouhá pauza
  assert.equal(G.stars("zoo"), 1, "po pauze nejvýš na 1 ⭐");
  assert.equal(G.stars("farm"), 1);
});

test("Z-196 b: farma – pole hotové déle než STAR_LATE_H = den bez péče; správce na dovolenou drží ⭐", () => {
  const G = mk();
  const f = G.farm2(),
    cr = G.CROPS.find((x) => x.id === "potato");
  f.fields[0] = {
    crop: "potato",
    t: G.CLOCK.now() - (G.cropT(cr).h + G.ECON.STAR_LATE_H + 1) * 36e5,
  };
  care(G);
  G.ecoTick();
  nextDay(G);
  assert.equal(G.stars("farm"), 2, "nakrmeno, ale pole prostálo");
  assert.equal(G.stars("zoo"), 4);
  f.fields[0] = {};
  G.eco().manager = G.CLOCK.now() + 3 * 864e5;
  nextDay(G, 2);
  assert.equal(G.stars("farm"), 4, "správce se staral");
});

test("Z-196 a, c: produkce ±10 % za ⭐ (sklizeň, vstupné), poptávka zakázek nezávislá na ⭐", () => {
  const G = mk();
  const cr = G.CROPS.find((x) => x.id === "potato"),
    fl = { crop: "potato", t: G.CLOCK.now() - G.cropT(cr).h * 36e5 - 1000 };
  const y3 = G.fieldInfo(fl).y,
    z3 = G.rateH("zoo", 1),
    cap3 = G.farmCap();
  G.addStar("farm", 2);
  G.addStar("zoo", 2);
  const y5 = G.fieldInfo(fl).y,
    z5 = G.rateH("zoo", 1);
  assert.ok(Math.abs(y5 - y3 * 1.2) <= 1, `sklizeň 5 ⭐ = 120 % (${y3} → ${y5})`);
  assert.ok(Math.abs(z5 / z3 - 1.2) < 1e-9, "vstupné 120 %");
  assert.equal(G.farmCap(), cap3, "kapacita pro zakázky se nemění");
  G.addStar("farm", -4);
  G.addStar("zoo", -4);
  assert.ok(Math.abs(G.fieldInfo(fl).y - y3 * 0.8) <= 1, "1 ⭐ = 80 %");
  assert.ok(Math.abs(G.rateH("zoo", 1) / z3 - 0.8) < 1e-9);
  assert.equal(G.farmCap(), cap3);
});
