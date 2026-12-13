// Z-181 různé časy pěstování: pole 4/8/12 h, zvířata 4/8/12 h, výroba čeká na sklizeň, traktor, zoo krmené jen ráno.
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

const H = 36e5;

test("Z-181 a: rychlá plodina zraje za 4 h i v ten samý den; výnosy 2 / 4 / 6 ks", () => {
  const G = fresh();
  const now = G.CLOCK.now();
  const at = (id, h) => G.fieldInfo({ crop: id, t: now - h * H });
  assert.equal(at("tomato", 3.9).st, "grow");
  assert.equal(at("tomato", 4).st, "ready", "bez pravidla přes noc");
  assert.equal(at("tomato", 4).y, 2);
  assert.equal(at("potato", 7.9).st, "grow");
  assert.equal(at("potato", 8).y, 4);
  assert.equal(at("pumpkin", 11.9).st, "grow");
  assert.equal(at("pumpkin", 12).y, 6);
  const seed = (id) => G.cropT(G.CROPS.find((x) => x.id === id)).seed;
  assert.equal(seed("potato"), 2 * seed("tomato"));
  assert.equal(seed("pumpkin"), 3 * seed("tomato"));
  // výroba stojí: zralé pole po dni pořád jen 2 ks
  assert.equal(at("tomato", 30).y, 2);
});

test("Z-181 b+h: slepice 4 h, ovce 8 h, kráva 12 h; traktor × 2/3", () => {
  const G = fresh();
  const f = G.farm2(),
    now = G.CLOCK.now();
  const st = (k, h) => {
    f.anim[k] = { own: 1, t: now - h * H };
    return G.animInfo(k).st;
  };
  assert.deepEqual([st("hen", 3.9), st("hen", 4)], ["grow", "ready"]);
  assert.deepEqual([st("sheep", 7.9), st("sheep", 8)], ["grow", "ready"]);
  assert.deepEqual([st("cow", 11.9), st("cow", 12)], ["grow", "ready"]);
  assert.deepEqual(
    [G.ECO.FARM.ANIM.hen.y, G.ECO.FARM.ANIM.sheep.y, G.ECO.FARM.ANIM.cow.y],
    [2, 4, 6],
  );
  f.tractor = 1;
  assert.equal(st("cow", 8), "ready", "s traktorem 12 h → 8 h");
  assert.equal(
    G.fieldInfo({ crop: "tomato", t: now - (8 / 3) * H }).st,
    "ready",
    "4 h → 2 h 40 min",
  );
  assert.equal(G.fieldInfo({ crop: "tomato", t: now - (8 / 3) * H }).y, 2, "stejný výnos");
});

test("Z-181 c: ranní krmení farmy nastartuje hladová zvířata", () => {
  const G = fresh();
  const f = G.farm2();
  f.anim.hen = { own: 1 };
  f.anim.cow = { own: 1 };
  assert.equal(G.animInfo("hen").st, "hungry");
  G.bfFinish("farm", 3, 3);
  assert.equal(G.animInfo("hen").st, "grow");
  assert.equal(G.animInfo("cow").st, "grow");
});

test("Z-181 d: zoo po ranním krmení přes den nehladoví, bez jídla ze skladu", () => {
  const G = fresh({ slots: { farm: 2, market: 1, zoo: 3 } });
  const z = G.zoo2(),
    a = G.ZA[0];
  z.own[a.id] = 1;
  (z.bought || (z.bought = {}))[a.id] = G.CLOCK.now() - 3 * 864e5;
  assert.equal(G.owned().length, 1);
  assert.equal(G.zooHungry(), true, "ráno před krmením hladová");
  G.eco().inv = { potato: 50 };
  G.bfFinish("zoo", 3, 3);
  assert.equal(G.invHas("potato"), 50, "zoo nejí ze skladu");
  assert.equal(G.zooHungry(), false);
  G.ecoTick && G.ecoTick();
  assert.equal(G.zooHungry(), false, "přes den nehladoví");
});
