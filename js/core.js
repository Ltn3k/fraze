// Jádro hry: zkratky (A = APP, $, esc), jazyk, pomocné funkce, texty rozhraní (UI), stav obrazovky (view, LS).
// Hra je rozdělená do souborů v js/; všechny sdílí globální rozsah skriptů (bez build kroku), pořadí načtení je v index.html.

const A = window.APP;
const $ = (s) => document.querySelector(s);
// esc, noAcc, norm jsou v js/text.js (stejné funkce jako A.esc, A.noAcc, A.norm)
const S = () => A.S,
  L = () => S().lang;
const NEED = 2,
  REVIEW = 3,
  BONUS = 5,
  RW = { w: 1, p: 1, s: 2 },
  COST = { pet: 50, shop: 150 },
  DECAY = 4;
const ART = { en: /^(the|a|an|to|some) /, es: /^(el|la|los|las|un|una|unos|unas) / };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
};
// ── texty rozhraní (cizí jazyk + česky, dokud slovo neumíš) ──
const UI = {
  back: ["Back", "Atrás", "Zpět", "back"],
  map: ["Map", "Mapa", "Mapa", "map"],
  level: ["Level", "Nivel", "Level"],
  words: ["Words", "Palabras", "Slova"],
  sents: ["Sentences", "Frases", "Věty"],
  next: ["Next", "Siguiente", "Další"],
  close: ["Close", "Cerrar", "Zavřít"],
  start: ["Start", "Empezar", "Začít"],
  ok: ["OK", "OK", "Potvrdit"],
  buy: ["Buy", "Comprar", "Koupit", "buy"],
  build: ["Build", "Construir", "Stavět", "build"],
  coins: ["Coins", "Monedas", "Mince", "coin"],
  food: ["Food", "Comida", "Jídlo", "food"],
  water: ["Water", "Agua", "Voda", "water"],
  shop: ["Shop", "Tienda", "Obchod", "shop"],
  price: ["Price", "Precio", "Cena", "price"],
  hungry: ["Hungry", "Hambriento", "Hladový", "hungry"],
  pet: ["Pet", "Mascota", "Mazlíček", "animal"],
  house: ["House", "Casa", "Dům", "house"],
  name: ["Name", "Nombre", "Jméno", "name"],
  soon: ["Coming soon", "Muy pronto", "Připravujeme"],
  practice: ["Practice", "Practicar", "Procvičit"],
  adopt: ["Adopt", "Adoptar", "Adoptovat"],
  new: ["new", "nueva", "nové"],
  done: ["Done!", "¡Hecho!", "Hotovo!"],
  ask: ["How much is it?", "¿Cuánto cuesta?", "Kolik to stojí?"],
};
function st(id) {
  const c = C();
  return c.st[id] || (c.st[id] = { c: 0, w: 0 });
}
const known = (id) => !!id && st(id).c >= NEED;
function ui(k) {
  const u = UI[k],
    i = L() === "es" ? 1 : 0;
  return `<span class="ui">${esc(u[i])}${known(u[3]) ? "" : `<small>${esc(u[2])}</small>`}</span>`;
}
const bi = (o) => `<span class="bi">${esc(o[L()])}<small>${esc(o.cs)}</small></span>`;
const writeIn = () =>
  L() === "es"
    ? { es: "Escribe en español:", cs: "Napiš španělsky:" }
    : { en: "Write in English:", cs: "Napiš anglicky:" };
// ── obrazovky ──
let view = "map",
  LS = null,
  nextT = null;
const body = () => $("#cityBody");
// ── štítková hra (přetahování) ──
const UI2 = {
  hide: ["Hide labels", "Ocultar", "Schovat štítky"],
  show: ["Show labels", "Mostrar", "Ukázat štítky"],
  hair: ["Hair", "Pelo", "Vlasy"],
  shirt: ["T-shirt", "Camiseta", "Tričko"],
  feedB: ["Food", "Comida", "Jídlo", "food"],
};
Object.assign(UI, UI2);
// Z-107 stránka se neposouvá; posouvá se jen obsah hry (#cityBody), proto nahoru i tam
function toTop(y = 0) {
  window.scrollTo({ top: y });
  const b = document.getElementById("cityBody");
  if (b) b.scrollTop = y;
}
