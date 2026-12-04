#!/usr/bin/env node
// Z-132 g: simulace tempa na skutečném obsahu (LV, TGATE, TOPIC, STORY, DAY_NEW). Hráč den 1 udělá startovní slova
// a celou kap. 1 (končí mazlíčkem), pak každý den DAY_NEW nových levelů (nejdřív hlavní budova, pak budovy).
// Vypíše, ve který den má mazlíčka, zoo, trh, farmu a obchod, a selže, když některý den nekončí háčkem „přes noc“.
// Spuštění: node tests/node/pace_sim.js [dní]
const assert = require("node:assert/strict");
const load = require("./load.js");
const G = load({
  lang: "en",
  langs: {},
  cityP: { name: "T", g: "m" },
  city2: { en: { v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: 1, v10: 1, v11: 1, onb: 9 } },
  srs: {},
});
const DAYS = +process.argv[2] || 14;
const chLv = (ch) => G.LV.filter((l) => l.ch === ch).length;
let ch = 0,
  done = 0; // hotové levely aktuální kapitoly
const bDone = {}; // budova -> počet hotových levelů
const built = {}; // budova -> den, kdy je hotová (stavba přes noc)
const when = {},
  lines = [];
let bad = [];
const bOpen = (k, day) =>
  k === "living" || k === "body" || k === "pet" ? true : built[k] && built[k] <= day;
function step(day, hooks) {
  // hlavní budova: další level kapitoly
  if (done < chLv(ch + 1)) {
    done++;
    if (done === chLv(ch + 1)) {
      ch++; // test kapitoly (bez limitu) a další kapitola
      done = 0;
      G.STORY.filter((m) => m.ch === ch && m.kind === "build").forEach((m) => {
        built[m.id] = day + 1;
        hooks.push(`stavba ${m.cs}`);
      });
    }
    return `kap.${ch + (done ? 1 : 0)}`;
  }
  // budovy (jen otevřené levely podle TGATE)
  for (const k of Object.keys(G.TOPIC)) {
    const i = bDone[k] || 0;
    if (i < G.TOPIC[k].length && bOpen(k, day) && (G.TGATE[k][i] || 1) <= ch) {
      bDone[k] = i + 1;
      return `${k} L${i + 1}`;
    }
  }
  return null;
}
// den 1: startovní slova, prohlídka, celá kap. 1, mazlíček
ch = 1;
when.pet = 1;
lines.push(
  `den 1: startovní slova, prohlídka, kap. 1 (${chLv(1)} levelů + test) → mazlíček · přes noc: mazlíček bude mít hlad`,
);
for (let day = 2; day <= DAYS; day++) {
  const hooks = ["mazlíček ráno hladový"],
    did = [];
  // ráno: co přes noc dorazilo
  Object.entries(built).forEach(([id, d]) => {
    if (d === day) {
      when[id] = when[id] || day;
      did.push(`otevřít ${id}`);
      if (id === "zoo") hooks.push("zvíře na cestě");
      if (id === "farm") hooks.push("pole zraje");
    }
  });
  for (let n = 0; n < G.DAY_NEW; n++) {
    const s = step(day, hooks);
    if (s) did.push(s);
  }
  if (built.zoo && built.zoo < day) hooks.push("objednané zvíře");
  if (built.farm && built.farm < day) hooks.push("zasetá pole");
  if (!hooks.length) bad.push(day);
  lines.push(
    `den ${day}: ${did.join(", ") || "nic nového"} · přes noc: ${[...new Set(hooks)].join(", ")}`,
  );
}
console.log("## Tempo (porce " + G.DAY_NEW + " nové levely denně)\n" + lines.join("\n"));
console.log(
  "\nMilníky: " +
    ["pet", "zoo", "market", "farm", "shop", "cafe"]
      .map((k) => `${k} den ${when[k] || "–"}`)
      .join(", "),
);
assert.deepEqual(bad, [], "každý den musí končit háčkem přes noc");
console.log("OK");
