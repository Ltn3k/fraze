#!/usr/bin/env node
// Z-160 simulace tempa na skutečném obsahu (logika v js/dev/sim.js – simPace, Z-191) (LV, TGATE, SGATE, TOPIC, STORY, DAY_MAIN, DAY_BLD).
// Den 1: startovní slova (2 skupiny), prohlídka, kap. 1 L1 a L2, mazlíček (bez limitu, den končí jeho pojmenováním).
// Od dne 2: max DAY_MAIN nový level hlavní budovy (gramatika) + max DAY_BLD nové levely budov (slova), test kapitoly zdarma
// (jen když jsou otevřené levely budov hotové – jako testInfo/bTodo). Brány levelů budov podle postupu (i zlomky kap. 1),
// stavba budovy trvá přes noc. Vypíše plán prvních dnů a ve který den se otevře mazlíček, zoo, trh, farma, obchod.
// Spuštění: node tests/node/pace_sim.js [dní]
const assert = require("node:assert/strict");
const load = require("./load.js");
const G = load({
  lang: "en",
  langs: {},
  cityP: { name: "T", g: "m" },
  city2: {
    en: { v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: 1, v10: 1, v11: 1, v12: 1, onb: 9 },
  },
  srs: {},
});
const DAYS = +process.argv[2] || 80;
const NCH = G.CHS.length;
// Z-191: simulace je sdílená s dev „📅 Skok na den N“ (js/dev/sim.js)
const R = G.simPace(DAYS);
const { lines, when, stats, mkDays, farmEv, stashOut, stashAll, bad } = R;
console.log(
  `## Tempo (den 1: kap. 1 L1–L2 + mazlíček; pak ${G.DAY_MAIN} gramatika + ${G.DAY_BLD} levely slov denně)\n` +
    lines.slice(0, 15).join("\n"), // Z-161 d: plán dnů 1–15
);
console.log(
  "\nMilníky: " +
    ["pet", "zoo", "market", "farm", "shop", "cafe", "station"]
      .map((k) => `${k} den ${when[k] || "–"}`)
      .join(", ") +
    "\nKapitoly hotové: " +
    Array.from({ length: NCH }, (_, i) => `${i + 1}: den ${when["ch" + (i + 1)] || "–"}`).join(
      ", ",
    ),
);
// Z-178 f: levely trhu (otevřou se podle TGATE.market, hrají se popořadě)
// Z-183 f: kdy se otevře které pole a která plodina (pole po jednom s levely farmy, plodina s levelem, kde se učí)
{
  const out = [],
    cropAt = {};
  G.CROPS.forEach((cr) => {
    const w = G.cropSrc(cr.id)[0];
    if (!w) return;
    const ev = farmEv.find((e) => e.k === w.b && e.n === w.i + 1);
    cropAt[cr.id] = ev ? ev.day : null;
  });
  farmEv
    .filter((e) => e.k === "farm")
    .forEach((e) => {
      const nf = e.n <= 7 ? Math.min(8, e.n + 1) : null,
        cr = Object.keys(cropAt).filter((c) => cropAt[c] === e.day);
      out.push(
        `den ${e.day}: farma L${e.n}${nf ? ` → ${nf} polí` : ""}${cr.length ? ` · plodiny: ${cr.join(", ")}` : ""}`,
      );
    });
  Object.entries(cropAt)
    .filter(([c, d]) => !farmEv.some((e) => e.k === "farm" && e.day === d))
    .forEach(([c, d]) => out.push(`den ${d || "–"}: ${c} (z trhu)`));
  console.log(
    `\n## Farma (Z-183): pole a plodiny\n${out.join("\n")}\npole 9 a 10: za ${G.FIELD_X.join(" / ")} 🪙`,
  );
  assert.ok(
    farmEv.filter((e) => e.k === "farm").length >= 7,
    "farma se v simulaci dohraje aspoň do L7",
  );
}
console.log(`\nTrh (${G.TOPIC.market.length} levelů): ${mkDays.join(", ")}`);
assert.ok(mkDays.length >= 8, "trh se v simulaci dohraje aspoň do L8");
// Z-160 f: cílový plán prvních dnů
assert.match(lines[1], /kap\. 1 L3/);
assert.match(lines[1], /body L1/);
assert.match(lines[1], /living L1/);
assert.match(lines[1], /stavba Zoo/); // Z-206: zoo se staví den 2 (po kap. 1 L3)
assert.match(lines[2], /otevřít zoo.*zoo L1.*kap\. 1 L4.*test kap\. 1/); // den 3: otevření + zoo L1 + L4 + test
assert.deepEqual([...bad], [], "každý den musí končit háčkem přes noc");
// Z-206: zoo den 3 (dřív den 4), ostatní milníky beze změny; ve dnech 4–15 aspoň 1 level slov denně (kromě dne testu)
assert.equal(when.zoo, 3);
assert.deepEqual([when.market, when.farm, when.shop, when.cafe, when.station], [8, 12, 25, 33, 42]);
assert.deepEqual(
  Array.from({ length: 11 }, (_, i) => when["ch" + (i + 1)]),
  [3, 7, 11, 15, 19, 24, 28, 32, 37, 41, 47],
);
// Z-174: každý slot nového učiva je vyplněný (level budovy, lekce ze zásobníku, nebo opakování)
stats.forEach((x) => assert.equal(x.slots.length, x.nSlot, `den ${x.day}: prázdný slot`));
lines
  .slice(3, 15)
  .forEach(
    (l) => /test kap\./.test(l) || assert.match(l, /(living|body|pet|zoo|market|farm) L\d|📚/, l),
  );
// Z-174 h: nová slova za den, dokud je zásobník (bez dnů testu kapitoly)
const live = stats.filter((x) => !stashOut || x.day < stashOut),
  avg = live.reduce((a, x) => a + x.nw, 0) / live.length;
console.log(
  `\nNová slova za den (dny 2–${(stashOut || DAYS) - 1}): průměr ${avg.toFixed(1)}, min ${Math.min(...live.map((x) => x.nw))}, max ${Math.max(...live.map((x) => x.nw))} · zásobník (${stashAll.length} lekcí) došel den ${stashOut || "–"}`,
);
assert.ok(avg >= 8 && avg <= 14, "nová slova za den v průměru cca 8–12");
live.forEach((x) => assert.ok(x.nw >= 5, `den ${x.day}: málo nových slov (${x.nw})`));
console.log("OK");

// ── Z-174 h: vzorce hraní na skutečném kódu (dayPlan / morningWin / krmení / ⏩ Pokračovat hned) ──
// každý den · ob den · 3 dny hraní / 4 pauza · každý den s ⏩ Pokračovat hned. Hlídá: slot nového učiva nikdy
// prázdný, krmení (mazlíček + budova) ≤ 20, příjezd zvířete se ve ranním okně ukáže jen jednou, levely jdou popořadě.
function pattern(name, play, cont) {
  const H = load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: {
      en: {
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
        ch: 3,
        lv: 13,
        slots: { zoo: 0, market: 1, farm: 2 },
        b: {},
        pet: { kind: "dog", name: "Rex", fed: "2000-01-01" },
      },
    },
    srs: {},
    dev: true,
  });
  const c = H.C(),
    q = c.quiz || (c.quiz = {});
  [
    ["zoo", 0],
    ["farm", 0],
    ["farm", 1],
    ["living", 0],
    ["body", 0],
  ].forEach(([k, i]) => (q[H.tKey(k, i)] = true));
  const z = H.zoo2();
  z.own.zebra = 1;
  z.bought = { zebra: H.CLOCK.now() }; // přijede přes noc
  let arr = 0,
    maxFeed = 0,
    lvPrev = c.lv,
    played = 0;
  const round = () => {
    H.dayS();
    const g0 = c.gd;
    H.morningWin();
    const s = c.gd.s,
      p = s.find((x) => x.k === "pet"),
      bf = s.filter((x) => x.k === "bf");
    if (/zebra/i.test(JSON.stringify(c.arrSeen || {})))
      arr = Object.keys(c.arrSeen).filter((k) => k === "zzebra").length;
    maxFeed = Math.max(maxFeed, (p ? p.n : 0) + bf.reduce((a, x) => a + (x.n || 0), 0)); // Z-188 všechny budovy
    const sl = s.filter((x) => /^(b\d|wl|rev$|games$)/.test(x.k));
    assert.ok(
      sl.length >= 1,
      `${name}: den bez slotu nového učiva ${JSON.stringify(s.map((x) => x.k))}`,
    );
    // dohrát den
    s.forEach((x) => {
      if (x.k === "pet") ((c.pet.fed = H.CLOCK.today()), (c.pet.fedCal = H.calToday()));
      if (x.k === "bf") H.bfFed()[x.bid] = H.CLOCK.today();
      if (x.bk) ((q[H.tKey(x.bk, x.bi)] = true), H.dayCount("b"));
      if (x.pid) H.bonusDone()[x.pid] = H.CLOCK.today();
      if (x.k === "rev") H.dayS().rv = 1;
      if (x.k === "games") H.dayS().gp = 1;
      if (x.k === "main" && !x.tonly) (c.lv++, H.dayCount());
    });
    assert.ok(c.lv >= lvPrev, "levely hlavní budovy jen dopředu");
    lvPrev = c.lv;
    c.gd.done = 1;
    H.dayClose();
    played++;
  };
  for (let d = 0; d < 21; d++) {
    if (play(d)) {
      round();
      if (cont && !H.contUsed()) {
        H.A.S.contCal = H.calToday();
        H.A.S.contD = (H.A.S.contD || 0) + 1;
        H.CLOCK.skip(1);
        round();
      }
    }
    H.CLOCK.skip(1);
  }
  assert.ok(
    maxFeed <= H.ECON.MORNING_CAP,
    `${name}: krmení ${maxFeed} > ${H.ECON.MORNING_CAP} (Z-188 strop)`,
  );
  assert.ok(arr <= 1, `${name}: příjezd zvířete se opakuje`);
  console.log(
    `${name}: odehráno ${played} herních dnů, krmení max ${maxFeed}, daysDone ${c.daysDone || 0}`,
  );
}
console.log("\n## Vzorce hraní (Z-174 h)");
pattern("každý den", () => true);
pattern("ob den", (d) => d % 2 === 0);
pattern("3 dny hraní / 4 pauza", (d) => d % 7 < 3);
pattern("každý den + ⏩ Pokračovat hned", () => true, true);
console.log("OK");

// ── Z-177 f: rotace slov u krávy – za 14 dní aspoň 8 různých slov (krmení na farmě + produkt) ──
{
  const H = load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: {
      en: {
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
        ch: 5,
        lv: 21,
        slots: { farm: 2 },
        b: {},
      },
    },
    srs: {},
    dev: true,
  });
  const q = H.C().quiz || (H.C().quiz = {});
  [
    ["farm", 0],
    ["farm", 1],
    ["body", 0],
    ["pet", 0],
    ["pet", 2],
  ].forEach(([k, i]) => (q[H.tKey(k, i)] = true));
  const cow = new Set();
  for (let d = 0; d < 14; d++) {
    H.CLOCK.skip(1);
    H.fpQuestions(["cow"], H.fpFarmKeys, H.BF_N.farm).forEach((x) => cow.add(x.k));
    const p = H.fpPick(H.FEEDPOOL.cow, new Set(["cow", "milk"]));
    if (p) cow.add(p.k);
  }
  console.log(
    `\n## Rotace slov (Z-177): kráva za 14 dní ${cow.size} různých slov: ${[...cow].join(", ")}`,
  );
  assert.ok(cow.size >= 8, "u krávy se za 14 dní vystřídá aspoň 8 různých slov");
}
console.log("OK");
