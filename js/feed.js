// Z-174 rozpočet dne: zásobník základních slov (lekce po 5 slovech) a krmení zvířat v budovách (zoo, farma).

// ── zásobník základních slov = balíčky BONUSW (content/bonus.js): jedna databáze s bonusovými slovy truhly ──
// Jen slovo + jednoznačný obrázek, žádné věty. Co se hráč naučí jedním způsobem (lekce v plánu dne / bonus u truhly),
// druhý už nenabízí (společné C().bonus). Jen balíčky, kde má každé slovo hotovou kartičku (img/cards).
const stashOk = (P) => P.w.every((r) => !!cardSrc(r[0]));
// balíček je „pro hráče“: tematicky k budově, kterou má (bonusOpen), nebo obecný (bez budovy)
const stashFor = (P) => !P.b || bonusOpen(P);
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
const BF_N = { zoo: 8, farm: 4 }; // 15. 12. (Jakub): ranní krmení delší – zoo 8, farma 4 krmení + 4 sklizeň (dřív 5 / 3+3)
const BF_H = 4;
const bfLoad = (id) => (!id ? 0 : id === "farm" ? BF_N.farm + BF_H : BF_N[id] || 0);
const bfFed = () => {
  const e = eco();
  return e.fedB || (e.fedB = {});
};
const bfDone = (id) => bfFed()[id] === CLOCK.today();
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
      .forEach((t) => add({ cs: t.cs, a: String(t[Lg]).split("|"), k: t.k, e: t.emo }));
  } else if (id === "farm") {
    TOPIC.farm
      .filter((T, i) => tDone("farm", i))
      .flatMap((T) => T.targets)
      .filter((t) => /^(hen|cow|pig|sheep)$/.test(t.k))
      .forEach((t) => add({ cs: t.cs, a: String(t[Lg]).split("|"), k: t.k, e: t.emo }));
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
  return CROPS.filter((cr) => learned.has(cr.id) || seen[cr.id]).map((cr) => ({
    cs: cr.cs,
    a: [...cr[Lg].split("|"), ...String(cr[Lg + "1"] || "").split("|")].filter(Boolean),
    k: cr.en,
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
  if (ok("farm") && bfAnimals("farm").length + bfCrops().length >= 3) out.push("farm");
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
// otázky jedna po druhé s obrázkem (askWord); onEnd(správně napoprvé)
function wordRun(title, items, onEnd, onEach) {
  let i = 0,
    ok = 0;
  const next = () => {
    if (i >= items.length) return onEnd(ok);
    const w = items[i];
    askWord({
      title: `${title} ${i + 1}/${items.length}`,
      top: w.k || w.e ? cpic(w.k, w.e || "", "mpic") : "",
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
// konec krmení budovy: odměna (⭐ + mince) jen jednou za den; u farmy jen po obou částech
function bfFinish(id, ok, n, extra = "") {
  const first = !bfDone(id);
  bfFed()[id] = CLOCK.today();
  let msg = `🍖 Zvířata jsou nakrmená (${ok}/${n})`;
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
    addStar(id, 1);
    const got = earnL(id === "farm" ? ECO.PAY.farm : ECO.PAY.bfeed, id);
    msg += ` · +1 ⭐ · +${got} 🪙${WAIT}`;
    const e = eco();
    (e.revDay || (e.revDay = {}))[id] = CLOCK.dayStr(); // 🔁 u budovy dnes už bez odměny (jako dřív)
  } else msg += " · dnes už bez odměny";
  save();
  closeModal();
  view = view === "game" ? "map" : view;
  render();
  A.toast(msg + extra);
}
// 🍖 Nakrmit zvířata (zoo: 5 slov; farma: 1. krmení 3 slova, 2. sklizeň 3 položky – ⭐ jen za obojí)
function bFeed(id) {
  if (id === "farm") return farmFeed();
  const pool = bfAnimals(id);
  if (pool.length < 3) return A.toast("Nejdřív dokonči aspoň jeden level této budovy.");
  // Z-177 d4: otázky z bank vlastněných zvířat (jejich skupina + zooAll + animalBody), jinak jména zvířat jako dřív
  const srcs = owned().length ? owned().map((a) => a.id) : pool.map((x) => x.k),
    fq = fpQuestions(srcs, fpZooKeys, BF_N[id] || 5),
    items = fq.length >= 3 ? fq : shuffle(pool.slice()).slice(0, BF_N[id] || 5);
  wordRun("🍖", items, (ok) => bfFinish(id, ok, items.length));
}
function farmFeed() {
  // Z-177 d1: krmení – každá otázka z banky náhodného známého zvířete farmy + farmAll + animalBody
  const used = new Set(),
    fsrc = fpFarmSrc(),
    fq = fsrc.length ? fpQuestions(fsrc, fpFarmKeys, BF_N.farm, used) : [],
    an = fq.length ? fq : shuffle(bfAnimals("farm").slice()).slice(0, BF_N.farm),
    rf = readyFields().slice(0, BF_H),
    crops = bfCrops(),
    cropQ = (cr, j) => {
      // Z-177 d2: sklizeň – slovo z banky plodiny + fieldAll; jméno plodiny aspoň v 1 ze 3 otázek
      const q = j === 0 ? fpPick([cr.id, cr.en], used, cr.id) : fpPick(fpCropKeys(cr.id), used);
      return (
        q ||
        crops.find((x) => x.cr.id === cr.id) || {
          cs: cr.cs,
          a: [...cr[L()].split("|"), ...String(cr[L() + "1"] || "").split("|")].filter(Boolean),
          k: cr.en,
          e: cr.e,
        }
      );
    },
    // 2. část: nejdřív zralá pole (opravdu se sklidí), zbytek doplní slova pole a plodin
    hv = rf.map((i, j) => ({ ...cropQ(fieldInfo(farm2().fields[i]).cr, j), field: i }));
  const csrc = crops.map((c) => c.cr);
  while (hv.length < BF_H && csrc.length) {
    const cr = csrc[Math.floor(Math.random() * csrc.length)],
      q = hv.length === 0 ? cropQ(cr, 0) : fpPick(fpCropKeys(cr.id), used);
    if (!q) break;
    hv.push(q);
  }
  if (an.length + hv.length < 3) return A.toast("Nejdřív dokonči 1. level farmy.");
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
// 🍖 bublina v zoo / na farmě (plovoucí, nemění rozložení scény), dokud zvířata dnes nedostala najíst (bez trestu – jen připomínka)
function bfBar(id) {
  if (!C().pet || bfDone(id) || !bfCands().includes(id)) return "";
  return `<button class="bfbub" data-act="review-${id}" type="button" aria-label="Nakrmit zvířata"><span class="fbi">🍖</span><span class="fbt"><b>Nakrmit</b><small>${bfLoad(id)} slov</small></span></button>`;
}
