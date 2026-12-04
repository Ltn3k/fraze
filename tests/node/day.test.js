// Z-132 denní porce: 2 nové levely, den 1 bez limitu (končí mazlíčkem), stavba a pole přes noc, ranní hlad.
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
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 100,
};
const fresh = (c) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base, ...c } },
    srs: {},
    dev: true,
  });

test("den 1 (bez mazlíčka) bez limitu, pojmenování mazlíčka den uzavře", () => {
  const G = fresh({ ch: 0, lv: 2 });
  for (let i = 0; i < 5; i++) G.dayCount();
  assert.equal(G.dayLocked(), false);
  G.C().pet = { kind: "dog", name: "Rex", fed: G.CLOCK.today() };
  G.dayEndPet();
  assert.equal(G.dayLocked(), true);
  G.CLOCK.skip(1);
  assert.equal(G.dayLocked(), false, "zítra ráno se otevře");
});

test("po 2 nových levelech zamčeno do zítřka", () => {
  const G = fresh({ ch: 2, lv: 9, pet: { kind: "cat", name: "Micka" } });
  G.dayCount();
  assert.equal(G.dayLocked(), false);
  G.dayCount();
  assert.equal(G.dayLocked(), true);
  G.CLOCK.skip(1);
  assert.equal(G.dayLocked(), false);
});

test("přes noc: stavba, zvíře, pole; mazlíček ráno hladový, nikdy smutný", () => {
  const G = fresh({ ch: 2, lv: 9, pet: { kind: "cat", name: "Micka", fed: "" } });
  G.bStartBuild("zoo");
  assert.equal(G.bReady("zoo"), false);
  assert.ok(G.overnight().some((o) => o.e === "🏗️"));
  assert.equal(G.petHungry(), true);
  assert.ok(G.hunger() >= 30);
  G.C().pet.fed = G.CLOCK.today();
  assert.equal(G.petHungry(), false);
  const t0 = G.CLOCK.now();
  assert.ok(G.CLOCK.nextDay(t0) > t0);
  G.CLOCK.skip(1);
  assert.equal(G.bReady("zoo"), true);
  assert.equal(G.petHungry(), true, "další ráno zase hlad");
});
