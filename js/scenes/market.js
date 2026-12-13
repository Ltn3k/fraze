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
  body().innerHTML = `${bhead("market", Lg === "es" ? "El mercado" : "The market", "Trh")}<div class="bscene mk mk2"><img class="bldhead" src="img/scenes/market.webp?v=${SCENE_V}" alt="">${slab("market", "market")}</div>${learnFS("market", Lg === "es" ? "El mercado" : "The market")}`;
  document.body.classList.toggle("lfs", LFS === "market");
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
