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

console.log(
  "\n## Z-196 hvězdičky farmy a zoo za 14 dní (skutečný ecoTick a starDays, posun hodin)",
);
for (const [name, plan] of [
  ["pilný", () => true],
  ["průměrný", (d) => d % 2 === 0],
  ["nehraje", () => false],
]) {
  const G = fresh(5);
  const c = G.C();
  c.slots = { zoo: 0, market: 1, farm: 2 };
  G.ecoTick();
  const hist = [];
  for (let d = 0; d < 14; d++) {
    if (plan(d)) ["farm", "zoo"].forEach((id) => G.bfMark(id));
    G.CLOCK.skip(1);
    G.ecoTick();
    hist.push(G.stars("zoo"));
  }
  console.log(`⭐ ${name}: ${hist.join(" ")} -> produkce ${Math.round(G.starFx("zoo") * 100)} %`);
  if (name === "pilný") assert.equal(hist[hist.length - 1], 5);
  if (name === "nehraje")
    assert.ok(G.starFx("zoo") >= 0.8 - 1e-9, "Z-196 e: nehrající hráč se nepropadne pod 80 %");
}
assert.equal(fresh(1).ECON.STAR0, 3, "Z-196: start 3 ⭐");
console.log("\nOK");

// ── Z-175 f, h: mince za den podle stylu hraní (skutečné ECO, ECO.PAY, ECO.DAILY, LV, ecoTick) ──
// ── Z-175 / Z-182: mince za den po fázích (skutečné ECO.PAY, ecoTick, ECON) ──
// učení: krmení mazlíčka, 2 levely budov, gramatika (odpovědi × ECO.PAY.ans + BONUS), krmení budovy (zoo / farma
// střídavě), závěrečná hra, truhla – × poctivost (průměrný hráč ~0,7) × ECON fáze lx; produkce: pasivní příjem budov
// (skutečný ecoTick za 7 dní); zakázky (Z-187): poctivý hráč sklízí 3× denně a prodá vše, co vypěstuje (poptávka je vyšší).
const FIELDS_AT = (ch) =>
  ch < 3 ? 0 : Math.min(8, 1 + Math.max(1, Math.round((ch - 3) * 0.9 + 1)));
const ANIMS_AT = (ch) => ["hen", "sheep", "cow"].slice(0, ch >= 5 ? Math.min(3, ch - 4) : 0);
// sklizeň za den: pole střídavě rychlá / střední / pomalá plodina, zvířata; výroba čeká na sklizeň (Z-181 g)
function harvest(G, fo, anims, times, spd = 1, plus = 0) {
  const GR = G.ECO.FARM.GROW,
    AN = G.ECO.FARM.ANIM,
    mix = ["fast", "mid", "fast", "mid", "slow", "fast", "mid", "slow", "fast", "mid"];
  const units = [
    ...mix.slice(0, fo).map((g) => ({ h: GR[g].h, y: GR[g].y + plus, seed: GR[g].seed })),
    ...anims.map((k) => ({ h: AN[k].h, y: AN[k].y, seed: 0 })),
  ];
  let pcs = 0,
    seed = 0;
  const t0 = units.map(() => times[0]);
  for (let d = 0; d < 7; d++)
    for (const h of times) {
      const now = d * 24 + h;
      units.forEach((u, i) => {
        if (now - t0[i] >= u.h * spd - 1e-9 && !(d === 0 && h === times[0])) {
          pcs += u.y;
          seed += u.seed;
          t0[i] = now;
        }
      });
    }
  return { pcs: pcs / 7, seed: seed / 7 };
}
const TIMES = { "ráno + večer": [8, 20], "3× denně": [8, 13, 19], "4× denně": [8, 12, 16, 20] };
// Z-187: mince ze zakázek = prodané kusy × opc + základ za zakázku − osivo; prodá se nejvýš poptávka (125 % kapacity)
function ordCoins(G, ph, fo, anims, times, spd = 1, sf = 1) {
  const hv0 = harvest(G, fo, anims, times, spd),
    hv = { pcs: hv0.pcs * sf, seed: hv0.seed }, // Z-196 ⭐ farmy: kusy × 0,8–1,2
    cap = fo * 12 * (spd < 1 ? 1.5 : 1) + anims.length * 12 * (spd < 1 ? 1.5 : 1),
    sold = Math.min(hv.pcs, cap * G.ECON.ORD.DEMAND),
    n = Math.max(2, (cap * G.ECON.ORD.DEMAND) / G.ECON.ORD.WAVES.length / G.ECON.ORD.PER_WAVE),
    cnt = sold / n;
  return { coins: sold * ph.opc + cnt * G.ECON.ORD_BASE - hv.seed, sold, cap, n, seed: hv.seed };
}
function dayCoins(ch, st = 3) {
  const G = fresh(ch);
  const c = G.C();
  c.slots = Object.fromEntries(
    G.STORY.filter((m) => m.kind === "build" && G.PROG.open(m.id)).map((m, i) => [m.id, i]),
  );
  const P = G.ECO.PAY,
    ph = G.econPh(),
    RW = { w: 1, p: 1, s: 2 },
    mainAns = G.LV.reduce((a, l) => a + l.w.reduce((b, x) => b + RW[x.t], 0) * 2, 0) / G.LV.length,
    chest = G.ECO.DAILY.COINS.reduce((a, b) => a + b, 0) / G.ECO.DAILY.COINS.length,
    fg = G.FG[0].c;
  const e = G.eco();
  e.t = e.active = G.CLOCK.now();
  c.coins = 5000;
  let passive = 0;
  for (let d = 0; d < 7; d++) {
    const c0 = c.coins;
    G.CLOCK.skip(1);
    G.ecoTick();
    const bank = Object.values(e.bank).reduce((a, b) => a + Math.floor(b), 0);
    e.bank = {};
    passive += bank + (c.coins - c0);
  }
  passive = (passive / 7) * (1 + (st - G.ECON.STAR0) * G.ECON.STAR_FX); // Z-196 vstupné zoo
  const learn = (h) =>
    ((P.pet + 2 * P.lvB + G.BONUS + (ch >= 1 ? P.bfeed : 0) + (ch >= 3 ? P.farm : 0)) * h +
      mainAns * P.ans) *
      ph.lx +
    fg +
    chest;
  const fo = FIELDS_AT(ch),
    sf = 1 + (st - G.ECON.STAR0) * G.ECON.STAR_FX,
    oc = ch >= 3 ? ordCoins(G, ph, fo, ANIMS_AT(ch), TIMES["3× denně"], 1, sf) : { coins: 0 },
    orders = Math.max(0, oc.coins);
  const extra = P.stash + P.game;
  const mk = (h, x = 0) => {
    const l = learn(h) + x;
    return {
      learn: l,
      prod: passive,
      orders: h ? orders * h : 0,
      total: l + passive + (h ? orders * h : 0),
    };
  };
  return {
    G,
    ph,
    fo,
    poctivý: mk(1),
    průměrný: mk(0.7),
    nehrající: { learn: 0, prod: passive, orders: 0, total: passive },
    "s extra úkoly": mk(1, extra),
  };
}
console.log("\n## Mince za den po fázích (Z-175, Z-182 c): učení : produkce : zakázky");
const PH = {};
for (const ch of [1, 4, 7, 10]) {
  const D = dayCoins(ch),
    H = D["poctivý"],
    pc = (v) => Math.round((v / H.total) * 100);
  PH[D.ph.id] = D;
  console.log(
    `kap. ${ch} (${D.ph.cs}, ${D.fo} polí): poctivý ~${Math.round(H.total)} 🪙/den (cíl ${D.ph.inc}) = učení ${pc(H.learn)} % : produkce ${pc(H.prod)} % : zakázky ${pc(H.orders)} % · průměrný ~${Math.round(D["průměrný"].total)} · nehrající ~${Math.round(D.nehrající.total)} · s extra úkoly ~${Math.round(D["s extra úkoly"].total)}`,
  );
  assert.ok(
    Math.abs(H.total - D.ph.inc) / D.ph.inc <= 0.15,
    `kap. ${ch}: příjem odpovídá tabulce ECON (${H.total})`,
  );
  assert.ok(H.orders <= 0.25 * H.total, `kap. ${ch}: zakázky nad 25 % příjmu`);
  assert.ok(H.learn >= 0.5 * H.total, `kap. ${ch}: učení je hlavní zdroj`);
  if (ch >= 3) {
    assert.ok(Math.abs(pc(H.learn) - 80) <= 10, `kap. ${ch}: učení ~80 % (${pc(H.learn)})`); // 16. 12. bez pasivního příjmu trhu
    assert.ok(pc(H.prod) <= 10, `kap. ${ch}: produkce budov skoro nic (${pc(H.prod)})`);
    assert.ok(Math.abs(pc(H.orders) - 20) <= 10, `kap. ${ch}: zakázky ~20 % (${pc(H.orders)})`);
  }
  assert.ok(
    D["průměrný"].total < H.total && D["průměrný"].total > D.nehrající.total,
    "poctivost se vyplatí",
  );
}
{
  // Z-196 e: dopad hvězdiček ve středu hry (kap. 7): 5 ⭐ / 3 ⭐ / 1 ⭐
  const T = [5, 3, 1].map((st) => dayCoins(7, st)),
    tot = T.map((D) => D["poctivý"].total);
  console.log(
    `\n## Z-196 ⭐ ve středu hry (kap. 7, poctivý): 5 ⭐ ~${Math.round(tot[0])} · 3 ⭐ ~${Math.round(tot[1])} · 1 ⭐ ~${Math.round(tot[2])} 🪙/den (±${Math.round((tot[0] - tot[2]) / 2)})`,
  );
  const ph = T[1].ph;
  T.forEach((D, i) =>
    assert.ok(
      Math.abs(D["poctivý"].total - ph.inc) / ph.inc <= 0.15,
      `${[5, 3, 1][i]} ⭐: poctivý den v toleranci ECON (${D["poctivý"].total})`,
    ),
  );
  assert.ok((tot[0] - tot[2]) / 2 <= 8, "dopad ⭐ jen pár mincí denně");
}
{
  // Z-175 / Z-182 a: zvířata v zoo 1–4 dny, malé 0,5–1 den (fáze farma)
  const D = PH.farm,
    H = D["poctivý"].total,
    S = D.G.ECO.ZOO.SIZE,
    dn = (p) => +(p / H).toFixed(1);
  console.log(
    `zvířata v zoo (fáze farma): malé ${dn(S.S.price)} d, střední ${dn(S.M.price)} d, velké ${dn(S.L.price)} d`,
  );
  assert.ok(dn(S.S.price) >= 0.5 && dn(S.S.price) <= 1, "malé zvíře za půl až celý den");
  assert.ok(dn(S.M.price) >= 1 && dn(S.L.price) <= 4, "zvířata 1–4 dny");
  const nh = D.nehrající.total;
  assert.ok(
    nh <= 25,
    `den bez hraní nejvýš přilepšení (${nh}) – 16. 12. trh a obchod samy nevydělávají`,
  );
}
// ── Z-182 e: dny 1–60 – kdy si který hráč koupí 1. zvíře, traktor a další vylepšení ──
{
  const CHD = [3, 7, 11, 15, 19, 24, 28, 32, 36, 40, 44]; // dokončené kapitoly (pace_sim)
  const chAt = (d) => CHD.filter((x) => x <= d).length;
  const inc = {};
  for (let ch = 0; ch <= 11; ch++) inc[ch] = dayCoins(ch);
  const G = inc[5].G,
    U = [...G.ECON.UPG].sort((a, b) => G.upgPrice(a.id) - G.upgPrice(b.id));
  const kinds = ["poctivý", "průměrný", "s extra úkoly"];
  console.log(
    "\n## Dny 1–60 (Z-182 e): příjem a nákupy (vše se šetří, kupuje se nejlevnější další cíl)",
  );
  const res = {};
  for (const k of kinds) {
    let coins = 0,
      buy = [
        { id: "animal", e: "🦁", cs: "1. zvíře v zoo", p: G.ECO.ZOO.SIZE.S.price, from: 4 },
      ].concat(
        U.map((u) => ({
          id: u.id,
          e: u.e,
          cs: u.cs,
          p: G.upgPrice(u.id),
          kind: u.kind,
          from: { farm: 12, zoo: 4, market: 8 }[u.b],
        })),
      ),
      log = [],
      days = [];
    const got = {};
    for (let d = 1; d <= 60; d++) {
      const v = inc[chAt(d)][k].total;
      coins += v;
      days.push(Math.round(v));
      for (const b of buy) {
        if (got[b.id] || d < b.from) continue;
        if (coins >= b.p) {
          coins -= b.p;
          got[b.id] = d;
          log.push(`${b.e} ${b.cs} den ${d}`);
        }
        break; // šetří se na nejbližší cíl v pořadí
      }
    }
    res[k] = got;
    console.log(
      `${k}: příjem/den ${[1, 10, 20, 30, 45, 60].map((d) => `d${d} ${days[d - 1]}`).join(", ")}\n  ${log.join(" · ")}`,
    );
  }
  // velký cíl: od chvíle, kdy se dá koupit (fáze a budova), poctivě 10–30 dní šetření
  const H = inc[5]["poctivý"].total;
  U.filter((u) => u.kind === "goal").forEach((u) => {
    const ph = G.ECON.PHASES.find((p) => p.id === u.ph),
      d = G.upgPrice(u.id) / inc[Math.max(ph.ch, 3)]["poctivý"].total;
    console.log(
      `velký cíl ${u.e} ${u.cs}: ${G.upgPrice(u.id)} 🪙 = ${d.toFixed(1)} dne poctivého hraní (fáze ${ph.id})`,
    );
    assert.ok(
      d >= 10 && d <= 30,
      `${u.cs}: velký cíl za 10–30 dní poctivého hraní (${d.toFixed(1)})`,
    );
  });
  U.filter((u) => u.kind === "upgrade").forEach((u) => {
    const ph = G.ECON.PHASES.find((p) => p.id === u.ph),
      d = G.upgPrice(u.id) / inc[Math.max(ph.ch, 3)]["poctivý"].total;
    assert.ok(d >= 4 && d <= 11, `${u.cs}: vylepšení za 5–10 dní (${d.toFixed(1)})`);
  });
  assert.ok(res["poctivý"].tractor, "poctivý hráč má traktor do 60 dní");
  assert.ok(res["s extra úkoly"].tractor <= res["poctivý"].tractor, "s extra úkoly dřív");
  assert.ok(H > 0);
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

// ── Z-181 e: farma – kusy a mince za den podle toho, kolikrát denně hráč sklízí (výroba stojí, dokud se nesklidí) ──
{
  const G = fresh(5);
  const GR = G.ECO.FARM.GROW,
    AN = G.ECO.FARM.ANIM;
  const pats = { "ráno + večer": [8, 20], "3× denně": [8, 14, 20], "4× denně": [8, 12, 16, 20] };
  // 8 polí: 3 rychlá, 3 střední, 2 pomalá + slepice, ovce, kráva
  const units = [
    ...["fast", "fast", "fast", "mid", "mid", "mid", "slow", "slow"].map((g) => ({
      h: GR[g].h,
      y: GR[g].y,
      seed: GR[g].seed,
    })),
    ...["hen", "sheep", "cow"].map((k) => ({ h: AN[k].h, y: AN[k].y, seed: 0 })),
  ];
  const sim = (times, spd) => {
    let pcs = 0,
      seed = 0;
    const t0 = units.map(() => 8); // zaseto / nakrmeno první ráno v 8:00
    for (let d = 0; d < 7; d++)
      for (const h of times) {
        const now = d * 24 + h;
        units.forEach((u, i) => {
          if (now - t0[i] >= u.h * spd - 1e-9 && !(d === 0 && h === 8)) {
            pcs += u.y;
            seed += u.seed;
            t0[i] = now; // hned další várka
          }
        });
      }
    return { pcs: pcs / 7, seed: seed / 7 };
  };
  console.log(
    "\n## Farma (Z-181): kusy za den (8 polí 3 rychlá / 3 střední / 2 pomalá + slepice, ovce, kráva)",
  );
  const rows = [];
  for (const [nm, ts] of Object.entries(pats))
    for (const tr of [false, true]) {
      const r = sim(ts, tr ? 2 / 3 : 1),
        need = (G.population() * G.ECO.PORTION_DAY) / G.INV_P;
      rows.push({ nm, tr, ...r });
      console.log(
        `${nm}${tr ? " + traktor" : ""}: ~${r.pcs.toFixed(1)} ks/den (město sní ~${need.toFixed(0)} ks), osivo ${r.seed.toFixed(0)} 🪙/den; mince z farmy jen přes zakázky (bonus)`,
      );
    }
  const rate = 11 * 0.5 * 24; // teoretický strop 0,5 ks/h na jednotku
  rows.forEach((r) =>
    assert.ok(r.pcs <= rate * (r.tr ? 1.5 : 1) + 1e-9, "víc než strop výnosnosti"),
  );
  assert.ok(rows[0].pcs < rows[4].pcs, "častější sklízení dá víc");
}
// ── Z-187 a, f: poptávka trhu vs. produkce farmy na každé úrovni farmy, příjem s plnou farmou ──
{
  console.log("\n## Trh (Z-187): poptávka vs. produkce farmy (kusy za den)");
  const G = fresh(11);
  const c = G.C();
  c.slots = { farm: 2, market: 1, zoo: 3 };
  c.quiz = c.quiz || {};
  for (let j = 0; j < G.TOPIC.market.length; j++) c.quiz[G.tKey("market", j)] = 1;
  const f = G.farm2();
  const rows = [];
  for (let lv = 1; lv <= 10; lv++) {
    const tr = lv === 10;
    if (lv <= 9) c.quiz[G.tKey("farm", lv - 1)] = 1;
    // zvířata se kupují od L2 (slepice), L3 ovce, L4 kráva
    ["hen", "sheep", "cow"].forEach((k, j) => {
      if (lv >= j + 2) f.anim[k] = { own: 1, t: G.CLOCK.now() };
    });
    if (tr) f.tractor = 1;
    const cap = G.farmCap(),
      dem = G.ordDemand(),
      fo = G.fieldsOpen(),
      an = Object.keys(f.anim).filter((k) => f.anim[k].own),
      hv3 = harvest(G, fo, an, TIMES["3× denně"], tr ? 2 / 3 : 1).pcs,
      hv4 = harvest(G, fo, an, TIMES["4× denně"], tr ? 2 / 3 : 1).pcs;
    rows.push({ lv, cap, dem, hv4 });
    console.log(
      `farma ${tr ? "L9 + traktor" : "L" + lv}: ${fo} polí, ${an.length} zvířat · max. produkce ${cap} ks · poptávka ${dem} ks · sklizeň 3× denně ~${Math.round(hv3)}, 4× denně ~${Math.round(hv4)}`,
    );
    assert.ok(dem > cap && dem > hv4, `L${lv}: poptávka převyšuje produkci`);
  }
  // f: poctivý den s plnou farmou a traktorem (sklízí 3× denně) – nejvýš zhruba dvojnásobek dnešních ~56 🪙
  const D = dayCoins(10),
    ph = D.ph,
    oc = ordCoins(G, ph, 8, ["hen", "sheep", "cow"], TIMES["3× denně"], 2 / 3),
    tot = D["poctivý"].learn + D["poctivý"].prod + Math.max(0, oc.coins);
  console.log(
    `plná farma + traktor: zakázky ~${Math.round(oc.coins)} 🪙/den (prodáno ~${Math.round(oc.sold)} ks, osivo ${Math.round(oc.seed)} 🪙) → poctivý den ~${Math.round(tot)} 🪙 (${(tot / 56).toFixed(1)}× dnešních 56)`,
  );
  assert.ok(tot <= 56 * 2.3, `s plnou farmou nejvýš zhruba dvojnásobek (${Math.round(tot)})`);
}
console.log("OK");
