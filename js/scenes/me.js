// Postava (Já): výběr postavy, šatník, obrazovka postavy.

// ── akce ve městě ──
function chooseAvatar() {
  const ans =
    L() === "es"
      ? {
          m: ["el niño", "soy un niño", "el chico", "el hombre", "soy un hombre"],
          f: ["la niña", "soy una niña", "la chica", "la mujer", "soy una mujer"],
        }
      : {
          m: ["boy", "I am a boy", "I'm a boy", "man", "I am a man", "I'm a man"],
          f: ["girl", "I am a girl", "I'm a girl", "woman", "I am a woman", "I'm a woman"],
        };
  askWord({
    title: bi({ en: "Boy or girl?", es: "¿Niño o niña?", cs: "Kluk, nebo holka?" }),
    // 6. 12. (Jakub): větší obrázky s popisky, ať je hned jasné, co se po hráči chce
    top: `<div class="petpick avpick"><figure><img src="img/map/boy.webp" alt="boy"><figcaption>kluk</figcaption></figure><figure><img src="img/map/girl.webp" alt="girl"><figcaption>holka</figcaption></figure></div><p class="avlead">Představ se: napiš <b>${L() === "es" ? "španělsky" : "anglicky"}</b>, jestli jsi kluk, nebo holka.</p>`,
    cs: "kluk / holka", // Z-158 stejná slova jako startovní („kluk“, „holka“)
    noPokyn: true, // 7. 12. (beta): pokyn jen jednou (věta pod obrázky), ne ještě „Napiš anglicky“
    srsOff: true,
    answers: ans.m.concat(ans.f),
    onOk: (r) => {
      P().g = ans.f.includes(r.a) ? "f" : "m";
      save();
      closeModal();
      render();
      party(
        bi({ en: "THIS IS YOU", es: "ESTE ERES TÚ", cs: "TOHLE JSI TY" }),
        esc(P().name),
        bi({ en: "Welcome home!", es: "¡Bienvenido a casa!", cs: "Vítej doma!" }),
        `<img src="img/map/${P().g === "f" ? "girl" : "boy"}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
        3000,
      ).then(() => storyModal(C().lv));
    },
  });
}
const partsOf = (a) => a.map(([en, cs, es, x, y, r]) => ({ en, cs, es, x, y, r }));
// Z-167 a: scéna Já je vždy lekce (tělo, vzhled, oblečení) → postava bez outfitu, štítky vlasů a trička musí sedět.
// Outfit je vidět na mapě a v šatníku (náhled „Takhle tě vidí ve městě“).
// Z-176 ward = kartičky vedle postavy [klíč, emoji, x, y] (oblečení, popis člověka, záda) – bodyWard(T.targets)
const meScene = (g, ward) =>
  `<image href="img/scenes/me-${g === "f" ? "girl" : "boy"}.webp?v=${SCENE_V}" width="300" height="400"/>${(
    ward || []
  )
    .map(([k, emo, x, y]) => sticker(k, emo, x, y, 52))
    .join("")}`;
// Z-165 koupené věci: obojek = jiná varianta scény, ostatní výřezy img/petfurn/ na pevných místech na podlaze
const petScene = (k) => {
  const own = C().own || {},
    kk = k === "cat" ? "cat" : "dog",
    pc = (C().pet || {}).col,
    col = pc && own[`collar-${pc}`] ? `-${pc}` : ""; // Z-167 c nasazená barva obojku
  return (
    `<image href="img/scenes/pet-${kk}${col}.webp?v=${SCENE_V}" width="300" height="400"/>` +
    petShop(kk)
      .filter((x) => x.at && own[x.id])
      .map(
        (x) =>
          `<image class="pfurn" href="img/petfurn/${x.id}.webp?v=${SCENE_V}" x="${x.at[0]}" y="${x.at[1]}" width="${x.at[2]}" height="${x.at[2]}"/>`,
      )
      .join("")
  );
};
const nounLevel = (tg) => tg.every((x) => /^(el|la|los|las) /i.test(String(x.es || "")));
// šatník: naučené (level Oblečení) a získané (truhla) oblečení jako kartičky
function wardrobe() {
  const p = P(),
    lk = p.look || {},
    out = [];
  // Z-176 oblečení je level 2 (dřív 3 – rozehrané hry s hotovým starým levelem 3 ho mají taky)
  if (tDone("body", 1) || tDone("body", 2))
    out.push(
      ["t-shirt", "tričko"],
      ["trousers", "kalhoty"],
      ["shoes", "boty"],
      ["socks", "ponožky"],
      ["jacket", "bunda"],
      ["cap", "čepice"],
      ["dress", "šaty (jedny)"],
      ["skirt", "sukně"],
    );
  if (lk.hat && !out.some((x) => x[0] === "cap")) out.push(["cap", "kšiltovka"]);
  if (lk.glasses && !out.some((x) => x[0] === "glasses")) out.push(["glasses", "brýle"]);
  if (lk.shirt && !out.some((x) => x[0] === "t-shirt")) out.push(["t-shirt", "tričko"]);
  if (lk.shoes && !out.some((x) => x[0] === "shoes")) out.push(["shoes", "boty"]);
  // Z-165 oblečení koupené v obchodě (oblékne se na postavu, až budou snímky – dnes jen Zimní oblečení)
  Object.keys(p.clo || {}).forEach((id) => {
    const it = SHOPCLO.find((x) => x.id === id);
    if (it && !out.some((x) => x[0] === id)) out.push([id, it.cs]);
  });
  return out;
}
function renderMe() {
  const c = C(),
    p = P(),
    Lg = L(),
    i = tCur("body"),
    T = TOPIC.body[i];
  hubAuto("body");
  // Z-179 a: úvodní obrazovka – postava, Level, ▶ Učit se; 14. 12. (Jakub): šatník jen jako ikona trička nahoře vedle 🎮 (ne čip dole)
  const ward = wardrobe().length
    ? `<button class="ib wide gbtn gold wardb" data-act="wardrobe" aria-label="Šatník" title="Šatník"><span class="wardi">👕</span></button>`
    : "";
  body().innerHTML = `${topHead(Lg === "es" ? "Yo" : "Me", `Já · ${p.name || ""}`, ward)}${hubHTML("body", Lg === "es" ? "Yo" : "Me", meScene(p.g, T.targets ? bodyWard(T.targets) : null), "")}`;
  hubTour("me", [
    ["🧍", "Tvoje postava", "Tady se učíš slova o sobě: tělo, oblečení, jak vypadáš a co děláš."],
    ["▶", "Učit se – Level", "Spustí další level. Hotové levely si můžeš kdykoli procvičit."],
    ["🎮", "Hry", "Krátké hry se slovy, která odsud už znáš."],
    ["👕", "Šatník", "Oblečení, které ses naučil nebo získal. Postavu v něm můžeš obléknout (objeví se po levelu Oblečení)."],
    ["?", "Nápověda", "Zvuk, mikrofon a jak se hra ovládá."],
  ]);
  const locked = lockCard("body"); // Z-155 zamčený level: zešedlá scéna s důvodem
  const tg = withLabel(typeof T.targets === "function" ? T.targets(p.g) : T.targets);
  topicGame($("#game"), {
    locked,
    gb: "me",
    key: tKey("body", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 300, 400],
    targets: tg,
    svg: () => meScene(p.g, T.targets ? bodyWard(T.targets) : null),
    tap: nounLevel(tg),
    parts: partsOf(BODYP),
    areas: p.g === "f" ? "me-girl" : "me-boy",
    onDone: () =>
      topicDone(
        "body",
        i,
        `${ui("level")} ${i + 1} ✓`,
        bi(
          [
            {
              en: "Great! Next: clothes.",
              es: "¡Genial! Ahora: la ropa.",
              cs: "Výborně! Dál: oblečení.",
            },
            {
              en: "Your clothes are in the wardrobe!",
              es: "¡Tu ropa está en el armario!",
              cs: "Oblečení máš v šatníku!",
            },
            {
              en: "Great! Next: more of your body.",
              es: "¡Genial! Ahora: más del cuerpo.",
              cs: "Výborně! Dál: detaily těla.",
            },
            {
              en: "Great! Now the quiz.",
              es: "¡Genial! Ahora las preguntas.",
              cs: "Výborně! Teď kvíz.",
            },
          ][i] || { en: "Great job!", es: "¡Muy bien!", cs: "Výborně!" },
        ),
        `<img src="img/map/${p.g === "f" ? "girl" : "boy"}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
      ),
  });
}
// Z-179 šatník jako okno z úvodní obrazovky postavy
function wardrobeModal() {
  const p = P(),
    Lg = L();
  const w = wardrobe();
  // Z-165 zimní oblečení: koupené se dá obléct a zase svléct (vrátit původní)
  const win = (p.clo || {}).winter,
    wearing = p.outfit === "winter",
    wbtn = win
      ? `${wearing ? `<div class="wprev"><img src="img/scenes/me-${p.g === "f" ? "girl" : "boy"}-winter.webp?v=${SCENE_V}" alt=""><small>Takhle tě uvidí ve městě</small></div>` : ""}<button class="btn sm ${wearing ? "ghost" : ""}" data-act="outfit-winter" type="button">${wearing ? "Svléct zimní oblečení" : "🧥 Obléct zimní oblečení"}</button>`
      : "";
  const nm = (k) => {
    const it = SHOPCLO.find((x) => x.id === k);
    return it ? it[Lg][0] : k === "t-shirt" ? "T-shirt" : k;
  };
  hubModal(
    `<h2>${cpic("t-shirt", "👕", "hico")} ${bi({ en: "Wardrobe", es: "Armario", cs: "Šatník" })}</h2><div class="wardr">${w.map(([k, cs]) => `<div class="wi">${cpic(k === "winter" ? "coat" : k, "👕", "wimg")}<b>${esc(nm(k))}</b><small>${esc(cs)}</small></div>`).join("")}</div>${wbtn}`,
  );
}
