// Za co utrácet (Z-10): vylepšení budov, výzdoba, správce.

ECO.DECO_BONUS = 0.02;
ECO.DECO_MAX = 0.2;
ECO.MANAGER_DAY = 30;
const bLevel = (id) => (ECO.SPEND_UP ? (eco().up || {})[id] || 1 : 1);
const lvDoneOf = (id) =>
  id === "shop" ? shopLv() : TOPIC[id] ? TOPIC[id].filter((_, i) => tDone(id, i)).length : 0;
const lvAllOf = (id) => (id === "shop" ? SHOPB.length : TOPIC[id] ? TOPIC[id].length : 0);
const decoMult = () =>
  !ECO.SPEND_UP ? 1 : 1 + Math.min(ECO.DECO_MAX, (eco().deco || []).length * ECO.DECO_BONUS);
const managerOn = () => (eco().manager || 0) > CLOCK.now();
function upgrade(id) {
  const c = C(),
    e = eco(),
    lv = bLevel(id);
  if (lv >= 3) return;
  const cost = ECO.UP.COST[lv],
    need = ECO.UP.NEED[lv] >= 99 ? lvAllOf(id) : ECO.UP.NEED[lv];
  if (lvDoneOf(id) < need)
    return A.toast(
      `Nejdřív dokonči ${need >= lvAllOf(id) ? "všechny" : need} levely budovy (máš ${lvDoneOf(id)}).`,
    );
  if (c.coins < cost) return A.toast(`Vylepšení stojí ${cost} 🪙.`);
  c.coins -= cost;
  (e.up || (e.up = {}))[id] = lv + 1;
  save();
  closeModal();
  render();
  party(
    bi({ en: "UPGRADE", es: "MEJORA", cs: "VYLEPŠENÍ" }),
    PIC[id],
    `${PIC[id]} úroveň ${lv + 1}: příjem ×${ECO.UP.MULT[lv]}, sklad ${ECO.UP.BANK_H[lv]} h`,
    A.CRIT[2],
    2400,
  );
}
function buyDeco(k) {
  const c = C(),
    e = eco(),
    d = ECO.DECO[k],
    Lg = L();
  const list = e.deco || (e.deco = []);
  if (list.length >= DECO_POS.length) return A.toast("Na náměstí už není místo.");
  if (c.coins < d.price) return A.toast(`${d.cs} stojí ${d.price} 🪙.`);
  askWord({
    title: `${d.e} ${Lg === "es" ? "Decoración" : "Decoration"}`,
    top: `<p class="pokyn">Co kupuješ? Napiš to ${Lg === "es" ? "španělsky" : "anglicky"}.</p>`,
    cs: d.cs,
    answers: [d[Lg]],
    onOk: () => {
      c.coins -= d.price;
      list.push(k);
      save();
      closeModal();
      render();
      A.toast(`${d.e} postaveno · spokojenost +${Math.round(ECO.DECO_BONUS * 100)} %`);
    },
  });
}
function hireManager(days) {
  const c = C(),
    e = eco(),
    cost = days * ECO.MANAGER_DAY;
  if (c.coins < cost) return A.toast(`Správce na ${days} dny stojí ${cost} 🪙.`);
  c.coins -= cost;
  e.manager = Math.max(CLOCK.now(), e.manager || 0) + days * ECO.DAY;
  save();
  closeModal();
  render();
  A.toast(
    `🧑‍💼 Správce se postará o město ${days} ${days === 1 ? "den" : "dny"}: sklízí farmu a drží ⭐.`,
  );
}
function managerTick() {
  if (!managerOn()) return;
  const f = farm2();
  if (!f || slots().farm == null) return;
  const e = eco();
  f.fields.forEach((x, i) => {
    if (i >= fieldsOpen()) return;
    const inf = fieldInfo(x);
    if (inf.st === "ready") {
      invAdd(inf.cr.id, inf.y); // Z-180 a, Z-181: kusy
      f.fields[i] = { last: inf.cr.id, rep: x.rep };
    }
  });
}
function spendPanel() {
  const c = C(),
    e = eco(),
    Lg = L();
  const ids = ecoBuilt();
  openModal(
    `<h2>🧑‍💼 ${bi({ en: "Manager", es: "Encargado", cs: "Správce na dovolenou" })}</h2>
 ${
   ECO.SPEND_UP
     ? `<h3>⬆️ Vylepšení budov</h3>${
         ids
           .map((id) => {
             const lv = bLevel(id),
               pl = PLOTS.find((p) => p.id === id),
               need = lv < 3 ? (ECO.UP.NEED[lv] >= 99 ? lvAllOf(id) : ECO.UP.NEED[lv]) : 0;
             return `<div class="ccard ordc"><div><b>${PIC[id]} ${esc(pl[Lg])} · úroveň ${lv}</b><small>${lv < 3 ? `→ úroveň ${lv + 1}: příjem ×${ECO.UP.MULT[lv]}, sklad ${ECO.UP.BANK_H[lv]} h · potřeba ${need} hotových levelů budovy (máš ${lvDoneOf(id)})` : "nejvyšší úroveň"}</small></div>${lv < 3 ? `<button class="btn sm" data-up="${id}">${ECO.UP.COST[lv]} 🪙</button>` : ""}</div>`;
           })
           .join("") || "<p class='small'>Zatím žádná budova nevydělává.</p>"
       }
 <h3>🌷 Výzdoba náměstí <small>(spokojenost +${Math.round((decoMult() - 1) * 100)} % příjmu, max +${ECO.DECO_MAX * 100} %)</small></h3><div class="sowrow">${Object.keys(
   ECO.DECO,
 )
   .map((k) => {
     const d = ECO.DECO[k];
     return `<button class="btn sm ghost" data-deco="${k}">${d.e} ${esc(d.cs)} · ${d.price} 🪙</button>`;
   })
   .join("")}</div>`
     : ""
 }
 <h3>🧑‍💼 Správce na dovolenou</h3><p class="small">${managerOn() ? `Správce je tu ještě ${hrsTxt(e.manager - CLOCK.now())}. ` : ""}Sklízí zralá pole a hodnocení ⭐ neklesá. ${ECO.MANAGER_DAY} 🪙 za den.</p><div class="sowrow">${[1, 2, 3].map((d) => `<button class="btn sm ghost" data-mgr="${d}">${d} ${d === 1 ? "den" : "dny"} · ${d * ECO.MANAGER_DAY} 🪙</button>`).join("")}</div>
 <p class="small">Za mince nejde koupit postup v jazyce – levely se vždycky musí naučit.</p><button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) => {
      b.querySelectorAll("[data-up]").forEach((x) => (x.onclick = () => upgrade(x.dataset.up)));
      b.querySelectorAll("[data-deco]").forEach((x) => (x.onclick = () => buyDeco(x.dataset.deco)));
      b.querySelectorAll("[data-mgr]").forEach(
        (x) => (x.onclick = () => hireManager(+x.dataset.mgr)),
      );
    },
  );
}
function decoSVG() {
  if (!ECO.SPEND_UP) return "";
  return (eco().deco || [])
    .map((k, i) => {
      const [x, y] = DECO_POS[i];
      return `<text x="${x}" y="${y}" font-size="${k === "fountain" ? 20 : 13}" text-anchor="middle" pointer-events="none">${ECO.DECO[k].e}</text>`;
    })
    .join("");
}
