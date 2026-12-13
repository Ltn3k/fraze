// Zakázky (Z-09): 1–3 na budovu, potřebují zboží. Nepropadají (Z-135).

// ══ ZAKÁZKY (Z-09) – 1–3 na budovu, bez termínu (Z-135), potřebují zboží ze skladu jídla ══
// Z-182 d: zboží jen z odemčených plodin (Z-183 e); kusy podle počtu otevřených polí
function ordPcs(fo = fieldsOpen()) {
  const r = ECON.ORD_PCS.find((x) => fo <= x[0]) || ECON.ORD_PCS[ECON.ORD_PCS.length - 1];
  return r[1] + Math.floor(Math.random() * (r[2] - r[1] + 1));
}
// asi každá třetí zakázka na odemčenou plodinu, která teď neroste (ať se vyplatí zasít jinou)
function ordPick(pool) {
  const f = farm2(),
    grow = new Set(
      f.fields
        .slice(0, fieldsOpen())
        .map((x) => x && x.crop)
        .filter(Boolean),
    ),
    off = pool.filter((g) => !grow.has(g.id)),
    on = pool.filter((g) => grow.has(g.id) || invHas(g.id) >= 1);
  const src = (off.length && Math.random() < 1 / 3) || !on.length ? (off.length ? off : pool) : on;
  return pickWords(
    1,
    src.map((g) => ({ g, cs: g.cs, a: [g[L()]] })),
  )[0].g;
}
function orderPool(b) {
  const c = C();
  if (b === "market" && slots().market != null && slots().farm != null && tDone("market", 0)) {
    return farmState().crops.map((x) => ({
      id: x.id,
      e: x.e,
      cs: x.cs,
      en: x.en,
      es: x.es.split("|")[0],
    }));
  }
  if (false && b === "zoo") { // 13. 12. (Jakub): zoo bez zakázek na plodiny – krmí se jen slovy
    const cr = farmState().crops;
    return cr.map((x) => ({ id: x.id, e: x.e, cs: x.cs, en: x.en, es: x.es.split("|")[0] }));
  }
  return [];
}
function ordersTick() {
  const c = C(),
    o = c.orders || (c.orders = []),
    now = CLOCK.now(),
    D = ECO.DAY;
  let ch = false;
  for (let i = o.length - 1; i >= 0; i--) {
    const ok = orderPool(o[i].b).some((g) => g.en === o[i].g.en);
    if (!ok) {
      o.splice(i, 1);
      ch = true;
      continue;
    }
  }
  ["market", "zoo"].forEach((b) => {
    const pool = orderPool(b);
    if (!pool.length) return;
    const mine = o.filter((x) => x.b === b);
    const last = (c.orderT && c.orderT[b]) || 0;
    if (mine.length < upgOrdMax() && now - last > (mine.length ? upgOrdWait() : 0.5) * 36e5) {
      // 13. 12. (Jakub): po splnění všech za 30 min, další po 6 h
      const g = ordPick(pool),
        n = ordPcs();
      o.push({
        id: Math.random().toString(36).slice(2, 8),
        b,
        who: PEOPLE[Math.floor(Math.random() * PEOPLE.length)],
        g,
        n,
        exp: now + D,
      });
      (c.orderT || (c.orderT = {}))[b] = now;
      ch = true;
    }
  });
  if (ch) save();
  return o;
}
// Z-180 c: zakázka chce konkrétní položku skladu (id plodiny; starší zakázky bez id dohledat podle slova)
const ordK = (o) =>
  (o.g && o.g.id) || (CROPS.find((x) => x.en === (o.g && o.g.en)) || {}).id || "apple";
const ordHave = (o) => invHas(ordK(o));
const ordOk = (o) => ordHave(o) >= o.n;
const ordTxt = (o) => `máš ${ordHave(o)}/${o.n}${ordOk(o) ? " ✓" : ""}`;
// 13. 12. (Jakub): zakázky jen přilepšení – 2 🪙 + 1 🪙 za kus (dřív 10 + 5 za kus); hlavní zdroj mincí je učení (Z-175)
// Z-182 d: za kus podle fáze, × váha a pokladna
const ordPay = (o) => Math.round((ECON.ORD_BASE + o.n * econPh().opc) * upgOrdMult());
function ordersFor(b) {
  return ordersTick().filter((x) => x.b === b);
}
function ordersModal(b) {
  const Lg = L(),
    os = ordersFor(b);
  const hrs = (ms) => Math.max(0, Math.round(ms / 36e5));
  openModal(
    `<h2><i class="odot"></i> ${bi({ en: "Orders", es: "Pedidos", cs: "Zakázky" })} · ${BNAME[b][Lg]}</h2>${os.length ? os.map((o) => `<div class="ccard ordc"><div><b>${o.g.e.repeat(Math.min(o.n, 6))}</b><span><b>${esc(o.who)}</b> ${b === "zoo" ? "potřebuje pro zvířata" : "chce"}: ${o.n}× ${esc(o.g.cs)}</span><small>${ordTxt(o)} · odměna ${ordPay(o)} 🪙 a +1 ⭐</small></div><button class="btn sm${ordOk(o) ? "" : " ghost off"}" data-ord="${o.id}">Splnit</button></div>`).join("") : `<p>Teď tu žádná zakázka není. Nové přicházejí během dne.</p>`}
 <div class="invrow">${invList().map(invChip).join("") || "<small>Sklad je prázdný.</small>"}</div><p class="small">Zakázky počkají, dokud je nesplníš.</p><button class="btn ghost wide" data-close>Zavřít</button>`,
    (bd) =>
      bd.querySelectorAll("[data-ord]").forEach((x) => (x.onclick = () => fulfil(x.dataset.ord))),
  );
}
function fulfil(id) {
  const c = C(),
    o = (c.orders || []).find((x) => x.id === id),
    Lg = L(),
    e = eco();
  if (!o) return;
  if (!ordOk(o)) return A.toast(`${o.g.e} ${o.g.cs}: ${ordTxt(o)} – sklízej farmu!`); // Z-180 c
  const ans = [`${NUMW[Lg][o.n]} ${o.g[Lg]}`, `${o.n} ${o.g[Lg]}`];
  askWord({
    title: `🗣️ ${esc(o.who)}`,
    top: `<p class="pokyn">${Lg === "es" ? "Dile qué le das" : "Tell them what you give"} – napiš počet a věc ${Lg === "es" ? "španělsky" : "anglicky"}, např. „${Lg === "es" ? "tres manzanas" : "three apples"}“.</p>`,
    cs: `${o.n}× ${o.g.cs}`,
    answers: ans,
    srsOff: true,
    onOk: (r) => {
      SR.res(o.g.cs, [o.g[Lg]], !r.bad, o.g.e);
      dailyMark("order");
      invTake(ordK(o), o.n);
      c.orders = c.orders.filter((x) => x.id !== id);
      if (!c.orders.some((x) => x.b === o.b)) (c.orderT || (c.orderT = {}))[o.b] = CLOCK.now(); // 30 min se počítá od splnění poslední
      const v = earn(ordPay(o), o.b);
      addStar(o.b, 1);
      save();
      closeModal();
      render();
      party(
        bi({ en: "ORDER DONE", es: "PEDIDO LISTO", cs: "ZAKÁZKA SPLNĚNA" }),
        o.g.e,
        `+${v} 🪙${WAIT} · +1 ⭐`,
        A.CRIT[2],
        2200,
      );
    },
  });
}
