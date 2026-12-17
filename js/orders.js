// Zakázky na trhu (Z-09, Z-187): poptávka z kapacity farmy, vlny ráno / v poledne / večer, každá s odpočtem.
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
// Z-187 a: kolik farma vyrobí za den při nepřetržitém sklízení (kusy) – pole × nejrychlejší odemčená plodina
// (časy Z-181, zavlažování / skleník / kombajn, traktor) + zvířata (stodola). Poptávka je ECON.ORD.DEMAND × farmCap().
function farmCap() {
  if (slots().farm == null) return 0;
  const f = farm2(),
    known = CROPS.filter(cropKnown);
  let cap = 0;
  if (known.length)
    cap +=
      fieldsOpen() *
      24 *
      Math.max(
        ...known.map((cr) => {
          const T = cropT(cr);
          return T.y / T.h;
        }),
      );
  Object.keys(ECO.FARM.ANIM).forEach((k) => {
    const a = f.anim && f.anim[k];
    if (a && a.own) cap += ((ECO.FARM.ANIM[k].y * upgAnimMult()) / animH(k)) * 24;
  });
  return Math.round(cap);
}
const ordDemand = () => Math.round(farmCap() * ECON.ORD.DEMAND);
function orderPool(b) {
  if (b === "market" && slots().market != null && slots().farm != null && tDone("market", 0)) {
    const f = farm2(),
      cr = farmState().crops.map((x) => ({
        id: x.id,
        e: x.e,
        cs: x.cs,
        en: x.en,
        es: x.es.split("|")[0],
      }));
    // Z-187: i produkty zvířat (mléko, vejce, vlna), když je hráč má
    const pr = Object.keys(PROD_ID)
      .filter((k) => f.anim && f.anim[k] && f.anim[k].own)
      .map((k) => {
        const p = ECO.FARM.ANIM[k].p;
        return { id: PROD_ID[k], e: p.e, cs: p.cs, en: p.en.split("|")[0], es: p.es.split("|")[0] };
      });
    return cr.concat(pr);
  }
  return []; // 13. 12. (Jakub): zoo bez zakázek na plodiny – krmí se jen slovy
}
// Z-187 b: čas vlny dne h (hodina) v dnešním herním dni
function ordWaveAt(h, now = CLOCK.now()) {
  const d = new Date(now);
  if (d.getHours() < CLOCK.DAY_H) d.setDate(d.getDate() - 1); // po půlnoci je to pořád včerejší herní den
  d.setHours(h, 0, 0, 0);
  return d.getTime();
}
function ordNew(b, pool, n, t0) {
  return {
    id: Math.random().toString(36).slice(2, 8),
    b,
    who: PEOPLE[Math.floor(Math.random() * PEOPLE.length)],
    g: ordPick(pool),
    n: Math.max(2, n),
    t0,
    exp: t0 + ECON.ORD.TTL * 36e5,
  };
}
function ordersTick() {
  const c = C(),
    o = c.orders || (c.orders = []),
    now = CLOCK.now(),
    O = ECON.ORD;
  let ch = false;
  for (let i = o.length - 1; i >= 0; i--) {
    const ok = orderPool(o[i].b).some((g) => g.en === o[i].g.en || g.id === (o[i].g && o[i].g.id));
    // Z-187 d: vypršená zakázka tiše zmizí (bez trestu); starší zakázky bez t0 dostanou platnost od teď
    if (o[i].exp && !o[i].t0) {
      o[i].t0 = now;
      o[i].exp = now + O.TTL * 36e5;
      ch = true;
    }
    if (!ok || now >= o[i].exp) {
      o.splice(i, 1);
      ch = true;
    }
  }
  const b = "market",
    pool = orderPool(b);
  if (pool.length) {
    const day = CLOCK.today(now),
      w = c.ordW && c.ordW.d === day ? c.ordW : (c.ordW = { d: day, w: [] }),
      K = O.PER_WAVE + (upgHas("stall") ? 1 : 0),
      per = ordDemand() / O.WAVES.length;
    O.WAVES.forEach((h, i) => {
      const t = ordWaveAt(h, now);
      if (w.w[i] || now < t) return;
      w.w[i] = 1;
      ch = true;
      if (now >= t + O.TTL * 36e5) return; // vlna, která by už vypršela, se nepřidá
      const n0 = Math.max(2, Math.round(per / K));
      // Z-195 b: v jedné vlně každé zboží jen jednou (dokud je z čeho vybírat)
      // Z-201 g: ani zboží, které už je na otevřených zakázkách
      const used = new Set(o.filter((x) => x.b === b).map((x) => x.g.id || x.g.en));
      for (let k = 0; k < K; k++) {
        const rest = pool.filter((g) => !used.has(g.id || g.en)),
          z = ordNew(
            b,
            rest.length ? rest : pool,
            Math.round(n0 * (0.85 + Math.random() * 0.3)),
            t,
          );
        used.add(z.g.id || z.g.en);
        o.push(z);
      }
    });
    // Z-187 b: na tabuli je vždy aspoň jedna zakázka (doplnění nejdřív za REFILL_H po poslední)
    const mine = o.filter((x) => x.b === b),
      last = (c.orderT && c.orderT[b]) || 0;
    if (!mine.length && now >= ordWaveAt(O.WAVES[0], now) && now - last > O.REFILL_H * 36e5) {
      o.push(ordNew(b, pool, Math.round(ordPcs() * 1.5), now));
      (c.orderT || (c.orderT = {}))[b] = now;
      ch = true;
    }
  }
  if (ch) save();
  return o;
}
// Z-187 d: odpočet do vypršení, poslední hodina oranžově
const ordLeft = (o) => Math.max(0, (o.exp || 0) - CLOCK.now());
const ordTime = (o) =>
  o.exp ? `<i class="ordt${ordLeft(o) < 36e5 ? " late" : ""}">⏳ ${hrsTxt(ordLeft(o))}</i>` : "";
// Z-180 c: zakázka chce konkrétní položku skladu (id plodiny; starší zakázky bez id dohledat podle slova)
const ordK = (o) =>
  (o.g && o.g.id) || (CROPS.find((x) => x.en === (o.g && o.g.en)) || {}).id || "apple";
const ordHave = (o) => invHas(ordK(o));
const ordOk = (o) => ordHave(o) >= o.n;
const ordTxt = (o) => `máš ${ordHave(o)}/${o.n}${ordOk(o) ? " ✓" : ""}`;
// Z-187: velkou zakázku jde dodat i po částech (kolik je na skladě) – zbytek zůstane do vypršení
const ordGive = (o) => Math.min(o.n, Math.floor(ordHave(o)));
const ordBtn = (o) => (ordOk(o) ? "Splnit" : ordGive(o) >= 1 ? `Dodat ${ordGive(o)}` : "Splnit");
const ordCan = (o) => ordGive(o) >= 1;
// 13. 12. (Jakub): zakázky jen přilepšení – 2 🪙 + 1 🪙 za kus (dřív 10 + 5 za kus); hlavní zdroj mincí je učení (Z-175)
// Z-182 d: za kus podle fáze, × váha a pokladna
const ordPay = (o, d = o.n) =>
  Math.max(1, Math.round(((d >= o.n ? ECON.ORD_BASE : 0) + d * econPh().opc) * upgOrdMult()));
function ordersFor(b) {
  return ordersTick().filter((x) => x.b === b);
}
function ordersModal(b) {
  const Lg = L(),
    os = ordersFor(b);
  const hrs = (ms) => Math.max(0, Math.round(ms / 36e5));
  openModal(
    `<h2><i class="odot"></i> ${bi({ en: "Orders", es: "Pedidos", cs: "Zakázky" })} · ${BNAME[b][Lg]}</h2>${os.length ? os.map((o) => `<div class="ccard ordc"><div><b>${o.g.e.repeat(Math.min(o.n, 6))}</b><span><b>${esc(o.who)}</b> ${b === "zoo" ? "potřebuje pro zvířata" : "chce"}: ${o.n}× ${esc(o.g.cs)}</span><small>${ordTxt(o)} · odměna ${ordPay(o)} 🪙 ${ordTime(o)}</small></div><button class="btn sm${ordCan(o) ? "" : " ghost off"}" data-ord="${o.id}">${ordBtn(o)}</button></div>`).join("") : `<p>Teď tu žádná zakázka není. Nové přicházejí během dne.</p>`}
 <div class="invrow">${invList().map(invChip).join("") || "<small>Sklad je prázdný.</small>"}</div><p class="small">Každá zakázka platí ${ECON.ORD.TTL} hodin, pak zmizí a přijde nová. Nové zakázky chodí ráno, v poledne a večer.</p><button class="btn ghost wide" data-close>Zavřít</button>`,
    (bd) =>
      bd.querySelectorAll("[data-ord]").forEach((x) => (x.onclick = () => fulfil(x.dataset.ord))),
  );
}
function fulfil(id) {
  const c = C(),
    o = (c.orders || []).find((x) => x.id === id),
    Lg = L();
  if (!o) return;
  const d = ordGive(o);
  if (d < 1) return A.toast(`${o.g.e} ${o.g.cs}: ${ordTxt(o)} – sklízej farmu!`); // Z-180 c
  const all = d >= o.n,
    ans = [`${NUMW[Lg][d] || d} ${o.g[Lg]}`, `${d} ${o.g[Lg]}`];
  askWord({
    title: `🗣️ ${esc(o.who)}`,
    top: `<p class="pokyn">${Lg === "es" ? "Dile qué le das" : "Tell them what you give"} – napiš počet a věc ${Lg === "es" ? "španělsky" : "anglicky"}, např. „${Lg === "es" ? "tres manzanas" : "three apples"}“.${all ? "" : ` Dodáš ${d} z ${o.n}, zbytek počká.`}</p>`,
    cs: `${d}× ${o.g.cs}`,
    answers: ans,
    srsOff: true,
    onOk: (r) => {
      SR.res(o.g.cs, [o.g[Lg]], !r.bad, o.g.e);
      dailyMark("order");
      invTake(ordK(o), d);
      const pay = ordPay(o, d);
      if (all) {
        c.orders = c.orders.filter((x) => x.id !== id);
        if (!c.orders.some((x) => x.b === o.b)) (c.orderT || (c.orderT = {}))[o.b] = CLOCK.now(); // doplnění se počítá od splnění poslední
      } else o.n -= d; // Z-187 dodáno po částech
      const v = earn(pay, o.b);
      save();
      closeModal();
      render();
      party(
        all
          ? bi({ en: "ORDER DONE", es: "PEDIDO LISTO", cs: "ZAKÁZKA SPLNĚNA" })
          : bi({ en: "DELIVERED", es: "ENTREGADO", cs: "DODÁNO" }),
        o.g.e,
        `+${v} 🪙${WAIT}${all ? "" : ` · zbývá ${o.n}×`}`,
        A.CRIT[2],
        2200,
      );
    },
  });
}
