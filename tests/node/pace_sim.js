#!/usr/bin/env node
// Z-132 g: simulace tempa na skutečném obsahu (LV, TGATE, SGATE, TOPIC, STORY, DAY_NEW).
// Den 1: startovní slova, prohlídka, celá kap. 1 a její test, mazlíček (bez limitu). Pak každý den DAY_NEW nových levelů:
// hlavní budova, dokud má kapitola levely; pak levely budov, které hra chce hotové před testem kapitoly
// (otevřené podle TGATE a jen v hotových budovách, stavba trvá přes noc); test kapitoly je zdarma, když je vše hotové.
// Vypíše, ve který den má mazlíčka, zoo, trh, farmu, obchod, a selže, když některý den nekončí háčkem „přes noc“.
// Spuštění: node tests/node/pace_sim.js [dní]
const assert = require("node:assert/strict");
const load = require("./load.js");
const G = load({
  lang: "en",
  langs: {},
  cityP: { name: "T", g: "m" },
  city2: { en: { v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: 1, v10: 1, v11: 1, v12: 1, onb: 9 } },
  srs: {},
});
const DAYS = +process.argv[2] || 60;
const SIM = +process.argv[3] || 0;
const PORCE = SIM || G.DAY_NEW;
const NCH = G.CHS.length;
const chLv = (ch) => G.LV.filter((l) => l.ch === ch).length;
let ch = 0, // hotové kapitoly (po testu)
  done = 0; // hotové levely rozpracované kapitoly
const bDone = { living: 0, body: 0, pet: 0, zoo: 0, market: 0, farm: 0, shop: 0 };
const readyDay = {}; // budova -> den, kdy je stavba hotová
const when = {},
  lines = [],
  bad = [];
const levels = (k) => (k === "shop" ? G.SHOPB.length : G.TOPIC[k].length);
const gate = (k, i) => (k === "shop" ? G.SGATE[i] : G.TGATE[k][i]) || 1;
const has = (k, day) =>
  ["living", "body", "pet"].includes(k) || (readyDay[k] && readyDay[k] <= day);
// otevřené nehotové levely budov (co hra chce před testem kapitoly) – jako bTodo()
const todo = (day) =>
  Object.keys(bDone).filter((k) => has(k, day) && bDone[k] < levels(k) && gate(k, bDone[k]) <= ch);
function testIfReady(day, hooks) {
  while (ch < NCH && done === chLv(ch + 1) && !todo(day).length) {
    ch++;
    done = 0;
    G.STORY.filter((m) => m.ch === ch && m.kind === "build").forEach((m) => {
      readyDay[m.id] = day + 1; // stavba přes noc
      hooks.push(`stavba ${m.cs}`);
    });
    if (ch === NCH) break;
  }
}
// den 1
done = chLv(1);
testIfReady(1, []);
when.pet = 1;
lines.push(
  `den 1: startovní slova, prohlídka, kap. 1 (${chLv(1)} levelů + test), mazlíček · přes noc: mazlíček bude mít hlad`,
);
for (let day = 2; day <= DAYS && ch < NCH; day++) {
  const hooks = ["mazlíček ráno hladový"],
    did = [];
  Object.entries(readyDay).forEach(([id, d]) => {
    if (d === day) {
      when[id] = day;
      did.push(`otevřít ${id}`);
    }
  });
  for (let n = 0; n < PORCE; n++) {
    if (done < chLv(ch + 1)) {
      done++;
      did.push(`kap. ${ch + 1} L${done}`);
    } else {
      const k = todo(day)[0];
      if (!k) break;
      bDone[k]++;
      did.push(`${k} L${bDone[k]}`);
    }
    const before = ch;
    testIfReady(day, hooks);
    if (ch > before) did.push(`test kap. ${before + 1}${ch > before + 1 ? `–${ch}` : ""}`);
  }
  if (readyDay.zoo && readyDay.zoo <= day) hooks.push("zvíře na cestě");
  if (readyDay.farm && readyDay.farm <= day) hooks.push("pole zraje");
  if (!hooks.length) bad.push(day);
  lines.push(
    `den ${day}: ${did.join(", ") || "jen opakování a hry"} · přes noc: ${[...new Set(hooks)].join(", ")}`,
  );
  when["ch" + ch] = when["ch" + ch] || day;
}
console.log(
  "## Tempo (porce " +
    PORCE +
    " nové levely denně, i levely budov před testem)\n" +
    lines.join("\n"),
);
console.log(
  "\nMilníky: " +
    ["pet", "zoo", "market", "farm", "shop", "cafe"]
      .map((k) => `${k} den ${when[k] || "–"}`)
      .join(", ") +
    "\nKapitoly hotové: " +
    Array.from(
      { length: NCH },
      (_, i) => `${i + 1}: den ${i === 0 ? 1 : when["ch" + (i + 1)] || "–"}`,
    ).join(", "),
);
assert.deepEqual(bad, [], "každý den musí končit háčkem přes noc");
console.log("OK");
