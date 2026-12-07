#!/usr/bin/env node
// Z-160 simulace tempa na skutečném obsahu (LV, TGATE, SGATE, TOPIC, STORY, DAY_MAIN, DAY_BLD).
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
const chLv = (ch) => G.LV.filter((l) => l.ch === ch).length;
let ch = 0, // hotové kapitoly (po testu)
  done = 0; // hotové levely rozpracované kapitoly
const prog = () => (ch >= NCH ? ch : ch + Math.min(done, chLv(ch + 1) - 1) / chLv(ch + 1)); // jako progV (Z-161 zlomky každé kapitoly)
const bDone = { living: 0, body: 0, pet: 0, zoo: 0, market: 0, farm: 0, shop: 0 };
const readyDay = {}; // budova -> den, kdy je stavba hotová
const when = {},
  lines = [],
  bad = [];
const levels = (k) => (k === "shop" ? G.SHOPB.length : G.TOPIC[k].length);
const gate = (k, i) => (k === "shop" ? G.SGATE[i] : G.TGATE[k][i]) ?? 1;
const has = (k, day) =>
  ["living", "body"].includes(k) || (k === "pet" ? !!when.pet : readyDay[k] && readyDay[k] <= day);
// otevřené nehotové levely budov (bTodo, bez obchodu)
const todoT = (day) => todo(day).filter((k) => Math.max(1, gate(k, bDone[k])) <= ch); // jako testBlockers: levely otevřené během kapitoly test neblokují
const todo = (day) =>
  Object.keys(bDone).filter(
    (k) => k !== "shop" && has(k, day) && bDone[k] < levels(k) && gate(k, bDone[k]) <= prog(),
  );
function tryTest(day, hooks, did) {
  if (ch < NCH && done === chLv(ch + 1) && !todoT(day).length) {
    ch++;
    done = 0;
    did.push(`test kap. ${ch}`);
    when["ch" + ch] = day;
    G.STORY.filter((m) => m.ch === ch && m.kind === "build").forEach((m) => {
      readyDay[m.id] = day + 1; // stavba přes noc
      hooks.push(`stavba ${m.cs}`);
    });
  }
}
// den 1
done = 2;
when.pet = 1;
lines.push(
  "den 1: startovní slova (Pozdravy, Lidé), prohlídka, kap. 1 L1, L2, mazlíček · přes noc: mazlíček bude mít hlad",
);
for (let day = 2; day <= DAYS && ch < NCH; day++) {
  const hooks = ["mazlíček ráno hladový"],
    did = [];
  Object.entries(readyDay).forEach(
    ([id, d]) => d === day && ((when[id] = day), did.push(`otevřít ${id}`)),
  );
  if (day === 2) did.push("⭐ Rodina, Doma a zvířata");
  if (day === 3) did.push("⭐ Ve hře");
  tryTest(day, hooks, did);
  // gramatika
  if (ch < NCH && done < chLv(ch + 1)) {
    done++;
    did.push(`kap. ${ch + 1} L${done}`);
  }
  tryTest(day, hooks, did);
  // slova
  for (let n = 0; n < G.DAY_BLD; n++) {
    const k = todo(day)[0];
    if (!k) break;
    bDone[k]++;
    did.push(`${k} L${bDone[k]}`);
    tryTest(day, hooks, did);
  }
  if (readyDay.zoo && readyDay.zoo <= day) hooks.push("zvíře na cestě");
  if (readyDay.farm && readyDay.farm <= day) hooks.push("pole zraje");
  if (!hooks.length) bad.push(day);
  lines.push(
    `den ${day}: ${did.join(", ") || "jen opakování a hry"} · přes noc: ${[...new Set(hooks)].join(", ")}`,
  );
}
console.log(
  `## Tempo (den 1: kap. 1 L1–L2 + mazlíček; pak ${G.DAY_MAIN} gramatika + ${G.DAY_BLD} levely slov denně)\n` +
    lines.slice(0, 15).join("\n"), // Z-161 d: plán dnů 1–15
);
console.log(
  "\nMilníky: " +
    ["pet", "zoo", "market", "farm", "shop", "cafe"]
      .map((k) => `${k} den ${when[k] || "–"}`)
      .join(", ") +
    "\nKapitoly hotové: " +
    Array.from({ length: NCH }, (_, i) => `${i + 1}: den ${when["ch" + (i + 1)] || "–"}`).join(
      ", ",
    ),
);
// Z-160 f: cílový plán prvních dnů
assert.match(lines[1], /kap\. 1 L3/);
assert.match(lines[1], /body L1/);
assert.match(lines[1], /living L1/);
assert.match(lines[2], /kap\. 1 L4.*pet L1.*test kap\. 1|kap\. 1 L4.*test kap\. 1/);
assert.deepEqual(bad, [], "každý den musí končit háčkem přes noc");
// Z-161: zoo den 4 a ve dnech 4–15 aspoň 1 level slov denně (kromě dne testu)
assert.equal(when.zoo, 4);
lines
  .slice(3, 15)
  .forEach(
    (l) => /test kap\./.test(l) || assert.match(l, /(living|body|pet|zoo|market|farm) L\d/, l),
  );
console.log("OK");
