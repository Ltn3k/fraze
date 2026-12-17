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
  // Z-181 a: tři rytmy pěstování se stejnou výnosností (0,5 kusu za hodinu); výnos v kusech (sklad Z-180)
  GROW: {
    fast: { h: 4, y: 2, seed: 1 },
    mid: { h: 8, y: 4, seed: 2 },
    slow: { h: 12, y: 6, seed: 3 },
  },
  ROT: 0,
  ROT_MIN: 1, // Z-46: střídání plodin zrušeno (30. 11.), stejná plodina dává vždy 100 %
  SPOIL_H: 24,
  FIELDS0: 4,
  ANIM: {
    // Z-181 b: každé zvíře jiný interval, výnos v kusech (0,5 kusu za hodinu jako pole)
    cow: {
      e: "🐄",
      cs: "kráva",
      price: 40,
      feed: 8,
      h: 12,
      y: 6,
      food: true,
      p: { e: "🥛", cs: "mléko", en: "milk", es: "leche" },
    },
    sheep: {
      e: "🐑",
      cs: "ovce",
      price: 40,
      feed: 8,
      h: 8,
      y: 4,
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
      y: 2,
      food: true,
      p: { e: "🥚", cs: "vejce", en: "eggs|egg", es: "huevos|huevo" },
    },
  },
};
// Z-181 a: rytmus plodiny (rychlé 4 h, střední 8 h, pomalé 12 h); Z-181 h traktor zrychlí o 50 % (časy × 2/3)
const CROP_GRP = {
  tomato: "fast",
  strawberry: "fast",
  carrot: "fast",
  onion: "fast",
  bean: "fast",
  apple: "mid",
  potato: "mid",
  corn: "mid",
  cabbage: "mid",
  grapes: "mid",
  pumpkin: "slow",
  banana: "slow",
  pineapple: "slow",
};
const farmSpd = () => (C().farm2 && C().farm2.tractor ? 2 / 3 : 1);
function cropT(cr) {
  const g = CROP_GRP[cr.id] || "mid",
    G = ECO.FARM.GROW[g];
  return { ...G, h: G.h * farmSpd(), y: G.y + upgFieldPlus(g) }; // Z-182 b zavlažování, skleník, kombajn
}
const animH = (k) => ECO.FARM.ANIM[k].h * farmSpd();
const FARMDONE = () => TOPIC.farm.filter((_, i) => tDone("farm", i)).length;
function farm2() {
  const c = C();
  if (!c.farm2) {
    c.farm2 = {
      fields: Array.from({ length: 10 }, () => ({})),
      anim: {},
      seen: {},
      wool: 0,
      v183: 1,
    }; // v183 = nová farma (pole po jednom)
    const o = c.farm;
    if (o && o.crop && CROPS.find((x) => x.id === o.crop))
      c.farm2.fields[0] = { crop: o.crop, t: o.t, rep: 0 };
    delete c.farm;
    save();
  }
  const F2 = c.farm2;
  while (F2.fields.length < 10) F2.fields.push({}); // Z-183 d: pole 9 a 10 (upgrade za mince)
  return F2;
}
// Z-183 d: pole přibývají po jednom – po L1 farmy 2, po každém dalším z L1–L7 +1 (max. 8). Pole 9 a 10 se kupují.
// Otevřená pole se nikdy nezavřou (f.fo = nejvíc, kolik kdy bylo otevřeno; starší hry si nechají svá pole).
const FIELD_LV = 7,
  FIELD_X = ECON.FIELD_X; // ceny pole 9 a 10 (ekonomická tabulka content/economy.js)
const farmLvDone = () => TOPIC.farm.slice(0, FIELD_LV).filter((_, i) => tDone("farm", i)).length;
function fieldsOpen() {
  const f = farm2();
  if (f.fo == null) {
    // starší hra (farma založená před Z-183): dřív 4 / 6 / 8 polí podle levelů farmy
    const d = FARMDONE(),
      used = f.fields.some((x) => x && (x.crop || x.last));
    f.fo = !f.v183 && (d || used) ? 4 + (d >= 2 ? 2 : 0) + (d >= 3 ? 2 : 0) : 0;
  }
  const base = Math.min(8, 1 + Math.max(1, farmLvDone()));
  if (base > f.fo) f.fo = base;
  return Math.min(8, f.fo) + Math.min(2, f.xf || 0);
}
// Z-183 d: u zamčeného pole: kterým levelem farmy se otevře (1–7), nebo cena (pole 9 a 10)
function fieldLock(i) {
  if (i >= 8) {
    const k = i - 8;
    return (farm2().xf || 0) === k && fieldsOpen() >= 8
      ? { buy: FIELD_X[k], t: `${FIELD_X[k]} 🪙` }
      : { t: "🔒 pole " + (i + 1) };
  }
  const lv = Math.max(1, i);
  return { lv, t: `🔒 ${lv}. level farmy` };
}
function fieldBuy(i) {
  const c = C(),
    f = farm2(),
    L_ = fieldLock(i);
  if (!L_.buy) return A.toast(L_.t + (i >= 8 ? " – nejdřív otevři všech 8 polí" : ""));
  const miss = Math.max(0, L_.buy - Math.floor(c.coins));
  openModal(
    `<h2>🟫 Pole ${i + 1}</h2><p class="pokyn">Další pole navíc za <b>${L_.buy} 🪙</b>. Víc úrody každý den.</p>${miss ? `<p class="pokyn">Chybí ještě <b>${miss} 🪙</b> – učením a úkoly vyděláš víc.</p>` : ""}<div class="row2"><button class="btn ghost" data-close>Zavřít</button>${miss ? "" : `<button class="btn" id="fbuy">Koupit</button>`}</div>`,
    (b) => {
      const k = b.querySelector("#fbuy");
      if (k)
        k.onclick = () => {
          if (C().coins < L_.buy) return;
          C().coins -= L_.buy;
          f.xf = (f.xf || 0) + 1;
          save();
          closeModal();
          SND.play("level");
          render();
          A.toast(`🟫 Pole ${i + 1} je tvoje!`);
        };
    },
  );
}
// Z-183 e: plodina se dá zasít, až hráč zná její slovo (hotový level, kde se učí – farma, zahrada, trh),
// nebo ji už někdy sklidil / zasel (rozehrané hry)
let CROP_SRC = null;
function cropSrc(id) {
  if (!CROP_SRC) {
    CROP_SRC = {};
    Object.entries(TOPIC).forEach(([b, Ls]) =>
      Ls.forEach((T, i) => {
        if (T.qa || typeof T.targets === "function") return;
        (T.targets || []).forEach((t) => {
          const k = t.pk || t.k;
          if (CROPS.some((cr) => cr.id === k)) (CROP_SRC[k] || (CROP_SRC[k] = [])).push({ b, i });
        });
      }),
    );
  }
  return CROP_SRC[id] || [];
}
function cropKnown(cr) {
  const f = farm2();
  if ((f.seen || {})[cr.id]) return true;
  if (f.fields.some((x) => x && (x.crop === cr.id || x.last === cr.id))) return true;
  return cropSrc(cr.id).some((w) => tDone(w.b, w.i));
}
const CROP_BN = { farm: "na farmě", market: "na trhu", zoo: "v zoo" };
function cropWhy(cr) {
  const w = cropSrc(cr.id)[0];
  return w ? `naučíš se ${CROP_BN[w.b] || "v budově"} (${w.i + 1}. level)` : "zatím zamčené";
}
function fieldInfo(f) {
  if (!f.crop) return { st: "empty" };
  const cr = CROPS.find((x) => x.id === f.crop),
    T = cropT(cr),
    ready = f.t + T.h * 36e5, // Z-181 a: pole dozraje za svůj čas (pravidlo „přes noc“ jen pro stavby a zvířata v zoo)
    now = CLOCK.now();
  const mult = Math.max(ECO.FARM.ROT_MIN, 1 - ECO.FARM.ROT * (f.rep || 0)),
    spoiled = false; // Z-135 úroda se nezkazí
  return {
    st: now >= ready ? "ready" : "grow",
    cr,
    left: ready - now,
    y: Math.round(T.y * mult * (spoiled ? 0.5 : 1) * (f.rare ? 2 : 1) * starFx("farm")), // Z-196 ⭐ ±10 %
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
  const ready = a.t + animH(k) * 36e5;
  return CLOCK.now() >= ready ? { st: "ready" } : { st: "grow", left: ready - CLOCK.now() };
}
function farmState() {
  const built = slots().farm != null,
    d = FARMDONE(),
    f = farm2();
  const crops = CROPS.filter(cropKnown); // Z-183 e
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
    return i >= 8
      ? fieldBuy(i)
      : A.toast(`🔒 Toto pole se otevře s ${fieldLock(i).lv}. levelem farmy.`);
  const fd = f.fields[i],
    inf = fieldInfo(fd);
  if (inf.st === "empty") {
    const cs = farmState().crops;
    if (!cs.length) return A.toast("Nejdřív dokonči 1. level farmy – naučíš se první plodiny.");
    return openModal(
      `<h2>🌱 ${bi({ en: "Sow a field", es: "Sembrar", cs: "Zasít pole" })} ${i + 1}</h2><div class="sowlist">${cs
        .map((cr) => {
          const T = cropT(cr),
            same = fd.last === cr.id,
            m = same ? Math.max(ECO.FARM.ROT_MIN, 1 - ECO.FARM.ROT * ((fd.rep || 0) + 1)) : 1;
          return `<button class="sowb" data-crop="${cr.id}">${cpic(cr.en, cr.e, "we")}<span><b>${esc(cr[Lg].split("|")[0])}</b><small>${esc(cr.cs)}</small></span><span class="sm">${T.seed} 🪙 · ${hrsTxt(T.h * 36e5)} · ${Math.round(T.y * m)} ks</span></button>`;
        })
        .join("")}${CROPS.filter((cr) => !cropKnown(cr))
        .map(
          (cr) =>
            `<div class="sowb off">${cpic(cr.en, cr.e, "we")}<span><b>🔒 ${esc(cr[Lg].split("|")[0])}</b><small>${esc(cr.cs)} · ${cropWhy(cr)}</small></span></div>`,
        )
        .join("")}</div><button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) =>
        b
          .querySelectorAll("[data-crop]")
          .forEach((x) => (x.onclick = () => sowField(i, x.dataset.crop))),
    );
  }
  if (inf.st === "grow")
    return openModal(
      `<h2>${cpic(inf.cr.en1 || inf.cr.en, inf.cr.e, "hico")} ${esc(inf.cr[Lg].split("|")[0])}</h2>${cropCard(inf.cr)}<p>Roste – sklizeň za <b>${hrsTxt(inf.left)}</b>. Výnos ${inf.y} ks.</p><div class="row2"><button class="btn ghost" id="fxm">✕ Změnit plodinu</button><button class="btn" data-close>OK</button></div>`,
      (b) => (b.querySelector("#fxm").onclick = () => fieldChange(i)),
    );
  harvestField(i);
}
function sowField(i, id) {
  const c = C(),
    f = farm2(),
    cr = CROPS.find((x) => x.id === id),
    T = cropT(cr),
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
