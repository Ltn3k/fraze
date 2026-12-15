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

test("Z-174 a, f: plán dne – krmení mazlíčka + jedné budovy (15. 12.: každé aspoň 8), budovy se střídají, sloty vyplněné", () => {
  const G = city3();
  assert.deepEqual([...G.bfCands()].sort(), ["farm", "zoo"]);
  const seen = [];
  for (let d = 0; d < 4; d++) {
    G.CLOCK.skip(1);
    G.dayS();
    G.morningWin();
    const s = G.C().gd.s,
      bf = s.filter((x) => x.k === "bf"),
      p = s.find((x) => x.k === "pet");
    assert.equal(bf.length, 1, "v plánu právě jedno krmení budovy");
    seen.push(bf[0].bid);
    assert.ok(p.n >= 8 && G.bfLoad(bf[0].bid) >= 8, `mazlíček ${p.n} a budova ${G.bfLoad(bf[0].bid)} – obojí aspoň 8 (15. 12.)`);
    assert.ok(slotSteps(s).length >= 1, "slot nového učiva nikdy prázdný");
    G.C().pet.fed = G.CLOCK.today();
  }
  assert.ok(
    seen.every((x, i) => i === 0 || x !== seen[i - 1]),
    "budovy se střídají: " + seen,
  );
  // po pauze: krmení dohromady nejvýš 20
  G.CLOCK.skip(4);
  G.dayS();
  G.C().gd = null;
  G.morningWin();
  const s = G.C().gd.s,
    p = s.find((x) => x.k === "pet"),
    bf = s.find((x) => x.k === "bf");
  assert.ok(p.n + G.bfLoad(bf && bf.bid) <= 20 && p.n > 10, "po pauze víc, ale ≤ 20");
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
  f.fields[0] = { crop: "potato", t: G.CLOCK.now() - 3 * 864e5 }; // zralé pole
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
  assert.equal(G.stars("farm"), s0 + 1, "⭐ za obojí");
  assert.ok(((G.C().pend || {}).farm || 0) > p0, "mince čekají u farmy");
  assert.ok(G.bfDone("farm"));
  assert.equal(f.fields[0].crop, "potato", "pole znovu zaseté");
  assert.ok(f.fields[0].t > G.CLOCK.now() - 1000, "dozraje přes noc");
  // podruhé týž den: bez odměny
  G.bFeed("farm");
  assert.equal(G.stars("farm"), s0 + 1);
});

test("Z-174 f: zoo – krmení 5 slov, odměna 1× denně, hladová zvířata se netrestají", () => {
  const G = city3();
  const s0 = G.stars("zoo"),
    n = autoOk(G);
  G.bFeed("zoo");
  assert.equal(n(), G.BF_N.zoo);
  assert.equal(G.stars("zoo"), s0 + 1);
  G.CLOCK.skip(3); // tři dny nenakrmeno
  G.ecoTick();
  assert.equal(G.stars("zoo"), s0 + 1, "nekrmení nic nebere");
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
  assert.equal(c.pend.main, 5);
  G.honReset();
  G.earnL(10, "main");
  assert.equal(c.pend.main, 15);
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
