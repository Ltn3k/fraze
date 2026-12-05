// Z-132 denní porce a háček „přes noc“.
// Den = herní den zařízení (CLOCK.today, začíná ve 4:00 místního času). Po DAY_NEW nových levelech (hlavní budova i budovy) jsou další nové
// levely do zítřka zamčené; opakování, minihry a staré levely jdou dál. Den 1 (před mazlíčkem) je bez limitu
// a končí pojmenováním mazlíčka. Velké věci (stavba budovy, zvíře do zoo, pole) jsou hotové až další den.
const DAY_NEW = 2;
const daySkip = () => typeof A !== "undefined" && A.S.dev && A.S.devNoDay; // průchod hrou v testech
function dayS() {
  const c = C(),
    t = CLOCK.today();
  if (!isObj(c.day) || c.day.d !== t) c.day = { d: t, nl: 0, w0: wordsTotal() };
  return c.day;
}
const wordsTotal = () => SR.entries().length;
// 5. 12. (Jakub): kolik slov se hráč dnes naučil = probraná slova, která dnes poprvé potkal (t0), ne rozdíl od rána
const wordsToday = () =>
  SR.entries().filter(([, w]) => w.t0 && CLOCK.today(w.t0) === CLOCK.today()).length;
const day1 = () => !C().pet;
function dayLocked() {
  if (daySkip()) return false;
  const d = dayS();
  return !!d.lock || (!day1() && d.nl >= DAY_NEW);
}
// po dokončení nového levelu
function dayCount() {
  const d = dayS();
  d.nl++;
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
// mazlíček má každé ráno hlad, krmí se opakováním 5 slov (nikdy není smutný ani neuteče)
const petHungry = () => !!C().pet && C().pet.fed !== CLOCK.today();
function petFeed(done) {
  srsReview(5, () => {
    const p = C().pet;
    p.fed = CLOCK.today();
    p.h = 100;
    p.ts = CLOCK.now();
    save();
    dailyMark("pet");
    A.toast(`🐾 ${p.name}: Mňam! Díky.`);
    render();
    done && done();
  });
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
// Z-142 e: Cesta městem na kartě konce dne jen jako řádek: kde hráč je a co je dál
function roadLine() {
  const done = (m) =>
    m.id === "pet"
      ? !!C().pet
      : PROG.open(m.id) && (m.kind !== "build" || (slots()[m.id] != null && bReady(m.id)));
  const ms = STORY.filter((m) => m.kind !== "goods"),
    i = ms.findIndex((m) => !done(m));
  if (i < 0) return `<p class="rline1">🛤️ Cesta městem: všechno postavené ⭐</p>`;
  const now = ms[i],
    nx = ms[i + 1];
  return `<button class="rline1" type="button">🛤️ Teď: <b>${esc(now.cs)}</b>${nx ? ` · pak ${esc(nx.cs)}` : ""} ›</button>`;
}
// ── karta konce dne ──
function dayEndCard() {
  const d0 = dayS();
  if (!d0.fg && !d0.lock && !daySkip()) return finalOffer(); // Z-136 nejdřív závěrečná hra (jde přeskočit)
  const d = dayS(),
    nw = wordsToday(),
    ov = overnight();
  d.card = 1;
  save();
  openModal(
    `<h2>🌙 Pro dnešek hotovo</h2>
<p class="pokyn">Zítra pokračujeme. Dnes ses ${P().g === "f" ? "naučila" : "naučil"} <b>${nSlov(nw)}</b>, celkem znáš <b>${nSlov(wordsTotal())}</b>.${d.spoke ? ` Dnes jsi nahlas ${P().g === "f" ? "řekla" : "řekl"} <b>${d.spoke} ${d.spoke === 1 ? "větu" : d.spoke < 5 ? "věty" : "vět"}</b> 🎤.` : ""}</p>
${ov.length ? `<h3>Přes noc</h3><ul class="ovl">${ov.map((o) => `<li><i>${o.e}</i>${esc(o.t)}</li>`).join("")}</ul>` : ""}
${roadLine()}
<h3>Chceš ještě?</h3>
<div class="aftr"><button class="fgb" data-go="games"><i>🎮</i><b>Minihry</b><small>jen slova, která znáš · +3 🪙</small></button>${
      bonusNext()
        ? `<button class="fgb" data-go="bonus"><i>⭐</i><b>Bonusová slova</b><small>${esc(bonusNext().t)} · 5 slov navíc · ${BONUS_DAY - (dayS().bn || 0)}× dnes</small></button>`
        : ""
    }</div>
<div class="mfoot"><button class="btn ghost" data-go="srs">🔁 Opakovat</button><button class="btn" data-close>Hotovo</button></div>`,
    (b) => {
      const rl = b.querySelector("button.rline1");
      if (rl) rl.onclick = (e) => (e.stopPropagation(), closeModal(), roadModal());
      b.querySelectorAll("[data-go]").forEach(
        (x) =>
          (x.onclick = () => {
            closeModal();
            const g = x.dataset.go;
            if (g === "srs") return srsReview();
            if (g === "games") return afterGames();
            const P = bonusNext();
            if (P) bonusPack(P);
          }),
      );
    },
  );
}
// zámek nového levelu (hlavní budova i budovy)
const dayLockHTML = () =>
  `<div class="ccard lockc big"><div><b>🌙 Pro dnešek hotovo</b><span>Dnešní 2 nové levely máš splněné. Zítra pokračujeme – mezitím můžeš opakovat a hrát hry.</span></div><button class="btn" data-day="card">Konec dne</button></div>`;
function roadModal() {
  const d = dayS(),
    left = day1()
      ? ""
      : dayLocked()
        ? "Dnešní nové levely máš hotové 🌙"
        : `Dnes ještě ${DAY_NEW - d.nl} ${DAY_NEW - d.nl === 1 ? "nový level" : "nové levely"}`;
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
  const a =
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
  }
}
const addDays = (d, n) => CLOCK.today(new Date(d + "T12:00:00").getTime() + n * 864e5);

// ── Z-136 závěrečná hra dne: poslední krok porce, před kartou konce dne ──
const FG = [
  { id: "s", e: "🟢", cs: "Malá", min: 2, n: 6, c: 10 },
  { id: "m", e: "🟡", cs: "Střední", min: 4, n: 10, c: 20 },
  { id: "l", e: "🔴", cs: "Velká", min: 7, n: 15, c: 35 },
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
const BONUS_DAY = 2;
// Z-133 jen pro budovy, které hráč už otevřel (první level hotový)
const bonusOpen = (P) =>
  P.b === "house"
    ? tDone("living", 0)
    : P.b === "me"
      ? ONB() >= 2 && tDone("body", 0)
      : slots()[P.b] != null && bReady(P.b) && tDone(P.b, 0);
const bonusDone = () => C().bonus || (C().bonus = {});
// další balíček pro dnešek (nebo nic: všechno hotové / dnes už 2)
function bonusNext() {
  const d = dayS(),
    done = bonusDone();
  if ((d.bn || 0) >= BONUS_DAY) return null;
  return BONUSW.find((P) => !done[P.id] && bonusOpen(P)) || null;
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
    C().coins += 5;
    save();
    SND.play("level", 0.45, { fade: 2 });
    burst();
    const nx = bonusNext();
    body().innerHTML =
      top +
      `<div class="ccard stdone"><div><b>⭐ ${esc(P.t)} – hotovo! +5 🪙</b><span>Nová slova jsou ve sbírce a v opakování. Do kapitol se nepočítají.</span></div></div>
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
function afterGames() {
  const ws = fgWords();
  const g = ws.filter(gPic).length >= 6 ? "pexeso" : ws.length >= 4 ? "listen" : null;
  if (!g) return A.toast("Na minihry potřebuješ aspoň 6 naučených slov s obrázkem.");
  const end = () => {
    C().coins += 3;
    save();
    A.toast("🎮 +3 🪙");
    view = "map";
    render();
  };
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
  const p = c.pet,
    pe = p.kind === "cat" ? "🐱" : "🐶",
    am = [`${pe} ${esc(p.name)}: krmení`];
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
  return `<button class="dayban" data-act="dayend" type="button"><b>🌙 Pro dnešek hotovo</b>${now}<span class="dbm">☀️ Ráno tě čeká:</span><span class="dbl">${am.map((x) => `<i>${x}</i>`).join("")}</span><small>Nové levely zítra · dnes už jen 🔁 opakování</small></button>`;
}
