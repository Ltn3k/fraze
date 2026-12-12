// Farma: plodiny, pole, setí, výběr produktu.

// ══ FARMA (Z-07) ══
// ══ FARMA jako scéna (Z-13, Z-14, Z-15) – konstanty v ECO.FARM ══
const CROPS = CROP_T.map((r) => ({
  id: r[0],
  tier: r[1],
  e: r[2],
  cs: r[4],
  cs1: r[3],
  en1: r[5],
  en: r[6],
  es1: r[7],
  es: r[8],
}));
ECO.FARM = {
  TIER: {
    1: { seed: 5, h: 4, y: 10 },
    2: { seed: 10, h: 6, y: 18 },
    3: { seed: 20, h: 8, y: 36 },
  },
  ROT: 0,
  ROT_MIN: 1, // Z-46: střídání plodin zrušeno (30. 11.), stejná plodina dává vždy 100 %
  SPOIL_H: 24,
  FIELDS0: 4,
  ANIM: {
    cow: {
      e: "🐄",
      cs: "kráva",
      price: 40,
      feed: 8,
      h: 4,
      y: 10,
      food: true,
      p: { e: "🥛", cs: "mléko", en: "milk", es: "leche" },
    },
    sheep: {
      e: "🐑",
      cs: "ovce",
      price: 40,
      feed: 8,
      h: 6,
      y: 6,
      food: false,
      coin: 3,
      p: { e: "🧶", cs: "vlna", en: "wool", es: "lana" },
    },
    hen: {
      e: "🐔",
      cs: "slepice",
      price: 20,
      feed: 5,
      h: 4,
      y: 8,
      food: true,
      p: { e: "🥚", cs: "vejce", en: "eggs|egg", es: "huevos|huevo" },
    },
  },
};
const FARMDONE = () => TOPIC.farm.filter((_, i) => tDone("farm", i)).length;
function farm2() {
  const c = C();
  if (!c.farm2) {
    c.farm2 = { fields: Array.from({ length: 8 }, () => ({})), anim: {}, seen: {}, wool: 0 };
    const o = c.farm;
    if (o && o.crop && CROPS.find((x) => x.id === o.crop))
      c.farm2.fields[0] = { crop: o.crop, t: o.t, rep: 0 };
    delete c.farm;
    save();
  }
  return c.farm2;
}
const fieldsOpen = () => {
  const d = FARMDONE();
  return ECO.FARM.FIELDS0 + (d >= 2 ? 2 : 0) + (d >= 3 ? 2 : 0);
};
function fieldInfo(f) {
  if (!f.crop) return { st: "empty" };
  const cr = CROPS.find((x) => x.id === f.crop),
    T = ECO.FARM.TIER[cr.tier],
    ready = Math.max(f.t + T.h * 36e5, CLOCK.nextDay(f.t)), // Z-132 dozraje přes noc
    now = CLOCK.now();
  const mult = Math.max(ECO.FARM.ROT_MIN, 1 - ECO.FARM.ROT * (f.rep || 0)),
    spoiled = false; // Z-135 úroda se nezkazí
  return {
    st: now >= ready ? "ready" : "grow",
    cr,
    left: ready - now,
    y: Math.round(T.y * mult * (spoiled ? 0.5 : 1) * (f.rare ? 2 : 1)),
    spoiled,
    mult,
    rare: !!f.rare,
  };
}
function animInfo(k) {
  const a = farm2().anim[k],
    A_ = ECO.FARM.ANIM[k];
  if (!a || !a.own) return { st: "none" };
  if (!a.t) return { st: "hungry" };
  const ready = a.t + A_.h * 36e5;
  return CLOCK.now() >= ready ? { st: "ready" } : { st: "grow", left: ready - CLOCK.now() };
}
function farmState() {
  const built = slots().farm != null,
    d = FARMDONE(),
    f = farm2();
  const crops = CROPS.filter((x) => x.tier <= d);
  let ready = 0;
  if (built) {
    f.fields.slice(0, fieldsOpen()).forEach((x) => {
      if (fieldInfo(x).st === "ready") ready++;
    });
    Object.keys(ECO.FARM.ANIM).forEach((k) => {
      if (animInfo(k).st === "ready") ready++;
    });
  }
  return { built, crops, ready, f };
}
const hrsTxt = (ms) => {
  const m = Math.max(1, Math.ceil(ms / 6e4));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + " min" : ""}` : `${m} min`;
};
const cropCard = (cr) => {
  const Lg = L();
  return `<div class="wcard">${cpic(cr.en, cr.e, "we")}<div><b>${esc((cr[Lg + "1"] || "").split("|")[0])}</b> · <b>${esc(cr[Lg].split("|")[0])}</b><small>${esc(cr.cs1)} · ${esc(cr.cs)} (jedno · víc)</small><i>${Lg === "es" ? `Son ${esc(cr.es.split("|")[0])}.` : `They are ${esc(cr.en)}.`} – Jsou to ${esc(cr.cs)}.</i></div></div>`;
};
function fieldTap(i) {
  const c = C(),
    f = farm2(),
    Lg = L();
  if (i >= fieldsOpen())
    return A.toast(`🔒 Toto pole se otevře s ${i < 6 ? 2 : 3}. levelem farmy.`);
  const fd = f.fields[i],
    inf = fieldInfo(fd);
  if (inf.st === "empty") {
    const cs = farmState().crops;
    if (!cs.length) return A.toast("Nejdřív dokonči 1. level farmy – naučíš se první plodiny.");
    return openModal(
      `<h2>🌱 ${bi({ en: "Sow a field", es: "Sembrar", cs: "Zasít pole" })} ${i + 1}</h2><div class="sowlist">${cs
        .map((cr) => {
          const T = ECO.FARM.TIER[cr.tier],
            same = fd.last === cr.id,
            m = same ? Math.max(ECO.FARM.ROT_MIN, 1 - ECO.FARM.ROT * ((fd.rep || 0) + 1)) : 1;
          return `<button class="sowb" data-crop="${cr.id}">${cpic(cr.en, cr.e, "we")}<span><b>${esc(cr[Lg].split("|")[0])}</b><small>${esc(cr.cs)}</small></span><span class="sm">${T.seed} 🪙 · ${T.h} h · ${Math.round(T.y * m)} porcí</span></button>`;
        })
        .join("")}</div><button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) =>
        b
          .querySelectorAll("[data-crop]")
          .forEach((x) => (x.onclick = () => sowField(i, x.dataset.crop))),
    );
  }
  if (inf.st === "grow")
    return openModal(
      `<h2>${cpic(inf.cr.en1 || inf.cr.en, inf.cr.e, "hico")} ${esc(inf.cr[Lg].split("|")[0])}</h2>${cropCard(inf.cr)}<p>Roste – sklizeň za <b>${hrsTxt(inf.left)}</b>. Výnos ${inf.y} porcí.</p><div class="row2"><button class="btn ghost" id="fxm">✕ Změnit plodinu</button><button class="btn" data-close>OK</button></div>`,
      (b) => (b.querySelector("#fxm").onclick = () => fieldChange(i)),
    );
  harvestField(i);
}
function sowField(i, id) {
  const c = C(),
    f = farm2(),
    cr = CROPS.find((x) => x.id === id),
    T = ECO.FARM.TIER[cr.tier],
    fd = f.fields[i];
  const rare = (f.rare || 0) > 0;
  if (!rare && c.coins < T.seed) return A.toast(`Semínka stojí ${T.seed} 🪙 · ${shortTxt(T.seed)}`);
  SND.play("sow");
  if (rare) f.rare--;
  else c.coins -= T.seed;
  const rep = fd.last === id ? (fd.rep || 0) + 1 : 0;
  f.fields[i] = { crop: id, t: CLOCK.now(), rep, last: id, rare: rare ? 1 : 0 };
  save();
  closeModal();
  render();
  A.toast(
    rare
      ? `✨ Vzácné semínko: ${cr.e} ${String(cr[L() + "1"] || cr.en1)} zdarma a s dvojnásobnou sklizní!`
      : `🌱 ${cr.e} ${String(cr[L() + "1"] || cr.en1)} / ${cr.cs1} – sklizeň za ${T.h} h.`,
  );
}
function askProduct(title, cr, onOk) {
  const Lg = L(),
    ans = [...String(cr[Lg]).split("|"), ...String(cr[Lg + "1"] || "").split("|")].filter(Boolean);
  askWord({
    title,
    top: `${cpic(cr.en, cr.e, "mpic")}<p class="pokyn">Napiš to ${Lg === "es" ? "španělsky" : "anglicky"} – jedno i víc se počítá.</p>`,
    cs: `${cr.cs} (jedno i víc)`,
    answers: ans,
    srsOff: true,
    onOk: (r) => {
      SR.res(cr.cs, String(cr[Lg]).split("|"), !r.bad, cr.e);
      onOk(r);
    },
  });
}
