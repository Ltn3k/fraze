// Z-134 d: Já (tělo a oblečení) – levely (rozděleno z content/buildings.js; společné zkratky T3, SX, ZT… jsou tam).
// Z-176 (Jakub 13. 12.): každý level 6–8 nových slov. L1 Moje tělo (kap. 1) · L2 Oblečení (kap. 3, „Je to…?“, barvy)
// · L3 Jak vypadám (kap. 4, popis člověka) · L4 Detaily těla (po kap. 5, „mít“) · L5 Kvíz (+ množné číslo).
// Klíče levelů (tKey) zůstávají – hotový level zůstává hotový, mění se jen obsah. Paže / chodidlo záměrně ne
// (v češtině se pletou s ruka / noha). Tělo = klikací části na postavě (AREAS me-boy / me-girl), oblečení a popis
// člověka = kartičky vedle postavy (BWARD; bez kartičky emoji – chybějící kartičky v docs/STAV.md).

// kartička vedle postavy: kotva = střed kartičky, štítek pod ní
const BW = (k, cs, en, es, x, y, emo, ly) => ({
  ...T3(k, cs, en, es, x, y, x, ly == null ? y + 40 : ly),
  emo,
  ar: "card-" + k, // na postavě žádná oblast → klepnutí na kartičku (vzdálenost od kotvy)
  pk: k,
  ward: 1,
});
const bodyWard = (tg, g = "m") =>
  (Array.isArray(tg) ? tg : tg(g)).filter((t) => t.ward).map((t) => [t.k, t.emo, t.ax, t.ay]);

TOPIC.body.push(
  {
    t: { en: "My body", es: "Mi cuerpo", cs: "Moje tělo" },
    targets: [
      T3("hair", "vlasy", "hair", "el pelo", 140, 24, 50, 22),
      T3("eye", "oko", "eye", "el ojo", 132, 75, 35, 110),
      T3("hand", "ruka", "hand", "la mano", 68, 226, 35, 300),
      T3("head", "hlava", "head", "la cabeza", 176, 50, 255, 22),
      T3("mouth", "pusa", "mouth", "la boca", 148, 104, 265, 200),
      T3("leg", "noha", "leg", "la pierna", 176, 288, 265, 300),
      T3("ear", "ucho", "ear", "la oreja", 104, 90, 35, 200),
      T3("nose", "nos", "nose", "la nariz", 150, 86, 265, 110),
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
      SX(
        "b1_6",
        6,
        "To je ucho.",
        E("It is an ear.", "This is an ear.", "It is the ear."),
        ["Es una oreja.", "Es la oreja."],
        ["It is an _.", ["ear"]],
        ["Es una _.", ["oreja"]],
        { en: "Ear začíná samohláskou: an ear." },
      ),
      SX(
        "b1_7",
        7,
        "To je nos.",
        E("It is a nose.", "This is a nose.", "It is the nose."),
        ["Es una nariz.", "Es la nariz."],
        ["It is a _.", ["nose"]],
        ["Es una _.", ["nariz"]],
        { es: "Nariz je ženského rodu: una nariz." },
      ),
    ],
  },
  {
    t: { en: "Clothes", es: "Ropa", cs: "Oblečení" },
    // Z-176 L2: tričko, ponožky a boty jsou na postavě, ostatní jako kartičky vedle ní.
    // Z-185 e: holka má na sobě šaty – na postavě ukazují šaty, tričko je kartička (pořadí cílů stejné kvůli větám)
    targets: (g) => [
      g === "f"
        ? {
            ...BW("tshirt", "tričko", "T-shirt|shirt", "la camiseta", 268, 110, "👕"),
            pk: "t-shirt",
          }
        : {
            ...T3("tshirt", "tričko", "T-shirt|shirt", "la camiseta", 150, 168, 265, 300),
            pk: "t-shirt",
          },
      BW("trousers", "kalhoty", "trousers|pants", "los pantalones", 32, 110, "👖"),
      T3("shoes", "boty", "shoes", "los zapatos", 114, 370, 265, 382),
      BW("jacket", "bunda", "jacket", "la chaqueta", 32, 200, "🧥"),
      BW("cap", "čepice", "cap|hat", "la gorra|el gorro", 32, 290, "🧢"),
      g === "f"
        ? {
            ...T3("dress", "šaty (jedny)", "dress", "el vestido", 150, 190, 265, 300),
            ar: "tshirt",
          } // oblast šatů na postavě
        : BW("dress", "šaty (jedny)", "dress", "el vestido", 268, 110, "👗"),
      BW("skirt", "sukně", "skirt", "la falda", 268, 200, "👚"),
      T3("socks", "ponožky", "socks", "los calcetines", 117, 342, 35, 382),
    ],
    sents: [
      SX(
        "b2c_0",
        0,
        "Je to tričko?",
        E("Is it a T-shirt?", "Is this a T-shirt?", "Is it a shirt?"),
        ["¿Es una camiseta?", "¿Es esto una camiseta?"],
        ["Is it a _?", ["T-shirt", "shirt"]],
        ["¿Es una _?", ["camiseta"]],
      ),
      SX(
        "b2c_1",
        1,
        "Kalhoty jsou modré.",
        E("The trousers are blue.", "The pants are blue."),
        ["Los pantalones son azules."],
        ["The _ are blue.", ["trousers", "pants"]],
        ["Los _ son azules.", ["pantalones"]],
        {
          en: "Trousers jsou vždy množné číslo: the trousers are…",
          es: "Pantalones jsou množné číslo: azul → azules.",
        },
      ),
      SX(
        "b2c_2",
        2,
        "Boty jsou oranžové.", // Z-200: podle kartičky (oranžové boty), shodně s kvízem L5
        E("The shoes are orange."),
        ["Los zapatos son naranjas.", "Los zapatos son naranja."],
        ["The _ are orange.", ["shoes"]],
        ["Los _ son naranjas.", ["zapatos"]],
      ),
      SX(
        "b2c_3",
        3,
        "Je to bunda?",
        E("Is it a jacket?", "Is this a jacket?"),
        ["¿Es una chaqueta?", "¿Es esto una chaqueta?"],
        ["Is it a _?", ["jacket"]],
        ["¿Es una _?", ["chaqueta"]],
      ),
      SX(
        "b2c_4",
        4,
        "Je to čepice?",
        E("Is it a cap?", "Is this a cap?", "Is it a hat?"),
        ["¿Es una gorra?", "¿Es esto una gorra?", "¿Es un gorro?"],
        ["Is it a _?", ["cap", "hat"]],
        ["¿Es una _?", ["gorra"]],
      ),
      SX(
        "b2c_5",
        5,
        "Jsou to šaty?",
        E("Is it a dress?", "Is this a dress?", "Are they dresses?", "Are these dresses?"), // 13. 12. šaty = jedny i víc
        ["¿Es un vestido?", "¿Es esto un vestido?", "¿Son vestidos?"],
        ["Is it a _?", ["dress"]],
        ["¿Es un _?", ["vestido"]],
        {
          en: "Šaty jsou česky množné číslo, anglicky jedna věc: a dress.",
          es: "Šaty = el vestido (jedna věc).",
        },
      ),
      SX(
        "b2c_6",
        6,
        "Je to sukně?",
        E("Is it a skirt?", "Is this a skirt?"),
        ["¿Es una falda?", "¿Es esto una falda?"],
        ["Is it a _?", ["skirt"]],
        ["¿Es una _?", ["falda"]],
      ),
      SX(
        "b2c_7",
        7,
        "To jsou ponožky.", // Z-200: ponožky na kartičce jsou pruhované – bez barvy
        E("They are socks.", "These are socks."),
        ["Son calcetines.", "Son unos calcetines."],
        ["They are _.", ["socks"]],
        ["Son _.", ["calcetines"]],
      ),
    ],
  },
  {
    t: { en: "Looks", es: "Aspecto", cs: "Jak vypadám" },
    // Z-176 L3: čistý popis člověka (žádné části těla) – kartičky kolem postavy. Bez „malý“ (Z-113: žádná
    // velikost u člověka, curriculum_check), „vysoký“ ve větě o zvířeti.
    targets: [
      BW("tall", "vysoký", "tall", "alto", 32, 90, "⬆️"),
      BW("long", "dlouhý", "long", "largo", 32, 200, "📏"),
      BW("short", "krátký", "short", "corto", 32, 310, "✂️", 350),
      BW("blond", "blond", "blond|fair|blonde", "rubio", 268, 60, "👱"),
      BW("glasses", "brýle", "glasses", "las gafas", 268, 150, "👓"),
      BW("beard", "vousy", "beard", "la barba", 268, 240, "🧔"),
      BW("smile", "úsměv", "smile", "la sonrisa", 268, 330, "😊", 368),
    ],
    sents: [
      SX(
        "b3l_0",
        0,
        "Žirafa je vysoká.",
        E("The giraffe is tall."),
        ["La jirafa es alta."],
        ["The giraffe is _.", ["tall"]],
        ["La jirafa es _.", ["alta"]],
        { es: "La jirafa → alta (ženský rod)." },
      ),
      SX(
        "b3l_2",
        1,
        "Moje vlasy jsou dlouhé.",
        E("My hair is long."),
        ["Mi pelo es largo."],
        ["My hair is _.", ["long"]],
        ["Mi pelo es _.", ["largo"]],
      ),
      SX(
        "b3l_3",
        2,
        "Máš krátké vlasy?",
        E("Is your hair short?"),
        ["¿Tienes el pelo corto?", "¿Es tu pelo corto?"],
        ["Is your hair _?", ["short"]],
        ["¿Tienes el pelo _?", ["corto"]],
        { en: "Anglicky: Je tvoje vlasy krátké? – hair je jednotné číslo (is)." },
      ),
      SX(
        "b3l_4",
        3,
        "Moje vlasy jsou blond.",
        E("My hair is blond.", "My hair is fair.", "My hair is blonde."),
        ["Mi pelo es rubio."],
        ["My hair is _.", ["blond", "fair", "blonde"]],
        ["Mi pelo es _.", ["rubio"]],
      ),
      SX(
        "b3l_5",
        4,
        "Kde jsou brýle?",
        E("Where are the glasses?", "Where are my glasses?"),
        ["¿Dónde están las gafas?"],
        ["Where are the _?", ["glasses"]],
        ["¿Dónde están las _?", ["gafas"]],
        { en: "Glasses jsou vždy množné číslo: where are…" },
      ),
      SX(
        "b3l_6",
        5,
        "To jsou vousy.",
        E("It is a beard.", "This is a beard."),
        ["Es una barba.", "Esto es una barba."],
        ["It is a _.", ["beard"]],
        ["Es una _.", ["barba"]],
        { en: "Vousy = a beard (anglicky jedna věc)." },
      ),
      SX(
        "b3l_7",
        6,
        "Je to úsměv.",
        E("It is a smile.", "This is a smile."),
        ["Es una sonrisa.", "Esto es una sonrisa."],
        ["It is a _.", ["smile"]],
        ["Es una _.", ["sonrisa"]],
      ),
    ],
  },
  {
    t: { en: "Body details", es: "Más del cuerpo", cs: "Detaily těla" },
    // Z-176 L4 po kapitole 5 („mít“): části těla na postavě; záda zepředu vidět nejsou → kartička
    targets: [
      T3("finger", "prst", "finger", "el dedo", 232, 234, 265, 312),
      T3("knee", "koleno", "knee", "la rodilla", 128, 300, 35, 332),
      T3("elbow", "loket", "elbow", "el codo", 90, 190, 35, 232),
      T3("shoulder", "rameno", "shoulder", "el hombro", 104, 144, 35, 132),
      T3("neck", "krk", "neck", "el cuello", 150, 123, 35, 50),
      BW("back", "záda", "back", "la espalda", 268, 130, "🧍", 172),
      T3("belly", "břicho", "belly|tummy|stomach", "la barriga|la tripa", 150, 196, 265, 240),
      T3("tooth", "zub", "tooth", "el diente", 150, 99, 265, 50),
    ],
    sents: [
      CN(
        2,
        SX(
          "b4_2",
          0,
          "Mám deset prstů.",
          E("I have ten fingers."),
          ["Tengo diez dedos."],
          ["I have ten _.", ["fingers"]],
          ["Tengo diez _.", ["dedos"]],
          { en: "Množné číslo: finger → fingers.", es: "Množné číslo: dedo → dedos." },
        ),
      ),
      SX(
        "b4d_1",
        1,
        "Mám dvě kolena.",
        E("I have two knees."),
        ["Tengo dos rodillas."],
        ["I have two _.", ["knees"]],
        ["Tengo dos _.", ["rodillas"]],
        { en: "Knee se vyslovuje bez k: [ný]." },
      ),
      SX(
        "b4d_2",
        2,
        "Mám dva lokty.",
        E("I have two elbows."),
        ["Tengo dos codos."],
        ["I have two _.", ["elbows"]],
        ["Tengo dos _.", ["codos"]],
      ),
      SX(
        "b4d_3",
        3,
        "Mám dvě ramena.",
        E("I have two shoulders."),
        ["Tengo dos hombros."],
        ["I have two _.", ["shoulders"]],
        ["Tengo dos _.", ["hombros"]],
      ),
      SX(
        "b4d_4",
        4,
        "Můj krk je dlouhý.",
        E("My neck is long."),
        ["Mi cuello es largo."],
        ["My _ is long.", ["neck"]],
        ["Mi _ es largo.", ["cuello"]],
      ),
      SX(
        "b4d_5",
        5,
        "Záda jsou tady.",
        E("The back is here.", "My back is here."),
        ["La espalda está aquí.", "Mi espalda está aquí."],
        ["The _ is here.", ["back"]],
        ["La _ está aquí.", ["espalda"]],
        { en: "Záda = the back (anglicky jedna věc).", es: "Záda = la espalda (jedna věc)." },
      ),
      SX(
        "b4d_6",
        6,
        "Kde je břicho?",
        E("Where is the belly?", "Where is the tummy?", "Where is the stomach?"),
        ["¿Dónde está la barriga?", "¿Dónde está la tripa?"],
        ["Where is the _?", ["belly", "tummy", "stomach"]],
        ["¿Dónde está la _?", ["barriga"]],
      ),
      SX(
        "b4d_7",
        7,
        "Moje zuby jsou bílé.",
        E("My teeth are white."),
        ["Mis dientes son blancos."],
        ["My _ are white.", ["teeth"]],
        ["Mis _ son blancos.", ["dientes"]],
        { en: "Nepravidelné množné číslo: tooth → teeth.", es: "Množné číslo: diente → dientes." },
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
      null, // Z-200: otázka je na tvoje vlasy – kartička krátkých vlasů by holce odporovala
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
        // 17. 12.: boty na kartičce jsou oranžové
        // Z-201 c: ve scéně jsou boty červenější – uznat i red / rojos
        en: [
          "Orange.",
          "They are orange.",
          "They're orange.",
          "My shoes are orange.",
          "Red.",
          "They are red.",
          "They're red.",
          "My shoes are red.",
        ],
        es: [
          "Naranjas.",
          "Son naranjas.",
          "Mis zapatos son naranjas.",
          "Naranja.",
          "Son naranja.",
          "Mis zapatos son naranja.",
          "Rojos.",
          "Son rojos.",
          "Mis zapatos son rojos.",
        ],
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
    // Z-176 L5 množné číslo: knees, teeth
    Q(
      "b5_5",
      null,
      {
        en: "How many knees do you have?",
        es: "¿Cuántas rodillas tienes?",
        cs: "Kolik máš kolen?",
      },
      {
        en: ["Two.", "I have two knees.", "Two knees.", "2"],
        es: ["Dos.", "Tengo dos rodillas.", "Dos rodillas.", "2"],
      },
    ),
    Q(
      "b5_6",
      null,
      {
        en: "Are your teeth white?",
        es: "¿Tus dientes son blancos?",
        cs: "Jsou tvoje zuby bílé?",
      },
      {
        en: ["Yes, they are.", "Yes.", "Yes, they're white.", "Yes, my teeth are white."],
        es: ["Sí.", "Sí, son blancos.", "Sí, mis dientes son blancos."],
      },
    ),
  ],
  targets: [
    T3("hand", "ruka", "hand", "la mano", 68, 226, 35, 300),
    T3("hair", "vlasy", "hair", "el pelo", 140, 24, 50, 22),
    T3("shoes", "boty", "shoes", "los zapatos", 114, 370, 265, 300),
  ],
});
