// Z-182 jedna ekonomická tabulka (jen data). Fáze hry podle kapitoly → očekávaný příjem poctivého dne a ceny.
// Ceny se počítají ve „dnech poctivého hraní“: drobnosti 0,5–1 den, zvířata 1–4 dny, vylepšení 5–10 dní,
// velké cíle 15–25 dní. Poměr příjmů učení : produkce : zakázky ≈ 60 : 25 : 15 v každé fázi s farmou
// (kontrola a výpis: tests/node/econ_sim.js, výsledek v docs/STAV.md).
const ECON = {
  // ch = od které hotové kapitoly fáze platí; inc = cílový příjem poctivého dne (🪙);
  // lx = násobek mincí za učení, px = násobek pasivní produkce budov, opc = 🪙 za kus v zakázce (+ ORD_BASE)
  PHASES: [
    { id: "start", cs: "začátek (kap. 1–2)", ch: 0, inc: 50, lx: 1, px: 1.6, opc: 1 },
    { id: "farm", cs: "farma (kap. 3–5)", ch: 3, inc: 85, lx: 1, px: 2, opc: 1 },
    { id: "mid", cs: "střed (kap. 6–8)", ch: 6, inc: 100, lx: 1.15, px: 2.2, opc: 0.6 },
    { id: "late", cs: "závěr (kap. 9–11)", ch: 9, inc: 120, lx: 1.45, px: 1.6, opc: 0.6 },
  ],
  MIX: { learn: 0.6, prod: 0.25, orders: 0.15 },
  // Z-188 ranní úkol: položek na jedno místo podle počtu míst (mazlíček + budovy s ranním úkolem), min. 5, celkem
  // nejvýš 25; od 6. místa se budovy (kromě mazlíčka) střídají – kdo dlouho nebyl, má přednost
  MORNING: [10, 8, 7, 6, 5],
  MORNING_MIN: 5,
  MORNING_CAP: 25,
  ORD_BASE: 2,
  // Z-187 zakázky na trhu: poptávka 125 % produkce farmy (farmCap), ve vlnách ráno / v poledne / večer,
  // každá zakázka platí TTL hodin (odpočet „⏳ 5 h 20 min“), po vypršení tiše zmizí, bez trestu
  ORD: { DEMAND: 1.25, WAVES: [7, 12, 18], TTL: 12, PER_WAVE: 2, REFILL_H: 1.5 },
  // Z-182 d: kusy v zakázce podle počtu otevřených polí [do polí, min, max]
  ORD_PCS: [
    [2, 2, 3],
    [4, 3, 5],
    [7, 4, 6],
    [10, 5, 8],
  ],
  BANDS: { small: [0.5, 1], animal: [1, 4], upgrade: [5, 10], goal: [15, 25] },
  // Z-183 d: pole 9 a 10 – vylepšení (≈ 5 a 8 dní poctivého hraní ve fázi farma / střed)
  FIELD_X: [300, 600],
  // Z-182 b: žebříček vylepšení (každé další dražší a dá víc). days × inc fáze = cena; price = pevná cena.
  UPG: [
    {
      id: "irrigation",
      b: "farm",
      e: "💦",
      cs: "Zavlažování",
      ph: "farm",
      days: 6,
      kind: "upgrade",
      fx: "+1 kus z každé várky na poli",
    },
    {
      id: "greenhouse",
      b: "farm",
      e: "🏡",
      cs: "Skleník",
      ph: "mid",
      days: 8,
      kind: "upgrade",
      fx: "+2 kusy z každé várky na středních a pomalých polích",
    },
    {
      id: "tractor",
      b: "farm",
      e: "🚜",
      cs: "Traktor",
      ph: "farm",
      price: 1000,
      kind: "goal",
      fx: "pole i zvířata o 50 % rychleji",
    },
    {
      id: "combine",
      b: "farm",
      e: "🌾",
      cs: "Kombajn",
      ph: "late",
      days: 15,
      kind: "goal",
      fx: "+2 kusy z každé várky na každém poli",
    },
    {
      id: "barn",
      b: "farm",
      e: "🛖",
      cs: "Větší stodola",
      ph: "late",
      days: 20,
      kind: "goal",
      fx: "zvířata na farmě dají 2× víc",
    },
    {
      id: "pens",
      b: "zoo",
      e: "🚧",
      cs: "Větší výběhy",
      ph: "mid",
      days: 7,
      kind: "upgrade",
      fx: "o 25 % víc návštěvníků",
    },
    {
      id: "zcafe",
      b: "zoo",
      e: "🍵",
      cs: "Kavárna u zoo",
      ph: "late",
      days: 16,
      kind: "goal",
      fx: "o 60 % víc návštěvníků",
    },
    {
      id: "stall",
      b: "market",
      e: "🎪",
      cs: "Další stánek",
      ph: "farm",
      days: 5,
      kind: "upgrade",
      fx: "až 4 zakázky naráz, nové dřív",
    },
    {
      id: "till",
      b: "market",
      e: "🧮",
      cs: "Váha a pokladna",
      ph: "mid",
      days: 9,
      kind: "upgrade",
      fx: "o 50 % vyšší odměna za zakázky",
    },
  ],
};
