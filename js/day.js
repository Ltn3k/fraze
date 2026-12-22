// Z-132 denní porce a háček „přes noc“.
// Den = herní den zařízení (CLOCK.today, začíná ve 4:00 místního času). Po DAY_NEW nových levelech (hlavní budova i budovy) jsou další nové
// levely do zítřka zamčené; opakování, minihry a staré levely jdou dál. Den 1 (před mazlíčkem) je bez limitu
// a končí pojmenováním mazlíčka. Velké věci (stavba budovy, zvíře do zoo, pole) jsou hotové až další den.
// Z-160 porce od dne 2: max 1 nový level hlavní budovy (gramatika) + max 2 nové levely budov (slova); test kapitoly se nepočítá
const DAY_MAIN = 1,
  DAY_BLD = 2,
  DAY_NEW = DAY_MAIN + DAY_BLD;
const daySkip = () => typeof A !== "undefined" && A.S.dev && A.S.devNoDay; // průchod hrou v testech
function dayS() {
  const c = C(),
    t = CLOCK.today();
  if (!isObj(c.day) || c.day.d !== t) {
    if (isObj(c.day) && c.day.d && c.day.d < t) c.prevDay = c.day.d; // Z-172 poslední den, kdy se hrálo
    c.day = { d: t, nl: 0, nm: 0, nb: 0, w0: wordsTotal() };
  }
  if (!c.d1) c.d1 = c.pet ? "2000-01-01" : t; // Z-160 první herní den (rozehrané hry s mazlíčkem: dávno)
  return c.day;
}
// Z-160 kolikátý herní den (den 1 = první den hry)
const dayNo = () => {
  const d1 = dayS() && C().d1;
  return Math.max(1, Math.round((Date.parse(CLOCK.today()) - Date.parse(d1)) / 864e5) + 1);
};
const wordsTotal = () => SR.entries().length;
// 5. 12. (Jakub): kolik slov se hráč dnes naučil = probraná slova, která dnes poprvé potkal (t0), ne rozdíl od rána
const wordsToday = () =>
  SR.entries().filter(([, w]) => w.t0 && CLOCK.today(w.t0) === CLOCK.today()).length;
const day1 = () => !C().pet;
// Z-160 hlavní budova: 1 nový level denně; budovy: 2 nové levely denně (den 1 bez limitu, končí mazlíčkem)
const mainLocked = () =>
  !daySkip() && (planDone() || !!dayS().lock || (!day1() && (dayS().nm || 0) >= DAY_MAIN));
// 8. 12. (Jakub): průvodce dnem má všechny kroky hotové → den je uzavřený (noc, jen opakování a minihry)
const planDone = () => {
  const g = C().gd;
  return (
    !daySkip() &&
    !day1() &&
    !!g &&
    g.d === CLOCK.today() &&
    !!g.done &&
    !!(g.s && g.s.length) &&
    !petHungry()
  );
};
const bldLocked = () =>
  !daySkip() && (planDone() || !!dayS().lock || (!day1() && (dayS().nb || 0) >= DAY_BLD));
// 8. 12. (Jakub): v jedné budově nejvýš jeden nový level za den – budovy se střídají (tělo, dům, mazlíček, zoo…)
const bToday = (k) => !daySkip() && !day1() && (dayS().bk || []).includes(k);
const bldAny = () => typeof bTodo === "function" && bTodo().some((x) => x.k !== "shop");
// den je hotový: hlavní budova vyčerpaná a buď vyčerpané budovy, nebo žádný level budovy otevřený
function dayLocked() {
  if (daySkip()) return false;
  const d = dayS();
  if (d.lock) return true;
  if (day1()) return false;
  if (planDone()) return true;
  return mainLocked() && (bldLocked() || !bldAny());
}
// po dokončení nového levelu: kind „main“ (hlavní budova) nebo „b“ (budova)
function dayCount(kind = "main") {
  const d = dayS();
  d.nl++;
  if (kind === "b") d.nb = (d.nb || 0) + 1;
  else d.nm = (d.nm || 0) + 1;
  save();
}
// den 1 končí pojmenováním mazlíčka
function dayEndPet() {
  dayS().lock = 1;
  save();
}
// ── přes noc ──
const tomorrowOk = (t) => !t || (typeof t === "number" ? CLOCK.today(t) : t) < CLOCK.today();
// stavba budovy: hotovo až další den
const bReady = (id) => tomorrowOk((C().bt || {})[id]);
function bStartBuild(id) {
  (C().bt || (C().bt = {}))[id] = CLOCK.today();
}
// zvíře objednané dnes přijede zítra ráno
const zArrived = (id) => tomorrowOk((zoo2().bought || {})[id] || 0);
// mazlíček má každé ráno hlad, krmí se opakováním 10 položek – slova i věty (8. 12.), nikdy není smutný ani neuteče
// Z-173 a: po „Pokračovat hned“ má mazlíček hlad jen ráno – krmení platí celý kalendářní den (calToday)
const petHungry = () => {
  const p = C().pet;
  // 15. 12. (Jakub): po „⏩ Pokračovat hned“ (nový herní den) má mazlíček zase hlad – krmení = ranní opakování hlavní budovy
  return !!p && p.fed !== CLOCK.today();
};
// Z-172 kolik herních dnů hráč vynechal (od posledního dne, kdy hru otevřel)
function missedDays() {
  const c = C();
  dayS();
  if (!c.prevDay) return 0;
  return Math.max(0, Math.round((Date.parse(CLOCK.today()) - Date.parse(c.prevDay)) / 864e5) - 1);
}
// Z-172 b velikost krmení: běžně 10, po pauze 16–20 (podle délky pauzy)
const feedSize = () => {
  const m = missedDays();
  return m ? Math.min(20, 14 + 2 * m) : 10;
};
// Z-174 f / Z-188: velikost krmení mazlíčka z plánu dne (tabulka ECON.MORNING)
const petN = () => {
  const g = C().gd,
    st = g && g.d === CLOCK.today() && Array.isArray(g.s) ? g.s.find((x) => x.k === "pet") : null;
  return st && st.n ? st.n : morningPlan().n || feedSize(); // Z-188 tabulka ranního úkolu
};
function petFeed(done) {
  const fin = () => {
    const p = C().pet;
    p.fed = CLOCK.today();
    p.fedCal = calToday();
    p.h = 100;
    p.ts = CLOCK.now();
    earnL(ECO.PAY.pet, "main"); // Z-175 b
    save();
    dailyMark("pet");
    A.toast(`🐾 ${p.name}: Mňam! Díky.`);
    render();
    done && done();
  };
  const n = petN();
  // 15. 12.: návratová větev (slova z místa přerušení, pak věty) podle pauzy, ne podle počtu (krmení je od 15. 12. delší)
  if (!missedDays() || n < 8) return srsReview(n, fin, n, Math.min(4, Math.ceil(n / 2)));
  // Z-172 b po pauze: 1. slova z místa, kde se hra přerušila (Poskládej slovo), 2. věty z posledních levelů
  const ws = feedWords(),
    nw = Math.min(8, ws.filter(spellable).length);
  const sents = () => srsReview(n - nw, fin, n - nw, n - nw, feedSents());
  if (nw >= 3) {
    A.toast(`🐾 Velký hlad: ${n} slov a vět – nejdřív slova`);
    return gStart(
      "spell",
      null,
      false,
      ws,
      () => {
        view = "map";
        render();
        sents();
      },
      nw,
    );
  }
  srsReview(n, fin, n, Math.round(n / 2), feedSents());
}
// slova naposled probraná (nejnovější první) – „kde se hra přerušila“
function feedWords() {
  const db = SR.db(),
    Lg = L(),
    seen = new Set(),
    lv = C().lv - 1,
    // slova z posledních hotových levelů hlavní budovy
    main = LV.slice(Math.max(0, lv - 3), Math.max(0, lv))
      .reverse()
      .flatMap((l) => l.w)
      .filter((x) => x.t !== "s")
      .map((x) => {
        const a = tx(x, Lg);
        return { cs: tx(x, "cs"), a, label: a[0], en: tx(x, "en")[0] };
      }),
    // a z budov, nejnověji naučené první
    bld = fgWords()
      .slice()
      .sort((p, q) => ((db[SR.key(q.a[0])] || {}).t0 || 0) - ((db[SR.key(p.a[0])] || {}).t0 || 0));
  return main
    .concat(bld)
    .filter((w) => w.a && w.a[0] && !seen.has(SR.key(w.a[0])) && seen.add(SR.key(w.a[0])))
    .slice(0, 12);
}
// věty z posledních hotových levelů hlavní budovy (nejvýš 3 levely zpět)
function feedSents() {
  const lv = C().lv - 1;
  return LV.slice(Math.max(0, lv - 3), Math.max(0, lv))
    .flatMap((l) => l.w)
    .filter((x) => x.t === "s");
}
// co se děje přes noc (pro kartu konce dne)
function overnight() {
  const c = C(),
    t = CLOCK.today(),
    out = [];
  Object.entries(c.bt || {}).forEach(
    ([id, d]) =>
      d === t &&
      out.push({
        e: "🏗️",
        t: `Stavba: ${(STORY.find((m) => m.id === id) || { cs: id }).cs} – hotovo zítra ráno`,
      }),
  );
  const z = c.zoo2 && c.zoo2.bought;
  if (z)
    Object.entries(z).forEach(
      ([id, ts]) =>
        !tomorrowOk(ts) &&
        out.push({
          e: "🚚",
          t: `Na cestě do zoo: ${(ZA.find((a) => a.id === id) || {}).cs || id}`,
        }),
    );
  if (c.farm2 && Array.isArray(c.farm2.f) && c.farm2.f.some((f) => f && f.t && !tomorrowOk(f.t)))
    out.push({ e: "🌱", t: "Pole dozraje přes noc" });
  if (c.pet)
    out.push({ e: c.pet.kind === "cat" ? "🐱" : "🐶", t: `${c.pet.name} bude mít ráno hlad` });
  return out;
}
// ── Cesta městem (milníky z content/story.js) ──
function roadHTML() {
  const done = (m) =>
    m.id === "pet"
      ? !!C().pet
      : PROG.open(m.id) && (m.kind !== "build" || (slots()[m.id] != null && bReady(m.id)));
  const ms = STORY.filter((m) => m.kind !== "goods"),
    nx = ms.find((m) => !done(m)); // kde hráč je: první milník, který ještě nemá
  return `<div class="road">${ms
    .map((m) => {
      const ok = done(m),
        cur = m === nx;
      return `<span class="rstep${ok ? " ok" : cur ? " cur" : ""}"><i>${PIC[m.id] ? cpic(m.id, PIC[m.id], "rico") : m.id === "pet" ? "🐾" : "•"}</i><small>${esc(m.cs)}</small></span>`;
    })
    .join(
      '<b class="rline"></b>',
    )}${dayS().fin ? '<b class="rline"></b><span class="rstep ok day"><i>⭐</i><small>Den dokončen</small></span>' : ""}</div>`;
}
// ── karta konce dne ──
// Z-184 c večerní okno (dlaždice i „Zahrát si“): statistiky, truhla, 3 velké dlaždice (opakování, bonusová slova,
// minihry), „⏩ Pokračovat hned“ 2× za kalendářní den. Bez posouvání na počítači i telefonu.
const dbStat = () => {
  const nb = (t) => t.replace(/^(\d+)/, "<b>$1</b>");
  return `<i>📅 ${nb(nDni(dayOrdinal()))} za tebou</i><i>📚 umíš ${nb(nSlov(wordsTotal()))}</i><i>dnes <b>+${wordsToday()}</b></i>`;
};
function dayEndCard() {
  const d0 = dayS();
  if (!d0.fg && !d0.lock && !daySkip()) return finalOffer(); // Z-136 nejdřív závěrečná hra (jde přeskočit)
  dayClose(); // Z-171 započítat dokončený den (jednou)
  const d = dayS();
  d.card = 1;
  save();
  const dd = dailyOn() ? daily() : null,
    chest = dd && !dd.opened ? dDoneN(dd) : -1,
    P = bonusNext(),
    bn = d.bn || 0,
    left = CONT_MAX - contN();
  openModal(
    `<div class="evw"><h2>🌙 Pro dnešek hotovo</h2><div class="dbstat">${dbStat()}</div>
${chest >= 0 ? `<button class="dchest evch" data-go="daily"><i>🎁</i><span><b>Ještě máš dnešní truhlu ${chest}/${dd.tasks.length}</b><small>${chest >= dd.tasks.length ? "Všechny úkoly hotové – otevři ji!" : "Splň úkoly dne a otevři ji"}</small></span><em>›</em></button>` : ""}
<div class="evt3"><button class="evt" data-go="srs"><i>🔁</i><b>Opakování</b><small>10 slov a vět · nejdřív ta, co ti nejdou</small></button>${
      P
        ? `<button class="evt" data-go="bonus"><i>⭐</i><b>Bonusová slova</b><small>Balíček ${bn + 1}/${BONUS_DAY} · 5 slov · ${esc(P.t)}</small></button>`
        : `<button class="evt off" disabled><i>⭐</i><b>Bonusová slova</b><small>${bn >= BONUS_DAY ? "Dnes hotovo · zítra další" : "Zítra další"}</small></button>`
    }<button class="evt" data-go="games"><i>🎮</i><b>Minihry</b><small>jen pro radost</small></button></div>
<div class="evfoot">${
      contCan()
        ? `<button class="btn gold cont" id="dcont">⏩ Pokračovat hned<small>Otevře další den · dnes ještě ${left}×</small></button>`
        : !day1()
          ? `<button class="btn ghost cont off" disabled>⏩ Zase zítra</button>`
          : ""
    }<button class="btn ghost" data-close>Zavřít</button></div></div>`,
    (b) => {
      const cb = b.querySelector("#dcont");
      if (cb) cb.onclick = contAsk;
      b.querySelectorAll("[data-go]").forEach(
        (x) =>
          (x.onclick = () => {
            closeModal();
            const g = x.dataset.go;
            if (g === "srs") return srsReview(); // 10 položek, slabá slova první (Z-184 c)
            if (g === "games") return afterGames();
            if (g === "daily") return dailyModal();
            const P = bonusNext();
            if (P) bonusPack(P);
          }),
      );
    },
    "evening",
  );
}
// zámek nového levelu (hlavní budova i budovy)
function roadModal() {
  const d = dayS(),
    left = day1() ? "" : dayLocked() ? "Dnešní nové levely máš hotové 🌙" : dayLeftTxt();
  openModal(
    `<h2>🛤️ Cesta městem</h2>${roadHTML()}<p class="pokyn">${left}</p><button class="btn ghost wide" data-close>Zavřít</button>`,
  );
}
// Z-132 ráno: přivítat, co přes noc dorazilo (zvíře do zoo, hotová stavba) – jednou
function arrivals() {
  const c = C(),
    z = c.zoo2,
    seen = c.arrSeen || (c.arrSeen = {});
  if (view !== "map" || !$("#cmodal").hidden) return;
  if (morningDue()) return morningWin(); // Z-157 ranní okno (přes noc + dnešní postup) místo jednotlivých oslav
  // Z-204 d: příjezd zvířete oznámí Emma (oznámení od postav) – stará oslava jen když jsou zprávy vypnuté
  const a =
    !(typeof annOn === "function" && annOn()) &&
    z &&
    z.bought &&
    ZA.find(
      (x) =>
        z.own[x.id] &&
        z.bought[x.id] &&
        zArrived(x.id) &&
        !tomorrowOk(z.bought[x.id] + 864e5 * 3) &&
        !seen["z" + x.id],
    );
  if (a) {
    seen["z" + a.id] = 1;
    save();
    SND.animal(a.id);
    return party(
      bi({ en: "NEW ANIMAL ARRIVED", es: "¡LLEGÓ UN ANIMAL!", cs: "PŘIJELO ZVÍŘE" }),
      cardSrc(a.en1) ? `<img src="${cardSrc(a.en1)}" alt="" class="arrimg">` : a.e,
      `${a[L() + "1"]} · ${a.cs}`,
      A.CRIT[2],
      2200,
    );
  }
  const b = Object.entries(c.bt || {}).find(
    ([id, d]) =>
      bReady(id) && d && !seen["b" + id] && slots()[id] != null && CLOCK.today() <= addDays(d, 3),
  );
  if (b) {
    seen["b" + b[0]] = 1;
    save();
    party(
      bi({ en: "NEW BUILDING", es: "NUEVO EDIFICIO", cs: "NOVÁ BUDOVA" }),
      PIC[b[0]],
      `${(STORY.find((m) => m.id === b[0]) || {}).cs || b[0]} je hotová! Klepni na ni.`,
      A.CRIT[1],
      2400,
    );
    return;
  }
  buildOffer(); // Z-154 odemčená, ale nepostavená budova: okno / ranní připomínka
}
const addDays = (d, n) => CLOCK.today(new Date(d + "T12:00:00").getTime() + n * 864e5);

// ── Z-136 závěrečná hra dne: poslední krok porce, před kartou konce dne ──
const FG = [
  { id: "s", e: "🟢", cs: "Malá", min: 2, n: 6, c: 5 },
  { id: "m", e: "🟡", cs: "Střední", min: 4, n: 10, c: 8 },
  { id: "l", e: "🔴", cs: "Velká", min: 7, n: 15, c: 12 }, // Z-175
];
// slova: dnešní nová napřed, pak podle chytrého opakování; jen naučená (v SR) a s obrázkem
function fgWords() {
  const db = SR.db(),
    seen = new Set(),
    all = [];
  Object.keys(GB).forEach((bid) => {
    try {
      gWords(bid).forEach((w) => {
        const k = SR.key(w.a[0]);
        if (!db[k] || seen.has(k)) return;
        seen.add(k);
        all.push({
          ...w,
          _t: CLOCK.today(db[k].t0 || 0) === CLOCK.today(),
          _r: db[k].wk ? 0 : SR.isDue(db[k]) ? 1 : 2,
        });
      });
    } catch (e) {}
  });
  // Z-133 naučená bonusová slova patří do miniher a opakování (ne do povinných úkolů)
  const Lg = L();
  BONUSW.filter((P) => (C().bonus || {})[P.id]).forEach((P) =>
    P.w.forEach((r) => {
      const a = [Lg === "es" ? r[1] : r[0]],
        k = SR.key(a[0]);
      if (!db[k] || seen.has(k)) return;
      seen.add(k);
      all.push({
        cs: r[2],
        a,
        label: a[0],
        pic: { key: r[0], src: cardSrc(r[0]) || null, e: r[3] },
        _t: CLOCK.today(db[k].t0 || 0) === CLOCK.today(),
        _r: 2,
      });
    }),
  );
  return all.sort((a, b) => b._t - a._t || a._r - b._r);
}
// která hra: nová (dosud nehraná) má přednost, jinak většinou pexeso, každý třetí den jiná
function fgGame(ws) {
  const pics = ws.filter(gPic).length,
    can = {
      pexeso: pics >= 6,
      catch: pics >= 6,
      listen: pics >= 4,
      spell: ws.filter(spellable).length >= 3,
    },
    played = A.S.gPlayed || {},
    rec = A.S.gRec || {},
    was = (id) => played[id] || Object.keys(rec).some((k) => k.startsWith(id + ":"));
  const nw = ["pexeso", "catch", "listen", "spell"].find((id) => can[id] && !was(id));
  if (nw) return { id: nw, isNew: true };
  const day = +CLOCK.today().slice(-2);
  const alt = ["catch", "listen", "spell"].filter((id) => can[id]);
  return {
    id:
      day % 3 === 0 && alt.length ? alt[day % alt.length] : can.pexeso ? "pexeso" : alt[0] || null,
  };
}
function fgFinish(sz, stars) {
  const d = dayS(),
    c = C();
  d.fg = 1;
  if (sz) {
    d.fin = 1;
    c.coins += sz.c;
    A.toast(`⭐ Den dokončen! +${sz.c} 🪙`);
  }
  save();
  view = "map";
  render();
  setTimeout(dayEndCard, 600);
}
function finalOffer() {
  const ws = fgWords(),
    g = fgGame(ws);
  if (!g.id) return fgFinish(null);
  dayS().fg = 1; // nabídka jen jednou denně; zavření = jako „Dnes už ne“ (karta se ukáže při dalším návratu na mapu)
  save();
  const last = A.S.fgSize || "s",
    gm = GAMES.find((x) => x.id === g.id) || { cs: "Hra", e: "🎮" };
  openModal(
    `<h2>🏁 Závěrečná hra dne</h2>${g.isNew ? `<p class="newgame">✨ Dnes nová hra: <b>${esc(gm.e + " " + gm.cs)}</b>!</p>` : `<p class="pokyn">${esc(gm.e + " " + gm.cs)} se slovy, která ses dnes naučil.</p>`}
<div class="fgsz">${FG.map((s) => `<button class="fgb${s.id === last ? " last" : ""}" data-sz="${s.id}"><i>${s.e}</i><b>${s.cs}</b><small>asi ${s.min} min${g.id === "pexeso" ? ` · ${s.n} dvojic` : ""} · +${s.c} 🪙</small></button>`).join("")}</div>
<button class="btn ghost wide" data-skip>Dnes už ne</button>`,
    (b) => {
      b.querySelector("[data-skip]").onclick = () => {
        closeModal();
        fgFinish(null);
      };
      b.querySelectorAll("[data-sz]").forEach(
        (x) =>
          (x.onclick = () => {
            const sz = FG.find((s) => s.id === x.dataset.sz);
            A.S.fgSize = sz.id;
            (A.S.gPlayed || (A.S.gPlayed = {}))[g.id] = 1;
            save();
            closeModal();
            const end = (stars) => fgFinish(sz, stars);
            if (g.id === "pexeso") {
              PXPOOL = ws
                .filter(gPic)
                .slice(0, sz.n)
                .map((w) => ({ cs: w.cs, a: w.a, pic: { ...w.pic, en: w.pic.key } }));
              PXMETA = { onEnd: end, final: 1 };
              return pexGame(Math.min(sz.n, PXPOOL.length), A.S.pexKid);
            }
            gStart(g.id, null, false, ws.slice(0, Math.max(sz.n, 8)), end);
          }),
      );
    },
  );
}

// ── Z-133 po denní porci: minihry a bonusová slova (příběh a nové levely zůstávají zamčené) ──
const BONUS_DAY = 4; // Z-184 c až 20 bonusových slov denně (4 balíčky po 5)
// Z-133 jen pro budovy, které hráč už otevřel (první level hotový)
const bonusOpen = (P) =>
  P.b === "house"
    ? tDone("living", 0)
    : P.b === "me"
      ? ONB() >= 2 && tDone("body", 0)
      : P.b === "shop"
        ? typeof shopLv === "function" && shopLv() > 0 // Z-174 c balíček obchodu
        : slots()[P.b] != null && bReady(P.b) && tDone(P.b, 0);
const bonusDone = () => C().bonus || (C().bonus = {});
// další balíček pro dnešek (nebo nic: všechno hotové / dnes už 2)
function bonusNext() {
  const d = dayS(),
    done = bonusDone();
  if ((d.bn || 0) >= BONUS_DAY) return null;
  return stashList(1)[0] || null; // Z-174 c jedna databáze se zásobníkem slov (jen slova s kartičkou)
}
const bonusItems = (P) => {
  const Lg = L();
  return P.w.map((r, i) => {
    const p = cardSrc(r[0]) ? r[0] : r[3];
    return {
      id: "bn_" + P.id + "_" + i,
      w: [Lg === "es" ? r[1] : r[0]],
      cs: r[2],
      say: Lg === "es" ? r[1] : r[0],
      pic: stPic(p),
      p,
    };
  });
};
function bonusPack(P) {
  const items = bonusItems(P),
    top = `<div class="thead">${backBtn('data-act="tomap"')}<div class="tt"><b>⭐ ${esc(P.t)}</b><small>Bonusová slova navíc · ${nSlov(items.length)}</small></div></div>`,
    root = () => body();
  view = "bonus";
  const fin = () => {
    items.forEach(srSeen);
    bonusDone()[P.id] = CLOCK.today();
    const d = dayS();
    d.bn = (d.bn || 0) + 1;
    const got = earnL(ECO.PAY.stash, P.b); // Z-175 d lekce slov navíc
    save();
    SND.play("level", 0.45, { fade: 2 });
    burst();
    const nx = bonusNext();
    body().innerHTML =
      top +
      `<div class="ccard stdone"><div><b>⭐ ${esc(P.t)} – hotovo! +${got} 🪙${WAIT}</b><span>Nová slova jsou ve sbírce a v opakování. Do kapitol se nepočítají.</span></div></div>
<div class="row2" style="margin-top:12px"><button class="btn ghost" data-act="tomap">← Mapa</button>${nx ? `<button class="btn" id="bnNx">⭐ ${esc(nx.t)} →</button>` : ""}</div>`;
    const n2 = body().querySelector("#bnNx");
    if (n2) n2.onclick = () => bonusPack(nx);
  };
  // kartičky → poznej → spoj → napiš (bez nové gramatiky)
  drillCards(root(), top, items, () =>
    drillRecog(
      root(),
      top,
      items,
      [],
      () => drillMatch(root(), top, items, () => drillWrite(root(), top, items, fin)),
      {
        modes: ["a", "b"],
      },
    ),
  );
}
// minihry po porci: jen naučená slova, podle chytrého opakování, malá odměna
// minihry u truhly – nová hra stačí přidat sem (a do GAMES v games.js)
const TRUHLA_HRY = ["pexeso", "snake", "listen", "catch", "spell"];
function afterGames() {
  dayS().gp = 1; // Z-170 c krok „Hra u truhly“ v plánu po A1
  const ws = fgWords();
  const g = ws.length >= 3 ? "pexeso" : null;
  if (!g) return A.toast("Na minihry potřebuješ aspoň 3 naučená slova.");
  const end = () => {
    // Z-159 d / Z-173 c: po konci dne neomezeně, jen pro radost; malá odměna jen 1× za kalendářní den
    const c = C();
    if (c.gpCal !== calToday()) {
      c.gpCal = calToday();
      c.coins += ECO.PAY.game; // Z-175 d
      save();
      A.toast(`🎮 Hotovo! +${ECO.PAY.game} 🪙 (odměna za hru jednou denně)`);
    } else A.toast("🎮 Hotovo – jen pro radost");
    view = "map";
    render();
  };
  // 13. 12. (Jakub): u truhly vždy výběr miniher (bude jich přibývat) – seznam TRUHLA_HRY, nedostupné šedě s důvodem
  const pick = afterGames.pick;
  afterGames.pick = "";
  if (!pick) {
    const nPic = ws.filter(gPic).length;
    const can = (G_) => (G_.pic ? nPic : ws.length) >= G_.need;
    const list = TRUHLA_HRY.map((id) => GAMES.find((x) => x.id === id)).filter(Boolean);
    return openModal(
      `<h2>🎮 ${bi({ en: "Games", es: "Juegos", cs: "Hry" })}</h2><p class="pokyn">Vyber si hru z naučených slov.</p><div class="gpick">${list
        .map(
          (G_) =>
            `<button class="btn ghost" data-g="${G_.id}"${can(G_) ? "" : " disabled"}><span>${G_.e} ${esc(G_.cs)}</span><small>${can(G_) ? (G_.id === "snake" ? `🏆 rekord ${snBest()}` : esc(G_.en)) : `potřebuješ ${G_.need} slov${G_.pic ? " s obrázkem" : ""}`}</small></button>`,
        )
        .join("")}</div><button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) =>
        b.querySelectorAll("[data-g]").forEach(
          (x) =>
            (x.onclick = () => {
              closeModal();
              afterGames.pick = x.dataset.g;
              afterGames();
            }),
        ),
    );
  }
  if (pick !== "pexeso")
    return gStart(pick, null, false, pick === "spell" ? ws.slice(0, 12) : ws, end);
  if (g === "pexeso") {
    PXPOOL = ws
      .filter(gPic)
      .slice(0, 8)
      .map((w) => ({ cs: w.cs, a: w.a, pic: { ...w.pic, en: w.pic.key } }));
    PXMETA = { onEnd: end };
    return pexGame(Math.min(8, PXPOOL.length), A.S.pexKid);
  }
  gStart(g, null, false, ws.slice(0, 10), end);
}
// 5. 12. (Jakub): karta konce dne se ukáže, až se zavřou ostatní okna a oslavy (dřív se při otevřeném okně přeskočila)
let DAYQ = 0;
function dayCardSoon(n = 0) {
  clearTimeout(DAYQ);
  DAYQ = setTimeout(() => {
    if (view !== "map" || dayS().card || !dayLocked()) return;
    if (!$("#cmodal").hidden || document.querySelector("#lvl,.tourbg")) {
      if (n < 60) dayCardSoon(n + 1);
      return;
    }
    dayEndCard();
  }, 1200);
}
// 5. 12. (Jakub): po dnešní porci na mapě pořád nápis „Pro dnešek hotovo“: co ještě dnes (nakrmit hladového
// mazlíčka) a výrazně, o co se musí postarat ráno (mazlíček, zvířata v zoo, farma, stavby) – háček na zítřek
function dayBanner() {
  const c = C();
  if (!c.pet || !dayLocked()) return "";
  if (c.ddDay !== CLOCK.today()) setTimeout(dayClose, 0); // Z-171 den je uzavřený → započítat (mimo vykreslování)
  const p = c.pet,
    pe = p.kind === "cat" ? "🐱" : "🐶",
    am0 = [`${pe} ${esc(p.name)}: krmení`];
  let am = am0;
  try {
    if (slots().zoo != null && owned().length) am.push("🦁 Zoo: nakrmit zvířata");
  } catch (e) {}
  try {
    const f = farmState();
    if (f.built)
      am.push(
        f.f.fields.some((x) => x && x.crop) ? "🌾 Farma: sklizeň a setí" : "🌱 Farma: zasít pole",
      );
  } catch (e) {}
  overnight()
    .filter((o) => o.e === "🏗️" || o.e === "🚚")
    .forEach((o) => am.push(`${o.e} ${esc(o.t.replace(/ – hotovo zítra ráno/, ""))}`));
  const now = petHungry()
    ? `<em>${pe} ${esc(p.name)} má hlad – nakrm ${p.kind === "cat" ? "ji" : "ho"} ještě dnes</em>`
    : "";
  // 8. 12. (Jakub): zlatý pruh dole – velký obrázek toho, na co se ráno těšit (zvíře na cestě, jinak mazlíček)
  let ow = [];
  try {
    ow = onWay();
  } catch (e) {}
  const big = ow.length
      ? `<span class="dbpic">${animize(cpic(ow[0].en1, ow[0].e, "e"))}</span>`
      : `<span class="dbpic"><img src="img/map/${p.kind === "cat" ? "cat" : "dog"}.webp" alt=""></span>`,
    head = ow.length
      ? `🚚 Ráno přijde ${esc(ow[0].cs)} (${esc(ow[0][L() + "1"])})!`
      : `${pe} Ráno se těš na ${esc(p.name)}!`;
  if (ow.length) am = am.filter((x) => !/^🚚/.test(x)); // zvíře na cestě je už v nadpisu
  // Z-184 a: statistiky v pilulkách, krmení zvýrazněné, dva řádky a velké „Zahrát si“ uprostřed (obojí → večerní okno)
  return `<button class="dayban gold" data-act="dayend" type="button">${big}<span class="dbtx"><b>🌙 Pro dnešek hotovo</b><span class="dbstat">${dbStat()}</span><span class="dbhead">${head}</span>${now}<span class="dbm">☀️ Ráno tě čeká:</span><span class="dbl">${am.map((x) => `<i${/krmení|nakrmit/.test(x) ? ' class="feed"' : ""}>${x}${/krmení|nakrmit/.test(x) ? " ✨" : ""}</i>`).join("")}</span><small>Nové levely zítra ráno</small><small>Dnes už jen 🔁 opakování a 🎮 minihry</small></span><span class="dbplay">🎮 Zahrát si</span></button>`;
}

// Z-184 b: uzavřený den → mapa za dlaždicí ztmavená a zamčená (klepnout jde jen na dlaždici a horní lištu vlevo)
function dayBannerLock() {
  const b = dayBanner();
  return b ? `<div class="daylock" aria-hidden="true"></div>${b}` : "";
}

// ── Z-157 ranní okno a průvodce dnem (od 2. herního dne) ──
// c.morn = herní den, kdy se okno ukázalo; c.gd = { d: den, s: [kroky], done: {k: 1} } – jiskry jen u aktuálního kroku
const BKEY = {
  living: "house",
  body: "me",
  pet: "pet",
  zoo: "zoo",
  farm: "farm",
  market: "market",
  shop: "shop",
};
const BIC = { house: "🏠", me: "🧒", pet: "🐾", zoo: "🦁", farm: "🌾", market: "🍎", shop: "🛍️" };
// Z-174 a kostra dne: 🐶 krmení (mazlíček + nejvýš jedna budova, strop opakování) → sloty nového učiva → 🏛️ gramatika.
// Slotů je DAY_BLD (2), v den testu kapitoly jen 1. Plnění slotu (b): rozdělaný level (Z-172, viz morningWin) →
// otevřený level budovy (bTodo) → lekce ze zásobníku základních slov → opakování. Slot nikdy nezůstane prázdný.
const petStep = (n) => {
  const p = C().pet;
  return {
    k: "pet",
    act: "pet",
    e: p.kind === "cat" ? "🐱" : "🐶",
    t: `Nakrmit: ${p.name} · ${n} slov a vět`, // Z-188 krátce – ráno je víc kroků krmení
    n,
  };
};
const bfStep = (id, n = bfLoad(id)) => ({
  k: "bf",
  act: id,
  bid: id,
  e: id === "cafe" ? "☕" : id === "station" ? "🚉" : "🍖",
  n: id === "cafe" || id === "station" ? 1 : n,
  t:
    id === "cafe"
      ? "Kavárna: obsluž první hosty · 1 rozhovor" // Z-190 c
      : id === "station"
        ? "Nádraží: vyprav první vlak · 1 rozhovor" // Z-193
        : id === "farm"
          ? `Farma: nakrmit a sklidit · ${n} slov`
          : `Zoo: nakrmit zvířata · ${n} slov`,
});
const wlStep = (P, n = 0) => ({
  k: "wl" + n,
  act: "wl",
  e: "📚",
  t: `Nová slova: ${P.t} · ${nSlov(P.w.length)}`,
  pid: P.id,
  pt: P.t,
});
function dayPlan() {
  const c = C(),
    s = [];
  // Z-188: mazlíček + všechny budovy s ranním úkolem, položek na místo podle ECON.MORNING
  const mp = morningPlan();
  if (c.pet && petHungry()) s.push(petStep(mp.n));
  if (c.pet) mp.b.filter((id) => !bfDone(id)).forEach((id) => s.push(bfStep(id, mp.n)));
  // Z-185 g (Z-170 c): po A1 je plán krmení → Opakování → Hra u truhly → slova v budovách
  const a1 = c.lv > LV.length,
    REV = { k: "rev", act: "srs", e: "🔁", t: "Opakování: 10 slov a vět (🔁 vlevo dole)" },
    GAMES = { k: "games", act: "games", e: "🎮", t: "Hra u truhly 🎁 – pro radost" };
  if (a1) s.push(REV, GAMES);
  const endCh = c.lv <= LV.length && CHEND.includes(c.lv),
    nSlot = testPending() || endCh ? 1 : DAY_BLD,
    left = bldLocked() ? 0 : Math.max(0, nSlot - (dayS().nb || 0)),
    bts = (typeof bTodo === "function" ? bTodo() : []).filter((x) => x.k !== "shop").slice(0, left);
  bts.forEach((bt, n) => {
    const act = BKEY[bt.k] || bt.k,
      nm = BNAME[act] ? BNAME[act].cs : { me: "Já", pet: "Mazlíček", house: "Dům" }[act] || act;
    s.push({
      k: "b" + n,
      act,
      e: BIC[act] || "🏠",
      t: `Slova: ${nm} – „${TOPIC[bt.k][bt.i].t.cs}“`,
      bk: bt.k,
      bi: bt.i,
    });
  });
  // volné sloty: lekce ze zásobníku slov, jinak opakování (a hra u truhly)
  const free = Math.max(0, nSlot - bts.length);
  if (free && !bldLocked()) {
    const st = stashList(free);
    st.forEach((P, n) => s.push({ ...wlStep(P, n), sl: 1 }));
    const fill = a1
      ? []
      : [
          { ...REV, sl: 1 },
          { ...GAMES, sl: 1 },
        ];
    fill.slice(0, free - st.length).forEach((x) => s.push(x));
  }
  const slotAt = s.findIndex((x) => x.sl);
  // 7. 12. (Jakub) pořadí: nakrmit → slova (sloty) → gramatika (1 level hlavní budovy, na konci kapitoly i test)
  if (testPending())
    s.push({
      k: "main",
      act: "main",
      e: "🎓",
      t: `Test kapitoly ${testPending()}`,
      lv: c.lv,
      test: 1,
      tonly: 1,
    });
  else if (c.lv <= LV.length && !mainLocked())
    s.push({
      k: "main",
      act: "main",
      e: "🏛️",
      t: `Gramatika: „${LV[c.lv - 1].t.cs}“${endCh ? " a test kapitoly" : ""}`,
      lv: c.lv,
      test: endCh ? 1 : 0,
    });
  // ráno chybí level budovy do slotu → gramatika napřed (po ní se level budovy často otevře, gdRefill ho dosadí)
  const mi = s.findIndex((x) => x.k === "main");
  if (slotAt >= 0 && mi > slotAt) s.splice(slotAt, 0, s.splice(mi, 1)[0]);
  // 13. 12. (Jakub): krok „⭐ Nová slovíčka“ (startovní balíčky) už v plánu dne není
  // 7. 12. (Jakub po betě): hra dne není krok průvodce – je dobrovolná u truhly 🎁
  // Z-194 a: nejvýš 6 kroků, ale Gramatika (a test) ani Hra u truhly po A1 se neořezávají – ubírá se
  // nejdřív výplň (opakování, lekce ze zásobníku), pak ranní budova (poslední v pořadí střídání), pak level slov
  // Z-196: ranní krmení farmy a zoo (péče = ⭐) se ubírá až poslední
  const fz = (x) => x.k === "bf" && ["farm", "zoo"].includes(x.bid);
  const drop = [(x) => x.sl, (x) => x.k === "bf" && !fz(x), (x) => /^b\d$/.test(x.k), fz];
  for (const f of drop)
    while (s.length > 6) {
      const j = s
        .map((x, i) => (f(x) ? i : -1))
        .filter((i) => i >= 0)
        .pop();
      if (j == null) break;
      s.splice(j, 1);
    }
  return s.slice(0, 6);
}
function gdStepDone(st) {
  const c = C();
  if (st.k === "pet") return !petHungry();
  if (st.k === "bf") return bfDone(st.bid); // Z-174 f
  if (st.k.startsWith("wl")) return stashDoneToday(st.pid) || !BONUSW.some((P) => P.id === st.pid); // Z-174 c
  if (st.k === "main")
    return st.tonly ? !testPending() : c.lv > st.lv && !(st.test && testPending());
  if (st.k[0] === "b") return tDone(st.bk, st.bi) || bldLocked();
  if (st.k === "st") return true; // 13. 12. krok „Nová slovíčka“ zrušen (i v už uložených plánech)
  if (st.k === "games") return !!dayS().fg || !!dayS().gp;
  if (st.k === "rev") return !!dayS().rv; // Z-170 c
  return true;
}
// Z-174 b: slot vyplněný lekcí ze zásobníku / opakováním se během dne vymění za level budovy, který se mezitím otevřel
function gdRefill(g) {
  if (bldLocked() || typeof bTodo !== "function") return;
  const have = new Set(g.s.filter((x) => x.bk).map((x) => x.bk + x.bi)),
    nb = (dayS().nb || 0) + g.s.filter((x) => /^b\d/.test(x.k) && !gdStepDone(x)).length;
  if (nb >= DAY_BLD) return;
  const bt = bTodo().find((x) => x.k !== "shop" && !have.has(x.k + x.i));
  let i = g.s.findIndex((x) => x.sl && !gdStepDone(x));
  if (!bt) return;
  // 13. 12. (Jakub): level, který se otevřel během dne (např. Já po gramatice), se přidá na konec, i když už není volný slot
  if (i < 0) {
    if (g.carry) return; // návratový den po pauze je kratší (Z-172) – nic se nepřidává
    i = g.s.length;
  }
  const act = BKEY[bt.k] || bt.k,
    nm = BNAME[act] ? BNAME[act].cs : { me: "Já", pet: "Mazlíček", house: "Dům" }[act] || act;
  g.s[i] = {
    k: "b" + (5 + i),
    act,
    e: BIC[act] || "🏠",
    t: `Slova: ${nm} – „${TOPIC[bt.k][bt.i].t.cs}“`,
    bk: bt.k,
    bi: bt.i,
  };
  save();
}
// aktuální krok průvodce (nebo null): jiskry na mapě jen u něj
// Z-199 b: toast „👏 Výborně! Teď…“ jen na mapě – při odchodu z mapy se zruší i jeho časovač
let gdToastT = 0,
  gdToastOn = 0;
function gdToastOff() {
  clearTimeout(gdToastT);
  if (!gdToastOn) return;
  gdToastOn = 0;
  const t = document.getElementById("toast");
  if (t && /Výborně! Teď/.test(t.textContent)) t.classList.remove("on");
}
function gdCur() {
  const c = C(),
    g = c.gd;
  if (!g || g.d !== CLOCK.today() || !g.on) return null;
  gdRefill(g);
  const st = g.s.find((x) => !gdStepDone(x));
  if (!st) {
    g.on = 0;
    g.done = 1; // 8. 12. všechny kroky dne hotové → den se uzavře (noc)
    save();
    return null;
  }
  if (g.cur !== st.k) {
    if (g.cur) g.tp = `${st.e} ${st.t}`;
    g.cur = st.k;
    save();
  }
  // Z-195 d: „Výborně! Teď…“ až na mapě – v lekci a testu by zakrylo odpověď a tlačítko Další
  if (g.tp && typeof view !== "undefined" && view === "map" && !LFS) {
    const m = g.tp;
    g.tp = 0;
    save();
    clearTimeout(gdToastT);
    gdToastT = setTimeout(() => {
      if (view !== "map" || LFS) return;
      A.toast(`👏 Výborně! Teď: ${m}`);
      gdToastOn = 1;
    }, 400);
  }
  return st;
}
const morningDue = () => {
  const c = C();
  return (
    !day1() &&
    !!c.pet &&
    ONB() >= 3 &&
    c.morn !== CLOCK.today() &&
    view === "map" &&
    $("#cmodal").hidden
  );
};
function morningWin() {
  // Z-164 c: včerejší oslava („Stavba začala…“) se přes „Dobré ráno“ už neukáže – zahodit i s tím, co měla spustit
  const old = $("#lvl");
  if (old) old.remove();
  const c = C(),
    seen = c.arrSeen || (c.arrSeen = {}),
    z = c.zoo2,
    night = [];
  // přes noc: hotové stavby, zvířata v zoo, dozrálé pole – sloučené sem (dnešní arrivals už nevyskočí zvlášť)
  Object.entries(c.bt || {}).forEach(([id, d]) => {
    if (
      bReady(id) &&
      d &&
      !seen["b" + id] &&
      slots()[id] != null &&
      CLOCK.today() <= addDays(d, 3)
    ) {
      seen["b" + id] = 1;
      night.push(
        // Z-186 k: rod budovy (trh, obchod = postavený; zoo = postavené; farma, kavárna = postavená)
        `${PIC[id] || "🏗️"} ${(STORY.find((m) => m.id === id) || {}).cs || id} je ${{ market: "postavený", shop: "postavený", zoo: "postavené", station: "postavené" }[id] || "postavená"}`,
      );
    }
  });
  if (z && z.bought)
    ZA.forEach((x) => {
      if (
        z.own[x.id] &&
        z.bought[x.id] &&
        zArrived(x.id) &&
        !tomorrowOk(z.bought[x.id] + 864e5 * 3) &&
        !seen["z" + x.id]
      ) {
        seen["z" + x.id] = 1;
        night.push(`${x.e} Do zoo přijelo zvíře: ${x.cs}`);
      }
    });
  // Z-185 b: jen pole, které opravdu dozrálo (Z-181 bez pravidla „přes noc“)
  if (
    c.farm2 &&
    Array.isArray(c.farm2.fields) &&
    c.farm2.fields.slice(0, fieldsOpen()).some((f) => f && f.crop && fieldInfo(f).st === "ready")
  )
    night.push("🌾 Na farmě dozrálo pole");
  morningWin.night = night; // pro testy
  if (c.pet && petHungry())
    night.push(
      `${c.pet.kind === "cat" ? "🐱" : "🐶"} ${c.pet.name} ${missedDays() ? "má velký hlad – dlouho nejedl" + (c.pet.kind === "cat" ? "a" : "") : "má hlad"}`,
    ); // Z-172 b jemně, bez výčitek
  // Z-172 a: rozdělaný plán z minulého herního dne se nepřepisuje – pokračuje se v něm (ráno jen krmení navíc)
  const pg = c.gd,
    left =
      pg && pg.d && pg.d < CLOCK.today() && !pg.done && Array.isArray(pg.s)
        ? pg.s.filter((st) => !/^(pet|bf|rev|games)$/.test(st.k) && !gdStepDone(st))
        : [],
    // Z-174 d po vynechaném dni: 1. větší krmení, 2. lekce ze zásobníku (cca 5 slov), 3. rozdělané z minula
    wl =
      left.length && missedDays() && !left.some((x) => x.k.startsWith("wl"))
        ? stashList(1).map((P) => wlStep(P, 9))
        : [],
    mp0 = morningPlan(),
    plan = left.length
      ? (petHungry() ? [petStep(mp0.n)] : []).concat(
          mp0.b.filter((id) => !bfDone(id)).map((id) => bfStep(id, mp0.n)),
          wl,
          left,
        )
      : dayPlan(),
    bfT = plan.find((x) => x.k === "bf"),
    hasMain = c.lv <= LV.length && plan.some((x) => x.k === "main" && !x.tonly),
    // Z-195 f: u kvízu (stejný název v několika budovách) napsat budovu
    bName = (x) => {
      const t = TOPIC[x.bk][x.bi].t.cs,
        nm = BNAME[x.act]
          ? BNAME[x.act].cs
          : { me: "Já", pet: "Mazlíček", house: "Dům" }[x.act] || x.act;
      return /^kvíz/i.test(t) ? `Kvíz – ${nm}` : t;
    },
    learn = [
      hasMain ? LV[c.lv - 1].t.cs : "",
      ...plan.filter((x) => /^b\d/.test(x.k)).map(bName),
      ...plan.filter((x) => x.pt).map((x) => x.pt),
    ].filter(Boolean),
    nw = hasMain ? LV[c.lv - 1].w.length : 0; // „N položek v hlavní budově“ jen s krokem Gramatika
  c.morn = CLOCK.today();
  if (bfT) c.bfLast = bfT.bid; // Z-174 f budovy se střídají
  // Z-188: hlad zvířat v zoo a na farmě už neopakovat v „Přes noc“ – je v krocích plánu (okno se na telefonu vejde)
  c.gd = {
    d: CLOCK.today(),
    s: plan,
    on: 1,
    cur: "",
    ...(left.length ? { carry: pg.carry || pg.d } : {}),
  };
  save();
  openModal(
    `<div class="morn"><h2>☀️ Dobré ráno, ${esc(P().name || "")}!</h2>
${night.length ? `<p class="mn"><b>Přes noc:</b> ${night.slice(0, 4).map(esc).join(" · ")}</p>` : ""}
<h3>Dnešní postup</h3><ol class="mplan">${plan.map((x) => `<li><i>${x.e}</i><span>${esc(x.t)}</span></li>`).join("")}</ol>
${learn.length ? `<p class="mlearn"><b>Dnes se naučíš:</b> ${learn.map(esc).join(" · ")}${nw ? ` · ${nw} ${nw < 5 ? "položky" : "položek"} v hlavní budově` : ""}</p>` : ""}
<button class="btn gold wide" data-close>Jdeme na to</button></div>`,
    (b) =>
      b
        .querySelectorAll("[data-close]")
        .forEach((x) => x.addEventListener("click", () => setTimeout(render, 50))),
  );
  return true;
}

// Z-160 kolik nových levelů dnes ještě zbývá (gramatika + slova)
function dayLeftTxt() {
  const d = dayS(),
    m = Math.max(0, DAY_MAIN - (d.nm || 0)),
    b = Math.max(0, DAY_BLD - (d.nb || 0)),
    p = [];
  if (m) p.push("1 level gramatiky v hlavní budově");
  if (b) p.push(`${b} ${b === 1 ? "level" : "levely"} slov v budovách`);
  return p.length ? `Dnes ještě ${p.join(" a ")}` : "Dnešní nové levely máš hotové 🌙";
}
// hlavní budova má dnes hotovo, budovy ještě ne
function mainDoneCard() {
  openModal(
    `<h2>✅ Gramatika na dnes hotová</h2><p class="pokyn">V hlavní budově je dnes 1 nový level – další ${dayAt()}. Teď ještě ${Math.max(0, DAY_BLD - (dayS().nb || 0))} ${DAY_BLD - (dayS().nb || 0) === 1 ? "level" : "levely"} slov v budovách – hledej jiskry na mapě.</p><div class="mfoot"><button class="btn ghost" data-go="srs">🔁 Opakovat</button><button class="btn" data-close>Na mapu</button></div>`,
    (b) => {
      const x = b.querySelector('[data-go="srs"]');
      if (x)
        x.onclick = () => {
          closeModal();
          srsReview();
        };
    },
  );
}
