// Zakázky (Z-09): 1–3 na budovu, potřebují zboží. Nepropadají (Z-135).

// ══ ZAKÁZKY (Z-09) – 1–3 na budovu, bez termínu (Z-135), potřebují zboží ze skladu jídla ══
function orderPool(b) {
  const c = C();
  if (b === "market" && slots().market != null && slots().farm != null && tDone("market", 0)) {
    const fr = ["apple", "strawberry", "banana", "pineapple", "grapes", "pear", "tomato"];
    return farmState()
      .crops.filter((x) => fr.includes(x.id))
      .map((x) => ({ e: x.e, cs: x.cs, en: x.en, es: x.es.split("|")[0] }));
  }
  if (b === "zoo" && slots().zoo != null && slots().farm != null) {
    const cr = farmState().crops;
    return cr.map((x) => ({ e: x.e, cs: x.cs, en: x.en, es: x.es.split("|")[0] }));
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
    if (mine.length < 3 && now - last > (mine.length ? 6 : 0.02) * 36e5) {
      const g = pickWords(
          1,
          pool.map((g) => ({ g, cs: g.cs, a: [g[L()]] })),
        )[0].g,
        n = 2 + Math.floor(Math.random() * 4);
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
function ordersFor(b) {
  return ordersTick().filter((x) => x.b === b);
}
function ordersModal(b) {
  const Lg = L(),
    os = ordersFor(b),
    stock = Math.floor(eco().food.stock);
  const hrs = (ms) => Math.max(0, Math.round(ms / 36e5));
  openModal(
    `<h2><i class="odot"></i> ${bi({ en: "Orders", es: "Pedidos", cs: "Zakázky" })} · ${BNAME[b][Lg]}</h2>${os.length ? os.map((o) => `<div class="ccard ordc"><div><b>${o.g.e.repeat(Math.min(o.n, 6))}</b><span><b>${esc(o.who)}</b> ${b === "zoo" ? "potřebuje pro zvířata" : "chce"}: ${o.n}× ${esc(o.g.cs)}</span><small>Stojí ${o.n * 2} jídla ze skladu · odměna ${10 + 5 * o.n} 🪙 a +1 ⭐</small></div><button class="btn sm" data-ord="${o.id}">Splnit</button></div>`).join("") : `<p>Teď tu žádná zakázka není. Nové přicházejí během dne.</p>`}
 <p class="small">Na skladě je ${stock} jídla. Zakázky počkají, dokud je nesplníš.</p><button class="btn ghost wide" data-close>Zavřít</button>`,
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
  if (e.food.stock < o.n * 2)
    return A.toast(`Na skladě není dost zboží (potřeba ${o.n * 2}). Sklízej farmu!`);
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
      e.food.stock -= o.n * 2;
      c.orders = c.orders.filter((x) => x.id !== id);
      const v = earn(10 + 5 * o.n, o.b);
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
