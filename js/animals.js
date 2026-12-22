// Z-197 karty zvířat víc ve hře: (a) jména zvířat, (b) „📰 Městské noviny“ – náhodné novinky z vyplněných řádků karet
// s malou odměnou, (c) viditelný další cíl na mapě („Další: ☕ kavárna · ▰▰▰▱ 3/4“) a okno „Co tě čeká“.

// automatické testy v prohlížeči (Playwright: navigator.webdriver) okna jmen a novinek samy neotevírají,
// screen_check je zapne (NEWS_OFF = false) jen pro svou kontrolu Z-197
var NEWS_OFF = typeof navigator !== "undefined" && navigator.webdriver === true;
// ── (a) jména ──
// zoo2().names = { id: { n: "Leo", g: "m" | "f" } } – i pro zvířata farmy (id se nepřekrývají)
const animNames = () => {
  const z = zoo2();
  return z.names || (z.names = {});
};
const animName = (a) => ((a && animNames()[a.id]) || {}).n || "";
const NAME_CH = 5; // řádek „His/Her name is…“ po kapitole 5 (Můj, tvůj – his / her)
// zvířata, která už ve městě jsou (zoo: přijelo; farma: koupené)
function animsHome() {
  const out = [];
  if (slots().zoo != null) out.push(...owned());
  if (slots().farm != null) {
    const an = farm2().anim || {};
    out.push(...FA.filter((a) => an[a.id] && an[a.id].own));
  }
  return out;
}
const nameNext = (where) =>
  animsHome().find((a) => !animName(a) && (!where || (where === "farm") === !!a.farm));
const novy = (a) => (a.csg === "f" ? "nová" : a.csg === "n" ? "nové" : "nový");
// okno „Vítej, nový lev! Jak se bude jmenovat?“ – jen políčko, prázdné nepustí, nejvýš 14 znaků
function namePrompt(a, onDone, rename) {
  const old = animNames()[a.id] || {};
  let g = old.g || (a.csg === "f" ? "f" : "m");
  openModal(
    `<h2>${rename ? `✏️ Jméno – ${esc(a.cs)}` : `Vítej, ${novy(a)} ${esc(a.cs)}!`}</h2>${animize(cpic(a.en1, a.e, "we"))}<p class="pokyn">Jak se bude jmenovat?</p><input class="tin nmin" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(old.n || "")}" aria-label="Jméno zvířete"><div class="nmg" role="group" aria-label="Je to on, nebo ona?"><button type="button" class="btn sm ghost${g === "m" ? " on" : ""}" data-g="m">♂ on</button><button type="button" class="btn sm ghost${g === "f" ? " on" : ""}" data-g="f">♀ ona</button></div><button class="btn wide" id="nmok" type="button"${old.n ? "" : " disabled"}>🐾 Pojmenovat</button>`,
    (b) => {
      const inp = b.querySelector(".nmin"),
        ok = b.querySelector("#nmok");
      const val = () => inp.value.replace(/\s+/g, " ").trim().slice(0, 14);
      inp.oninput = () => (ok.disabled = !val());
      b.querySelectorAll("[data-g]").forEach(
        (x) =>
          (x.onclick = () => {
            g = x.dataset.g;
            b.querySelectorAll("[data-g]").forEach((y) => y.classList.toggle("on", y === x));
          }),
      );
      const go = () => {
        const n = val();
        if (!n) return;
        animNames()[a.id] = { n: n.charAt(0).toUpperCase() + n.slice(1), g };
        save();
        closeModal();
        A.toast(`${a.e} ${animName(a)}`);
        onDone && onDone();
      };
      ok.onclick = go;
      inp.addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), go()));
      setTimeout(() => inp.focus({ preventScroll: true }), 60);
    },
  );
}
// po otevření zoo / farmy: zvířata bez jména postupně (jen mimo učení a když není otevřené jiné okno)
function namesCheck() {
  if (!["zoo", "farm"].includes(view) || LFS || modal.hidden === false) return;
  const a = nameNext(view);
  if (a) namePrompt(a, () => setTimeout(namesCheck, 300));
}
// řádek „His name is Leo. – Se llama Leo. – Jmenuje se Leo.“ (po kapitole NAME_CH)
function nameRow(a) {
  const r = animNames()[a.id];
  if (!r || (C().ch || 0) < NAME_CH) return null;
  return {
    en: `${r.g === "f" ? "Her" : "His"} name is ${r.n}.`,
    es: `Se llama ${r.n}.`,
    cs: `Jmenuje se ${r.n}.`,
  };
}
// „Karta 4/7 · další řádek po kapitole 6“
function cardProg(a) {
  const r = cardStore(a)[a.id] || [],
    N = ECO.ZOO.ROW_CH.length,
    n = r.filter(Boolean).length,
    nx = ECO.ZOO.ROW_CH[rowsOpen()];
  return `Karta ${n}/${N}${nx && n >= rowsOpen() ? ` · další řádek po kapitole ${nx}` : ""}`;
}

// ── (b) 📰 Městské noviny ──
// N je vždy podmět (1. pád), aby čeština seděla i bez jména („Liška“) i se jménem („Lev Leo“)
const NEWS_HEAD = [
  (N, a) => `👋 Seznamte se – ${N}! Nejoblíbenější zvíře ${a.farm ? "farmy" : "zoo"}.`,
  (N) => `📸 ${N} dnes pózuje návštěvníkům před foťáky!`,
  (N) => `🐾 ${N} dnes pobíhá po výběhu jako o závod.`,
  (N, a) =>
    a.farm
      ? `🥛 ${N} dnes dal${fe(a)} víc než obvykle!`
      : `🗺️ ${N} dnes ukazuje školnímu výletu, kde žije.`,
  (N, a) => `📰 ${N} se dostal${fe(a)} do novin!`,
  (N, a) => `🍽️ ${N} se právě probudil${fe(a)} a má hlad!`,
  (N, a) => `⭐ ${N} dnes předvedl${fe(a)}, co umí – návštěvníci tleskali!`,
];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fe = (a) => {
  const g = (animNames()[a.id] || {}).g || a.csg;
  return g === "f" ? "a" : g === "n" ? "o" : "";
};
// řádky, které má hráč vyplněné (a otevřené) – jen z nich se vybírá novinka
function newsPool() {
  const n = rowsOpen(),
    out = [];
  animsHome().forEach((a) => {
    const r = cardStore(a)[a.id] || [];
    for (let i = 0; i < n; i++) if (r[i]) out.push({ a, i });
  });
  return out;
}
const newsSt = () => {
  const c = C(),
    t = CLOCK.today();
  if (!c.news || c.news.d !== t) c.news = { d: t, n: 0, t: 0, first: 0 };
  return c.news;
};
// může teď vyskočit? ne při prvním otevření mapy dne, ne v zamčeném večeru, ne v učení, nejvýš NEWS.perDay
function newsCan() {
  const N = ECON.NEWS,
    s = newsSt(),
    c = C();
  if (view !== "map" || LFS || modal.hidden === false || !wallet()) return false;
  if (typeof dayLocked === "function" && dayLocked()) return false;
  if (c.morn !== CLOCK.today()) return false; // ranní rutina má přednost
  if (!s.first) {
    s.first = CLOCK.now();
    save();
    return false;
  }
  if (s.n >= N.perDay || CLOCK.now() - Math.max(s.t, s.first) < N.gapMin * 6e4) return false;
  return newsPool().length > 0;
}
function newsMaybe(force) {
  if (!force && (!newsCan() || Math.random() > ECON.NEWS.chance)) return false;
  const pool = newsPool();
  if (!pool.length) return false;
  newsShow(pool[Math.floor(Math.random() * pool.length)]);
  return true;
}
// výběr odměny: mince (3–10), +1 ⭐ zoo / farmy, vzácně dekorace na náměstí
function newsReward(a, rnd = Math.random()) {
  const N = ECON.NEWS,
    b = a.farm ? "farm" : "zoo";
  if (rnd < N.rare) {
    const e = eco(),
      list = e.deco || (e.deco = []),
      k = ["flowers", "tree", "bench"][Math.floor(Math.random() * 3)];
    if (list.length < DECO_POS.length) {
      list.push(k);
      return {
        kind: "deco",
        k,
        t: `${ECO.DECO[k].e} ${ECO.DECO[k].cs} na náměstí – dárek od čtenářů!`,
      };
    }
  }
  if (rnd < N.rare + N.star && stars(b) < 5) {
    addStar(b, 1);
    return { kind: "star", t: `+1 ⭐ ${b === "farm" ? "farma" : "zoo"}` };
  }
  const [lo, hi] = N.coins,
    v = lo + Math.floor(Math.random() * (hi - lo + 1));
  C().coins += v;
  return { kind: "coins", v, t: `+${v} 🪙` };
}
function newsShow({ a, i }) {
  const Lg = L(),
    s = newsSt(),
    z = zoo2(),
    r = cardRows(a)[i],
    N = animName(a) ? `${a.cs} ${animName(a)}` : a.cs,
    baby =
      !a.farm &&
      stars("zoo") >= 5 &&
      CLOCK.now() - (z.babyT || 0) > ECON.NEWS.baby * 864e5 &&
      Math.random() < 0.15;
  s.n++;
  s.t = CLOCK.now();
  if (baby) {
    z.babyT = CLOCK.now();
    z.baby = { id: a.id, d: CLOCK.today() }; // mládě ve výběhu na den – víc návštěvníků
  }
  save();
  const head = baby
    ? `🐣 Narodilo se mládě! ${cap(N)} má malé – dnes přijde víc návštěvníků.`
    : NEWS_HEAD[i](cap(N), a);
  askWord({
    title: "📰 Městské noviny", // Z-201 e: nadpis nahoře, české slovo jen jednou (ve větě), šipka zpět vedle nadpisu
    titleFirst: true,
    noCs: true,
    top: `<div class="news">${animize(cpic(a.en1, a.e, "we"))}<p class="nwh">${esc(head)}</p><p class="zq"><b>${blankIn(r[Lg], r.b[Lg])}</b></p><p class="qtext">${markIn(r.cs, r.b.cs)}</p></div>`,
    cs: r.b.cs,
    answers: [r.b[Lg]],
    onOk: () => {
      const w = newsReward(a);
      dailyMark && dailyMark("card");
      save();
      closeModal();
      render();
      A.toast(`📰 Správně! ${w.t}`);
    },
  });
}

// ── (c) další cíl ──
// nejbližší odemčení: budovy a místa podle STORY, výběhy zoo, nový řádek karet zvířat, kapitola
function nextGoals() {
  const c = C(),
    ch = c.ch || 0,
    out = [];
  // Z-206: brána může být zlomek kapitoly (zoo po kap. 1 L3) – porovnat s rozjetou kapitolou
  STORY.filter(
    (m) => m.ch > progV() && ["build", "goods"].includes(m.kind) && slots()[m.id] == null,
  ).forEach((m) =>
    // Z-199 c: „later“ (návštěva…) do cílů ne
    out.push({ e: PIC[m.id] || (BNAME[m.id] || {}).e || "🏗️", t: m.cs.toLowerCase(), ch: m.ch }),
  );
  if (slots().zoo != null) {
    // Z-199 c: nejbližší výběh = nejmenší potřebný počet levelů větší než hotové (ne první v pořadí)
    const zd = zooDone(),
      need = ECO.ZOO.ENCL_NEED.map((n, k) => [n, k]).filter(([n]) => n > zd),
      i = need.length ? need.sort((x, y) => x[0] - y[0] || x[1] - y[1])[0][1] : -1;
    if (i >= 0)
      out.push({ e: "🦁", t: `výběh ${i + 1} v zoo`, zl: ECO.ZOO.ENCL_NEED[i] - zd, ch: ch + 0.5 });
  }
  const rc = ECO.ZOO.ROW_CH.find((x) => x > ch);
  if (rc && animsHome().length) out.push({ e: "📋", t: "nový řádek karet zvířat", ch: rc });
  if (ch < CHS.length && (ch + 1 === CHS.length || !out.some((g) => g.ch === ch + 1)))
    out.push(
      ch + 1 === CHS.length
        ? { e: "🎓", t: "test A1", ch: ch + 1 } // Z-199 c: v kap. 11 je cíl test A1
        : { e: "🏛️", t: `kapitola ${ch + 1}`, ch: ch + 1 },
    );
  out.sort((x, y) => x.ch - y.ch);
  return out.slice(0, 3).map((g) => ({ ...g, miss: goalMiss(g) }));
}
// co chybí: levely kapitoly v hlavní budově, levely budov před testem, test, další kapitoly
function goalMiss(g) {
  const c = C(),
    ch = c.ch || 0;
  if (g.zl) return `ještě ${g.zl} ${g.zl === 1 ? "level" : g.zl < 5 ? "levely" : "levelů"} v zoo`;
  if (g.ch % 1 && Math.floor(g.ch) === ch) {
    // Z-206: cíl uprostřed kapitoly (zoo po 3. lekci kapitoly 1)
    const k = gateLv(g.ch) - Math.max(0, (c.lv || 1) - 1);
    return `ještě ${k} ${k < 5 ? "lekce" : "lekcí"} v hlavní budově (${gateTxt(g.ch)})`;
  }
  const st = ch ? CHEND[ch - 1] : 0,
    n = (CHEND[ch] || st) - st,
    done = Math.max(0, Math.min((c.lv || 1) - 1 - st, n)),
    left = n - done,
    bl = typeof testBlockers === "function" ? testBlockers().length : 0,
    p = [];
  if (left)
    p.push(
      `ještě ${left} ${left === 1 ? "level" : left < 5 ? "levely" : "levelů"} v hlavní budově`,
    );
  if (bl) p.push(`${bl} ${bl === 1 ? "level" : bl < 5 ? "levely" : "levelů"} v budovách`);
  p.push(`test kapitoly ${ch + 1}`);
  const more = Math.ceil(g.ch) - (ch + 1);
  if (more > 0)
    p.push(`pak ještě ${more} ${more === 1 ? "kapitola" : more < 5 ? "kapitoly" : "kapitol"}`);
  return p.join(", ").replace(/, ([^,]*)$/, " a $1");
}
// ukazatel ▰▰▰▱: k nejbližšímu cíli v této kapitole = levely + test, jinak kapitoly
function goalBar(g) {
  const c = C(),
    ch = c.ch || 0;
  if (g.zl) {
    const need = g.zl + zooDone();
    return { k: zooDone(), n: need };
  }
  if (g.ch % 1 && Math.floor(g.ch) === ch) {
    const st = ch ? CHEND[ch - 1] : 0; // Z-206: k lekci uprostřed kapitoly
    return { k: Math.max(0, (c.lv || 1) - 1 - st), n: gateLv(g.ch) - st };
  }
  if (Math.ceil(g.ch) <= ch + 1) {
    const st = ch ? CHEND[ch - 1] : 0,
      n = (CHEND[ch] || st) - st + 1;
    return { k: Math.max(0, Math.min((c.lv || 1) - 1 - st, n - 1)), n };
  }
  return { k: ch, n: Math.ceil(g.ch) };
}
const barTxt = (k, n) => {
  const m = Math.min(5, n),
    f = Math.round((k / Math.max(1, n)) * m);
  return "▰".repeat(f) + "▱".repeat(m - f);
};
function goalChip() {
  if (!wallet() || !C().pet) return "";
  const g = nextGoals()[0];
  if (!g) return "";
  const b = goalBar(g);
  return `<div class="hud g"><button class="hb goal" data-act="goals" type="button" aria-label="Další cíl: ${esc(g.t)}"><span class="gl">Další:</span> ${g.e} <span class="gt">${esc(g.t)}</span> <span class="gb">${barTxt(b.k, b.n)}</span> <small>${b.k}/${b.n}</small></button></div>`;
}
function goalsWin() {
  const gs = nextGoals();
  openModal(
    `<h2>🎯 Co tě čeká</h2><div class="goals">${gs
      .map((g) => {
        const b = goalBar(g);
        return `<div class="ccard goalc"><span class="ge">${g.e}</span><div><b>${esc(g.t)}</b><small>${esc(g.miss)}</small><span class="gb">${barTxt(b.k, b.n)} ${b.k}/${b.n}</span></div></div>`;
      })
      .join("")}</div><button class="btn wide" data-close>Jdu na to</button>`,
  );
}
