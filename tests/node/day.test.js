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

test("Z-160 porce: 1 level hlavní budovy + 2 levely budov, pak zamčeno do zítřka", () => {
  const G = fresh({ ch: 2, lv: 9, pet: { kind: "cat", name: "Micka" } });
  G.dayCount("main");
  assert.equal(G.mainLocked(), true, "hlavní budova: 1 denně");
  assert.equal(G.bldLocked(), false);
  assert.equal(
    G.dayLocked(),
    G.bldAny() ? false : true,
    "den běží, dokud je otevřený level budovy",
  );
  G.dayCount("b");
  assert.equal(G.bldLocked(), false);
  G.dayCount("b");
  assert.equal(G.bldLocked(), true);
  assert.equal(G.dayLocked(), true);
  G.CLOCK.skip(1);
  assert.equal(G.dayLocked(), false);
  assert.equal(G.mainLocked(), false);
});
test("Z-160 brány v kap. 1: mazlíček po L2, tělo a dům L1 po L3 (den 2), mazlíček L1 a dům L2 po testu", () => {
  const G = fresh({ ch: 0, lv: 3 });
  assert.equal(G.PROG.open("pet"), true);
  assert.equal(G.tOpen("body", 0), false);
  G.C().lv = 2;
  assert.equal(G.PROG.open("pet"), false);
  G.C().lv = 4;
  assert.equal(G.tOpen("body", 0), true);
  assert.equal(G.tOpen("living", 0), true);
  assert.equal(G.tOpen("pet", 0), false);
  G.C().lv = 5; // L4 hotová, test ještě ne
  assert.equal(G.tOpen("living", 1), false, "dům L2 až po testu kap. 1");
  assert.equal(G.testBlockers().length, 0, "levely kap. 1 test neblokují");
  G.C().ch = 1;
  assert.equal(G.tOpen("pet", 0), true);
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

test("Z-133 bonusová slova: jen otevřená témata, max. 4 balíčky denně (Z-184), pak v minihrách", () => {
  const G = fresh({ ch: 3, lv: 13, pet: { kind: "cat", name: "Micka" }, slots: {}, quiz: {} });
  // Z-174 c obecné balíčky zásobníku (bez budovy) jsou pro každého – tady už naučené
  G.BONUSW.filter((x) => !x.b).forEach((x) => (G.bonusDone()[x.id] = "2000-01-01"));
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
  G.dayS().bn = 3;
  assert.ok(G.bonusNext(), "Z-184 c: 4. balíček ještě jde");
  G.dayS().bn = 4;
  assert.equal(G.bonusNext(), null, "dnes už 4 balíčky (20 slov)");
  G.CLOCK.skip(1);
  assert.ok(G.bonusNext(), "zítra další");
});

test("Z-160 startovní slova: den 1 povinně Pozdravy a Lidé, Rodina + Doma den 2, Ve hře den 3", () => {
  const G = fresh({ ch: 0, lv: 1, onb: 1 });
  G.dayS();
  const g = (id) => G.STARTER.find((x) => x.id === id);
  assert.equal(G.stAvail(g("hi")), true);
  assert.equal(G.stAvail(g("fam")), false);
  G.C().starter = { hi: 1, lid: 1 };
  assert.equal(G.starterFinished(), true);
  G.CLOCK.skip(1);
  assert.equal(G.dayNo(), 2);
  assert.equal(G.stAvail(g("fam")), true);
  assert.equal(G.stAvail(g("game")), false);
  G.CLOCK.skip(1);
  assert.equal(G.stAvail(g("game")), true);
});

test("Z-184 c: večerní opakování – 10 položek, slabá slova první a ještě jednou", () => {
  const G = fresh({ ch: 5, lv: 21, pet: { kind: "cat", name: "Micka" } });
  // naučená slova z hotových levelů do paměti, dvě z nich slabá (chyba)
  const ws = G.LV.slice(0, 20)
    .flatMap((l) => l.w)
    .filter((x) => x.t === "w")
    .slice(0, 14);
  ws.forEach((x) => G.SR.res(x.cs, G.tx(x, "en"), true));
  G.SR.res(ws[9].cs, G.tx(ws[9], "en"), false);
  G.SR.res(ws[11].cs, G.tx(ws[11], "en"), false);
  try {
    G.srsReview(); // bez DOM spadne až na prvním okně – pořadí je už v srsReview.last
  } catch (e) {}
  const L_ = G.srsReview.last,
    key = (w) => G.SR.key([].concat(w.a)[0]),
    weak = L_.filter((w) => w.wk).map(key);
  assert.ok(L_.length >= 6 && L_.length <= 10, `${L_.length} položek`);
  assert.ok(L_[0].wk && L_[1].wk, "slabá slova první");
  assert.equal(weak.length, 4, "obě slabá slova ještě jednou");
  assert.equal(new Set(weak).size, 2);
});
