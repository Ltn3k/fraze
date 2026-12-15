// Z-180 sklad po položkách: eco().inv = { apple: 12, tomato: 5, egg: 4, milk: 2, wool: 3 } (kusy).
// Klíč = id plodiny z CROPS nebo produktu zvířete (PROD_ID). Jídlo obyvatel a zoo = součet jedlých položek;
// 1 kus = INV_P porcí (dřívější jednotka eco().food.stock, která zůstává jako součet pro výpočty a texty).

const PROD_ID = { cow: "milk", hen: "egg", sheep: "wool" };
const PROD_E = { milk: "🥛", egg: "🥚", wool: "🧶" };
const INV_NOFOOD = new Set(["wool"]);
const INV_P = 2;
// porce z úrody / produktu → kusy (aspoň 1)
const invPcs = (portions) => Math.max(1, Math.round(portions / INV_P));

// převod rozehrané hry: porce rozdělit podle plodin na polích a v zakázkách (jinak jablka), 2 porce = 1 kus
function invMigrate(e) {
  const st = (e.food && e.food.stock) || 0,
    pcs = Math.floor(e.food && e.food.unit !== "p" ? st * ECO.PORTION_DAY : st) / INV_P,
    ids = [];
  try {
    farm2()
      .fields.map((x) => x && x.crop)
      .filter(Boolean)
      .forEach((id) => ids.push(id));
    (C().orders || []).forEach((o) => {
      const cr = CROPS.find((x) => x.en === (o.g && o.g.en) || x.id === (o.g && o.g.id));
      if (cr) ids.push(cr.id);
    });
  } catch (err) {}
  const uniq = [...new Set(ids)].filter((id) => CROPS.some((x) => x.id === id));
  const ks = uniq.length ? uniq : ["apple"];
  e.inv = {};
  let left = Math.floor(pcs);
  ks.forEach((k, i) => {
    const n = i === ks.length - 1 ? left : Math.floor(pcs / ks.length);
    if (n > 0) e.inv[k] = n;
    left -= n;
  });
  const f = (() => {
    try {
      return farm2();
    } catch (err) {
      return null;
    }
  })();
  if (f && f.wool) {
    e.inv.wool = (e.inv.wool || 0) + f.wool;
    f.wool = 0;
  }
}
function inv() {
  const e = eco();
  if (!isObj(e.inv)) invMigrate(e);
  return e.inv;
}
// jedlé kusy celkem
const invFood = () =>
  Object.entries(inv()).reduce((s, [k, v]) => s + (INV_NOFOOD.has(k) ? 0 : Math.max(0, v)), 0);
const invAll = () => Object.values(inv()).reduce((s, v) => s + Math.max(0, v), 0);
const invHas = (k) => Math.floor((inv()[k] || 0) + 0.01); // drobné ujídání (zlomky kusu) celý kus hned neubere
// food.stock (porce) drží součet jedlých kusů – texty a výpočty krytí jídlem
function invSync() {
  eco().food.stock = invFood() * INV_P;
}
function invAdd(k, n) {
  const I = inv();
  I[k] = (I[k] || 0) + n;
  invSync();
}
// zakázka / nákup: vezme n kusů jedné položky
function invTake(k, n) {
  const I = inv();
  if ((I[k] || 0) + 1e-9 < n) return false;
  I[k] -= n;
  if (I[k] <= 1e-9) delete I[k];
  invSync();
  return true;
}
// jídlo obyvatel a zvířat: ubírá porce nejdřív z položek, kterých je nejvíc (pestrost, zakázky zůstanou)
function invEat(portions) {
  const I = inv();
  let pcs = portions / INV_P,
    guard = 0;
  while (pcs > 1e-9 && guard++ < 2000) {
    const ks = Object.keys(I)
      .filter((k) => !INV_NOFOOD.has(k) && I[k] > 1e-9)
      .sort((a, b) => I[b] - I[a]);
    if (!ks.length) break;
    const top = ks[0],
      next = ks[1] ? I[ks[1]] : 0,
      take = Math.min(pcs, Math.max(0.25, I[top] - next));
    I[top] -= take;
    pcs -= take;
    if (I[top] <= 1e-9) delete I[top];
  }
  invSync();
  return portions - pcs * INV_P;
}
// obrázek a název položky skladu
function invItem(k) {
  const cr = CROPS.find((x) => x.id === k);
  if (cr) return { k, e: cr.e, cs: cr.cs, en: cr.en1 || cr.en, pic: cr.en };
  const ak = Object.keys(PROD_ID).find((x) => PROD_ID[x] === k),
    A_ = ak && ECO.FARM.ANIM[ak];
  return { k, e: PROD_E[k] || (A_ && A_.p.e) || "📦", cs: A_ ? A_.p.cs : k, en: k, pic: k };
}
// seznam položek od nejvíc (prázdné ne)
const invList = () =>
  Object.keys(inv())
    .filter((k) => invHas(k) > 0)
    .sort((a, b) => inv()[b] - inv()[a])
    .map((k) => ({ ...invItem(k), n: invHas(k) }));
const invChip = (x) =>
  `<span class="invc" title="${esc(x.cs)}">${cpic(x.pic, x.e, "invi")}<b>${x.n}</b></span>`;
// tlačítko skladu do lišty nahoře (košík + počet kusů)
function invBtn(cls = "hb wide") {
  if (slots().farm == null && !invAll()) return "";
  const n = invList().reduce((s, x) => s + x.n, 0);
  return `<button class="${cls} invbtn" data-act="inv" aria-label="Sklad">${cpic("basket", "🧺", "uic")} <b>${n}</b></button>`;
}
// panel skladu (přes mapu, bez rolování; zavře klepnutí mimo nebo ✕)
// Z-187 d: zakázky trhu s odpočtem i v náhledu skladu (z mapy)
function invOrders() {
  const os = typeof ordersTick === "function" ? ordersTick().filter((o) => o.b === "market") : [];
  if (!os.length) return "";
  return `<h3 class="invoh">📋 Zakázky na trhu</h3><div class="invol">${os
    .map(
      (o) =>
        `<div class="invo">${o.g.e} <b>${o.n}× ${esc(o.g.cs)}</b><small>${ordTxt(o)}</small>${ordTime(o)}</div>`,
    )
    .join("")}</div>`;
}
function invPanel() {
  ecoTick();
  const L_ = invList(),
    eatD = Math.round((((eco().food && eco().food.need) || 0) / INV_P) * 10) / 10;
  openModal(
    `<h2>${cpic("basket", "🧺", "hico")} Sklad</h2><p class="small">Obyvatelé a zvířata sní asi <b>${Math.round(eatD)}</b> kusů za den.</p>${
      L_.length
        ? `<div class="invg">${L_.map((x) => `<div class="invt">${cpic(x.pic, x.e, "invp")}<b>${x.n}</b><small>${esc(x.cs)}</small></div>`).join("")}</div>`
        : `<p>Sklad je prázdný. Sklízej farmu a sbírej produkty zvířat.</p>`
    }${invOrders()}<button class="btn ghost wide" data-close>✕ Zavřít</button>`,
  );
}
// hromadný přírůstek s krátkým přeletem ikonky do košíku v liště
function invFly(e, n) {
  const t = document.querySelector(".invbtn");
  if (!t || typeof fly !== "function") return;
  try {
    fly(t, `+${n} ${e}`);
  } catch (err) {}
}
