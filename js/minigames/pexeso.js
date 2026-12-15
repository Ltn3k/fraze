// Pexeso (Z-43): obrázek ↔ slovo, 6/8/12 dvojic.

// ══ Z-43 Pexeso: obrázek ↔ slovo, 6/8/12 dvojic ══
// Z-115 pexeso jen ze slov, která hráč už má hotová: startovní skupiny, dokončené levely hlavní budovy
// a dokončené levely budov (nikdy z celého slovníku ani z rozdělaného levelu)
function pexPool() {
  const seen = new Set(),
    out = [],
    Lg = L(),
    c = C();
  const add = (w) => {
    if (!w.a || !w.a[0]) return;
    // bez jednoznačného obrázku: dvojice cizí slovo ↔ české slovo (Z-51, 5. 12.)
    const pc = wordPic(w) || (w.cs ? { txt: w.cs, key: w.a[0] } : null);
    if (!pc) return;
    const k = SR.key(w.a[0]);
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ cs: w.cs, a: w.a, pic: pc });
  };
  STARTER.forEach((g) => {
    if (stDone()[g.id])
      g.w.forEach((r) => add({ cs: r[2], a: [Lg === "es" ? r[1] : r[0]], p: r[3] }));
  });
  LV.slice(0, Math.max(0, (c.lv || 1) - 1)).forEach((l) =>
    l.w.forEach(
      (it) => it.t !== "s" && add({ cs: tx(it, "cs"), a: [].concat(tx(it, Lg)), p: it.pic }),
    ),
  );
  Object.keys(TOPIC).forEach((k) =>
    (TOPIC[k] || []).forEach((T, i) => {
      if (!tDone(k, i) || typeof T.targets === "function" || !T.targets) return;
      T.targets.forEach((t) => add({ cs: t.cs, a: String(t[Lg] || "").split("|"), p: tEmo(t) }));
    }),
  );
  return out;
}
let PX = null;
let PXPOOL = null,
  PXMETA = null;
function pexStart(pool0, meta) {
  const pool = pool0 || pexPool();
  PXPOOL = pool;
  PXMETA = meta || null;
  if (pool.length < 6)
    return A.toast(
      "Na pexeso potřebuješ aspoň 6 naučených slov. Dokonči pár levelů v zoo nebo na farmě.",
    );
  const rec = A.S.pexRec || {};
  openModal(
    `<h2>🃏 Pexeso</h2><p>Najdi dvojice: obrázek nebo české slovo a ${L() === "es" ? "španělské" : "anglické"} slovo. Slabá slova mají přednost.</p>
 <div class="pxsz">${[6, 8, 12].map((n) => `<button class="btn${pool.length < n ? " ghost" : ""}" data-px="${n}" ${pool.length < n ? "disabled" : ""}>${n} dvojic${rec[n] ? `<small>rekord ${rec[n]} s</small>` : ""}</button>`).join("")}</div>
 <label class="pxkid"><input type="checkbox" id="pxk"${A.S.pexKid ? " checked" : ""}> Pro nejmenší: obrázek ↔ obrázek (slovo se ukáže po otočení)</label><button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) =>
      b.querySelectorAll("[data-px]").forEach(
        (x) =>
          (x.onclick = () => {
            A.S.pexKid = b.querySelector("#pxk").checked;
            save();
            closeModal();
            pexGame(+x.dataset.px, A.S.pexKid);
          }),
      ),
  );
}
function pexGame(n, kid) {
  const pool = PXPOOL || pexPool(),
    ws = PXMETA && PXMETA.dev ? noConf(shuffle(pool.slice())).slice(0, n) : pickWords(n, pool);
  n = ws.length;
  const cards = shuffle(
    ws.flatMap((w, i) => [
      { p: i, pic: 1 },
      { p: i, pic: kid ? 1 : 0 },
    ]),
  );
  PX = {
    n,
    kid,
    ws,
    cards,
    open: [],
    found: new Set(),
    seen: new Set(),
    bad: new Set(),
    moves: 0,
    t0: CLOCK.now(),
    lock: false,
  };
  view = "pexeso";
  render();
}
function renderPexeso() {
  const P_ = PX,
    Lg = L();
  if (!P_) {
    view = "map";
    return renderMap();
  }
  const face = (c, i) => {
    const w = P_.ws[c.p],
      up = P_.open.includes(i) || P_.found.has(c.p);
    const inner = c.pic
      ? `${
          w.pic.txt
            ? `<small class="pxlab">česky</small><b class="pxcs" style="--n:${Math.max(
                4,
                ...String(w.pic.txt)
                  .split(" ")
                  .map((x) => x.length),
              )}">${esc(w.pic.txt)}</b>`
            : w.pic.num != null || w.pic.clock
              ? picHTML(w.pic, "pxnum") /* 8. 12. čísla a hodiny kreslené v kódu */
              : w.pic.color
                ? swatch(w.pic.color, "pxsw")
                : w.pic.src
                  ? `<img src="${w.pic.src}" alt="" loading="lazy">`
                  : `<span class="pe${/^\d+$/.test(w.pic.e) ? " pnum" : ""}">${w.pic.e}</span>`
        }${P_.kid && up ? `<i>${esc(w.a[0])}</i>` : ""}`
      : `<b style="--n:${Math.max(
          4,
          Math.max(
            ...String(w.a[0])
              .split(" ")
              .map((x) => x.length),
          ),
        )}">${esc(w.a[0])}</b>`;
    return `<button class="pxc${c.pic && w.pic.txt ? " cz" : ""}${up ? " up" : ""}${P_.found.has(c.p) ? " ok" : ""}${P_.pop === c.p ? " pop" : ""}" data-pc="${i}" aria-label="Karta"><span class="bk"></span><span class="fr">${inner}</span></button>`;
  };
  const cols = P_.cards.length > 24 ? 5 : P_.cards.length > 12 ? 4 : 3; // Z-136 15 dvojic = 5 sloupců (karty ≥ 56 px)
  body().innerHTML = `${topHead("🃏 Pexeso", `${P_.found.size}/${P_.n} dvojic · tahy ${P_.moves}`)}<div class="pxg c${cols}" style="--cols:${cols}">${P_.cards.map(face).join("")}</div>`;
  body()
    .querySelectorAll("[data-pc]")
    .forEach((b) => (b.onclick = () => pexFlip(+b.dataset.pc)));
  body().querySelectorAll(".pxc.pop").forEach(sparkle);
}
function pexFlip(i) {
  const P_ = PX;
  if (!P_ || P_.lock) return;
  const c = P_.cards[i];
  if (P_.found.has(c.p) || P_.open.includes(i)) return;
  SND.play("flip");
  P_.open.push(i);
  const w = P_.ws[c.p];
  if (!c.pic || P_.kid) A.say && A.say(w.a[0]);
  if (P_.open.length < 2) {
    renderPexeso();
    return;
  }
  P_.moves++;
  const [a, b] = P_.open.map((k) => P_.cards[k]);
  renderPexeso();
  if (a.p === b.p) {
    P_.found.add(a.p);
    P_.open = [];
    P_.pop = a.p;
    SND.correct("match");
    setTimeout(() => {
      if (PX === P_) {
        P_.pop = null;
      }
    }, 700);
    const ww = P_.ws[a.p];
    if (!(PXMETA && PXMETA.dev)) SR.res(ww.cs, ww.a, !P_.bad.has(a.p));
    if (P_.found.size === P_.n) return setTimeout(pexEnd, 500);
    renderPexeso();
    return;
  }
  // omyl: karta, jejíž dvojici už hráč viděl → slabé slovo
  [i, P_.open[0]].forEach((k) => {
    const c2 = P_.cards[k],
      partner = P_.cards.findIndex((x, j) => j !== k && x.p === c2.p);
    if (P_.seen.has(partner) && !P_.bad.has(c2.p)) {
      P_.bad.add(c2.p);
      const ww = P_.ws[c2.p];
      if (!(PXMETA && PXMETA.dev)) SR.res(ww.cs, ww.a, false);
    }
  });
  P_.open.forEach((k) => P_.seen.add(k));
  P_.lock = true;
  setTimeout(() => {
    P_.open = [];
    P_.lock = false;
    renderPexeso();
  }, 900);
}
function pexEnd() {
  const P_ = PX,
    s = Math.round((CLOCK.now() - P_.t0) / 1000),
    r = P_.moves / P_.n,
    stars = r <= 1.6 ? 3 : r <= 2.3 ? 2 : 1;
  if (PXMETA && PXMETA.onEnd) {
    const cb = PXMETA.onEnd;
    PX = null;
    PXMETA = null;
    SND.play("win");
    return cb(stars);
  }
  if (PXMETA) {
    GM = { id: "pexeso", bid: PXMETA.bid, dev: PXMETA.dev, t0: P_.t0 };
    PX = null;
    PXMETA = null;
    return gEnd(stars, `${P_.n} dvojic · ${P_.moves} tahů`);
  }
  const rec = A.S.pexRec || (A.S.pexRec = {}),
    best = !rec[P_.n] || s < rec[P_.n];
  if (best) rec[P_.n] = s;
  dailyMark("pexeso");
  save();
  const n = P_.n;
  PX = null;
  view = "map";
  render();
  party(
    bi({ en: "WELL DONE", es: "¡MUY BIEN!", cs: "HOTOVO" }),
    "⭐".repeat(stars),
    `${n} dvojic · ${s} s · ${Math.round(r * n)} tahů${best ? " · 🏆 nový rekord!" : ""}`,
    A.CRIT[2],
    3200,
  );
}
