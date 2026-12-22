// Z-134 a: příběh a brány na jednom místě. Každý milník: co se otevře, po které kapitole hlavní budovy,
// a co se má dokončit „přes noc“ (Z-132 – zatím jen popis, hra to ještě nepoužívá).
// Odpovědi „je X otevřené?“ dává js/progress.js (PROG), ne natvrdo psaná čísla v kódu.
const STORY = [
  { id: "pet", ch: 0.5, kind: "pet", cs: "Mazlíček", over: "mazlíček má každé ráno hlad" },
  { id: "zoo", ch: 0.75, kind: "build", cs: "Zoo", over: "stavba zoo, zvířata přijedou druhý den" }, // Z-206: po kap. 1 L3 („It is…“)
  { id: "market", ch: 2, kind: "build", cs: "Trh", over: "stavba trhu" },
  { id: "farm", ch: 3, kind: "build", cs: "Farma", over: "stavba farmy, pole dozraje přes noc" },
  { id: "shopgoods", ch: 5, kind: "goods", cs: "Zboží", over: "" }, // zboží v obchodě s nábytkem
  { id: "shop", ch: 6, kind: "build", cs: "Obchod", over: "stavba obchodu" },
  { id: "cafe", ch: 8, kind: "build", cs: "Kavárna", over: "stavba kavárny" },
  { id: "station", ch: 10, kind: "build", cs: "Nádraží", over: "stavba nádraží" }, // Z-193 (stojí dole na okruhu, parcela 7)
  { id: "park", ch: 10, kind: "later", cs: "Park", over: "" },
  { id: "visit", ch: 11, kind: "later", cs: "Návštěva", over: "" },
];
