// Z-174 rozpočet dne: zásobník základních slov (lekce po 5 slovech) a krmení zvířat v budovách (zoo, farma).

// ── zásobník základních slov = balíčky BONUSW (content/bonus.js): jedna databáze s bonusovými slovy truhly ──
// Jen slovo + jednoznačný obrázek, žádné věty. Co se hráč naučí jedním způsobem (lekce v plánu dne / bonus u truhly),
// druhý už nenabízí (společné C().bonus). Jen balíčky, kde má každé slovo hotovou kartičku (img/cards).
const stashOk = (P) => P.w.every((r) => !!cardSrc(r[0]));
// balíček je „pro hráče“: tematicky k budově, kterou má (bonusOpen), nebo obecný (bez budovy)
// Z-203 e: P.ch = balíček až od této kapitoly
const stashFor = (P) => (!P.ch || progV() >= P.ch) && (!P.b || bonusOpen(P));
// n dalších lekcí ze zásobníku (pořadí v BONUSW = od nejužitečnějších)
function stashList(n = 1) {
  const done = bonusDone();
  return BONUSW.filter((P) => !done[P.id] && stashOk(P) && stashFor(P)).slice(0, n);
}
const stashNext = () => stashList(1)[0] || null;
// lekce ze zásobníku (krok „wl“ plánu dne nebo lekce navíc): kartičky → poznej → spoj → napiš
function stashLesson(P) {
  P = P || stashNext();
  if (!P)
    return A.toast("📚 Zásobník slov je zatím prázdný – další slova přibudou s novými budovami.");
  bonusPack(P);
}
// krok plánu „wl“ je hotový, když se dnes dokončil právě ten balíček
const stashDoneToday = (id) => bonusDone()[id] === CLOCK.today();

// ── krmení zvířat v budovách (zoo, farma) ──
// Do plánu dne nejvýš jedno krmení budovy, budovy se střídají. Strop opakování: mazlíček + budova cca 10 položek
// (po pauze nejvýš 20) – mazlíček se ten den zkrátí. Hladová zvířata se netrestají (jen 🍖 bublina, nic se neztratí).
// Z-188: velikost ranního úkolu z tabulky ECON.MORNING (místa = mazlíček + budovy s ranním úkolem); farma napůl
// krmení a sklizeň. BF_N / BF_H zůstávají jako výchozí (3 místa = 7 na místo).
const BF_N = { zoo: 7, farm: 4 };
const BF_H = 3;
// místa s ranním úkolem dnes: mazlíček vždy, budovy (bfCands) – od 6. místa jen ty, které nejdéle nebyly (rotace)
function morningPlan() {
  const M = ECON.MORNING,
    pet = C().pet ? ["pet"] : [],
    fed = eco().fedB || {},
    bs = bfCands()
      .slice()
      .sort((a, b) => String(fed[a] || "").localeCompare(String(fed[b] || ""))),
    maxB = M.length - pet.length,
    use = bs.slice(0, Math.max(0, maxB));
  if (bs.includes("zoo") && zooNewToday() && !use.includes("zoo")) use[use.length - 1] = "zoo";
  const places = pet.length + use.filter((id) => id !== "cafe" && id !== "station").length; // Z-190 / Z-193 = 1 rozhovor, nepočítá se do slov
  if (!places) return { n: 0, b: use };
  let per = M[Math.min(places, M.length) - 1];
  const m = typeof missedDays === "function" ? missedDays() : 0;
  if (m) per = Math.round((per * feedSize()) / 10); // Z-172 po pauze víc (úměrně), strop níž
  per = Math.max(ECON.MORNING_MIN, Math.min(per, Math.floor(ECON.MORNING_CAP / places)));
  return { n: per, b: use };
}
// počet položek ranního úkolu budovy: z dnešního plánu (krok bf), jinak z tabulky
function bfLoad(id) {
  if (!id) return 0;
  const g = C().gd,
    st =
      g && g.d === CLOCK.today() && Array.isArray(g.s)
        ? g.s.find((x) => x.k === "bf" && x.bid === id)
        : null;
  return (st && st.n) || morningPlan().n || BF_N[id] || 5;
}
const bfSplit = (n) => [Math.ceil(n / 2), Math.floor(n / 2)]; // farma: krmení, sklizeň
const bfFed = () => {
  const e = eco();
  return e.fedB || (e.fedB = {});
};
const bfDone = (id) => bfFed()[id] === CLOCK.today();
// Z-196: ranní krmení = péče; dny péče se pamatují (posledních 10) kvůli vyhodnocení ⭐
function bfMark(id) {
  const t = CLOCK.today(),
    e = eco(),
    h = e.careD || (e.careD = {}),
    a = [].concat(h[id] || []);
  bfFed()[id] = t;
  if (!a.includes(t)) a.push(t);
  h[id] = a.slice(-10);
}
// slova zvířat budovy (s obrázkem): zoo = vlastní zvířata a slova hotových levelů; farma = zvířata 2. levelu
function bfAnimals(id) {
  const Lg = L(),
    seen = new Set(),
    out = [];
  const add = (x) => {
    const k = SR.key(x.a[0]);
    if (!x.a[0] || seen.has(k)) return;
    seen.add(k);
    out.push(x);
  };
  if (id === "zoo") {
    owned().forEach((a) => add({ cs: a.cs, a: [a[Lg + "1"], a[Lg]], k: a.en1, e: a.e }));
    TOPIC.zoo
      .filter((T, i) => tDone("zoo", i) && T.targets)
      .flatMap((T) => T.targets)
      .forEach((t) => add({ cs: t.cs, a: String(t[Lg]).split("|"), k: t.k, e: tEmo(t) }));
  } else if (id === "farm") {
    TOPIC.farm
      .filter((T, i) => tDone("farm", i))
      .flatMap((T) => T.targets)
      .filter((t) => /^(hen|cow|pig|sheep)$/.test(t.k))
      .forEach((t) => add({ cs: t.cs, a: String(t[Lg]).split("|"), k: t.k, e: tEmo(t) }));
  }
  return out;
}
// plodiny farmy (naučené v levelech farmy nebo už sklizené)
function bfCrops() {
  const Lg = L(),
    seen = farm2().seen || {},
    learned = new Set(
      TOPIC.farm
        .filter((T, i) => tDone("farm", i))
        .flatMap((T) => T.targets)
        .map((t) => t.k),
    );
  // 21. 12.: základní tvar (jedna mrkev na kartičce, „mrkev“) – množné se uzná taky
  return CROPS.filter((cr) => learned.has(cr.id) || seen[cr.id]).map((cr) => ({
    cs: cr.cs1 || cr.cs,
    a: [...String(cr[Lg + "1"] || "").split("|"), ...cr[Lg].split("|")].filter(Boolean),
    k: cr.en1 || cr.en,
    e: cr.e,
    cr,
  }));
}
// budovy, které jde dnes nakrmit (postavené, a je co opakovat)
function bfCands() {
  const ok = (id) => {
    try {
      return slots()[id] != null && bReady(id);
    } catch (e) {
      return false;
    }
  };
  const out = [];
  if (ok("zoo") && bfAnimals("zoo").length >= 3) out.push("zoo");
  // Z-186 f: farma do ranního úkolu, až má co krmit nebo sklízet (zvíře nebo zasetá pole)
  const f2 = typeof farm2 === "function" ? farm2() : null,
    live =
      f2 &&
      (Object.values(f2.anim || {}).some((a) => a && a.own) ||
        (f2.fields || []).some((x) => x && x.crop));
  if (ok("farm") && live && bfAnimals("farm").length + bfCrops().length >= 3) out.push("farm");
  // Z-190 c: kavárna – ☕ Obsluž první hosty (naučený rozhovor v roli číšníka), až je hotový aspoň 1 level
  if (ok("cafe") && typeof cafeLearned === "function" && cafeLearned().length) out.push("cafe");
  // Z-193: nádraží – 🚉 Vypravit první vlak (rozhovor v roli pokladní / paní)
  // Z-195 f: až po L3 (první rozhovor u pokladny) – L1 je rozhovor kamarádů o škole
  if (ok("station") && typeof cafeLearned === "function" && tDone("station", 2))
    out.push("station");
  return out;
}
// zvíře, které přijelo dnes ráno (přes noc), je taky hladové → ten den se krmí zoo
const zooNewToday = () => {
  try {
    const b = zoo2().bought || {};
    return owned().some((a) => b[a.id] && CLOCK.today(CLOCK.nextDay(b[a.id])) === CLOCK.today());
  } catch (e) {
    return false;
  }
};
// která budova se dnes krmí: střídání (C().bfLast), nové zvíře v zoo má přednost
function bfPick() {
  const cs = bfCands();
  if (!cs.length) return null;
  if (cs.includes("zoo") && zooNewToday()) return "zoo";
  return cs.find((id) => id !== C().bfLast) || cs[0];
}
// Z-188: všechny budovy s ranním úkolem, které dnes ještě nejedly
const bfToday = () => morningPlan().b.filter((id) => !bfDone(id));
// otázky jedna po druhé s obrázkem (askWord); onEnd(správně napoprvé)
function wordRun(title, items, onEnd, onEach) {
  let i = 0,
    ok = 0;
  const next = () => {
    if (i >= items.length) return onEnd(ok);
    const w = sgItem(items[i]); // 21. 12.: skupina → základní tvar (obrázek jednoho kusu)
    askWord({
      title: `${title} ${i + 1}/${items.length}${w.s ? " · věta" : ""}`,
      top: !w.s && (w.k || w.e) ? cpic(w.k, w.e || "", "mpic") : "",
      cs: w.cs,
      answers: w.a,
      onOk: (r) => {
        if (!r.bad) ok++;
        onEach && onEach(w, r);
        i++;
        next();
      },
    });
  };
  next();
}
// tiché sklizení pole (jako harvestField, bez vlastního okna): úroda do skladu, hned znovu zasít, dozraje přes noc
function fieldHarvestQ(i) {
  const f = farm2(),
    inf = fieldInfo(f.fields[i]),
    cr = inf.cr,
    e = eco(),
    c = C();
  dailyMark("harvest");
  invAdd(cr.id, inf.y); // Z-180 a, Z-181: kusy
  e.food.prod = (e.food.prod || 0) + inf.y;
  f.seen[cr.id] = 1;
  const T = cropT(cr),
    rep = (f.fields[i].rep || 0) + 1;
  if (c.coins >= T.seed) {
    c.coins -= T.seed;
    f.fields[i] = { crop: cr.id, t: CLOCK.now(), rep, last: cr.id, auto: 1 };
  } else f.fields[i] = { last: cr.id, rep: f.fields[i].rep };
  return inf.y;
}
const readyFields = () =>
  farm2()
    .fields.slice(0, fieldsOpen())
    .map((x, i) => (fieldInfo(x).st === "ready" ? i : -1))
    .filter((i) => i >= 0);
// konec krmení budovy: odměna (mince) jen jednou za den, krmení = péče pro ⭐ (Z-196); u farmy jen po obou částech
function bfFinish(id, ok, n, extra = "") {
  const first = !bfDone(id);
  bfMark(id);
  let msg =
    id === "cafe"
      ? `☕ První hosté jsou obsloužení (${ok}/${n})`
      : id === "station"
        ? `🚉 První vlak je vypravený (${ok}/${n})`
        : `🍖 Zvířata jsou nakrmená (${ok}/${n})`;
  // Z-181 c: ranní krmení farmy „nastartuje“ intervaly hladových zvířat (bez placení krmiva)
  if (id === "farm") {
    const f2 = farm2();
    Object.keys(ECO.FARM.ANIM).forEach((k) => {
      const a = f2.anim[k];
      if (a && a.own && !a.t) {
        a.t = CLOCK.now();
        a.stop = 0;
      }
    });
  }
  // Z-181 d: zoo nejí ze skladu (13. 12. Jakub) – ranní krmení = opakování slov, pak celý den nehladoví
  if (first) {
    // Z-196: ⭐ se nepřidá hned – den s péčí se vyhodnotí další ráno (starDays)
    const got = earnL(
      id === "farm" ? ECO.PAY.farm : ECO.PAY.bfeed,
      id === "cafe" || id === "station" ? "main" : id,
    ); // Z-190, Z-193 kavárna sama nevydělává – odměna za učení jako jinde
    msg += ` · +${got} 🪙${WAIT}${id === "farm" || id === "zoo" ? " · péče splněná ✓" : ""}`;
    const e = eco();
    (e.revDay || (e.revDay = {}))[id] = CLOCK.dayStr(); // 🔁 u budovy dnes už bez odměny (jako dřív)
  } else msg += " · dnes už bez odměny";
  save();
  closeModal();
  view = view === "game" ? "map" : view;
  render();
  A.toast(msg + extra);
}
// 15. 12. (Jakub): ranní krmení musí mít plný počet z tabulky (Z-188) – když banka otázek budovy dá málo,
// doplnit zvířaty budovy a pak ostatními naučenými slovy (slabá a k opakování první)
function bfFill(items, n, pool) {
  const out = items.slice(),
    has = new Set(out.map((x) => x.cs));
  const add = (w) => {
    if (out.length >= n || !w || !w.cs || has.has(w.cs) || (w.a && mHas(w.a))) return;
    has.add(w.cs);
    out.push(w);
  };
  shuffle((pool || []).slice()).forEach(add);
  if (out.length < n && typeof fgWords === "function")
    fgWords()
      .sort((a, b) => a._r - b._r || Math.random() - 0.5)
      .forEach((w) => add({ cs: w.cs, a: w.a, k: w.pic && w.pic.key, e: w.pic && w.pic.e }));
  return shuffle(out);
}
// 21. 12. (Jakub): v krmení budov i věty, které hráč už umí – z hotových levelů té budovy, pak z hlavní budovy
// (hotové levely); věty, které ráno už byly, se vynechají. Podíl vět asi třetina (nejvýš 3).
const bfSentN = (n) => Math.min(3, Math.round(n / 3));
function bfSents(id, n) {
  if (n <= 0) return [];
  const Lg = L(),
    val = (v) => (typeof v === "function" ? v() : v),
    arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]).map(String).filter(Boolean),
    own = (TOPIC[id] || [])
      .filter((T, i) => tDone(id, i))
      .flatMap((T) => T.sents || [])
      .map((x) => {
        try {
          const cs = val(Array.isArray(x.cs) ? x.cs[0] : x.cs),
            a = arr(val(x[Lg]));
          return cs && a.length && !/[{}_]/.test(a[0]) ? { cs: String(cs), a, s: 1 } : null;
        } catch (e) {
          return null;
        }
      })
      .filter(Boolean),
    main = LV.slice(0, Math.max(0, C().lv - 1))
      .flatMap((l) => l.w)
      .filter((x) => x.t === "s")
      .map((x) => ({ cs: tx(x, "cs")[0] || x.cs, a: tx(x, Lg), s: 1 }))
      .filter((x) => x.cs && x.a && x.a[0]),
    out = [],
    seen = new Set();
  [shuffle(own), shuffle(main)].forEach((p) =>
    p.forEach((w) => {
      const k = mKey(w.a);
      if (out.length >= n || seen.has(k) || mHas(w.a)) return;
      seen.add(k);
      out.push(w);
    }),
  );
  return out;
}
// slova + věty dohromady, věty rozházené mezi slovy (ne všechny na konci)
function bfMix(words, sents) {
  const out = words.slice();
  sents.forEach((w, j) =>
    out.splice(
      Math.min(out.length, 1 + Math.round(((j + 1) * out.length) / (sents.length + 1))),
      0,
      w,
    ),
  );
  return out;
}
// 🍖 Nakrmit zvířata (zoo: 5 slov; farma: 1. krmení 3 slova, 2. sklizeň 3 položky – ⭐ jen za obojí)
function bFeed(id) {
  if (id === "farm") return farmFeed();
  // Z-190 c: kavárna – náhodný naučený rozhovor, hráč hraje číšníka
  if (id === "cafe")
    return cafeTalk((ok) => bfFinish("cafe", ok ? 1 : 0, 1), {
      role: "o",
      only: true,
      top: `<p class="pokyn dlgmorn">☕ <b>Obsluž první hosty</b> – dnes jsi číšník.</p>`,
    });
  // Z-193 nádraží: náhodný naučený rozhovor, hráč hraje pokladní / průvodčího (paní ve vlaku)
  if (id === "station")
    return cafeTalk((ok) => bfFinish("station", ok ? 1 : 0, 1), {
      k: "station",
      role: "o",
      only: true,
      who: ["clerk", "lady"],
      top: `<p class="pokyn dlgmorn">🚉 <b>Vyprav první vlak</b> – dnes jsi na nádraží ty.</p>`,
    });
  const pool = bfAnimals(id);
  if (pool.length < 3) return A.toast("Nejdřív dokonči aspoň jeden level této budovy.");
  // Z-177 d4: otázky z bank vlastněných zvířat (jejich skupina + zooAll + animalBody), jinak jména zvířat jako dřív
  const srcs = owned().length ? owned().map((a) => a.id) : pool.map((x) => x.k),
    n = bfLoad(id),
    ss = bfSents(id, bfSentN(n)),
    nw = n - ss.length,
    fq = fpQuestions(srcs, fpZooKeys, nw),
    items = bfMix(bfFill(fq.length >= 3 ? fq : [], nw, pool), ss);
  mMark(items);
  save();
  wordRun("🍖", items, (ok) => bfFinish(id, ok, items.length));
}
function farmFeed() {
  // Z-177 d1: krmení – každá otázka z banky náhodného známého zvířete farmy + farmAll + animalBody
  const [nF, nH] = bfSplit(bfLoad("farm")), // Z-188 napůl krmení a sklizeň
    used = new Set(),
    fsrc = fpFarmSrc(),
    fs = bfSents("farm", bfSentN(nF + nH)), // 21. 12. věty v části krmení
    fq = fsrc.length ? fpQuestions(fsrc, fpFarmKeys, nF - fs.length, used) : [],
    an = bfMix(bfFill(fq, nF - fs.length, bfAnimals("farm")), fs),
    rf = readyFields().slice(0, nH),
    crops = bfCrops(),
    cropQ = (cr, j) => {
      // Z-177 d2: sklizeň – slovo z banky plodiny + fieldAll; jméno plodiny aspoň v 1 ze 3 otázek
      const q = j === 0 ? fpPick([cr.id, cr.en], used, cr.id) : fpPick(fpCropKeys(cr.id), used);
      return (
        q ||
        crops.find((x) => x.cr.id === cr.id) || {
          cs: cr.cs1 || cr.cs,
          a: [...String(cr[L() + "1"] || "").split("|"), ...cr[L()].split("|")].filter(Boolean),
          k: cr.en1 || cr.en,
          e: cr.e,
        }
      );
    },
    // 2. část: nejdřív zralá pole (opravdu se sklidí), zbytek doplní slova pole a plodin
    hv = rf.map((i, j) => ({ ...cropQ(fieldInfo(farm2().fields[i]).cr, j), field: i }));
  const csrc = crops.map((c) => c.cr);
  while (hv.length < nH && csrc.length) {
    const cr = csrc[Math.floor(Math.random() * csrc.length)],
      q = hv.length === 0 ? cropQ(cr, 0) : fpPick(fpCropKeys(cr.id), used);
    if (!q) break;
    hv.push(q);
  }
  if (an.length + hv.length < 3) return A.toast("Nejdřív dokonči 1. level farmy.");
  mMark(an.concat(hv));
  save();
  let food = 0;
  const part2 = (ok1) =>
    wordRun(
      "🌾 Sklizeň",
      hv,
      (ok2) => {
        if (hv.some((x) => x.field != null)) SND.play("harvest");
        bfFinish(
          "farm",
          ok1 + ok2,
          an.length + hv.length,
          food ? ` · 🧺 +${food} ks do skladu, pole znovu zaseté` : "",
        );
      },
      (w) => {
        if (w.field != null) food += fieldHarvestQ(w.field);
      },
    );
  if (!an.length) return part2(0);
  wordRun("🍖 Krmení", an, part2);
}
// Z-186 c: 🍖 Nakrmit nesmí zakrýt kartu levelu – na telefonu se posune nad ni
function bfbFit() {
  const b = document.querySelector(".bfbub"),
    s = document.querySelector(".slab");
  if (!b || !s || getComputedStyle(b).position !== "fixed") return;
  b.style.bottom = "";
  const rb = b.getBoundingClientRect(),
    rs = s.getBoundingClientRect();
  if (rb.left < rs.right && rb.right > rs.left && rb.top < rs.bottom && rb.bottom > rs.top)
    b.style.bottom = Math.round(window.innerHeight - rs.top + 8) + "px";
}
// 🍖 bublina v zoo / na farmě (plovoucí, nemění rozložení scény), dokud zvířata dnes nedostala najíst (bez trestu – jen připomínka)
function bfBar(id) {
  if (!C().pet || bfDone(id) || !bfCands().includes(id)) return "";
  return `<button class="bfbub" data-act="review-${id}" type="button" aria-label="Nakrmit zvířata"><span class="fbi">🍖</span><span class="fbt"><b>Nakrmit</b><small>${bfLoad(id)} slov</small></span></button>`;
}
