// Odměny za levely: mince čekají u budovy na mapě (earn), plná / poloviční / čtvrtinová odměna (pay).

// odměny: 1. dokončení plně, 2. polovina, 3. a další čtvrtina (zlomky mincí se sčítají)
const MULT = [1, 0.5, 0.25];
const runs = (key) => {
  const r = (C().runs || {})[key];
  return r != null ? r : (C().quiz || {})[key] ? 1 : 0;
};
const mult = (key) => (key === "practice" ? 0.25 : MULT[Math.min(runs(key), 2)]);
// Z-75 odměny se nepřičítají hned: čekají v bublině „🪙 N“ u budovy na mapě (nepropadají)
let RWB = "main";
const PENDB = (b) =>
  ({ zoo: "zoo", market: "market", farm: "farm", store: "shop", shop: "shop" })[b] || "main";
function earn(v, bid) {
  v = Math.floor(v);
  if (v <= 0) return 0;
  const c = C(),
    p = c.pend || (c.pend = {}),
    b = PENDB(bid || RWB);
  p[b] = (p[b] || 0) + v;
  return v;
}
const WAIT = " čeká na mapě";
function pay(base, key) {
  const c = C(),
    v = base * mult(key);
  c.cfrac = (c.cfrac || 0) + v;
  const add = Math.floor(c.cfrac + 1e-9);
  c.cfrac -= add;
  earn(add);
  return v;
}
function finishRun(key) {
  const c = C();
  c.runs = c.runs || {};
  c.runs[key] = runs(key) + 1;
  save();
}
// Z-26 jen celá čísla: dolů na celé, malá odměna se ukáže jako „<1“
const fmt = (v) => (v > 0 && v < 1 ? "<1" : String(Math.floor(v + 1e-9)));
// Z-132: mazlíček má hlad každé ráno (nakrmí se opakováním 10 slov a vět), nikdy není smutný ani neumře
function hunger() {
  return petHungry() ? 35 : 100;
}
function pending() {
  const c = C();
  if (c.lv > 1 && !P().g) return "avatar";
  if (PROG.open("pet") && !c.pet) return "pet";
  return null;
}

// ── Z-175 c poctivost: plná odměna za správně napoprvé a bez nápovědy, s chybami / nápovědou méně (nejméně polovina).
// Počítá se za jedno cvičení: začíná na mapě (render mapy počítadlo vynuluje), chyby = zvuk „wrong“ (kromě nepoznané
// řeči – tlačítka 🔇 Nemůžu poslouchat / mluvit odměnu nesnižují), nápověda = 💡 (podržení, bublina).
const HON = { w: 0, h: 0 };
const honReset = () => {
  HON.w = 0;
  HON.h = 0;
};
const honHint = () => HON.h++;
const honMult = () => Math.max(0.5, 1 - 0.1 * (HON.w + HON.h));
// odměna za učení (level, krmení, sklizeň, lekce slov) podle poctivosti; čeká na mapě jako ostatní (earn)
const earnL = (v, bid) => earn(Math.max(1, Math.round(v * honMult() * econPh().lx)), bid); // Z-182 c příjem roste s fází
function honHook() {
  if (typeof SND === "undefined" || !SND || SND._hon) return;
  const p = SND.play;
  SND.play = (n, v, o) => {
    if (n === "wrong" && !(o && o.free)) HON.w++;
    return p(n, v, o);
  };
  SND._hon = 1;
}
