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
  if (LFS !== "market" && MK_AUTO !== CLOCK.today() + i && tOpen("market", i) && !tDone("market", i) && !lockCard("market")) {
    LFS = "market";
    MK_AUTO = CLOCK.today() + i;
  }
  body().innerHTML = `${bhead("market", Lg === "es" ? "El mercado" : "The market", "Trh")}${isPort() ? `<div class="bscene mk mkp" style="--ar:${1080 / 1910}"><div class="mkin"><img class="bldhead" src="img/scenes/market-port.webp?v=${SCENE_V}" alt=""><div class="mklife"></div></div>${slab("market", "market")}</div>` : `<div class="bscene mk mk2"><img class="bldhead" src="img/scenes/market.webp?v=${SCENE_V}" alt=""><div class="mklife land"></div>${slab("market", "market")}</div>`}${learnFS("market", Lg === "es" ? "El mercado" : "The market")}`;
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
    chat: { x: 0.7, y: 0.605, h: 0.1 },
    foun: { x: 0.5, y: 0.432, w: 0.2 },
    bfly: [{ x: 0.1, y: 0.55, a: 1 }],
  },
  land: {
    lanes: [], // na monitoru scéna nemá volnou cestu (stánky až dolů) – jen sousedky uprostřed
    chat: { x: 0.5, y: 0.71, h: 0.25 }, // 13. 12. (Jakub): větší, ať odpovídají stánkům
    foun: null,
    bfly: [
      { x: 0.06, y: 0.2, a: 1 },
      { x: 0.88, y: 0.27, a: 2 },
    ],
  },
};
const MKBW = `<path class="w1" d="M20 19C14 4 3 1 2 9c-1 6 6 10 18 11z"/><path class="w2" d="M20 21C11 21 5 27 8 33c3 4 9 0 12-11z"/><circle class="w3" cx="9" cy="10" r="2.4"/><circle class="w3" cx="12" cy="27" r="1.6"/>`;
const MKBF = `<svg viewBox="0 0 40 40"><g class="wl">${MKBW}</g><g class="wr">${MKBW}</g><rect class="bd" x="19" y="11" width="2" height="19" rx="1"/><path class="an" d="M20 12l-3-6M20 12l3-6"/></svg>`;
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
    // 13. 12.: motýli poletují u květin po stranách (kreslení v CSS, bez obrázku)
    (P_.bfly || [])
      .map((b, k) => `<i class="mkbf mkbf${b.a}" style="left:${b.x * 100}%;top:${b.y * 100}%;--dl:${-k * 3.7}s">${MKBF}</i>`)
      .join("");
  const busy = [0, 0];
  const walk = (who, lane, dir) => {
    if (view !== "market" || !document.body.contains(box) || document.hidden) return;
    const L_ = P_.lanes[lane],
      W = box.clientWidth,
      H = box.clientHeight,
      h = L_.h * H,
      w = h * who.ar,
      dur = ((W + w * 2) / ((2 * who.st * h) / who.f)) * 1000; // rychlost = 2 kroky (délka kroku st × výška) za jeden cyklus – nohy neklouzají
    const el = document.createElement("i");
    el.className = `mkw mk-${who.id}${dir < 0 ? " left" : ""}`;
    el.style.cssText = `height:${h}px;width:${w}px;top:${L_.y * H - h}px;--f:${who.f}s;z-index:${lane ? 1 : 2}`;
    box.appendChild(el);
    busy[lane] = 1;
    const x0 = dir > 0 ? -w : W,
      x1 = dir > 0 ? W : -w;
    const an = el.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], {
      duration: dur,
      easing: "linear",
    });
    an.onfinish = () => {
      el.remove();
      busy[lane] = 0;
      MKT.push(setTimeout(() => walk(who, lane, -dir), 4000 + Math.random() * 9000));
    };
  };
  if (P_.lanes.length) {
    MKT.push(setTimeout(() => walk(MKP[0], 0, 1), 600));
    MKT.push(setTimeout(() => walk(MKP[1], 1, -1), 3500));
  }
}
