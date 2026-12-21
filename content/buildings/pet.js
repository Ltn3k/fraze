// Z-186 b barvy obojků (C().pet.col) pro odpověď na „What color is the collar?“
const COL_EN = { blue: "blue", green: "green", yellow: "yellow", purple: "purple" },
  COL_ES = { blue: "azul", green: "verde", yellow: "amarillo", purple: "morado" };
// Z-134 d: Mazlíček – levely (rozděleno z content/buildings.js; společné zkratky T3, SX, ZT… jsou tam).
TOPIC.pet.push(
  {
    t: { en: "Body", es: "Cuerpo", cs: "Tělo" },
    targets: (k) =>
      k === "cat"
        ? [
            { ...T3("head", "hlava", "head", "la cabeza", 122, 62, 200, 22), pk: "cat-head" },
            { ...T3("eye", "oko", "eye", "el ojo", 136, 98, 265, 90), pk: "cat-eye" },
            { ...T3("nose", "nos", "nose", "la nariz", 93, 112, 35, 150), pk: "cat-nose" },
            { ...T3("ear", "ucho", "ear", "la oreja", 70, 48, 40, 22), pk: "cat-ear" },
            T3("tail", "ocas", "tail", "la cola", 258, 150, 265, 230),
            T3("paw", "tlapka", "paw", "la pata", 75, 335, 150, 378),
          ]
        : [
            { ...T3("head", "hlava", "head", "la cabeza", 110, 60, 200, 22), pk: "dog-head" },
            { ...T3("eye", "oko", "eye", "el ojo", 117, 95, 265, 70), pk: "dog-eye" },
            { ...T3("nose", "nos", "nose", "la nariz", 65, 95, 40, 22), pk: "dog-nose" },
            { ...T3("ear", "ucho", "ear", "la oreja", 35, 110, 35, 210), pk: "dog-ear" },
            T3("tail", "ocas", "tail", "la cola", 245, 140, 265, 230),
            T3("paw", "tlapka", "paw", "la pata", 62, 312, 150, 378),
          ],
    sents: [
      SX(
        "p1_0",
        0,
        "To je hlava.",
        E("It is a head.", "It is the head.", "This is a head.", "This is the head."),
        ["Es una cabeza.", "Es la cabeza.", "Esta es la cabeza."],
        ["It is a _.", ["head"]],
        ["Es una _.", ["cabeza"]],
      ),
      SX(
        "p1_1",
        1,
        "To je oko.",
        E("It is an eye.", "It is the eye.", "This is an eye."),
        ["Es un ojo.", "Es el ojo."],
        ["It is an _.", ["eye"]],
        ["Es un _.", ["ojo"]],
      ),
      SX(
        "p1_2",
        2,
        "To je nos.",
        E("It is a nose.", "It is the nose.", "This is the nose."),
        ["Es una nariz.", "Es la nariz."],
        ["It is a _.", ["nose"]],
        ["Es una _.", ["nariz"]],
        { es: "Nariz je ženského rodu." },
      ),
      SX(
        "p1_3",
        3,
        "To je ucho.",
        E("It is an ear.", "It is the ear.", "This is the ear."),
        ["Es una oreja.", "Es la oreja."],
        ["It is an _.", ["ear"]],
        ["Es una _.", ["oreja"]],
      ),
      SX(
        "p1_4",
        4,
        "To je ocas.",
        E("It is a tail.", "It is the tail.", "That is a tail.", "That is the tail."),
        ["Es una cola.", "Es la cola.", "Esa es la cola."],
        ["It is a _.", ["tail"]],
        ["Es una _.", ["cola"]],
      ),
      SX(
        "p1_5",
        5,
        "To je tlapka.",
        E("It is a paw.", "It is the paw.", "This is a paw.", "This is the paw."),
        ["Es una pata.", "Esta es una pata.", "Es la pata."],
        ["It is a _.", ["paw"]],
        ["Es una _.", ["pata"]],
      ),
    ],
  },
  {
    // 6. 12. (Jakub): jen barvy (žádné velikosti u zvířat), barva vždy na velké ploše toho zvířete
    t: { en: "Colors", es: "Colores", cs: "Barvy" }, // Z-169 b americký pravopis
    targets: (k) =>
      k === "cat"
        ? [
            TW("orange", 250, 160, 245, 50, "tail"),
            TW("white", 78, 310, 55, 255, "paw"),
            TW("pink", 65, 123, 55, 40, "nose"),
            TW("blue", 140, 375, 150, 318, "mouse"), // 9. 12. hračky – 6 barev
            TW("yellow", 20, 381, 50, 345, "duck"),
            TW("green", 282, 380, 250, 345, "gball"),
          ]
        : [
            TW("brown", 35, 110, 52, 195, "ear"),
            TW("white", 65, 310, 248, 240, "paw"),
            TW("black", 65, 93, 60, 22, "nose"),
            TW("red", 65, 358, 50, 318, "bowl"),
            TW("yellow", 141, 380, 150, 340, "duck"), // 9. 12. hračky – 6 barev (víc se na telefonu nevešlo)
            TW("blue", 272, 380, 250, 318, "ball"),
          ],
    sents: [
      SX(
        "p2_0",
        0,
        (c) => (c.pet === "cat" ? "Ocas je oranžový." : "Ucho je hnědé."),
        (c) => E(c.pet === "cat" ? "The tail is orange." : "The ear is brown."),
        (c) => [c.pet === "cat" ? "La cola es naranja." : "La oreja es marrón."],
        (c) => (c.pet === "cat" ? ["The tail is _.", ["orange"]] : ["The ear is _.", ["brown"]]),
        (c) => (c.pet === "cat" ? ["La cola es _.", ["naranja"]] : ["La oreja es _.", ["marrón"]]),
      ),
      SX(
        "p2_1",
        1,
        "Tlapka je bílá.",
        E("The paw is white."),
        ["La pata es blanca."],
        ["The paw is _.", ["white"]],
        ["La pata es _.", ["blanca"]],
        AG,
      ),
      SX(
        "p2_2",
        2,
        (c) => (c.pet === "cat" ? "Nos je růžový." : "Nos je černý."),
        (c) => E(`The nose is ${c.pet === "cat" ? "pink" : "black"}.`),
        (c) => [c.pet === "cat" ? "La nariz es rosa." : "La nariz es negra."],
        (c) => ["The nose is _.", [c.pet === "cat" ? "pink" : "black"]],
        (c) => ["La nariz es _.", [c.pet === "cat" ? "rosa" : "negra"]],
        AG,
      ),
      SX(
        "p2_3",
        0,
        (c) => (c.pet === "cat" ? "Kočka je oranžová." : "Pes je hnědý."),
        (c) => E(`The ${c.pet || "dog"} is ${c.pet === "cat" ? "orange" : "brown"}.`),
        (c) =>
          c.pet === "cat"
            ? ["El gato es naranja.", "La gata es naranja."]
            : ["El perro es marrón."],
        (c) => [`The ${c.pet || "dog"} is _.`, [c.pet === "cat" ? "orange" : "brown"]],
        (c) => [
          c.pet === "cat" ? "El gato es _." : "El perro es _.",
          [c.pet === "cat" ? "naranja" : "marrón"],
        ],
      ),
    ],
  },
  {
    t: { en: "It has", es: "Tiene", cs: "Má" },
    targets: (k) =>
      k === "cat"
        ? [
            T3("collar", "obojek", "collar", "el collar", 100, 182, 35, 150),
            T3("ball", "míč", "ball", "la pelota", 265, 360, 265, 300),
            T3("fur", "srst", "fur", "el pelo", 170, 240, 265, 170),
            T3("bowl", "miska", "bowl", "el cuenco|el comedero", 55, 362, 40, 300),
          ]
        : [
            T3("collar", "obojek", "collar", "el collar", 110, 160, 35, 210),
            T3("bone", "kost", "bone", "el hueso", 190, 355, 265, 300),
            T3("fur", "srst", "fur", "el pelo", 180, 205, 265, 170),
            T3("bowl", "miska", "bowl", "el cuenco|el comedero", 65, 375, 40, 300),
          ],
    sents: [
      SX(
        "p3_0",
        0,
        (c) => (c.pet === "cat" ? "Moje kočka má obojek." : "Můj pes má obojek."),
        (c) => E(`My ${c.pet || "dog"} has a collar.`),
        (c) => [c.pet === "cat" ? "Mi gato tiene un collar." : "Mi perro tiene un collar."],
        (c) => [`My ${c.pet || "dog"} has a _.`, ["collar"]],
        (c) => [c.pet === "cat" ? "Mi gato tiene un _." : "Mi perro tiene un _.", ["collar"]],
        { en: "Has = má (on, ona, ono): I have, ale it has.", es: "Tiene = má." },
      ),
      SX(
        "p3_1",
        1,
        (c) => (c.pet === "cat" ? "Má míček." : "Má kost."),
        (c) => E(c.pet === "cat" ? "It has a ball." : "It has a bone."),
        (c) => [c.pet === "cat" ? "Tiene una pelota." : "Tiene un hueso."],
        (c) => ["It has a _.", [c.pet === "cat" ? "ball" : "bone"]],
        (c) => [
          c.pet === "cat" ? "Tiene una _." : "Tiene un _.",
          [c.pet === "cat" ? "pelota" : "hueso"],
        ],
      ),
      {
        ...SX(
          "p3_2",
          1,
          // Z-205 d: u kočky je ve scéně malé klubíčko, kartička ukazuje plážový míč – věta bez vlastnosti, bez kartičky
          (c) => (c.pet === "cat" ? "Mám míček." : "Kost je bílá."),
          (c) => E(c.pet === "cat" ? "I have a ball." : "The bone is white."),
          (c) => [c.pet === "cat" ? "Tengo una pelota." : "El hueso es blanco."],
          (c) => (c.pet === "cat" ? ["I have a _.", ["ball"]] : ["The _ is white.", ["bone"]]),
          (c) => (c.pet === "cat" ? ["Tengo una _.", ["pelota"]] : ["El _ es blanco.", ["hueso"]]),
        ),
        np: (c) => c.pet === "cat",
      },
      {
        ...SX(
          "p3_3",
          2,
          // Z-205 d: kočka ve scéně je oranžová – věta podle scény a kartičku (hnědá srst) u kočky schovat
          (c) => (c.pet === "cat" ? "Srst je oranžová." : "Srst je hnědá."),
          (c) => E(c.pet === "cat" ? "The fur is orange." : "The fur is brown."),
          (c) => [c.pet === "cat" ? "El pelo es naranja." : "El pelo es marrón."],
          (c) => (c.pet === "cat" ? ["The _ is orange.", ["fur"]] : ["The _ is brown.", ["fur"]]),
          (c) => (c.pet === "cat" ? ["El _ es naranja.", ["pelo"]] : ["El _ es marrón.", ["pelo"]]),
          { en: "Fur = srst (bez a).", es: "Srst = el pelo." },
        ),
        np: (c) => c.pet === "cat",
      },
      SX(
        "p3_4",
        3,
        // Z-200: kartička misky je červená (pro psa i kočku)
        "Miska je červená.",
        E("The bowl is red."),
        ["El cuenco es rojo."],
        ["The _ is red.", ["bowl"]],
        ["El _ es rojo.", ["cuenco"]],
      ),
    ],
  },
  {
    t: { en: "How many", es: "Cuántos", cs: "Kolik" },
    targets: (k) =>
      k === "cat"
        ? [
            { ...T3("ears", "uši", "ears", "las orejas", 70, 48, 40, 22), pk: "cat-ear" },
            { ...T3("eyes", "oči", "eyes", "los ojos", 118, 96, 265, 90), pk: "cat-eye" },
            T3("tail", "ocas", "tail", "la cola", 258, 150, 265, 230),
            T3("paws", "tlapky", "paws", "las patas", 100, 335, 150, 378),
          ]
        : [
            { ...T3("ears", "uši", "ears", "las orejas", 35, 110, 35, 210), pk: "dog-ear" },
            { ...T3("eyes", "oči", "eyes", "los ojos", 96, 85, 200, 22), pk: "dog-eye" },
            T3("tail", "ocas", "tail", "la cola", 245, 140, 265, 230),
            T3("paws", "tlapky", "paws", "las patas", 90, 350, 150, 378),
          ],
    sents: [
      SX(
        "p4_0",
        3,
        (c) => (c.pet === "cat" ? "Moje kočka má čtyři tlapky." : "Můj pes má čtyři tlapky."),
        (c) => E(`My ${c.pet || "dog"} has four paws.`),
        (c) => [c.pet === "cat" ? "Mi gato tiene cuatro patas." : "Mi perro tiene cuatro patas."],
        (c) => [`My ${c.pet || "dog"} has four _.`, ["paws"]],
        (c) => [
          c.pet === "cat" ? "Mi gato tiene cuatro _." : "Mi perro tiene cuatro _.",
          ["patas"],
        ],
      ),
      SX(
        "p4_1",
        0,
        "Má dvě uši.",
        E("It has two ears."),
        ["Tiene dos orejas."],
        ["It has two _.", ["ears"]],
        ["Tiene dos _.", ["orejas"]],
        { en: "Množné číslo: ear → ears." },
      ),
      SX(
        "p4_2",
        1,
        "Má dvě oči.",
        E("It has two eyes."),
        ["Tiene dos ojos."],
        ["It has two _.", ["eyes"]],
        ["Tiene dos _.", ["ojos"]],
      ),
      SX(
        "p4_3",
        2,
        "Má jeden ocas.",
        E("It has one tail.", "It has a tail."),
        ["Tiene una cola."],
        ["It has _ tail.", ["one", "a"]],
        ["Tiene _ cola.", ["una"]],
      ),
    ],
  },
);

TOPIC.pet.push({
  t: QZ,
  qa: [
    Q("p5_0", 0, WHAT, { en: itIs("tail"), es: esIt("una", "cola") }),
    Q(
      "p5_1",
      null,
      (c) => ({
        en: `How many paws does your ${c.pet || "dog"} have?`,
        es: "¿Cuántas patas tiene tu mascota?",
        cs: "Kolik tlapek má tvůj mazlíček?",
      }),
      {
        en: (c) => [
          "Four.",
          "It has four paws.",
          "Four paws.",
          "4",
          `My ${c.pet || "dog"} has four paws.`,
        ],
        es: ["Cuatro.", "Tiene cuatro patas.", "Cuatro patas.", "4"],
      },
    ),
    Q(
      "p5_2",
      null, // Z-200: kartička obojku je hnědá – barvu ukazuje obojek mazlíčka ve scéně
      {
        en: "What color is the collar?",
        es: "¿De qué color es el collar?",
        cs: "Jakou barvu má obojek?",
      },
      {
        // Z-186 b: barva podle nasazeného obojku (C().pet.col), jinak výchozí červený / růžový
        en: (c) => {
          const w = COL_EN[c.col] || (c.pet === "cat" ? "pink" : "red"),
            W = w[0].toUpperCase() + w.slice(1);
          return [`${W}.`, `It is ${w}.`, `It's ${w}.`, `The collar is ${w}.`];
        },
        es: (c) => {
          const w = COL_ES[c.col] || (c.pet === "cat" ? "rosa" : "rojo"),
            W = w[0].toUpperCase() + w.slice(1);
          return [`${W}.`, `Es ${w}.`, `El collar es ${w}.`];
        },
      },
    ),
    Q(
      "p5_3",
      null,
      (c) => ({
        en: `Is your ${c.pet || "dog"} big?`,
        es: "¿Es grande tu mascota?",
        cs: "Je tvůj mazlíček velký?",
      }),
      {
        en: [
          "No, it isn't.",
          "No.",
          "No, it is not.",
          "No, it is small.",
          "No, it's small.",
          "Yes, it is.",
          "Yes.",
          "Yes, it is big.",
        ],
        es: ["No.", "No, es pequeño.", "No, es pequeña.", "Sí.", "Sí, es grande."],
      },
    ),
    Q(
      "p5_4",
      0,
      { en: "Is the tail long?", es: "¿Es larga la cola?", cs: "Je ocas dlouhý?" },
      {
        en: [
          "Yes, it is.",
          "Yes.",
          "Yes, it's long.",
          "Yes, it is long.",
          "Yes, the tail is long.",
        ],
        es: ["Sí.", "Sí, es larga.", "Sí, la cola es larga."],
      },
    ),
  ],
  targets: (k) => [
    T3(
      "tail",
      "ocas",
      "tail",
      "la cola",
      k === "cat" ? 258 : 245,
      k === "cat" ? 150 : 140,
      265,
      230,
    ),
    T3(
      "collar",
      "obojek",
      "collar",
      "el collar",
      k === "cat" ? 100 : 110,
      k === "cat" ? 182 : 160,
      35,
      150,
    ),
  ],
});

// ── trh: levely (Z-11) ──
