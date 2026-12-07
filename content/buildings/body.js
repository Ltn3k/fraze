// Z-134 d: Já (tělo a oblečení) – levely (rozděleno z content/buildings.js; společné zkratky T3, SX, ZT… jsou tam).
TOPIC.body.push(
  {
    t: { en: "My body", es: "Mi cuerpo", cs: "Moje tělo" },
    targets: [
      T3("hair", "vlasy", "hair", "el pelo", 140, 24, 50, 22),
      T3("eye", "oko", "eye", "el ojo", 131, 77, 35, 100),
      T3("hand", "ruka", "hand", "la mano", 68, 226, 35, 300),
      T3("head", "hlava", "head", "la cabeza", 176, 62, 255, 22),
      T3("mouth", "pusa", "mouth", "la boca", 148, 104, 265, 100),
      T3("leg", "noha", "leg", "la pierna", 176, 288, 265, 300),
    ],
    sents: [
      SX(
        "b1_0",
        0,
        "To jsou vlasy.",
        E("It is hair.", "This is hair.", "It is the hair."),
        ["Es el pelo.", "Es pelo."],
        ["It is _.", ["hair"]],
        ["Es el _.", ["pelo"]],
        { en: "Hair je anglicky jednotné číslo a bez a." },
      ),
      SX(
        "b1_1",
        1,
        "To je oko.",
        E("It is an eye.", "This is an eye.", "It is the eye."),
        ["Es un ojo.", "Esto es un ojo.", "Es el ojo."],
        ["It is an _.", ["eye"]],
        ["Es un _.", ["ojo"]],
        { en: "Před samohláskou se píše an: an eye." },
      ),
      SX(
        "b1_2",
        2,
        "To je ruka.",
        E("It is a hand.", "This is a hand.", "It is the hand."),
        ["Es una mano.", "Es la mano."],
        ["It is a _.", ["hand"]],
        ["Es una _.", ["mano"]],
        { es: "Mano je ženského rodu: una mano." },
      ),
      SX(
        "b1_3",
        3,
        "To je hlava.",
        E("It is a head.", "It is the head."),
        ["Es una cabeza.", "Es la cabeza."],
        ["It is a _.", ["head"]],
        ["Es una _.", ["cabeza"]],
      ),
      SX(
        "b1_4",
        4,
        "To je pusa.",
        E("It is a mouth.", "This is a mouth.", "It is the mouth."),
        ["Es una boca.", "Es la boca."],
        ["It is a _.", ["mouth"]],
        ["Es una _.", ["boca"]],
      ),
      SX(
        "b1_5",
        5,
        "To je noha.",
        E("It is a leg.", "It is the leg.", "This is a leg."),
        ["Es una pierna.", "Es la pierna."],
        ["It is a _.", ["leg"]],
        ["Es una _.", ["pierna"]],
      ),
    ],
  },
  {
    t: { en: "Looks", es: "Aspecto", cs: "Jak vypadám" },
    // Z-113 na lidském těle žádné velký/malý – jen vlasy, barva očí a pusy (Z-163 oblečení až v levelu Clothes)
    look: { shirt: "#e0614f", eye: "#3b6fd8" },
    targets: (g) => [
      TW(g === "f" ? "long" : "short", g === "f" ? 205 : 140, g === "f" ? 110 : 24, 50, 22),
      TW("brown", 131, 77, 35, 100),
      TW("red", 148, 104, 265, 110), // Z-163 a: bez bot a trička (oblečení je až level Clothes)
    ],
    sents: [
      SX(
        "b2_0",
        0,
        (c) => (c.g === "f" ? "Moje vlasy jsou dlouhé." : "Moje vlasy jsou krátké."),
        (c) => E(`My hair is ${c.g === "f" ? "long" : "short"}.`),
        (c) => [`Mi pelo es ${c.g === "f" ? "largo" : "corto"}.`],
        (c) => ["My hair is _.", [c.g === "f" ? "long" : "short"]],
        (c) => ["Mi pelo es _.", [c.g === "f" ? "largo" : "corto"]],
      ),
      SX(
        "b2_1",
        1,
        "Oko je hnědé.",
        E("The eye is brown."),
        ["El ojo es marrón."],
        ["The eye is _.", ["brown"]],
        ["El ojo es _.", ["marrón"]],
      ),
      SX(
        "b2_2",
        2,
        "Moje pusa je červená.",
        E("My mouth is red."),
        ["Mi boca es roja."],
        ["My mouth is _.", ["red"]],
        ["Mi boca es _.", ["roja"]],
        { es: "La boca → roja (ženský rod)." },
      ),
    ],
  },
  {
    t: { en: "Clothes", es: "Ropa", cs: "Oblečení" },
    wardrobe: ["hat", "glasses"],
    targets: [
      T3("hat", "klobouk", "hat|cap", "el sombrero|el gorro|la gorra", 34, 200, 35, 130), // Z-167 e hat = klobouk
      T3("glasses", "brýle", "glasses", "las gafas", 266, 200, 265, 130),
      T3("tshirt", "tričko", "T-shirt", "la camiseta", 165, 170, 255, 22),
      T3("shorts", "kraťasy", "shorts", "los pantalones cortos", 150, 262, 35, 300),
      T3("shoes", "boty", "shoes", "los zapatos", 180, 362, 265, 300),
    ],
    sents: [
      SX(
        "b3_0",
        0,
        "Mám klobouk.",
        E("I have a hat.", "I have a cap."),
        ["Tengo un sombrero.", "Tengo un gorro.", "Tengo una gorra."],
        ["I have a _.", ["hat", "cap"]],
        ["Tengo un _.", ["sombrero", "gorro"]],
        { en: "I have = mám." },
      ),
      SX(
        "b3_1",
        1,
        "Mám brýle.",
        E("I have glasses."),
        ["Tengo gafas.", "Tengo unas gafas."],
        ["I have _.", ["glasses"]],
        ["Tengo _.", ["gafas"]],
        { en: "Glasses jsou vždy množné číslo, bez a.", es: "Gafas jsou vždy množné číslo." },
      ),
      SX(
        "b3_2",
        2,
        "Mám tričko.",
        E("I have a T-shirt.", "I have a shirt."),
        ["Tengo una camiseta."],
        ["I have a _.", ["T-shirt", "shirt"]],
        ["Tengo una _.", ["camiseta"]],
      ),
      SX(
        "b3_3",
        3,
        "Mám kraťasy.",
        E("I have shorts."),
        ["Tengo pantalones cortos.", "Tengo unos pantalones cortos."],
        ["I have _.", ["shorts"]],
        ["Tengo _ cortos.", ["pantalones"]],
        {
          en: "Shorts je vždy množné číslo, bez a.",
          es: "Kraťasy = pantalones cortos (krátké kalhoty).",
        },
      ),
      SX(
        "b3_4",
        4,
        "Mám boty.",
        E("I have shoes."),
        ["Tengo zapatos.", "Tengo unos zapatos."],
        ["I have _.", ["shoes"]],
        ["Tengo _.", ["zapatos"]],
      ),
    ],
  },
  {
    t: { en: "How many", es: "Cuántos", cs: "Kolik" },
    targets: [
      T3("eyes", "oči", "eyes", "los ojos", 145, 77, 50, 22),
      T3("hands", "ruce", "hands", "las manos", 68, 226, 35, 300),
      T3("fingers", "prsty", "fingers", "los dedos", 236, 240, 265, 160),
      T3("legs", "nohy", "legs", "las piernas", 150, 290, 265, 300),
    ],
    sents: [
      SX(
        "b4_0",
        0,
        "Mám dvě oči.",
        E("I have two eyes."),
        ["Tengo dos ojos."],
        ["I have two _.", ["eyes"]],
        ["Tengo dos _.", ["ojos"]],
        { en: "Množné číslo: eye → eyes.", es: "Množné číslo: ojo → ojos." },
      ),
      SX(
        "b4_1",
        1,
        "Mám dvě ruce.",
        E("I have two hands."),
        ["Tengo dos manos."],
        ["I have two _.", ["hands"]],
        ["Tengo dos _.", ["manos"]],
      ),
      SX(
        "b4_2",
        2,
        "Mám deset prstů.",
        E("I have ten fingers."),
        ["Tengo diez dedos."],
        ["I have _ fingers.", ["ten"]],
        ["Tengo _ dedos.", ["diez"]],
        { en: "Ten = deset.", es: "Diez = deset." },
      ),
      SX(
        "b4_3",
        3,
        "Mám dvě nohy.",
        E("I have two legs."),
        ["Tengo dos piernas."],
        ["I have two _.", ["legs"]],
        ["Tengo dos _.", ["piernas"]],
      ),
    ],
  },
);

TOPIC.body.push({
  t: QZ,
  qa: [
    Q("b5_0", 0, WHAT, { en: itIs("hand"), es: esIt("una", "mano") }),
    Q(
      "b5_1",
      null,
      { en: "How many eyes do you have?", es: "¿Cuántos ojos tienes?", cs: "Kolik máš očí?" },
      {
        en: ["Two.", "I have two eyes.", "Two eyes.", "2"],
        es: ["Dos.", "Tengo dos ojos.", "Dos ojos.", "2"],
      },
    ),
    Q(
      "b5_2",
      1,
      { en: "Is your hair long?", es: "¿Tienes el pelo largo?", cs: "Máš dlouhé vlasy?" },
      {
        en: (c) =>
          c.g === "f"
            ? [
                "Yes, it is.",
                "Yes.",
                "Yes, my hair is long.",
                "Yes, it's long.",
                "Yes, it is long.",
              ]
            : [
                "No, it isn't.",
                "No.",
                "No, it is not.",
                "No, it's short.",
                "No, it is short.",
                "No, my hair is short.",
              ],
        es: (c) =>
          c.g === "f"
            ? ["Sí.", "Sí, es largo.", "Sí, tengo el pelo largo."]
            : ["No.", "No, es corto.", "No, tengo el pelo corto."],
      },
    ),
    Q(
      "b5_3",
      2,
      {
        en: "What color are your shoes?",
        es: "¿De qué color son tus zapatos?",
        cs: "Jakou barvu mají tvoje boty?",
      },
      {
        en: ["Red.", "They are red.", "They're red.", "My shoes are red."],
        es: ["Rojos.", "Son rojos.", "Mis zapatos son rojos."],
      },
    ),
    Q(
      "b5_4",
      null,
      {
        en: "How many fingers do you have?",
        es: "¿Cuántos dedos tienes?",
        cs: "Kolik máš prstů?",
      },
      {
        en: ["Ten.", "I have ten fingers.", "Ten fingers.", "10"],
        es: ["Diez.", "Tengo diez dedos.", "Diez dedos.", "10"],
      },
    ),
  ],
  targets: [
    T3("hand", "ruka", "hand", "la mano", 68, 226, 35, 300),
    T3("hair", "vlasy", "hair", "el pelo", 140, 24, 50, 22),
    T3("shoes", "boty", "shoes", "los zapatos", 180, 362, 265, 300),
  ],
});
