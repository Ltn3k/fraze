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
// Z-176 ward = kartičky vedle postavy [klíč, emoji, x, y] (oblečení, popis člověka, záda) – bodyWard(T.targets, p.g)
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
  body().innerHTML = `${topHead(Lg === "es" ? "Yo" : "Me", `Já · ${p.name || ""}`, ward)}${hubHTML("body", Lg === "es" ? "Yo" : "Me", meDressed(p.g, T.targets ? bodyWard(T.targets, p.g).filter((w) => cardSrc(w[0])) : null), "")}`;
  hubTour("me", [
    ["▶", "Učit se", "Další level o tobě: tělo, oblečení, jak vypadáš."],
    ["🎮", "Hry", "Krátké hry se slovy, která už znáš."],
    ...(ward
      ? [
          [
            cpic("t-shirt", "👕", "touric"),
            "Šatník",
            "Oblečení, které máš. Postavu v něm můžeš obléknout.",
          ],
        ]
      : []),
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
    svg: () => meScene(p.g, T.targets ? bodyWard(T.targets, p.g) : null),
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
// ── Z-198 a: šatník = oblékání postavy. P().outfit = { místo: id kusu }; staré hry měly řetězec "winter".
// Kus se obléká na pevné místo; stejné místo se prohodí, šaty (full) místo trička a kalhot,
// zimní sada (set) místo všeho kromě brýlí.
const WEAR_SLOT = {
  cap: "head",
  hat: "head",
  beanie: "head",
  sunhat: "head",
  "cap-red": "head",
  glasses: "eyes",
  "t-shirt": "top",
  "tshirt-stripes": "top",
  shirt: "top",
  jacket: "outer",
  coat: "outer",
  trousers: "bottom",
  jeans: "bottom",
  shorts: "bottom",
  skirt: "bottom",
  dress: "full",
  socks: "socks",
  shoes: "feet",
  winter: "set",
};
// střed místa ve scéně Já (viewBox 300 × 400) – sem jde zástupná kartička, dokud nejsou vrstvy img/wear/
const WEAR_AT = {
  head: [150, 26],
  eyes: [150, 62],
  top: [150, 168],
  outer: [104, 176],
  full: [150, 205],
  bottom: [150, 262],
  socks: [117, 342],
  feet: [114, 372],
};
// vrstvy, ke kterým už existuje obrázek img/wear/<boy|girl>-<id>.webp (průhledný, 600 × 800 přes celou scénu)
const WEAR_IMG = Object.keys(WEAR_SLOT) // 17. 12.: vrstvy pro všech 18 kusů (kluk i holka), Higgsfield
  .filter((k) => k !== "winter")
  .flatMap((k) => [`boy-${k}`, `girl-${k}`]);
const WEAR_WORD = {
  "t-shirt": ["T-shirt", "la camiseta"],
  trousers: ["trousers", "los pantalones"],
  shoes: ["shoes", "los zapatos"],
  socks: ["socks", "los calcetines"],
  jacket: ["jacket", "la chaqueta"],
  cap: ["cap", "la gorra"],
  dress: ["dress", "el vestido"],
  skirt: ["skirt", "la falda"],
  glasses: ["glasses", "las gafas"],
};
function outfitOf(p = P()) {
  const o = p.outfit;
  if (o && typeof o === "object") return o;
  return (p.outfit = o ? { set: o } : {});
}
const outfitSet = (p = P()) => outfitOf(p).set || ""; // celá sada snímků (zimní) – na mapě a na scéně Já
function outfitPut(id, p = P()) {
  const o = outfitOf(p),
    sl = WEAR_SLOT[id];
  if (!sl) return o;
  if (sl === "set") Object.keys(o).forEach((k) => k !== "eyes" && delete o[k]);
  else delete o.set;
  if (sl === "full") {
    delete o.top;
    delete o.bottom;
  }
  if (sl === "top" || sl === "bottom") delete o.full;
  o[sl] = id;
  return o;
}
function outfitOff(id, p = P()) {
  const o = outfitOf(p);
  Object.keys(o).forEach((k) => o[k] === id && delete o[k]);
  return o;
}
const wearing = (p = P()) => Object.values(outfitOf(p));
// postava v outfitu (úvodní obrazovka Já a šatník; v lekcích bez outfitu, ať štítky sedí)
function meDressed(g, ward, tap) {
  const o = outfitOf(),
    gg = g === "f" ? "girl" : "boy",
    base = o.set && OUTFITS[gg].includes(o.set) ? `-${o.set}` : "";
  const ord = ["socks", "feet", "bottom", "top", "full", "outer", "eyes", "head"];
  const lay = ord
    .filter((sl) => o[sl])
    .map((sl) => {
      const id = o[sl],
        a = tap ? ` data-wear="${id}" style="cursor:pointer"` : "";
      if (WEAR_IMG.includes(`${gg}-${id}`))
        return `<image href="img/wear/${gg}-${id}.webp?v=${SCENE_V}" width="300" height="400"/>`;
      const [x, y] = WEAR_AT[sl];
      return `<g${a} class="wph">${sticker(id, "👕", x, y, 40)}</g>`;
    })
    .join("");
  return `<image href="img/scenes/me-${gg}${base}.webp?v=${SCENE_V}" width="300" height="400"/>${lay}${(
    ward || []
  )
    .map(([k, emo, x, y]) => sticker(k, emo, x, y, 52))
    .join("")}`;
}
// Z-179 → Z-198 a: šatník jako okno – postava + mřížka kusů; přetáhnout (nebo vybrat a klepnout na postavu) = obléct
function wardrobeModal() {
  const p = P(),
    Lg = L(),
    w = wardrobe().filter(([k]) => WEAR_SLOT[k]);
  const nm = (k) => {
    const ww = WEAR_WORD[k],
      it = SHOPCLO.find((x) => x.id === k);
    return ww ? ww[Lg === "es" ? 1 : 0] : it ? it[Lg][0] : k;
  };
  let sel = null;
  const paint = (bd) => {
    const on = wearing();
    bd.querySelector(".wfig svg").innerHTML = meDressed(p.g, null, true);
    bd.querySelector(".wardr").innerHTML =
      w
        .filter(([k]) => !on.includes(k))
        .map(
          ([k, cs]) =>
            `<button type="button" class="wi${sel === k ? " sel" : ""}" data-w="${k}">${cpic(k === "winter" ? "coat" : k, "👕", "wimg")}<b>${esc(nm(k))}</b><small>${esc(cs)}</small></button>`,
        )
        .join("") || `<p class="small">Všechno máš na sobě.</p>`;
    bd.querySelector(".won").innerHTML = on
      .map(
        (k) =>
          `<button type="button" class="woff" data-off="${k}" aria-label="Svléknout: ${esc(nm(k))}">${cpic(k === "winter" ? "coat" : k, "👕", "wimg")}<span>✕</span></button>`,
      )
      .join("");
    bd.querySelector(".wfig").classList.toggle("tgt", !!sel);
    bind(bd);
  };
  const put = (bd, k) => {
    outfitPut(k);
    sel = null;
    save();
    paint(bd);
  };
  const bind = (bd) => {
    const fig = bd.querySelector(".wfig");
    bd.querySelectorAll(".won [data-off], .wfig [data-wear]").forEach(
      (x) =>
        (x.onclick = (e) => {
          e.stopPropagation();
          outfitOff(x.dataset.off || x.dataset.wear);
          save();
          paint(bd);
        }),
    );
    fig.onclick = () => sel && put(bd, sel);
    bd.querySelectorAll(".wardr .wi").forEach((b) => {
      b.ondragstart = () => false; // obrázek kartičky se nesmí táhnout nativně (zrušil by pointer události)
      b.onpointerdown = (e) => {
        e.preventDefault();
        const k = b.dataset.w,
          x0 = e.clientX,
          y0 = e.clientY;
        let gh = null;
        const mv = (ev) => {
          if (!gh && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
          if (!gh) {
            gh = b.querySelector(".wimg").cloneNode(true);
            gh.classList.add("wghost");
            document.body.appendChild(gh);
          }
          gh.style.left = ev.clientX + "px";
          gh.style.top = ev.clientY + "px";
        };
        const up = (ev) => {
          removeEventListener("pointermove", mv);
          removeEventListener("pointerup", up);
          if (!gh) {
            sel = sel === k ? null : k;
            return paint(bd);
          }
          gh.remove();
          const r = fig.getBoundingClientRect();
          if (
            ev.clientX > r.left &&
            ev.clientX < r.right &&
            ev.clientY > r.top &&
            ev.clientY < r.bottom
          )
            put(bd, k);
        };
        addEventListener("pointermove", mv);
        addEventListener("pointerup", up);
      };
    });
  };
  openModal(
    `<h2>${cpic("t-shirt", "👕", "hico")} ${bi({ en: "Wardrobe", es: "Armario", cs: "Šatník" })}</h2><p class="pokyn">Přetáhni oblečení na postavu (nebo ho vyber a klepni na postavu). Kus svlékneš klepnutím na ✕ pod postavou.</p><div class="wdress"><div class="wcol"><div class="wfig" role="button" aria-label="Postava"><svg viewBox="0 0 300 400"></svg></div><div class="won"></div></div><div class="wardr"></div></div><button class="btn ghost wide" data-close>Zavřít</button>`,
    (bd) => paint(bd),
  );
}
