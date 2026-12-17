// Z-174 rozpočet dne (kostra dne, sloty, zásobník slov), krmení budov a farma; Z-175 poctivost odměn.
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
  stSkip: 1,
  part: "w",
  coins: 500,
  daysDone: 5,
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
const pet = () => ({ kind: "dog", name: "Rex", fed: "2000-01-01" });
// město po kapitole 3: zoo i farma postavené, hotové levely zoo 1 a farmy 1–2, zvíře v zoo
function city3() {
  const G = fresh({ pet: pet(), ch: 3, lv: 13, slots: { zoo: 0, market: 1, farm: 2 }, b: {} });
  const c = G.C(),
    q = c.quiz || (c.quiz = {});
  [
    ["zoo", 0],
    ["farm", 0],
    ["farm", 1],
    ["living", 0],
    ["body", 0],
  ].forEach(([k, i]) => (q[G.tKey(k, i)] = true));
  const z = G.zoo2();
  z.own.fox = 1;
  z.bought = { fox: G.CLOCK.now() - 5 * 864e5 };
  G.farm2().anim.hen = { own: 1 }; // Z-186 f: farma do ranního úkolu, až má zvíře nebo zasetá pole
  return G;
}
// odpovídá automaticky správně (bez chyb a nápovědy)
const autoOk = (G, stopAt = 1e9) => {
  let n = 0;
  G.sb.askWord = ({ onOk }) => {
    if (n++ < stopAt) onOk({ bad: false });
  };
  return () => n;
};
const slotSteps = (s) => s.filter((x) => /^(b\d|wl|rev$|games$)/.test(x.k));

test("Z-186 f: farma jen s 1. levelem (bez zvířat a polí) do ranního úkolu nepatří", () => {
  const G = city3();
  delete G.farm2().anim.hen;
  assert.ok(!G.bfCands().includes("farm"));
  G.farm2().fields[0] = { crop: "potato", t: G.CLOCK.now() };
  assert.ok(G.bfCands().includes("farm"));
});

test("Z-188: plán dne – mazlíček a všechny budovy s ranním úkolem, položek na místo podle tabulky, strop 25", () => {
  const G = city3();
  assert.deepEqual([...G.bfCands()].sort(), ["farm", "zoo"]);
  const M = G.ECON.MORNING;
  for (let d = 0; d < 3; d++) {
    G.CLOCK.skip(1);
    G.dayS();
    G.morningWin();
    const s = G.C().gd.s,
      bf = s.filter((x) => x.k === "bf"),
      p = s.find((x) => x.k === "pet");
    assert.deepEqual([...bf.map((x) => x.bid)].sort(), ["farm", "zoo"], "obě budovy každý den");
    assert.equal(p.n, M[2], "3 místa → 7 na místo");
    bf.forEach((x) => assert.equal(G.bfLoad(x.bid), M[2]));
    assert.ok(slotSteps(s).length >= 1, "slot nového učiva nikdy prázdný");
    G.C().pet.fed = G.CLOCK.today();
  }
  // tabulka podle počtu míst (jen mazlíček = 10, 2 místa = 8, …), minimum 5
  assert.deepEqual([...M], [10, 8, 7, 6, 5]);
  // po pauze: víc, ale celkem nejvýš 25
  G.CLOCK.skip(4);
  G.dayS();
  G.C().gd = null;
  G.morningWin();
  const s = G.C().gd.s,
    p = s.find((x) => x.k === "pet"),
    bf = s.filter((x) => x.k === "bf");
  const tot = p.n + bf.reduce((a, x) => a + x.n, 0);
  assert.ok(p.n > M[2] && tot <= G.ECON.MORNING_CAP, `po pauze víc, ale ≤ 25 (${tot})`);
});

test("Z-174 b, c: prázdný slot = lekce ze zásobníku (jen slova s kartičkou), pak opakování; lekce se nenabízí 2×", () => {
  const G = fresh({ pet: pet(), ch: 1, lv: 5 });
  const c = G.C(),
    q = c.quiz || (c.quiz = {});
  // všechny levely domu a postavy hotové → žádný level budovy do slotů
  ["living", "body", "pet"].forEach((k) => G.TOPIC[k].forEach((_, i) => (q[G.tKey(k, i)] = true)));
  G.CLOCK.skip(1);
  G.dayS();
  const s = G.dayPlan(),
    sl = slotSteps(s);
  assert.equal(sl.length, G.DAY_BLD, "oba sloty vyplněné");
  const wl = s.filter((x) => x.k.startsWith("wl"));
  assert.ok(wl.length >= 1, "lekce ze zásobníku");
  wl.forEach((x) => {
    const P = G.BONUSW.find((b) => b.id === x.pid);
    assert.ok(
      P.w.every((r) => G.cardSrc(r[0])),
      "jen slova s kartičkou",
    );
    assert.ok(!P.w.some((r) => / /.test(r[0]) && r[0].split(" ").length > 3), "slova, ne věty");
  });
  // naučeno jako bonus u truhly → v plánu už ne
  G.bonusDone()[wl[0].pid] = "2000-01-01";
  assert.ok(!G.dayPlan().some((x) => x.pid === wl[0].pid));
  // zásobník prázdný → opakování (slot nezůstane prázdný)
  G.BONUSW.forEach((P) => (G.bonusDone()[P.id] = "2000-01-01"));
  const s2 = G.dayPlan();
  assert.equal(slotSteps(s2).length, G.DAY_BLD);
  assert.ok(s2.some((x) => x.k === "rev"));
});

test("Z-174 g: farma – ⭐ a mince jen po krmení i sklizni, pole se sklidí a znovu zaseje", () => {
  const G = city3();
  const f = G.farm2();
  // zralé pole (hodinu – Z-196: déle než 12 h hotové = den bez péče)
  f.fields[0] = {
    crop: "potato",
    t: G.CLOCK.now() - G.cropT(G.CROPS.find((x) => x.id === "potato")).h * 36e5 - 36e5,
  };
  G.ecoTick(); // Z-196 hodnocení dní běží od prvního otevření
  const s0 = G.stars("farm"),
    p0 = (G.C().pend || {}).farm || 0;
  // jen krmení (sklizeň nedokončená) → nic
  autoOk(G, 2);
  G.bFeed("farm");
  assert.equal(G.stars("farm"), s0, "bez sklizně žádná ⭐");
  assert.ok(!G.bfDone("farm"));
  // celé: krmení + sklizeň
  autoOk(G);
  G.bFeed("farm");
  assert.equal(G.stars("farm"), s0, "Z-196: ⭐ až další ráno");
  assert.ok(((G.C().pend || {}).farm || 0) > p0, "mince čekají u farmy");
  assert.ok(G.bfDone("farm"));
  assert.equal(f.fields[0].crop, "potato", "pole znovu zaseté");
  assert.ok(f.fields[0].t > G.CLOCK.now() - 1000, "dozraje přes noc");
  // podruhé týž den: bez odměny
  G.bFeed("farm");
  G.CLOCK.skip(1);
  G.ecoTick();
  assert.equal(G.stars("farm"), s0 + 1, "den s péčí → +1 ⭐ (vyhodnoceno ráno)");
});

test("Z-174 f, Z-196: zoo – krmení 5 slov, odměna 1× denně, ⭐ podle péče", () => {
  const G = city3();
  const s0 = G.stars("zoo"),
    n = autoOk(G);
  G.ecoTick();
  G.bFeed("zoo");
  assert.equal(n(), G.bfLoad("zoo"));
  G.CLOCK.skip(1);
  G.ecoTick();
  assert.equal(G.stars("zoo"), s0 + 1, "Z-196: den s péčí → +1 ⭐");
  G.CLOCK.skip(3); // tři dny nenakrmeno
  G.ecoTick();
  assert.equal(
    G.stars("zoo"),
    Math.max(1, s0 + 1 - 3),
    "Z-196: za každý den bez péče −1 ⭐ (nejmíň 1)",
  );
  assert.ok(!G.bfDone("zoo"));
});

test("Z-175 c: nápověda a chyby snižují odměnu (nejméně polovina), 🔇 / nepoznaná řeč ne", () => {
  const G = city3();
  G.honReset();
  G.honHook();
  assert.equal(G.honMult(), 1);
  G.SND.play("wrong", undefined, { free: 1 }); // nepoznaná řeč (🔇 Nemůžu mluvit / poslouchat)
  assert.equal(G.honMult(), 1);
  G.SND.play("wrong");
  G.honHint();
  assert.ok(Math.abs(G.honMult() - 0.8) < 1e-9);
  for (let i = 0; i < 20; i++) G.SND.play("wrong");
  assert.equal(G.honMult(), 0.5, "nikdy méně než polovina");
  const c = G.C();
  c.pend = {};
  G.earnL(10, "main");
  const half = c.pend.main;
  G.honReset();
  c.pend = {};
  G.earnL(10, "main");
  assert.ok(Math.abs(half - c.pend.main * 0.5) <= 1, `polovina odměny (${half} z ${c.pend.main})`);
});

test("Z-175 e: ceny zvířat 50 / 100 / 200, ostatní v poměru 5 : 3", () => {
  const G = fresh({});
  assert.deepEqual(
    ["S", "M", "L"].map((k) => G.ECO.ZOO.SIZE[k].price),
    [50, 100, 200],
  );
  assert.equal(G.pxUp(30), 50);
  assert.equal(G.FLOOR_PRICE, 65);
  assert.ok(G.ECO.FARM.TIER[1].seed >= 8);
});
