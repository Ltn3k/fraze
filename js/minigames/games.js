// Minihry (Z-53–Z-59): nabídka her v budově, slova pro hru, začátek a konec hry, hodnocení.

// ══ Z-53–Z-59 MINIHRY: 🎮 Hry v každé budově; 1–2 min, 1–3 ⭐ a rekord, bez mincí, úkol dne, chytré opakování ══
const GB = {
  zoo: { cs: "Zoo", en: "Zoo", e: "🦁", t: "zoo" },
  farm: { cs: "Farma", en: "Farm", e: "🚜", t: "farm" },
  market: { cs: "Trh", en: "Market", e: "🧺", t: "market" },
  house: { cs: "Dům", en: "House", e: "🏠", t: "living" },
  shop: { cs: "Obchod", en: "Shop", e: "🛍️" },
  me: { cs: "Postava", en: "Me", e: "🙂", t: "body" },
  pet: { cs: "Mazlíček", en: "Pet", e: "🐾", t: "pet" },
  cafe: { cs: "Kavárna", en: "Café", e: "☕", t: "cafe" }, // Z-190
  station: { cs: "Nádraží", en: "Station", e: "🚉", t: "station" }, // Z-193
};
const GAMES = [
  { id: "pexeso", e: "🃏", cs: "Pexeso", en: "Memory", need: 6, pic: 1 },
  { id: "listen", e: "👂", cs: "Poslouchej a ukaž", en: "Listen and point", need: 4, pic: 1 },
  { id: "spell", e: "🔤", cs: "Poskládej slovo", en: "Spell it", need: 3 },
  { id: "find", e: "🔍", cs: "Najdi", en: "Find it", need: 3, only: ["house", "me", "pet"] },
  {
    id: "catch",
    e: "🧺",
    cs: "Chytej do košíku",
    en: "Catch",
    need: 4,
    pic: 1,
    only: ["market", "farm"],
  },
  { id: "clock", e: "🕒", cs: "Nastav hodiny", en: "Set the clock", need: 1, only: ["house"] },
  { id: "snake", e: "🐍", cs: "Had", en: "Snake", need: 6, pic: 1 }, // 13. 12. (Jakub)
];
let GM = null;
const gDev = () => !!(GM && GM.dev);
// slova, která hráč v budově už potkal (v dev režimu všechna)
// Z-114 možnosti Poslouchej a ukaž: hledané + 3 jiné obrázky, nic zaměnitelného
const listenOpts = (w, pics) =>
  shuffle([
    w,
    ...noConf([w, ...shuffle(pics.filter((x) => x !== w && x.pic.key !== w.pic.key))]).slice(1, 4),
  ]);
function gWords(bid, dev) {
  const Lg = L(),
    c = C(),
    out = [],
    seen = new Set(),
    p = P();
  const add = (t, grp, extra = {}) => {
    // Z-205 h: slovo ze skupiny (brambory, pět ryb) → základní tvar, obrázek ukazuje jeden kus
    const o1 = t.n > 1 && (t.one || t.sg);
    if (o1 && o1[Lg])
      t = {
        ...t,
        cs: o1.cs,
        [Lg]: o1[Lg],
        en: o1.en || t.en,
        es: o1.es || t.es,
        n: 1,
        one: null,
        sg: null,
      };
    const a = String(t[Lg] || "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!a.length || !t.cs) return;
    const k = SR.key(a[0]);
    if (seen.has(k)) return;
    seen.add(k);
    const en = (t.sg && t.sg.en) || String(t.en || "").split("|")[0] || t.k || "";
    out.push({
      cs: t.cs,
      a,
      label: a[0],
      en,
      es: t.es,
      emo: tEmo(t),
      k: t.k || en,
      grp,
      pic: picFor({ cs: t.cs, en, es: t.es, emo: tEmo(t) }),
      ...extra,
    });
  };
  // Z-115 jen slova z dokončených levelů (dev = „všechna slova“)
  const met = (tk, i) => dev || tDone(tk, i);
  const tgOf = (tk, T) => {
    let tg = T.targets;
    if (typeof tg === "function")
      tg = tg(tk === "pet" ? (c.pet && c.pet.kind) || "dog" : p.g || "m");
    return Array.isArray(tg) ? tg : [];
  };
  const B = GB[bid];
  if (B && B.t)
    (TOPIC[B.t] || []).forEach((T, i) => {
      if (T.t === QZ || !met(B.t, i)) return;
      tgOf(B.t, T).forEach((t) => {
        let grp = T.t;
        const key = String(t.k || t.en || "").toLowerCase();
        if (bid === "market" || bid === "farm") {
          if (FRUIT.has(key)) grp = { en: "fruit", es: "fruta", cs: "ovoce" };
          else if (VEG.has(key)) grp = { en: "vegetables", es: "verduras", cs: "zelenina" };
        }
        add(t, grp, {
          lvl: i,
          ax: t.ax,
          ay: t.ay,
          room:
            bid === "house" && !T.num
              ? T.room
                ? { Kitchen: 1, Bedroom: 2, Bathroom: 3 }[T.room.en] || 0
                : 0
              : null,
        });
      });
    });
  if (bid === "farm" && (dev || slots().farm != null))
    FA.forEach(
      (a) =>
        // Z-115 zvíře farmy jen když ho hráč už potkal (je v chytrém opakování)
        (dev || SR.db()[SR.key(Lg === "es" ? a.es1 : a.en1)]) &&
        add(
          { cs: a.cs, en: a.en1, es: (a.esg === "f" ? "la " : "el ") + a.es1, k: a.en1, emo: a.e },
          { en: "animals", es: "animales", cs: "zvířata" },
        ),
    );
  if (bid === "shop") {
    SHOPB[0].w.forEach((w) => {
      if (!(dev || shopLv() >= 1)) return;
      add(
        {
          cs: w.cs,
          en: w.en.join("|"),
          es: w.es.join("|"),
          k: w.en[0].toLowerCase(),
          emo: w.pic,
        },
        /jacket|dress/i.test(w.en[0])
          ? { en: "clothes", es: "ropa", cs: "oblečení" }
          : { en: "furniture", es: "muebles", cs: "nábytek" },
      );
    });
    if (dev || tDone("body", 1) || tDone("body", 2))
      tgOf("body", TOPIC.body[1]).forEach((t) =>
        // Z-176 oblečení = level 2
        add(t, { en: "clothes", es: "ropa", cs: "oblečení" }),
      );
  }
  return out;
}
const lockOf = (tk, i) => {
  try {
    return !!(TGATE[tk] && progV() < (TGATE[tk][i] || 0)); // Z-161 zlomkové brány
  } catch (e) {
    return false;
  }
};
const gPic = (w) => w.pic;
const spellable = (w) => {
  const s = String(w.label)
    .toLowerCase()
    .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
  return /^[a-záéíóúñü]+$/.test(s) && s.length >= 2 && s.length <= 8 ? s : null;
};
function gAvail(bid, dev) {
  const ws = gWords(bid, dev),
    pics = ws.filter(gPic);
  return GAMES.filter((g) => !g.only || g.only.includes(bid)).map((g) => {
    let n = g.pic ? pics.length : ws.length;
    if (g.id === "spell") n = ws.filter(spellable).length;
    if (g.id === "clock")
      n =
        dev ||
        tDone(
          "living",
          TOPIC.living.findIndex((T) => T.key === "livclock"),
        )
          ? 5
          : 0;
    if (g.id === "find")
      n =
        bid === "house"
          ? ws.filter((w) => w.room != null && w.ax != null).length
          : ws.filter((w) => w.ax != null && /^(el|la|los|las) /i.test(String(w.es || ""))).length;
    return { ...g, n, ok: n >= g.need };
  });
}
// Z-138 počet dostupných her a hvězdy v budově, hráno dnes
function gStats(bid) {
  const rec = A.S.gRec || {},
    list = gAvail(bid).filter((g) => g.ok);
  return {
    n: list.length,
    s: list.reduce((a, g) => a + ((rec[g.id + ":" + bid] || {}).s || 0), 0),
    max: list.length * 3,
  };
}
const gPlayed = (bid) => ((A.S.gDay || {})[bid] || "") === CLOCK.today();
// budovy, kde je dnes co hrát (odznak 🎮 na mapě)
const gBadge = (bid) => {
  try {
    // Z-168 c: odznak jen tam, kde je opravdu co hrát (aspoň jedna hra má dost naučených slov)
    return !gPlayed(bid) && gStats(bid).n > 0 && gAvail(bid).some((g) => g.ok);
  } catch (e) {
    return false;
  }
};
function gamesMenu(bid, dev = false) {
  const list = gAvail(bid, dev),
    rec = A.S.gRec || {};
  openModal(
    `<h2>🎮 ${bi({ en: "Games", es: "Juegos", cs: "Hry" })} <small>${esc(GB[bid].e + " " + GB[bid].cs)}</small></h2><p class="pokyn">Krátké hry se slovy, která už z této budovy znáš. Nedávají mince, ale počítají se do úkolu dne a do opakování.</p>
 <div class="glist">${list
   .map((g) => {
     const r = rec[g.id + ":" + bid];
     return `<button class="gitem" data-g="${g.id}" ${g.ok ? "" : "disabled"}><span class="ge">${g.e}</span><span><b>${esc(g.en)}</b><small>${esc(g.cs)}${g.ok ? "" : ` · potřebuješ víc naučených slov (${g.n}/${g.need})`}</small></span>${r ? `<span class="gr">${"⭐".repeat(r.s || 0)}</span>` : ""}</button>`;
   })
   .join("")}</div>
 <button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) =>
      b.querySelectorAll("[data-g]").forEach(
        (x) =>
          (x.onclick = () => {
            closeModal();
            gStart(x.dataset.g, bid, dev);
          }),
      ),
  );
}
function gStart(id, bid, dev, wsX, onEnd, nItems) {
  const ws = wsX || gWords(bid, dev);
  if (bid && GB[bid]) (A.S.gDay || (A.S.gDay = {}))[bid] = CLOCK.today(); // Z-138
  GM = { id, bid, dev, t0: CLOCK.now(), err: 0, ok: 0, onEnd };
  if (id === "pexeso") {
    const pool = ws
      .filter(gPic)
      .map((w) => ({ cs: w.cs, a: w.a, pic: { ...w.pic, en: w.pic.key } }));
    return pexStart(pool, { bid, dev });
  }
  // Z-114 v jedné hře nikdy dvě zaměnitelná slova (pickWords to hlídá, vývojářský výběr taky)
  const pick = (n, arr) => (dev ? noConf(shuffle(arr.slice())).slice(0, n) : pickWords(n, arr));
  if (id === "listen") {
    const pics = ws.filter(gPic);
    GM.items = pick(8, pics).map((w) => ({
      w,
      opts: listenOpts(w, pics),
    }));
  }
  if (id === "spell")
    GM.items = (nItems ? ws.filter(spellable).slice(0, nItems) : pick(6, ws.filter(spellable))).map(
      (w) => ({ w, s: spellable(w) }),
    ); // Z-172 krmení po pauze: daná slova v pořadí
  if (id === "find") {
    const f =
      bid === "house"
        ? ws.filter((w) => w.room != null && w.ax != null)
        : ws.filter((w) => w.ax != null && /^(el|la|los|las) /i.test(String(w.es || "")));
    GM.items = pick(6, f).map((w) => ({ w }));
  }
  if (id === "clock")
    GM.items = shuffle(
      [...Array(12)].flatMap((_, h) => [
        [h + 1, 0],
        [h + 1, 30],
      ]),
    ).slice(0, 5);
  if (id === "snake") GM.pool = ws.filter(gPic);
  if (id === "catch") {
    GM.pool = ws.filter(gPic);
    GM.score = 0;
    GM.end = CLOCK.now() + (wsX ? 30000 : 60000);
  }
  GM.k = 0;
  view = "game";
  render();
}
// Z-67 radost: jiskřičky z prvku, zvuk správné odpovědi
function sparkle(el) {
  if (!el) return;
  const r = el.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  for (let k = 0; k < 10; k++) {
    const s = document.createElement("i");
    s.className = "spark";
    const a = (k / 10) * Math.PI * 2,
      d = 40 + Math.random() * 40;
    s.style.cssText = `left:${cx}px;top:${cy}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;background:${["#F2D675", "#F59E0B", "#4cc26a", "#fff"][k % 4]}`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}
const gRes = (w, ok, el) => {
  if (ok) {
    SND.correct("match");
    if (el) sparkle(el);
  }
  if (!gDev()) SR.res(w.cs, w.a, ok, w.emo);
};
function gEnd(stars, detail, score) {
  if (GM && GM.onEnd) {
    const cb = GM.onEnd;
    // 17. 12. (Jakub): hra spuštěná z truhly (výběr her) se taky počítá do úkolu „Zahraj si minihru“
    if (!GM.dev) {
      dailyMark("pexeso");
      save();
    }
    GM = null;
    SND.play("win");
    return cb(stars);
  }
  const g = GAMES.find((x) => x.id === GM.id),
    key = GM.id + ":" + GM.bid,
    secs = Math.round((CLOCK.now() - GM.t0) / 1000),
    rec = A.S.gRec || (A.S.gRec = {}),
    old = rec[key];
  let best = false;
  if (!GM.dev) {
    if (
      !old ||
      stars > old.s ||
      (stars === old.s && (score != null ? score > (old.sc || 0) : secs < (old.t || 1e9)))
    ) {
      rec[key] = { s: stars, t: secs, sc: score };
      best = !!old || true;
    }
    dailyMark("pexeso");
    save();
  }
  const bid = GM.bid,
    id = GM.id,
    dev = GM.dev;
  GM = null;
  view =
    bid === "me"
      ? "me"
      : bid === "pet"
        ? "petv"
        : bid === "house"
          ? "house"
          : bid === "shop"
            ? "shopb"
            : bid;
  render();
  SND.play("win");
  const conf = Array.from({ length: 36 }, (_, k) => {
    const a = Math.random() * Math.PI * 2,
      d = 90 + Math.random() * 150;
    return `<i class="cf" style="--x:${(Math.cos(a) * d) | 0}px;--y:${(Math.sin(a) * d - 40) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg;background:${["#F2D675", "#F59E0B", "#4cc26a", "#2E6B4F", "#ff5c8a"][k % 5]};animation-delay:${(Math.random() * 0.2).toFixed(2)}s"></i>`;
  }).join("");
  openModal(
    `<div class="gend"><div class="gconf">${conf}</div><div class="gstars">${[0, 1, 2].map((k) => `<span class="gst${k < stars ? " on" : ""}" style="animation-delay:${0.15 + k * 0.25}s">${k < stars ? "⭐" : "☆"}</span>`).join("")}</div><h2>${esc(g.e + " " + g.en)}</h2><p>${detail} · ${secs} s</p>${best && old ? `<p><b>🏆 Nový rekord!</b></p>` : ""}${dev ? `<p class="small">Dev režim: nepočítá se.</p>` : ""}
 <div class="row2"><button class="btn ghost" data-close>Zpět</button><button class="btn" id="gagain">🔁 Znovu</button></div></div>`,
    (b) =>
      (b.querySelector("#gagain").onclick = () => {
        closeModal();
        gStart(id, bid, dev);
      }),
  );
}
