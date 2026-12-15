// Z-185 vrácené úkoly z bety 15. 12.: ranní okno a pole, oblečení holky, plán po A1, kartičky, brány.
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
    cityP: { name: "T", g: c.g || "m" },
    city2: { en: { ...base, slots: { farm: 2, market: 1 }, b: {}, ...c } },
    srs: {},
    dev: true,
  });

const H = 36e5;

test("Z-185 b: ranní okno hlásí jen opravdu zralé pole", () => {
  const G = fresh({ ch: 5, lv: 21 });
  G.C().quiz = { farm: 1 };
  const f = G.farm2(),
    now = G.CLOCK.now();
  f.fields[0] = { crop: "pumpkin", t: now - 6 * H }; // dýně 12 h, zbývá 6 h
  try {
    G.morningWin();
  } catch (e) {}
  assert.ok(!G.morningWin.night.some((x) => /dozrálo/.test(x)), "rostoucí pole");
  f.fields[1] = { crop: "tomato", t: now - 5 * H };
  try {
    G.morningWin();
  } catch (e) {}
  assert.ok(
    G.morningWin.night.some((x) => /dozrálo/.test(x)),
    "zralé rajče",
  );
});

test("Z-185 e: holka – na postavě šaty, tričko jako kartička; L2 po kap. 3 L2", () => {
  const G = fresh();
  const T = G.TOPIC.body[1];
  const m = T.targets("m"),
    f = T.targets("f");
  assert.equal(m.length, f.length);
  assert.equal(m[0].k, "tshirt");
  assert.ok(!m[0].ward && m[5].ward, "kluk: tričko na postavě, šaty kartička");
  assert.ok(
    f[0].ward && !f[5].ward && f[5].k === "dress",
    "holka: šaty na postavě, tričko kartička",
  );
  assert.equal(G.TGATE.body[1], 2.5);
  // věty bez barev, které kočkař ještě nezná (red / brown)
  T.sents.forEach((s) => assert.ok(!/\b(red|brown)\b/.test(JSON.stringify(s)), s.id));
  // šatník holky ukazuje kartičku trička
  assert.ok(G.bodyWard(T.targets, "f").some((w) => w[0] === "tshirt"));
});

test("Z-185 g: plán po A1 – krmení, opakování, hra u truhly, pak slova", () => {
  const G = fresh({ ch: 11, lv: G0().LV.length + 1, pet: { kind: "dog", name: "Rex" } });
  const s = G.dayPlan().map((x) => x.k);
  const ri = s.indexOf("rev"),
    gi = s.indexOf("games");
  assert.ok(ri >= 0 && gi === ri + 1, s.join(","));
  assert.ok(!s.includes("main"));
});
function G0() {
  return fresh();
}

test("Z-185 h: všechny hotové kartičky jsou v CARDS", () => {
  const fs = require("fs"),
    path = require("path");
  const G = fresh();
  const dir = path.join(__dirname, "../../img/cards");
  const miss = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".webp") && !f.startsWith("collar-"))
    .map((f) => f.replace(/\.webp$/, ""))
    .filter((k) => !G.CARDS.has(k));
  assert.deepEqual(miss, []);
  assert.ok(G.cardSrc("tractor") && G.cardSrc("wheat") && G.cardSrc("goat"));
});
