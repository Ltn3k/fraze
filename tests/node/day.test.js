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
  v12: 1,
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

test("Z-136 závěrečná hra: nová hra poprvé, jinak hlavně pexeso; slova jen naučená, dnešní napřed", () => {
  const G = fresh({
    ch: 6,
    lv: 30,
    quiz: { living: true, living2: true, zoo: true, farm: true },
    pet: { kind: "cat", name: "Micka" },
  });
  Object.keys(G.GB).forEach((b) => {
    try {
      G.gWords(b)
        .slice(0, 8)
        .forEach((w) => G.SR.res(w.cs, w.a, true, w.emo));
    } catch (e) {}
  });
  const ws = G.fgWords();
  assert.ok(ws.length >= 6);
  const db = G.SR.db();
  assert.ok(
    ws.every((w) => db[G.SR.key(w.a[0])]),
    "nic neprobraného",
  );
  assert.ok(ws[0]._t, "dnešní slova napřed");
  const g1 = G.fgGame(ws);
  assert.equal(g1.isNew, true);
  G.A.S.gPlayed = { pexeso: 1, catch: 1, listen: 1, spell: 1 };
  const g2 = G.fgGame(ws);
  assert.ok(!g2.isNew && ["pexeso", "catch", "listen", "spell"].includes(g2.id));
  assert.deepEqual(JSON.parse(JSON.stringify(G.FG.map((s) => s.n))), [6, 10, 15]);
});

test("Z-133 bonusová slova: jen otevřená témata, max. 2 balíčky denně, pak v minihrách", () => {
  const G = fresh({ ch: 3, lv: 13, pet: { kind: "cat", name: "Micka" }, slots: {}, quiz: {} });
  assert.equal(G.bonusNext(), null, "dům ještě neotevřený = žádný balíček");
  G.C().quiz = { living: true };
  const P = G.bonusNext();
  assert.equal(P.b, "house", "bez budov jen dům");
  assert.ok(G.BONUSW.every((x) => x.w.length === 5));
  G.bonusItems(P).forEach(G.srSeen);
  G.bonusDone()[P.id] = G.CLOCK.today();
  G.dayS().bn = 1;
  assert.ok(
    G.fgWords().some((w) => w.a[0] === "shelf"),
    "naučené bonusové slovo je v minihrách",
  );
  G.dayS().bn = 2;
  assert.equal(G.bonusNext(), null, "dnes už 2 balíčky");
  G.CLOCK.skip(1);
  assert.ok(G.bonusNext(), "zítra další");
});
