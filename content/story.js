// Z-134 a: příběh a brány na jednom místě. Každý milník: co se otevře, po které kapitole hlavní budovy,
// a co se má dokončit „přes noc“ (Z-132 – zatím jen popis, hra to ještě nepoužívá).
// Odpovědi „je X otevřené?“ dává js/progress.js (PROG), ne natvrdo psaná čísla v kódu.
const STORY = [
  { id: "pet", ch: 1, kind: "pet", over: "mazlíček má každé ráno hlad" },
  { id: "zoo", ch: 2, kind: "build", over: "stavba zoo" },
  { id: "market", ch: 2, kind: "build", over: "stavba trhu" },
  { id: "farm", ch: 3, kind: "build", over: "stavba farmy" },
  { id: "shopgoods", ch: 4, kind: "goods", over: "" }, // zboží v obchodě s nábytkem
  { id: "shop", ch: 5, kind: "build", over: "stavba obchodu" },
  { id: "cafe", ch: 7, kind: "build", over: "stavba kavárny" },
];
