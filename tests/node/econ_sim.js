#!/usr/bin/env node
// Z-134 f: simulace ekonomiky na skutečném kódu (ECO, ECO.FARM, PROG, ecoTick) – žádná opsaná čísla.
// 1) jídlo po kapitolách: kolik polí je otevřených, výnos podle ECO.FARM, potřeba lidí podle ECO.PORTION_DAY,
//    doprava podle ECO.TRANS; 2) hodnocení ⭐ za 14 dní (pilný / průměrný / nehraje) přes skutečný ecoTick
//    a posun hodin CLOCK; bez úpadku za nepřítomnost (Z-135). Spuštění: node tests/node/econ_sim.js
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
const city = (ch, extra = {}) => {
  const slots = {};
  ["zoo", "market", "farm", "shop", "cafe"].forEach((id, i) => {
    if (ch >= { zoo: 2, market: 2, farm: 3, shop: 5, cafe: 7 }[id]) slots[id] = i;
  });
  return { ...base, ch, lv: ch * 4 + 1, slots, b: {}, ...extra };
};
const fresh = (ch, extra) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: city(ch, extra) },
    srs: {},
    dev: true,
  });

console.log("## Jídlo po kapitolách (skutečné ECO)");
for (let ch = 3; ch <= 10; ch++) {
  const G = fresh(ch);
  // sloty podle skutečných bran
  const c = G.C();
  c.slots = Object.fromEntries(
    G.STORY.filter((m) => m.kind === "build" && G.PROG.open(m.id)).map((m, i) => [m.id, i]),
  );
  const F = G.ECO.FARM,
    tier = ch >= 7 ? 3 : ch >= 4 ? 2 : 1,
    fields = G.fieldsOpen ? G.fieldsOpen() : F.FIELDS0,
    prod = fields * F.TIER[tier].y * (24 / F.TIER[tier].h / 3), // sklizeň zhruba 3× za den, kdy hráč přijde
    people = G.population() * G.ECO.PORTION_DAY,
    trans = G.ECO.TRANS.filter((t, i) => i === 0 || t.need()).pop().cap;
  console.log(
    `kap. ${ch}: polí ${fields}, produkce ~${Math.round(prod)}/den, lidé ${people}/den, doprava ${trans} -> pokrytí ${Math.min(1, prod / people, trans / people).toFixed(2)}`,
  );
}

console.log("\n## Hodnocení ⭐ za 14 dní (skutečný ecoTick, posun hodin)");
for (const [name, plan] of [
  ["pilný", () => 2],
  ["průměrný", (d) => (d % 2 === 0 ? 1 : 0)],
  ["nehraje", () => 0],
]) {
  const G = fresh(5);
  const e = G.eco();
  e.t = e.active = G.CLOCK.now();
  const hist = [];
  let inc = 0;
  for (let d = 0; d < 14; d++) {
    G.CLOCK.skip(1);
    G.ecoTick();
    const n = plan(d);
    if (n) G.addStar("market", n);
    inc += G.rateH("market", 1) * 24;
    hist.push(G.stars("market"));
  }
  console.log(`⭐ ${name}: ${hist.join(" ")} -> příjem trhu za 14 dní ~${Math.round(inc)} 🪙`);
  if (name === "nehraje")
    assert.ok(
      hist.every((s) => s === G.ECO.STAR0),
      "Z-135: bez hraní hodnocení neklesá",
    );
}
assert.equal(fresh(1).ECO.STAR0, 2, "Z-72: budovy začínají na 2 ⭐");
console.log("\nOK");

// ── Z-175 f, h: mince za den podle stylu hraní (skutečné ECO, ECO.PAY, ECO.DAILY, LV, ecoTick) ──
console.log("\n## Mince za den (Z-175): poctivý / průměrný / nehrající / s extra úkoly");
{
  const G = fresh(5);
  const P = G.ECO.PAY,
    RW = { w: 1, p: 1, s: 2 },
    mainAns = G.LV.reduce((a, l) => a + l.w.reduce((b, x) => b + RW[x.t], 0) * 2, 0) / G.LV.length,
    chest = G.ECO.DAILY.COINS.reduce((a, b) => a + b, 0) / G.ECO.DAILY.COINS.length,
    fg = G.FG[0].c;
  // pasivní příjem za den (skutečný ecoTick: sklad u budov, údržba), kap. 5: trh, zoo, farma
  const c = G.C(),
    e = G.eco();
  e.t = e.active = G.CLOCK.now();
  c.coins = 1000;
  let passive = 0;
  for (let d = 0; d < 7; d++) {
    const c0 = c.coins;
    G.CLOCK.skip(1);
    G.ecoTick();
    const bank = Object.values(e.bank).reduce((a, b) => a + Math.floor(b), 0);
    e.bank = {};
    passive += bank + (c.coins - c0);
  }
  passive /= 7;
  // učení za herní den: krmení mazlíčka, 2 levely budov, gramatika (odpovědi × ECO.PAY.ans + BONUS), krmení budovy
  // (zoo / farma střídavě), závěrečná hra, truhla; poctivost honMult (průměrný hráč ~0,7 – nápověda, chyby)
  const learn = (h) =>
    (P.pet + 2 * P.lvB + G.BONUS + (P.bfeed + P.farm) / 2) * h + mainAns * P.ans + fg + chest;
  const extra = P.stash + P.game;
  const style = {
    poctivý: passive + learn(1),
    průměrný: passive + learn(0.7),
    nehrající: passive,
    "s extra úkoly": passive + learn(1) + extra,
  };
  const S = G.ECO.ZOO.SIZE,
    dn = (v, p) => +(p / v).toFixed(1);
  Object.entries(style).forEach(([k, v]) =>
    console.log(
      `${k}: ~${Math.round(v)} 🪙/den → malé zvíře ${dn(v, S.S.price)} d, střední ${dn(v, S.M.price)} d, velké ${dn(v, S.L.price)} d`,
    ),
  );
  const H = style["poctivý"],
    X = style["s extra úkoly"];
  assert.ok(H >= 40 && H <= 65, `poctivý den cca 50 🪙 (${H})`);
  assert.ok(passive >= 4 && passive <= 16, `den bez hraní cca 10 🪙 (${passive})`);
  assert.ok(dn(H, S.S.price) <= 1.5, "malé zvíře zhruba za den");
  assert.ok(dn(H, S.M.price) >= 1.5 && dn(H, S.M.price) <= 2.5, "střední za 2 dny");
  assert.ok(dn(H, S.L.price) >= 3 && dn(H, S.L.price) <= 5, "velké za 4 dny");
  assert.ok(dn(H, S.L.price) - dn(X, S.L.price) >= 0.7, "s extra úkoly o 1–2 dny dřív");
  assert.ok(
    style["průměrný"] < H && style["průměrný"] > style["nehrající"],
    "poctivost se vyplatí",
  );
}
console.log("OK");

// ── Z-180 h: sklad po položkách – kolik kusů za den sní obyvatelé a zoo, na kolik dní vystačí plná sklizeň ──
{
  const G = fresh(5);
  const e = G.eco();
  e.inv = { potato: 30, apple: 30, egg: 10, wool: 5 };
  e.t = e.active = G.CLOCK.now();
  const k0 = G.invFood();
  G.CLOCK.skip(1);
  G.ecoTick();
  const eaten = k0 - G.invFood();
  console.log(
    `\n## Sklad (Z-180): kap. 5 sní obyvatelé a zoo ~${eaten.toFixed(1)} kusů/den; zbylo ${JSON.stringify(Object.fromEntries(Object.entries(G.inv()).map(([k, v]) => [k, Math.floor(v)])))}`,
  );
  assert.ok(eaten > 0, "jídlo ubývá ze skladu");
  assert.equal(G.inv().wool, 5, "vlna se nejí");
}
console.log("OK");
