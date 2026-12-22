// Z-191 simulace poctivého hraní – jedna logika pro test tempa (tests/node/pace_sim.js) i dev „📅 Skok na den N“.
// simPace(dní) = plán po dnech na skutečném obsahu (LV, TGATE, SGATE, TOPIC, STORY, BONUSW, DAY_BLD):
// den 1 startovní slova, kap. 1 L1–L2 a mazlíček; od dne 2 jeden level hlavní budovy (gramatika) + DAY_BLD levelů
// budov (nebo lekce ze zásobníku / opakování), test kapitoly, když jsou otevřené levely budov hotové; stavba přes noc.
// simJump(N) = ten plán přehraný na skutečném stavu hry (slova do SR, mince, hvězdy, pole, zvířata, daysDone…).

const SIM_B = ["living", "body", "pet", "zoo", "market", "farm", "shop", "cafe", "station"];
function simPace(DAYS = 80, opt = {}) {
  const NCH = CHS.length,
    chLv = (ch) => LV.filter((l) => l.ch === ch).length;
  let ch = 0,
    done = 0;
  const prog = () => (ch >= NCH ? ch : ch + Math.min(done, chLv(ch + 1) - 1) / chLv(ch + 1)); // jako progV
  const bDone = Object.fromEntries(SIM_B.map((k) => [k, 0]));
  const readyDay = {},
    when = {},
    lines = [],
    bad = [],
    days = [];
  const levels = (k) => (k === "shop" ? SHOPB.length : TOPIC[k].length);
  const gate = (k, i) => (k === "shop" ? SGATE[i] : TGATE[k][i]) ?? 1;
  const has = (k, day) =>
    ["living", "body"].includes(k) ||
    (k === "pet" ? !!when.pet : readyDay[k] && readyDay[k] <= day);
  const todo = (day) =>
    SIM_B.filter(
      (k) => k !== "shop" && has(k, day) && bDone[k] < levels(k) && gate(k, bDone[k]) <= prog(),
    );
  const todoT = (day) => todo(day).filter((k) => Math.max(1, gate(k, bDone[k])) <= ch);
  const tryTest = (day, hooks, did, ev) => {
    if (ch < NCH && done === chLv(ch + 1) && !todoT(day).length) {
      ch++;
      done = 0;
      did.push(`test kap. ${ch}`);
      ev.push({ t: "test", ch });
      when["ch" + ch] = day;
      STORY.filter((m) => m.ch === ch && m.kind === "build" && !readyDay[m.id]).forEach((m) => {
        readyDay[m.id] = day + 1; // stavba přes noc
        hooks.push(`stavba ${m.cs}`);
        ev.push({ t: "build", id: m.id });
      });
    }
  };
  const lvWords = (i) => LV[i].w.filter((x) => x.t === "w").length;
  const bWords = (k, i) => {
    const T = TOPIC[k][i],
      t = typeof T.targets === "function" ? T.targets("dog") : T.targets;
    return (t || T.w || []).length;
  };
  const stashAll = BONUSW.filter((P) => P.w.every((r) => !!cardSrc(r[0])));
  const stashUsed = new Set();
  const stashFor = (day) =>
    stashAll.find(
      (P) =>
        !stashUsed.has(P.id) &&
        (!P.ch || prog() >= P.ch) &&
        (!P.b ||
          {
            house: true,
            me: true,
            zoo: has("zoo", day),
            market: has("market", day),
            farm: has("farm", day),
          }[P.b]),
    );
  const stats = [],
    mkDays = [],
    farmEv = [];
  let stashOut = 0;
  // den 1
  done = 2;
  when.pet = 1;
  lines.push(
    "den 1: startovní slova (Pozdravy, Lidé), prohlídka, kap. 1 L1, L2, mazlíček · přes noc: mazlíček bude mít hlad",
  );
  days.push({
    day: 1,
    ev: [{ t: "main", i: 0 }, { t: "main", i: 1 }, { t: "pet" }],
    ch,
    done,
    bDone: { ...bDone },
  });
  const playDay = (day) => {
    const hooks = ["mazlíček ráno hladový"],
      did = [],
      ev = [],
      slotsF = [];
    let nw = 0;
    Object.entries(readyDay).forEach(
      ([id, d]) => d === day && ((when[id] = day), did.push(`otevřít ${id}`)),
    );
    if (day === 2) did.push("⭐ Rodina, Doma a zvířata");
    if (day === 3) did.push("⭐ Ve hře");
    tryTest(day, hooks, did, ev);
    const testDay = ch < NCH && done === chLv(ch + 1) - 1;
    const nSlot = testDay || (ch < NCH && done === chLv(ch + 1)) ? 1 : DAY_BLD;
    const gram = () => {
      if (ch < NCH && done < chLv(ch + 1)) {
        const i = LV.findIndex((l) => l.ch === ch + 1) + done;
        nw += lvWords(i);
        done++;
        did.push(`kap. ${ch + 1} L${done}`);
        ev.push({ t: "main", i });
      }
    };
    const early = todo(day).length < nSlot;
    if (early) gram();
    for (let n = 0; n < nSlot; n++) {
      const k = todo(day)[0];
      if (k) {
        nw += bWords(k, bDone[k]);
        ev.push({ t: "b", k, i: bDone[k] });
        bDone[k]++;
        did.push(`${k} L${bDone[k]}`);
        if (k === "market") mkDays.push(`L${bDone[k]} den ${day} (kap. ${ch})`);
        if (k === "farm" || k === "market") farmEv.push({ k, n: bDone[k], day });
        slotsF.push("lv");
        continue;
      }
      const P = stashFor(day);
      if (P) {
        stashUsed.add(P.id);
        nw += P.w.length;
        did.push(`📚 ${P.id}`);
        ev.push({ t: "stash", id: P.id });
        slotsF.push("wl");
        continue;
      }
      if (!stashOut) stashOut = day;
      did.push("🔁 opakování");
      slotsF.push("rev");
    }
    if (!early) gram();
    tryTest(day, hooks, did, ev);
    // Z-206: stavba se zlomkovou bránou (zoo po kap. 1 L3) – nabídne se po levelu, postaví se přes noc
    STORY.filter(
      (m) => m.kind === "build" && m.ch % 1 && !readyDay[m.id] && prog() >= m.ch,
    ).forEach((m) => {
      readyDay[m.id] = day + 1;
      hooks.push(`stavba ${m.cs}`);
      ev.push({ t: "build", id: m.id });
    });
    if (readyDay.zoo && readyDay.zoo <= day) hooks.push("zvíře na cestě");
    if (readyDay.farm && readyDay.farm <= day) hooks.push("pole zraje");
    if (!hooks.length) bad.push(day);
    stats.push({ day, nw, slots: slotsF, nSlot });
    days.push({ day, ev, ch, done, bDone: { ...bDone } });
    return `${did.join(", ") || "jen opakování a hry"} · přes noc: ${[...new Set(hooks)].join(", ")}`;
  };
  // po poslední kapitole se dál hrají levely budov (dev skok může jít za kap. 11)
  for (let day = 2; day <= DAYS && (ch < NCH || opt.after); day++)
    lines.push(`den ${day}: ${playDay(day)}`);
  return { lines, when, stats, mkDays, farmEv, stashOut, stashAll, bad, days, ch, readyDay };
}

// ── dev: 📅 Skok na den N – přepíše postup hry stavem po poctivém hraní dnů 1…N−1 (ráno dne N) ──
const SIM_BAK = "frazovy-trener-skok";
function simWords(items, Lg) {
  items.forEach((w) => {
    const a = [].concat(w[Lg] || []).flatMap((x) => String(x).split("|"));
    if (w.cs && a.length) SR.res(w.cs, a, true);
  });
}
function simJump(N) {
  N = Math.max(1, Math.min(200, Math.round(+N || 1)));
  const R = simPace(Math.max(N, 2), { after: 1 }),
    Lg = L();
  // záloha celé hry (↩ Vrátit před skok)
  // (další skok zálohu nepřepíše – ↩ vrátí stav před prvním skokem)
  try {
    if (!localStorage.getItem(SIM_BAK)) localStorage.setItem(SIM_BAK, JSON.stringify(S()));
  } catch (e) {}
  const D0 = A.S.devD || 0;
  const p = P(),
    old = C(),
    c = {
      ...Object.fromEntries(
        Object.keys(old)
          .filter((k) => /^v\d+$/.test(k))
          .map((k) => [k, old[k]]),
      ),
      onb: 9,
      stSkip: 1,
      part: old.part || "w",
      ch: 0,
      lv: 1,
      coins: 0,
      quiz: {},
      slots: {},
      b: {},
      bt: {},
      pend: {},
      htour: { me: 1, cafe: 1, living: 1, pet: 1 },
      tips: { coin: 1, chest: 1, srs: 1, games: 1 },
      starter: Object.fromEntries((STARTER || []).map((g) => [g.id, 1])),
      daysDone: 0,
      pet: {
        kind: (old.pet && old.pet.kind) || "dog",
        name: (old.pet && old.pet.name) || "Rex",
        t: 0,
      },
    };
  S().city2[Lg] = c;
  S().srs = S().srs || {};
  S().srs[Lg] = {};
  // startovní slova
  const row = (r) => ({ cs: r[2], en: r[0], es: r[1] });
  (STARTER || []).forEach((g) => simWords((g.w || []).map(row), Lg));
  const slotOrder = [0, 1, 2, 3, 4, 5];
  let nw = 0;
  const wordsOfB = (k, i) => {
    const T = TOPIC[k][i],
      tg =
        typeof T.targets === "function"
          ? T.targets(k === "pet" ? c.pet.kind : p.g || "m")
          : T.targets || [];
    return (tg || []).map((t) => ({ cs: t.cs, en: t.en, es: t.es }));
  };
  for (let d = 1; d < N; d++) {
    A.S.devD = D0 + d - 1;
    const rec = R.days[d - 1];
    if (!rec) break;
    dayS();
    const t = CLOCK.today();
    // ráno: mazlíček a ranní úkoly budov (Z-188)
    if (d > 1) {
      c.pet.fed = t;
      c.pet.fedCal = calToday();
      earnL(ECO.PAY.pet, "main");
      bfToday().forEach((id) => {
        bfMark(id);
        earnL(id === "farm" ? ECO.PAY.farm : ECO.PAY.bfeed, id === "cafe" ? "main" : id);
      });
      // farma: sklidit zralá pole (znovu se zasejí), prázdná osít naučenou plodinou
      if (slots().farm != null && bReady("farm")) {
        readyFields().forEach((i) => fieldHarvestQ(i));
        const f = farm2(),
          crops = bfCrops().map((x) => x.cr);
        f.fields.slice(0, fieldsOpen()).forEach((fd, i) => {
          if (fd && fd.crop) return;
          const cr = crops.sort((a, b) => cropT(a).seed - cropT(b).seed)[0];
          if (cr && c.coins >= cropT(cr).seed + 20) {
            c.coins -= cropT(cr).seed;
            f.fields[i] = { crop: cr.id, t: CLOCK.now(), rep: 0, last: cr.id };
          }
        });
      }
    }
    rec.ev.forEach((e) => {
      if (e.t === "main") {
        const l = LV[e.i];
        simWords(
          l.w.filter((x) => x.t === "w"),
          Lg,
        );
        nw += l.w.filter((x) => x.t === "w").length;
        c.lv = e.i + 2;
        dayCount();
        earnL(ECO.PAY.ans * l.w.length * 2, "main");
      } else if (e.t === "b") {
        if (e.k === "shop") return;
        c.quiz[tKey(e.k, e.i)] = true;
        const ws = wordsOfB(e.k, e.i);
        simWords(ws, Lg);
        nw += ws.length;
        dayCount("b");
        earnL(ECO.PAY.lvB, e.k === "zoo" ? "zoo" : "main");
      } else if (e.t === "stash") {
        const P_ = BONUSW.find((x) => x.id === e.id);
        if (P_) {
          bonusDone()[P_.id] = t;
          simWords(P_.w.map(row), Lg);
          nw += P_.w.length;
          earnL(ECO.PAY.stash, "main");
        }
      } else if (e.t === "test") {
        c.ch = Math.max(c.ch, e.ch);
        c.coins += pay(10, "T" + e.ch);
      } else if (e.t === "build") {
        const used = Object.values(c.slots);
        const k = e.id === "station" ? 7 : slotOrder.find((x) => !used.includes(x)); // Z-193 nádraží dole na okruhu
        if (k != null && c.slots[e.id] == null) {
          c.slots[e.id] = k;
          bStartBuild(e.id);
          if (e.id === "shop") c.b.shop = true;
          if (e.id === "station") c.b.station = true;
        }
      }
    });
    // nákupy jako econ_sim (Z-182 e): šetří se na nejbližší cíl – 1. zvíře v zoo, pak vylepšení od nejlevnějšího
    // (jen u postavené budovy); až je vše, další zvířata od nejlevnějšího
    collectQ();
    simBuy();
    collectQ();
    // konec dne: den uzavřený (daysDone), jako dayClose
    c.ddDay = t;
    c.ddCal = calToday();
    c.daysDone = (c.daysDone || 0) + 1;
    c.gd = { d: t, s: [], done: 1 };
  }
  A.S.devD = D0 + N - 1;
  dayS();
  if (c.lv > LV.length) c.lv = LV.length + 1;
  c.ch = Math.max(c.ch, R.days[N - 1] ? R.days[N - 1].ch : c.ch);
  save();
  return { day: N, ch: c.ch, words: Object.keys(SR.db()).length, nw, coins: Math.floor(c.coins) };
}
function simBuy() {
  const c = C(),
    built = (b) => slots()[b] != null && bReady(b),
    z = zoo2(),
    goals = [];
  if (built("zoo") && !Object.keys(z.own).length) goals.push({ an: 1 });
  ECON.UPG.filter((u) => built(u.b) && !upgHas(u.id))
    .sort((x, y) => upgPrice(x.id) - upgPrice(y.id))
    .forEach((u) => goals.push({ up: u.id, p: upgPrice(u.id) }));
  if (built("zoo") && Object.keys(z.own).length) goals.push({ an: 1 });
  const g = goals[0];
  if (!g) return;
  if (g.up) {
    if (c.coins >= g.p) {
      c.coins -= g.p;
      upgSet(g.up);
    }
    return;
  }
  const cand = ZA.filter((a) => !z.own[a.id] && enclOpen(a.encl)).sort(
    (a, b) => ECO.ZOO.SIZE[a.sz].price - ECO.ZOO.SIZE[b.sz].price,
  )[0];
  if (!cand) return;
  const free = cand.sz === "S" && (z.free || 0) > 0,
    price = free ? 0 : ECO.ZOO.SIZE[cand.sz].price;
  if (c.coins >= price) {
    c.coins -= price;
    if (free) z.free--;
    z.own[cand.id] = 1;
    z.seen[cand.id] = 1;
    (z.bought || (z.bought = {}))[cand.id] = CLOCK.now();
  }
}
// mince z budov a odměn rovnou do peněženky (bez animace)
function collectQ() {
  const c = C(),
    e = ecoTick(),
    pd = c.pend || (c.pend = {});
  Object.keys(e.bank || {}).forEach((k) => {
    const v = Math.floor(e.bank[k] || 0);
    if (v > 0) ((e.bank[k] -= v), (c.coins += v));
  });
  Object.keys(pd).forEach((k) => {
    c.coins += Math.floor(pd[k] || 0);
    delete pd[k];
  });
}
const simBak = () => {
  try {
    return localStorage.getItem(SIM_BAK);
  } catch (e) {
    return null;
  }
};
function simUndo() {
  const s = simBak();
  if (!s) return false;
  const o = JSON.parse(s),
    st = S();
  Object.keys(st).forEach((k) => delete st[k]);
  Object.assign(st, o);
  localStorage.removeItem(SIM_BAK);
  save();
  return true;
}
