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
// 7. 12. outfit ve scéně Já až po všech levelech těla (při učení vlasy, nohy… nesmí zakrývat čepice / kabát)
const meScene = (g, ward) =>
  `<image href="img/scenes/me-${g === "f" ? "girl" : "boy"}${typeof OUTFITS !== "undefined" && OUTFITS[g === "f" ? "girl" : "boy"].includes(P().outfit) && (TOPIC.body || []).every((_, i) => tDone("body", i)) ? "-" + P().outfit : ""}.webp?v=${SCENE_V}" width="300" height="400"/>${(
    ward || []
  )
    .map((k) => {
      const [x, y] = k === "hat" ? [34, 200] : [266, 200];
      return sticker(k, "", x, y, 52);
    })
    .join("")}`;
const petScene = (k) =>
  `<image href="img/scenes/pet-${k === "cat" ? "cat" : "dog"}.webp?v=${SCENE_V}" width="300" height="400"/>`;
const nounLevel = (tg) => tg.every((x) => /^(el|la|los|las) /i.test(String(x.es || "")));
// šatník: naučené (level Oblečení) a získané (truhla) oblečení jako kartičky
function wardrobe() {
  const p = P(),
    lk = p.look || {},
    out = [];
  if (tDone("body", 2))
    out.push(
      ["hat", "čepice"],
      ["glasses", "brýle"],
      ["t-shirt", "tričko"],
      ["shorts", "kraťasy"],
      ["shoes", "boty"],
    );
  if (lk.hat && !out.some((x) => x[0] === "cap")) out.push(["cap", "kšiltovka"]);
  if (lk.glasses && !out.some((x) => x[0] === "glasses")) out.push(["glasses", "brýle"]);
  if (lk.shirt && !out.some((x) => x[0] === "t-shirt")) out.push(["t-shirt", "tričko"]);
  if (lk.shoes && !out.some((x) => x[0] === "shoes")) out.push(["shoes", "boty"]);
  return out;
}
function renderMe() {
  const c = C(),
    p = P(),
    Lg = L(),
    i = tCur("body"),
    T = TOPIC.body[i];
  body().innerHTML = `${topHead(Lg === "es" ? "Yo" : "Me", `Já · ${p.name || ""}`)}${lvNav("body")}<div id="game"></div><div class="cards" id="minfo"></div>`;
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
    svg: () => meScene(p.g, T.wardrobe),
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
              en: "Great! Next: how you look.",
              es: "¡Genial! Ahora: tu aspecto.",
              cs: "Výborně! Dál: jak vypadáš.",
            },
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
              en: "Great! More levels soon.",
              es: "¡Genial! Pronto más niveles.",
              cs: "Výborně! Další levely brzy.",
            },
          ][i] || { en: "Great job!", es: "¡Muy bien!", cs: "Výborně!" },
        ),
        `<img src="img/map/${p.g === "f" ? "girl" : "boy"}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
      ),
  });
  const w = wardrobe();
  $("#minfo").innerHTML = w.length
    ? `<div class="ccard slim"><div><b>${cpic("t-shirt", "👕", "hico")} ${bi({ en: "Wardrobe", es: "Armario", cs: "Šatník" })}</b><div class="wardr">${w.map(([k, cs]) => `<div class="wi">${cpic(k, "👕", "wimg")}<b>${esc(k === "t-shirt" ? "T-shirt" : k)}</b><small>${esc(cs)}</small></div>`).join("")}</div></div></div>`
    : "";
}
