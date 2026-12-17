// Ekonomika: konstanty ECO a výpočty (příjem, hodnocení ⭐, jídlo, doprava). Za nepřítomnost žádný úpadek (Z-135).

// ══ EKONOMIKA (Z-05, Z-06, Z-08 základ) – všechny konstanty tady ══
const ECO = {
  // 16. 12. (Jakub): peníze jen ze zoo (vstupné) a z prodeje zakázek na trhu – trh, obchod ani hlavní budova
  // samy nevydělávají (dřív trh 6/h a obchod 4/h pasivně – mince se objevovaly za nepřítomnosti)
  BASE: { zoo: 3 }, // mince za hodinu při 3 ⭐ (Z-190 kavárna nevydělává)
  STAFF: { zoo: 3, shop: 2, farm: 3, market: 2, cafe: 2 }, // zaměstnanci
  HOME: 2, // obyvatelé domu
  BANK_H: 24, // sklad mincí nejvýš na 24 h
  MAINT: 0.1, // údržba = 10 % denního základu
  PORTION_DAY: 6, // 1 obyvatel = 1 porce / 4 h
  TRANS: [
    { cs: "ruce a košík", en: "basket", es: "cesta", cap: 40, e: "🚶🧺" },
    {
      cs: "trakař",
      en: "wheelbarrow",
      es: "carretilla",
      cap: 100,
      e: "🧑‍🌾🛒",
      price: 80,
      need: () => slots().farm != null,
      why: "po postavení farmy (kapitola 3)",
    },
    {
      cs: "koňský povoz",
      en: "cart",
      es: "carro",
      cap: 250,
      e: "🐎🛞",
      price: 200,
      need: () => (C().ch || 0) >= 7,
      why: "po kapitole 7 – Chci a mám rád",
    },
  ],
  // farma: viz ECO.FARM níže
  STAR0: 2,
  DAY: 864e5,
  // Z-175 a: pasivní příjem budov (sklad u budov, návštěvníci zoo, údržba) jen jako přilepšení – zlomek dřívějšího
  PASSIVE: 0.25,
  // Z-175 b–d: mince hlavně za učení (× poctivost honMult) – level budovy, odpovědi v hlavní budově (násobek RW),
  // krmení mazlíčka, krmení zvířat budovy, farma (krmení + sklizeň), lekce slov ze zásobníku, hra u truhly 1× denně
  PAY: { lvB: 6, ans: 0.3, pet: 5, bfeed: 5, farm: 6, stash: 10, game: 10 },
};
// Z-72 každá budova začíná na 2 ⭐ z 5
function eco() {
  const c = C();
  if (!c.eco)
    c.eco = {
      t: CLOCK.now(),
      active: CLOCK.now(),
      bank: {},
      stars: {},
      food: { stock: 0, cov: 1, prod: 0 },
      tr: 0,
      s2: 1,
    };
  const e = c.eco;
  // Z-196 jednorázově: hvězdičky jen u farmy a zoo, všichni začínají na 3 ⭐
  if (!e.s3) {
    e.stars = {};
    e.s2 = e.s3 = 1;
  }
  return e;
}
const ecoBuilt = () =>
  Object.keys(ECO.BASE).filter(
    (id) => slots()[id] != null && (id !== "shop" || C().b.shop) && bReady(id),
  ); // Z-142 c: lešení zatím nevydělává
// hodnocení mají i budovy bez pasivního příjmu (trh, obchod), 16. 12.
const starBuilt = () => [
  ...new Set([
    ...ecoBuilt(),
    ...["market", "shop"].filter(
      (id) => slots()[id] != null && (id !== "shop" || C().b.shop) && bReady(id),
    ),
    ...(slots().farm != null ? ["farm"] : []),
  ]),
];
// ── Z-196 ⭐ = produkce farmy a zoo ──
const STAR_B = ["farm", "zoo"];
const stars = (id) => {
  const e = eco();
  if (!STAR_B.includes(id)) return 0;
  return e.stars[id] == null ? (e.stars[id] = ECON.STAR0) : e.stars[id];
};
// násobek produkce: 1 ⭐ = 80 %, 3 ⭐ = 100 %, 5 ⭐ = 120 %
const starFx = (id) => (STAR_B.includes(id) ? 1 + (stars(id) - ECON.STAR0) * ECON.STAR_FX : 1);
function addStar(id, n) {
  const e = eco();
  if (!STAR_B.includes(id) || !n) return;
  const was = stars(id);
  e.stars[id] = Math.max(1, Math.min(5, was + n));
  save();
  return e.stars[id] - was;
}
const starBuiltB = () => STAR_B.filter((id) => slots()[id] != null && bReady(id));
// péče: ranní krmení (bfFed); farma navíc nic hotového neprostálo déle než STAR_LATE_H (e.late.farm = den)
function starCareDay(id, d) {
  const e = eco(),
    fed =
      (typeof bfFed === "function" && bfFed()[id] === d) ||
      [].concat((e.careD || {})[id] || []).includes(d),
    late = id === "farm" && [].concat((e.late || {}).farm || []).includes(d),
    mgr = e.manager && Date.parse(d) < e.manager; // 🧑‍💼 správce na dovolenou se postará (drží ⭐)
  return mgr || (fed && !late);
}
function farmLateCheck() {
  if (slots().farm == null || typeof fieldInfo !== "function") return;
  const f = farm2(),
    lim = ECON.STAR_LATE_H * 36e5,
    now = CLOCK.now();
  let late = false;
  f.fields.slice(0, fieldsOpen()).forEach((x) => {
    const i = fieldInfo(x);
    if (i.st === "ready" && -i.left > lim) late = true;
  });
  Object.keys(ECO.FARM.ANIM).forEach((k) => {
    const a = f.anim && f.anim[k];
    if (a && a.own && a.t && now - (a.t + animH(k) * 36e5) > lim) late = true;
  });
  if (!late) return;
  // dny, kdy něco prostálo (posledních 10); den se zapíše i zpětně, kdyby hra nebyla otevřená
  const e = eco(),
    L_ = e.late || (e.late = {}),
    arr = [].concat(L_.farm || []),
    t = CLOCK.today();
  if (!arr.includes(t)) arr.push(t);
  L_.farm = arr.slice(-10);
}
// vyhodnocení hotových dní: +1 ⭐ za den s péčí, −1 ⭐ za den bez péče (po pauze nejvýš na 1 ⭐); vrátí změny
function starDays() {
  const e = eco(),
    today = CLOCK.today(),
    out = {};
  starBuiltB().forEach((id) => {
    const sd = e.sd || (e.sd = {});
    if (!sd[id]) {
      sd[id] = today; // první den budovy se nehodnotí
      return;
    }
    let d = sd[id],
      n = 0,
      guard = 0;
    const next = (x) => new Date(Date.parse(x) + 864e5 + 2 * 36e5).toISOString().slice(0, 10);
    while (d < today && guard++ < 400) {
      n += starCareDay(id, d) ? 1 : -1;
      d = next(d);
    }
    sd[id] = today;
    if (n) {
      const ch = addStar(id, n);
      if (ch) out[id] = ch;
    }
  });
  return out;
}
function population() {
  let p = ECO.HOME;
  Object.keys(ECO.STAFF).forEach((id) => {
    if (slots()[id] != null) p += ECO.STAFF[id];
  });
  return p;
}
const transCap = () => ECO.TRANS[eco().tr || 0].cap;
const rateH = (id, mult) =>
  id !== "zoo" && !ECO.BASE[id]
    ? 0
    : (id === "zoo"
        ? zooVisitorsH() * ECO.ZOO.TICKET * starFx("zoo") // Z-196 vstupné 80–120 %
        : ECO.BASE[id] * mult) *
      ECO.UP.MULT[bLevel(id) - 1] *
      decoMult() *
      ECO.PASSIVE * // Z-175 a pasivní příjem jen přilepšení
      econPh().px; // Z-182 c produkce ≈ 25 % příjmu, roste s fází
const foodMult = () => 0.5 + 0.5 * (eco().food.cov == null ? 1 : eco().food.cov);
// jeden výpočet za uplynulý čas: jídlo, příjem do skladu u budov (sklad max. 24 h), údržba
function ecoTick() {
  const c = C(),
    e = eco(),
    now = CLOCK.now(),
    dt = Math.max(0, (now - e.t) / 36e5);
  // Z-135 žádný úpadek za nepřítomnost: hodnocení neklesá, jen přivítání „Vítej zpět!“
  const away = (now - (e.active || now)) / ECO.DAY;
  managerTick();
  if (away >= 1) {
    e.welcome = 1;
    e.wbShown = 0;
  }
  e.active = now;
  // Z-196: hvězdičky farmy a zoo za uplynulé dny (péče / bez péče)
  farmLateCheck();
  const sc = starDays();
  Object.keys(sc).forEach((id) =>
    setTimeout(
      () =>
        A.toast(
          `${sc[id] > 0 ? "+" : "−"}${Math.abs(sc[id])} ⭐ ${id === "farm" ? "farma" : "zoo"} · produkce ${Math.round(starFx(id) * 100)} %`,
        ),
      900,
    ),
  );
  if (e.food.unit !== "p") {
    e.food.stock = (e.food.stock || 0) * ECO.PORTION_DAY;
    e.food.unit = "p";
  }
  if (dt > 0) {
    // Z-180 b: jídlo se bere ze skladu po položkách (nejdřív z toho, čeho je nejvíc)
    invSync();
    const P = population(),
      hasFarm = slots().farm != null,
      need = ((P * ECO.PORTION_DAY) / 24) * dt,
      needA = 0, // 13. 12. (Jakub): zoo nebere jídlo ze skladu – krmí se jen ranním opakováním slov
      cap = (transCap() / 24) * dt,
      del = hasFarm ? Math.min(e.food.stock, need, cap) : need;
    if (hasFarm) invEat(del);
    const delA = hasFarm ? Math.min(e.food.stock, needA) : needA;
    if (hasFarm) invEat(delA);
    e.food.covA = typeof bfDone === "function" && owned().length && !bfDone("zoo") ? 0 : 1;
    const cov = need ? del / need : 1;
    e.food.cov = cov;
    e.food.need = P * ECO.PORTION_DAY;
    // Z-174 f: hladová zvířata se netrestají (dřív −1 ⭐ zoo za den bez jídla z farmy)
    e.food.del = need ? (del / dt) * 24 : 0;
    const day = CLOCK.dayStr();
    // Z-196: hvězdičky už jen za péči o farmu a zoo (starDays), ne za plné jídlo
    if (hasFarm && cov >= 0.999) e.fullDay = day;
    const mult = 0.5 + 0.5 * cov;
    let maint = 0;
    maint += ((owned().length * ECO.ZOO.CARE * ECO.PASSIVE) / 24) * dt;
    ecoBuilt().forEach((id) => {
      const r = rateH(id, mult),
        capB = Math.max(1, r) * ECO.UP.BANK_H[bLevel(id) - 1];
      e.bank[id] = Math.min(capB, (e.bank[id] || 0) + r * dt);
      maint += id === "zoo" ? 0 : ((ECO.BASE[id] * 24 * ECO.MAINT * ECO.PASSIVE) / 24) * dt;
    });
    e.maintAcc = (e.maintAcc || 0) + maint;
    const pay_ = Math.floor(e.maintAcc);
    if (pay_ >= 1) {
      const m = Math.min(c.coins, pay_);
      c.coins -= m;
      e.maintAcc -= pay_;
    }
    e.t = now;
    save();
  }
  return e;
}
const incomeH = () => ecoBuilt().reduce((a, id) => a + rateH(id, foodMult()), 0);
function collect(id, from) {
  const c = C(),
    e = ecoTick(),
    pd = c.pend || (c.pend = {}),
    ids = id === "all" ? [...new Set([...Object.keys(e.bank), ...Object.keys(pd)])] : [id];
  let sum = 0;
  ids.forEach((k) => {
    const v = Math.floor(e.bank[k] || 0);
    if (v > 0) {
      e.bank[k] -= v;
      sum += v;
    }
    const w = Math.floor(pd[k] || 0);
    if (w > 0) {
      delete pd[k];
      sum += w;
    }
  });
  if (!sum) return A.toast("Zatím tu nic není – mince přibývají každou hodinu.");
  const old = Math.floor(c.coins);
  c.coins += sum;
  save();
  // 13. 12. (Jakub): na mapě nepřekreslovat celou mapu (postavy a zvířata by problikly a začaly animaci znovu) –
  // jen zmizí bubliny vybraných mincí; čítač mincí nahoře už dopočítal coinFly
  coinFly(from, old, sum, () => {
    const body_ = document.getElementById("cityBody");
    if (view === "map" && body_ && body_.querySelector(".mapwrap") && $("#cmodal").hidden) {
      body_
        .querySelectorAll(".micoin[data-act^='collect-']")
        .forEach((x) => (id === "all" || x.dataset.act === "collect-" + id) && x.remove());
      return;
    }
    render();
  });
}
// ══ ZA CO UTRÁCET (Z-10): vylepšení budov, výzdoba, správce ══
ECO.SPEND_UP = false;
// Z-24: vylepšení budov a výzdoba vypnuté (kód zůstává)
ECO.UP = { COST: [0, 150, 400], MULT: [1, 1.5, 2], BANK_H: [24, 36, 48], NEED: [0, 2, 99] };
// NEED: kolik levelů budovy hotovo (99 = všechny)
ECO.DECO = {
  tree: { e: "🌳", cs: "strom", en: "tree", es: "árbol", price: 20 },
  flowers: { e: "🌷", cs: "květiny", en: "flowers", es: "flores", price: 15 },
  bench: { e: "🪑", cs: "lavička", en: "bench", es: "banco", price: 25 },
  fountain: { e: "⛲", cs: "fontána", en: "fountain", es: "fuente", price: 120 },
};
// ══ Z-41 Chytré opakování: krabičky 0–5, příští opakování za 1/2/4/8/16 dní, slabá slova ══
ECO.SRS = { INT: [1, 2, 4, 8, 16], WEAK_OK: 2, REVIEW_N: 10, MAX_WORDS: 3 };
