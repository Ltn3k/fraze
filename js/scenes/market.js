// Trh: obrazovka trhu.

// ══ TRH / MARKET (Z-11) – ovoce a zelenina, barvy, čísla a ceny ══
function marketArt() {
  return `<g><ellipse cx="0" cy="18" rx="40" ry="9" fill="rgba(40,60,20,.25)"/><rect x="-34" y="-2" width="68" height="20" rx="2" fill="#b07a45" stroke="#7a5530" stroke-width="1.5"/>${[-26, -14, -2, 10, 22].map((x, k) => `<circle cx="${x + 4}" cy="-4" r="5" fill="${["#e0614f", "#ffd23f", "#7cc44a", "#ff9f0a", "#e0614f"][k]}"/>`).join("")}<rect x="-36" y="-38" width="3" height="40" fill="#7a5530"/><rect x="33" y="-38" width="3" height="40" fill="#7a5530"/><path d="M-40 -38 h80 v10 h-80z" fill="#e0614f"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<path d="M${-40 + k * 10} -28 q5 7 10 0" fill="${k % 2 ? "#fff" : "#e0614f"}"/>`).join("")}</g>`;
}
let MK_AUTO = ""; // trh se sám otevře do cvičení jen jednou za level a den (po „Zpět do scény“ zůstane scéna)
function renderMarket() {
  const Lg = L(),
    i = tCur("market"),
    T = TOPIC.market[i];
  // 13. 12. (Jakub): jako zoo a farma – scéna se štítkem levelu, cvičení na celé obrazovce bez obrázku trhu nahoře.
  // Nehotový level se při vstupu otevře rovnou (Z-142 f: učení nesmí být schované za štítkem).
  if (
    LFS !== "market" &&
    MK_AUTO !== CLOCK.today() + i &&
    tOpen("market", i) &&
    !tDone("market", i) &&
    !lockCard("market")
  ) {
    LFS = "market";
    MK_AUTO = CLOCK.today() + i;
  }
  body().innerHTML = `${bhead("market", Lg === "es" ? "El mercado" : "The market", "Trh")}${isPort() ? `<div class="bscene mk mkp" style="--ar:${1080 / 1910}"><div class="mkin"><img class="bldhead" src="img/scenes/market-port.webp?v=${SCENE_V}" alt=""><div class="mklife"></div></div>${mkBoard()}${slab("market", "market")}${upgBar("market")}</div>` : `<div class="bscene mk mk2"><img class="bldhead" src="img/scenes/market.webp?v=${SCENE_V}" alt=""><div class="mklife land"></div>${mkBoard()}${slab("market", "market")}${upgBar("market")}</div>`}${learnFS("market", Lg === "es" ? "El mercado" : "The market")}`;
  document.body.classList.toggle("lfs", LFS === "market");
  mkLife();
  const locked = lockCard("market"); // Z-155 zamčený level: zešedlá scéna s důvodem
  topicGame($("#game"), {
    locked,
    gb: "market",
    key: tKey("market", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 400, 300],
    xp: T.xp,
    targets: withLabel(T.targets),
    svg: () => zooSVG(i, "market"),
    onDone: () =>
      topicDone(
        "market",
        i,
        `${ui("level")} ${i + 1} ✓`,
        i === 0
          ? bi({
              en: "The market needs goods – build a farm after chapter 3!",
              es: "El mercado necesita productos: ¡construye una granja tras el capítulo 3!",
              cs: "Trh potřebuje zboží – po kapitole 3 postav farmu!",
            })
          : bi({ en: "Great shopping!", es: "¡Buenas compras!", cs: "Výborně!" }),
        `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="62" font-size="60" text-anchor="middle">🧺</text></svg>`,
      ),
  });
}

// 13. 12. (Jakub): živý trh – lidé procházejí po cestě dole (babička se psem, farmář s bednou jablek), dvě sousedky si povídají,
// kašna se třpytí. Postavy: img/market/*.webp, 6 snímků v řadě; chůze = plynulý posun + krokový cyklus (rychlost sladěná s krokem).
let MKT = [];
const MKW = {
  // y = čára nohou (podíl výšky scény), h = výška postavy (podíl výšky scény); u postav st = délka kroku (× výška), f = délka cyklu 6 snímků (s)
  port: {
    lanes: [
      { y: 0.835, h: 0.105 },
      { y: 0.765, h: 0.095 },
    ],
    chat: { x: 0.5, y: 0.375, h: 0.1 }, // 13. 12. (Jakub): nad kašnou jako na počítači
    foun: { x: 0.5, y: 0.432, w: 0.2 },
    // motýl z mapy občas přeletí (cesty v podílech scény), mazlíček hráče sedí u lavičky
    bfly: [
      [
        [-0.08, 0.3],
        [1.08, 0.16],
      ],
      [
        [1.08, 0.62],
        [-0.08, 0.5],
      ],
    ],
    // zvířata (pes, kočka, králík) – místa nohou; při každém otevření náhodné zvíře i místo
    spots: [
      [0.31, 0.5],
      [0.24, 0.64],
      [0.74, 0.64],
      [0.7, 0.58],
      [0.12, 0.33],
    ],
    ah: 0.075,
  },
  land: {
    lanes: [], // na monitoru scéna nemá volnou cestu (stánky až dolů) – jen sousedky uprostřed
    chat: { x: 0.5, y: 0.71, h: 0.25 }, // 13. 12. (Jakub): větší, ať odpovídají stánkům
    foun: null,
    bfly: [
      [
        [-0.05, 0.32],
        [0.45, 0.12],
      ],
      [
        [1.05, 0.2],
        [0.55, 0.08],
      ],
      [
        [-0.05, 0.62],
        [0.35, 0.42],
      ],
      [
        [1.05, 0.48],
        [0.62, 0.36],
      ],
    ],
    spots: [
      [0.955, 0.62],
      [0.06, 0.47],
      [0.42, 0.83],
      [0.6, 0.73],
      [0.86, 0.31],
    ], // vlevo nahoře je tabule zakázek
    ah: 0.14,
  },
};
const MKP = [
  { id: "granny", ar: 250 / 256, st: 0.3, f: 1 },
  { id: "porter", ar: 162 / 256, st: 0.36, f: 0.78 },
];
function mkLife() {
  MKT.forEach(clearTimeout);
  MKT = [];
  const box = document.querySelector("#cityBody .mklife");
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const P_ = MKW[box.classList.contains("land") ? "land" : "port"];
  box.innerHTML =
    `<i class="mkchat" style="left:${P_.chat.x * 100}%;top:${P_.chat.y * 100}%;--h:${P_.chat.h}"></i>` +
    (P_.foun
      ? `<i class="mkfoun" style="left:${P_.foun.x * 100}%;top:${P_.foun.y * 100}%;--w:${P_.foun.w}">${[0, 1, 2, 3, 4, 5].map((k) => `<b style="--k:${k}"></b>`).join("")}</i>`
      : "") +
    "";
  mkAnimal(box, P_);
  // 13. 12. (Jakub): motýl z mapy (img/map/anim-butterfly.webp) občas přeletí scénou, vlnitě
  const fly = () => {
    if (view !== "market" || !box.isConnected) return;
    if (!document.hidden && (P_.bfly || []).length) {
      const [[x0, y0], [x1, y1]] = pick(P_.bfly),
        W = box.clientWidth,
        H = box.clientHeight,
        el = document.createElement("i");
      el.className = `mkfly${x1 < x0 ? " left" : ""}`;
      el.innerHTML = "<b></b>";
      box.appendChild(el);
      const kf = [...Array(25)].map((_, i) => {
        const f = i / 24;
        return {
          transform: `translate(${(x0 + (x1 - x0) * f) * W}px,${(y0 + (y1 - y0) * f) * H + Math.sin(f * Math.PI * 6) * 16}px)`,
        };
      });
      el.animate(kf, { duration: 7000 + Math.random() * 3000, easing: "linear" }).onfinish = () =>
        el.remove();
    }
    MKT.push(setTimeout(fly, 12000 + Math.random() * 18000));
  };
  MKT.push(setTimeout(fly, 2500));
  // 14. 12. (Jakub): chodci jen občas (jednou za 20–30 s), vždy jen jeden; projde celou scénou jedním směrem,
  // příště se vrací zrcadlově opačně (žádná chůze pozpátku ani mizení uprostřed)
  const dirs = {};
  const walk = () => {
    if (view !== "market" || !document.body.contains(box)) return;
    const next = () => MKT.push(setTimeout(walk, 20000 + Math.random() * 10000));
    if (document.hidden) return next();
    const who = pick(MKP),
      lane = Math.floor(Math.random() * P_.lanes.length),
      dir = (dirs[who.id] = -(dirs[who.id] || (Math.random() < 0.5 ? 1 : -1))),
      L_ = P_.lanes[lane],
      W = box.clientWidth,
      H = box.clientHeight,
      h = L_.h * H,
      w = h * who.ar,
      dur = ((W + w * 2) / ((2 * who.st * h) / who.f)) * 1000; // rychlost = 2 kroky (délka kroku st × výška) za jeden cyklus – nohy neklouzají
    const el = document.createElement("i");
    el.className = `mkw mk-${who.id}${dir < 0 ? " left" : ""}`;
    el.innerHTML = "<b></b>";
    el.style.cssText = `height:${h}px;width:${w}px;top:${L_.y * H - h}px;--f:${who.f}s;z-index:${lane ? 1 : 2}`;
    box.appendChild(el);
    const x0 = dir > 0 ? -w : W,
      x1 = dir > 0 ? W : -w;
    el.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], {
      duration: dur,
      easing: "linear",
    }).onfinish = () => {
      el.remove();
      next();
    };
  };
  if (P_.lanes.length) MKT.push(setTimeout(walk, 3000));
}

// 13. 12. (Jakub): zvíře na trhu – při každém otevření náhodně pes, kočka nebo králík na jednom z míst (P_.spots).
// Sedí a dělá klidové pohyby, po chvíli odejde k okraji a za čas přijde jiné zvíře na jiné místo.
// Pásy img/market/<zvíře>-walk.webp a -idle.webp, 6 snímků v buňce cw × 256 (nohy dole na stejné lince).
const MKA = {
  dog: {
    cw: 281,
    k: 1,
    step: 0.62,
    f: 0.6,
    sit: [0, 1, 2],
    acts: [
      [3, 3, 2],
      [4, 4, 4, 2],
      [5, 5, 5, 2],
      [3, 2, 3, 2],
    ],
    up: [2, 1, 0],
  },
  cat: {
    cw: 252,
    k: 0.95,
    step: 0.5,
    f: 0.7,
    sit: [0, 1, 2],
    acts: [
      [3, 3, 2],
      [4, 4, 4, 2],
      [5, 5, 5, 5, 2],
    ],
    up: [2, 1, 0],
  },
  rabbit: {
    cw: 221,
    k: 0.78,
    step: 0.75,
    f: 0.55,
    sit: [0],
    acts: [
      [1, 0, 1, 0],
      [2, 2, 0],
      [3, 3, 0],
      [4, 4, 4, 0],
      [5, 5, 5, 0],
    ],
    up: [0],
  },
};
let MKA_LAST = null;
function mkAnimal(box, P_) {
  if (!P_.spots || !P_.spots.length) return;
  const W = box.clientWidth,
    H = box.clientHeight;
  const others = (a) => Object.keys(MKA).filter((k) => k !== a);
  const one = (first) => {
    if (view !== "market" || !box.isConnected) return;
    const kind = first ? pick(Object.keys(MKA)) : pick(others(MKA_LAST)),
      A_ = MKA[kind],
      spot = window.MKSPOT != null ? P_.spots[window.MKSPOT] : pick(P_.spots);
    MKA_LAST = kind;
    const sc = 0.75 + 0.35 * spot[1], // dál nahoře = menší
      h = P_.ah * H * A_.k * sc,
      w = (h * A_.cw) / 256,
      X = spot[0] * W,
      Y = spot[1] * H;
    const el = document.createElement("i");
    el.className = "mkani";
    el.innerHTML = "<b></b>";
    const b = el.firstChild;
    el.style.cssText = `width:${w}px;height:${h}px;left:${X - w / 2}px;top:${Y - h}px`;
    const left = X > W / 2; // zprava přijde a doprava odejde
    const sheet = (nm) => {
      b.style.backgroundImage = `url(img/market/${kind}-${nm}.webp?v=${VER})`;
      b.style.backgroundSize = `${w * 6}px ${h}px`;
    };
    const frame = (f) => {
      b.style.animation = "none";
      b.style.backgroundPosition = `${-f * w}px 0`;
    };
    box.appendChild(el);
    const T = (ms, fn) => MKT.push(setTimeout(() => box.isConnected && fn(), ms));
    const seq = (fs, done, ms = 420) => {
      let k = 0;
      const nx = () => (k < fs.length ? (frame(fs[k++]), T(ms, nx)) : done());
      nx();
    };
    // chůze: plynulý posun + cyklus 6 snímků, rychlost sladěná s krokem (nohy neklouzají)
    const walk = (x0, x1, done) => {
      sheet("walk");
      el.classList.toggle("left", x1 < x0);
      b.style.backgroundPosition = "0 0";
      b.style.animation = `mkstep ${A_.f}s steps(6) infinite`;
      const dur = (Math.abs(x1 - x0) / ((A_.step * h) / A_.f)) * 1000;
      el.animate(
        [{ transform: `translateX(${x0 - X}px)` }, { transform: `translateX(${x1 - X}px)` }],
        { duration: dur, easing: "linear", fill: "forwards" },
      ).onfinish = done;
    };
    let acts = 3 + Math.floor(Math.random() * 4);
    const idle = () => {
      if (acts-- <= 0) return leave();
      T(2200 + Math.random() * 3500, () => seq(pick(A_.acts), idle));
    };
    const sitDown = () => {
      el.classList.remove("left");
      el.getAnimations().forEach((a) => a.cancel());
      sheet("idle");
      seq(A_.sit, idle, 380);
    };
    const leave = () =>
      seq(
        A_.up,
        () => {
          const edge = left ? W + w : -w;
          walk(X, edge, () => {
            el.remove();
            T(6000 + Math.random() * 12000, () => one(false));
          });
        },
        360,
      );
    if (first) {
      sheet("idle");
      frame(A_.sit[A_.sit.length - 1]);
      T(900, idle);
    } else walk(left ? W + w : -w, X, sitDown);
  };
  one(true);
}

// 13. 12. (Jakub): tabule zakázek přímo ve scéně trhu (na počítači vlevo nahoře v trávě, na telefonu dole) –
// co kdo chce, kolik za to, tlačítko Splnit (fulfil z js/orders.js). Bez zakázek se tabule nekreslí.
// Z-180 e: pod zakázkami sklad (čipy položek); na telefonu na rozkliknutí („🧺 Sklad · 24 ▾“)
let MK_INV = false;
function mkBoard() {
  if (typeof ordersFor !== "function") return "";
  const os = ordersFor("market"),
    it = invList(),
    tot = it.reduce((s, x) => s + x.n, 0);
  if (!os.length && !tot) return "";
  const port = isPort(),
    chips = `<div class="invrow mkinv">${it.map(invChip).join("") || "<small>prázdný</small>"}</div>`,
    inv = port
      ? `<button class="mkinvt" data-mkinv type="button" aria-expanded="${MK_INV}">🧺 Sklad · ${tot} ${MK_INV ? "▴" : "▾"}</button>${MK_INV ? chips : ""}`
      : `<div class="mkinvh">🧺 Sklad · ${tot}</div>${chips}`;
  return `<div class="mkord${MK_INV ? " invopen" : ""}">${os.length ? `<div class="mkoh"><b>📋 Zakázky</b></div>` : ""}${os
    .map(
      (o) =>
        `<div class="mkor">${cpic(o.g.en, o.g.e, "mkopic")}<div class="mkot"><b>${o.n}× ${esc(o.g.cs)}</b><small>${ordTxt(o)} · <span class="nw">+${ordPay(o)} 🪙 +1 ⭐</span></small>${ordTime(o)}</div><button class="btn ${ordCan(o) ? "gold" : "ghost off"} sm" data-mkord="${o.id}" type="button"${ordCan(o) ? "" : ` title="Na skladě nic není – sklízej farmu"`}>${ordBtn(o)}</button></div>`,
    )
    .join("")}${inv}</div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-mkord]");
  if (b) fulfil(b.dataset.mkord);
  if (e.target.closest && e.target.closest("[data-mkinv]")) {
    MK_INV = !MK_INV;
    render();
  }
});
