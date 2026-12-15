// Z-183 farma s 9 levely: pole po jednom, plodiny až po naučení slova, posun levelů v rozehraných hrách.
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

test("Z-183 a: 9 levelů, brány a klíče posunutých levelů", () => {
  const G = fresh();
  assert.equal(G.TOPIC.farm.length, 9);
  assert.deepEqual([...G.TGATE.farm], [3, 5, 6, 7, 8, 8.5, 9, 10, 11]);
  const keys = [...G.TOPIC.farm.map((_, i) => G.tKey("farm", i))];
  assert.deepEqual(keys, [
    "farm",
    "farm2",
    "farm3",
    "farm4",
    "farm_work",
    "farm5",
    "farm6",
    "farm_season",
    "farm_quiz",
  ]);
  assert.equal(new Set(keys).size, 9);
  assert.ok(G.TOPIC.farm[8].qa, "L9 je kvíz");
});

test("Z-183 d: pole po jednom (L1 = 2 … L7 = 8), 9 a 10 za mince", () => {
  const G = fresh();
  const f = G.farm2();
  assert.equal(f.fields.length, 10);
  assert.equal(G.fieldsOpen(), 2, "nová hra");
  const K = ["farm", "farm2", "farm3", "farm4", "farm_work", "farm5", "farm6"];
  K.forEach((k, j) => {
    done(G, [k]);
    assert.equal(G.fieldsOpen(), Math.min(8, j + 2), `po ${k}`);
  });
  assert.equal(G.fieldLock(8).buy, G.FIELD_X[0]);
  assert.ok(!G.fieldLock(9).buy, "pole 10 až po poli 9");
  f.xf = 1;
  assert.equal(G.fieldsOpen(), 9);
  assert.equal(G.fieldLock(9).buy, G.FIELD_X[1]);
  assert.equal(G.fieldLock(3).lv, 3, "zámek ukáže level farmy");
});

test("Z-183 d: rozehraná hra s 6 hotovými levely (staré číslování) nepřijde o pole", () => {
  const G = fresh({ ch: 11, lv: 45 });
  done(G, ["farm", "farm2", "farm3", "farm4", "farm5", "farm6"]);
  const f = G.farm2();
  delete f.v183; // farma založená před Z-183
  f.fields[0] = { crop: "potato", t: G.CLOCK.now() };
  assert.equal(G.fieldsOpen(), 8, "kdo měl 8, má 8");
  assert.equal(G.FARMDONE(), 6);
  assert.equal(G.tCur("farm"), 4, "na řadě je nový L5 Práce na farmě");
  // a starší hra s jen 1 hotovým levelem měla 4 pole – zůstanou
  const H = fresh();
  done(H, ["farm"]);
  delete H.farm2().v183;
  H.farm2().fields[2] = { crop: "carrot", t: H.CLOCK.now() };
  assert.equal(H.fieldsOpen(), 4);
});

test("Z-183 e: plodina až po naučení slova", () => {
  const G = fresh();
  const ids = () => [...G.farmState().crops.map((x) => x.id)].sort();
  assert.deepEqual(ids(), []);
  done(G, ["farm"]);
  assert.deepEqual(ids(), ["apple", "carrot", "corn", "onion", "potato", "tomato"]);
  done(G, ["farm2", "farm3"]);
  assert.deepEqual(ids(), [
    "apple",
    "bean",
    "cabbage",
    "carrot",
    "corn",
    "grapes",
    "onion",
    "potato",
    "pumpkin",
    "strawberry",
    "tomato",
  ]);
  const ban = G.CROPS.find((x) => x.id === "banana");
  assert.match(G.cropWhy(ban), /na trhu/);
  done(G, [G.tKey("market", 0)]);
  assert.ok(ids().includes("banana"));
  assert.ok(!ids().includes("pineapple"));
});
