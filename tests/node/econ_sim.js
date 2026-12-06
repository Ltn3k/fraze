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
