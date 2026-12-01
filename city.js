// Moje město – hra (levely 1–7)
// Každý level: 1) 3 nová slova, každé 2× správně  2) 3 věty se stejnými slovy, každá 2× správně.
// Kolo = max 6 karet (3 nové + až 3 starší na opakování). Po levelu se ve městě odemkne to, co ses naučil.
// Texty hry jsou v cizím jazyce; česká nápověda zmizí, jakmile dané slovo umíš.
(function () {
  const A = window.APP;
  const $ = (s) => document.querySelector(s);
  const esc = A.esc,
    norm = A.norm,
    noAcc = A.noAcc;
  const S = () => A.S,
    L = () => S().lang;
  const NEED = 2,
    REVIEW = 3,
    BONUS = 5,
    RW = { w: 1, p: 1, s: 2 },
    COST = { pet: 50, shop: 150 },
    DECAY = 4;
  const ART = { en: /^(the|a|an|to|some) /, es: /^(el|la|los|las|un|una|unos|unas) / };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => {
    for (let k = a.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [a[k], a[j]] = [a[j], a[k]];
    }
    return a;
  };

  // ── Z-44 obrázky kartiček (img/cards, 384×384, krémové pozadí) ──
  const CARDS = new Set(
    "album ant apple baby bag ball banana basket bath beans bear bed bee bird blanket bone book bowl boy bread brother building butterfly cabbage camel cap card-back carrot cat chair chest chest-big chest-open clock coins collar corn cow crab crocodile cup cupboard deer dinosaur dog dolphin door dress duck eagle ear egg elephant euros eye father fingers fish flamingo floor fly fox fridge frog fur giraffe girl glasses gorilla grandfather grandmother grapes hair hand hat head hedgehog hen hippo house jacket jellyfish kangaroo kilo ladybird lamp leg lemon level lion lizard man map medal melon milk mirror money monkey mother mouth nose octopus old-man onion orange oven owl parrot paw pear penguin picture pig pillow pineapple plate polar-bear potato pumpkin rabbit rhino scale seahorse seal seeds shark sheep shoes shorts shower signpost sink sister snake soap sofa spider squirrel starfish strawberry t-shirt table tail task tiger toilet tomato tortoise towel trousers turtle tv wall wallet wardrobe whale window wolf woman wool zebra".split(
      " ",
    ),
  );
  const CALIAS = {
    turtle: "turtle",
    chicken: "hen",
    bean: "beans",
    eggs: "egg",
    grape: "grapes",
    "polar bear": "polar-bear",
    polarbear: "polar-bear",
    mum: "mother",
    mom: "mother",
    mummy: "mother",
    dad: "father",
    daddy: "father",
    grandma: "grandmother",
    grandpa: "grandfather",
    granny: "grandmother",
    television: "tv",
    bathtub: "bath",
    tshirt: "t-shirt",
    "t shirt": "t-shirt",
    trainers: "shoes",
    sneakers: "shoes",
    coin: "coins",
    euro: "euros",
    euros: "euros",
    kilo: "kilo",
    kilos: "kilo",
    purse: "wallet",
    sunglasses: "glasses",
    kids: "child",
    kid: "child",
    puppy: "dog",
    kitten: "cat",
    bunny: "rabbit",
    couch: "sofa",
    closet: "wardrobe",
    photo: "picture",
    painting: "picture",
    feet: "leg",
    teeth: "mouth",
    mice: "mouse",
    children: "child",
    people: "person",
    finger: "fingers",
    pants: "trousers",
    trouser: "trousers",
    floors: "floor",
    walls: "wall",
    medals: "medal",
  };
  // Z-48 jediná mapa slovo → obrázek: img/cards/<slovo>.webp, i pro množné číslo (dogs → dog) a se členem (the dog)
  const cardSrc = (en) => {
    if (!en) return null;
    let k = String(en)
      .split("|")[0]
      .toLowerCase()
      .replace(/[.!?]/g, "")
      .replace(/^(the|a|an|my|your|two|three|four|five|six) /, "")
      .trim();
    k = CALIAS[k] || k;
    if (!CARDS.has(k)) {
      const c = [k.replace(/ies$/, "y"), k.replace(/es$/, ""), k.replace(/s$/, "")]
        .map((x) => CALIAS[x] || x)
        .find((x) => CARDS.has(x));
      if (!c) return null;
      k = c;
    }
    return `img/cards/${k}.webp`;
  };
  // emoji → slovo (aby i věty a starší data dostaly obrázek)
  let EMOC = null;
  const emoCard = (e) => {
    if (!EMOC) {
      EMOC = {
        "🐶": "dog",
        "🐕": "dog",
        "🐱": "cat",
        "🐈": "cat",
        "👦": "boy",
        "👧": "girl",
        "👶": "baby",
        "👩": "mother",
        "👨": "father",
        "🐰": "rabbit",
        "🐿️": "squirrel",
        "🦔": "hedgehog",
        "🐸": "frog",
        "🐷": "pig",
        "🐦": "bird",
        "🦆": "duck",
        "🍞": "bread",
        "💶": "money",
        "👛": "wallet",
        "👜": "bag",
        "⚖️": "scale",
        "🦴": "bone",
        "🥣": "bowl",
        "🛏️": "bed",
        "🪑": "chair",
        "🛋️": "sofa",
        "💡": "lamp",
        "📺": "tv",
        "🚪": "door",
        "🪟": "window",
        "🕐": "clock",
        "⏰": "clock",
        "📖": "book",
        "📚": "book",
        "☕": "cup",
        "🍽️": "plate",
        "🪞": "mirror",
        "🧼": "soap",
        "🚽": "toilet",
        "🖼️": "picture",
        "⚽": "ball",
        "👕": "t-shirt",
        "🩳": "shorts",
        "👟": "shoes",
        "👞": "shoes",
        "🎩": "hat",
        "🧢": "cap",
        "👓": "glasses",
        "🧥": "jacket",
        "👗": "dress",
        "👁️": "eye",
        "👂": "ear",
        "👃": "nose",
        "👄": "mouth",
        "✋": "hand",
        "🦵": "leg",
        "🐾": "paw",
        "🐟": "fish",
        "🐠": "fish",
        "🥚": "egg",
        "🥛": "milk",
        "🧶": "wool",
      };
      ZA.forEach((a) => {
        EMOC[a.e] = EMOC[a.e] || a.en1;
      });
      CROPS.forEach((c) => {
        EMOC[c.e] = EMOC[c.e] || c.en1;
      });
    }
    return EMOC[e] || null;
  };
  // Z-49 malované obrázky na mapě (img/map, průhledné, 512×512): w = šířka v jednotkách mapy, kotva = střed spodního okraje
  const MAPV = "12012116",
    MAPIMG = new Set(["zoo", "market", "farm", "shop", "cafe", "school", "doctor"]);
  const mimg = (n, w, dy = 0) =>
    `<image href="img/map/${n}.webp?v=${MAPV}" x="${-w / 2}" y="${-w * 0.78 + dy}" width="${w}" height="${w}"/>`;
  // HTML obrázek kartičky, nebo emoji, když obrázek není
  const cpic = (en, emo, cls = "") => {
    const s = cardSrc(en);
    return s
      ? `<img class="cimg ${cls}" src="${s}" alt="${esc(String(en).split("|")[0])}" loading="lazy" decoding="async">`
      : `<span class="cemo ${cls}">${emo || "❓"}</span>`;
  };
  // SVG obrázek se středem v (x,y) a velikostí s, nebo emoji
  const cpicS = (en, emo, x, y, s) => {
    const src = cardSrc(en);
    return src
      ? `<g><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.18}" fill="#FFF8EC"/><image href="${src}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" clip-path="inset(0 round ${s * 0.18}px)" preserveAspectRatio="xMidYMid slice"/></g>`
      : `<text x="${x}" y="${y + s * 0.35}" font-size="${s * 0.9}" text-anchor="middle">${emo}</text>`;
  };

  // ── obsah levelů ──
  const W = (id, cs, en, es, pic, n) => ({ t: "w", id, cs, en, es, pic, n });
  const T = (cs, en, es, pic, n) => ({ t: "s", cs, en, es, pic, n });
  const OLD = [
    {
      t: { en: "Hello!", es: "¡Hola!", cs: "Ahoj!" },
      story: {
        en: "Welcome to your new town! First: who are you?",
        es: "¡Bienvenido a tu nuevo pueblo! Primero: ¿quién eres?",
        cs: "Vítej ve svém novém městě! Nejdřív: kdo jsi?",
      },
      done: {
        en: "Now choose: man or woman?",
        es: "Ahora elige: ¿hombre o mujer?",
        cs: "Teď vyber: muž, nebo žena?",
      },
      w: [
        W("name", "jméno", ["name"], ["el nombre"], "🏷️"),
        W("man", "muž", ["man"], ["el hombre"], "m"),
        W("woman", "žena", ["woman"], ["la mujer"], "f"),
      ],
      s: [
        T(
          "Toto je muž.",
          ["This is a man.", "That is a man.", "It is a man.", "It's a man."],
          ["Este es un hombre.", "Es un hombre."],
          "m",
        ),
        T(
          "Toto je žena.",
          ["This is a woman.", "That is a woman.", "It is a woman.", "It's a woman."],
          ["Esta es una mujer.", "Es una mujer."],
          "f",
        ),
        T(
          (c) => `Moje jméno je ${c.name}.`,
          (c) => [`My name is ${c.name}.`, `I'm ${c.name}.`, `I am ${c.name}.`],
          (c) => [`Me llamo ${c.name}.`, `Mi nombre es ${c.name}.`, `Soy ${c.name}.`],
          "🏷️",
        ),
      ],
    },
    {
      t: { en: "My house", es: "Mi casa", cs: "Můj dům" },
      story: {
        en: "This is the main building of your town. Around it there is only grass.",
        es: "Este es el edificio principal de tu ciudad. Alrededor solo hay hierba.",
        cs: "Tohle je hlavní budova tvého města. Kolem je zatím jen tráva.",
      },
      done: {
        en: "You have a map! The fog is gone.",
        es: "¡Tienes un mapa! La niebla se fue.",
        cs: "Máš mapu! Mlha zmizela.",
      },
      w: [
        W("house", "dům", ["house", "home"], ["la casa"], "house"),
        W("map", "mapa", ["map"], ["el mapa"], "🗺️", { es: "Mapa je mužského rodu: el mapa." }),
        W("back", "zpět", ["back"], ["atrás"], "↩️"),
      ],
      s: [
        T(
          "Toto je můj dům.",
          [
            "This is my house.",
            "This is my home.",
            "That is my house.",
            "That's my house.",
            "It is my house.",
            "It's my house.",
          ],
          ["Esta es mi casa.", "Es mi casa."],
          "house",
        ),
        T(
          "Kde je mapa?",
          ["Where is the map?", "Where's the map?"],
          ["¿Dónde está el mapa?"],
          "🗺️",
        ),
        T(
          "Jdi zpátky.",
          ["Go back."],
          ["Vuelve.", "Vuelve atrás.", "Ve atrás.", "Regresa."],
          "↩️",
          { es: "Volver / regresar = vrátit se." },
        ),
      ],
    },
    {
      t: { en: "Money", es: "Dinero", cs: "Peníze" },
      story: {
        en: "You want to build a town. You need money.",
        es: "Quieres construir un pueblo. Necesitas dinero.",
        cs: "Chceš postavit město. Potřebuješ peníze.",
      },
      done: { en: "You have a wallet!", es: "¡Tienes una cartera!", cs: "Máš peněženku!" },
      w: [
        W("coin", "mince", ["coin", "coins"], ["la moneda", "las monedas"], "🪙"),
        W("buy", "koupit", ["buy"], ["comprar"], "🛒"),
        W("build", "stavět", ["build"], ["construir"], "🔨"),
      ],
      s: [
        T(
          "Mám deset mincí.",
          ["I have ten coins.", "I have 10 coins.", "I've got ten coins.", "I've got 10 coins."],
          ["Tengo diez monedas.", "Tengo 10 monedas."],
          "🪙",
        ),
        T(
          "Chci něco koupit.",
          ["I want to buy something.", "I'd like to buy something."],
          ["Quiero comprar algo."],
          "🛒",
        ),
        T(
          "Chci postavit dům.",
          ["I want to build a house.", "I'd like to build a house."],
          ["Quiero construir una casa."],
          "🔨",
        ),
      ],
    },
    {
      t: { en: "A pet", es: "Una mascota", cs: "Mazlíček" },
      story: {
        en: "Your house is quiet. You want a friend.",
        es: "Tu casa está en silencio. Quieres un amigo.",
        cs: "V domě je ticho. Chceš kamaráda.",
      },
      done: {
        en: "Now you can adopt a pet!",
        es: "¡Ahora puedes adoptar una mascota!",
        cs: "Teď si můžeš adoptovat mazlíčka!",
      },
      w: [
        W("dog", "pes", ["dog"], ["el perro"], "dog"),
        W("cat", "kočka", ["cat"], ["el gato", "la gata"], "cat"),
        W("animal", "zvíře", ["animal", "pet"], ["el animal", "la mascota"], "🐾", {
          en: "Pet = domácí mazlíček.",
        }),
      ],
      s: [
        T("Chci psa.", ["I want a dog.", "I'd like a dog."], ["Quiero un perro."], "dog"),
        T(
          "Chci kočku.",
          ["I want a cat.", "I'd like a cat."],
          ["Quiero un gato.", "Quiero una gata."],
          "cat",
        ),
        T(
          "To zvíře je moje.",
          [
            "This animal is mine.",
            "That animal is mine.",
            "The animal is mine.",
            "This is my animal.",
            "This is my pet.",
          ],
          [
            "Este animal es mío.",
            "Ese animal es mío.",
            "El animal es mío.",
            "Es mi animal.",
            "Es mi mascota.",
          ],
          "🐾",
        ),
      ],
    },
    {
      t: { en: "Food", es: "Comida", cs: "Jídlo" },
      story: {
        en: "Your pet looks at you. It wants something.",
        es: "Tu mascota te mira. Quiere algo.",
        cs: "Mazlíček se na tebe dívá. Něco chce.",
      },
      done: {
        en: "You have a bowl and some food!",
        es: "¡Tienes un cuenco y un poco de comida!",
        cs: "Máš misku a trochu jídla!",
      },
      w: [
        W("food", "jídlo", ["food"], ["la comida"], "🍽️"),
        W("water", "voda", ["water"], ["el agua"], "💧", {
          es: "Agua je ženského rodu, ale má člen el.",
        }),
        W("hungry", "hladový", ["hungry"], ["hambriento", "hambrienta"], "😋", {
          es: "Mít hlad = tener hambre.",
        }),
      ],
      s: [
        T(
          (c) => (c.pet === "cat" ? "Moje kočka má hlad." : "Můj pes má hlad."),
          (c) => [c.pet === "cat" ? "My cat is hungry." : "My dog is hungry."],
          (c) =>
            c.pet === "cat"
              ? ["Mi gato tiene hambre.", "Mi gata tiene hambre."]
              : ["Mi perro tiene hambre."],
          (c) => c.pet || "dog",
          { es: "Hlad se „má“: tener hambre." },
        ),
        T("Potřebuji jídlo.", ["I need food.", "I need some food."], ["Necesito comida."], "🍽️"),
        T(
          "Tady máš vodu.",
          [
            "Here is some water.",
            "Here's some water.",
            "Here is water.",
            "Here's water.",
            "Here you have water.",
          ],
          ["Aquí tienes agua.", "Aquí hay agua."],
          "💧",
        ),
      ],
    },
    {
      t: { en: "The shop", es: "La tienda", cs: "Obchod" },
      story: {
        en: "The food is almost gone. The town needs a shop.",
        es: "Casi no queda comida. El pueblo necesita una tienda.",
        cs: "Jídlo skoro došlo. Město potřebuje obchod.",
      },
      done: {
        en: "Now you can build a shop!",
        es: "¡Ahora puedes construir una tienda!",
        cs: "Teď můžeš postavit obchod!",
      },
      w: [
        W("shop", "obchod", ["shop", "store"], ["la tienda"], "shop", {
          en: "Shop = Británie, store = USA.",
        }),
        W("price", "cena", ["price"], ["el precio"], "🏷️"),
        W("open", "otevřeno", ["open"], ["abierto", "abierta"], "🔓"),
      ],
      s: [
        T(
          "Kde je obchod?",
          ["Where is the shop?", "Where's the shop?", "Where is the store?", "Where's the store?"],
          ["¿Dónde está la tienda?"],
          "shop",
        ),
        T(
          "Kolik to stojí?",
          [
            "How much is it?",
            "How much does it cost?",
            "What is the price?",
            "What's the price?",
            "How much is this?",
          ],
          ["¿Cuánto cuesta?", "¿Cuánto es?", "¿Cuál es el precio?"],
          "🏷️",
        ),
        T(
          "Obchod je otevřený.",
          ["The shop is open.", "The store is open."],
          ["La tienda está abierta."],
          "🔓",
        ),
      ],
    },
    {
      t: { en: "Shopping", es: "De compras", cs: "Nakupování" },
      story: {
        en: "Your shop is open, but the shelves are empty. Let's learn what to buy.",
        es: "Tu tienda está abierta, pero no hay nada. Vamos a aprender qué comprar.",
        cs: "Obchod je otevřený, ale regály jsou prázdné. Nauč se, co nakupovat.",
      },
      done: {
        en: "The shop has food now! Go shopping.",
        es: "¡Ya hay comida en la tienda! Ve de compras.",
        cs: "V obchodě je zboží! Jdi nakoupit.",
      },
      w: [
        W("bread", "chléb", ["bread"], ["el pan"], "🍞"),
        W("milk", "mléko", ["milk"], ["la leche"], "🥛"),
        W(
          "petfood",
          "granule",
          ["pet food", "dog food", "cat food"],
          ["la comida para mascotas", "el pienso"],
          "🦴",
          { en: "Pet food = jídlo pro zvířata.", es: "Pienso = granule (Španělsko)." },
        ),
      ],
      s: [
        T(
          "Chci koupit chléb.",
          [
            "I want to buy bread.",
            "I'd like to buy bread.",
            "I want to buy some bread.",
            "I'd like to buy some bread.",
          ],
          ["Quiero comprar pan."],
          "🍞",
        ),
        T(
          "Máte mléko?",
          [
            "Do you have milk?",
            "Have you got milk?",
            "Do you have any milk?",
            "Have you got any milk?",
          ],
          ["¿Tiene leche?", "¿Tienen leche?", "¿Hay leche?"],
          "🥛",
        ),
        T(
          "Potřebuji granule.",
          ["I need pet food.", "I need some pet food.", "I need dog food.", "I need cat food."],
          ["Necesito comida para mascotas.", "Necesito pienso."],
          "🦴",
        ),
      ],
    },
  ];
  OLD.forEach((lv, i) => {
    lv.w.forEach((it) => {
      it.lv = 999;
    });
    lv.s.forEach((it, k) => {
      it.lv = 999;
      it.id = `l${i + 1}s${k}`;
    });
  });
  // ── hlavní budova: kapitoly A1 z curriculum.js ──
  const CON = [
    [/\bI am\b/g, "I'm"],
    [/\bYou are\b(?![.!?])/g, "You're"],
    [/\byou are\b(?![.!?])/g, "you're"],
    [/\bHe is\b/g, "He's"],
    [/\bShe is\b/g, "She's"],
    [/\bIt is\b/g, "It's"],
    [/\bit is\b/g, "it's"],
    [/\bWe are\b/g, "We're"],
    [/\bThere is\b/g, "There's"],
    [/\bthere is\b/g, "there's"],
    [/\bWhat is\b/g, "What's"],
    [/\bWhere is\b/g, "Where's"],
    [/\bWho is\b/g, "Who's"],
    [/\bis not\b/g, "isn't"],
    [/\bdo not\b/g, "don't"],
    [/\bdoes not\b/g, "doesn't"],
    [/\bcannot\b/g, "can't"],
  ];
  const UNCON = [
    [/\bdon't\b/g, "do not"],
    [/\bcan't\b/g, "cannot"],
    [/\bisn't\b/g, "is not"],
  ];
  const expEN = (list) => [
    ...new Set(
      list.flatMap((x) => [
        x,
        CON.reduce((a, [r, b]) => a.replace(r, b), x),
        UNCON.reduce((a, [r, b]) => a.replace(r, b), x),
      ]),
    ),
  ];
  const LV = [],
    CHS = window.A1.map((ch, ci) => ({ t: { en: ch.t[0], es: ch.t[1], cs: ch.t[2] }, n: ci + 1 }));
  window.A1.forEach((ch, ci) =>
    ch.lv.forEach((l, li) => {
      const n = LV.length + 1,
        isS = !!l.tip && l.id !== "art",
        ty = l.id === "art" ? "p" : isS ? "s" : "w";
      LV.push({
        t: { en: l.t[0], es: l.t[1], cs: l.t[2] },
        ch: ci + 1,
        li: li + 1,
        tip: l.tip,
        story: li === 0 ? { en: ch.story[0], es: ch.story[1], cs: ch.story[2] } : null,
        w: l.it.map((r, k) => ({
          t: ty,
          id: `a${ci + 1}_${l.id || li + 1}_${k}`,
          cs: r[0],
          en: expEN(r[1].split("|")),
          es: r[2].split("|"),
          pic: r[3] || "",
          lv: n,
          n: r[4] || null,
        })),
        s: [],
      });
    }),
  );
  const ALL = LV.flatMap((l) => l.w),
    BYID = Object.fromEntries(
      ALL.concat(OLD.flatMap((l) => l.w.concat(l.s))).map((i) => [i.id, i]),
    );
  const NCH = CHS.length,
    CHEND = [];
  LV.forEach((l, i) => {
    CHEND[l.ch - 1] = i + 1;
  });
  const chSize = (ch) => LV.filter((l) => l.ch === ch).length;
  // kapitola, jejíž test čeká (všechny 4 levely hotové, test ještě ne)
  const testPending = () => {
    const c = C(),
      done = Math.min(c.lv - 1, LV.length),
      k = CHEND.filter((e) => e <= done).length;
    return k > (c.ch || 0) ? (c.ch || 0) + 1 : 0;
  };
  const GOODS = {
    bread: { price: 5, feed: 25, pic: "🍞" },
    milk: { price: 5, feed: 35, pic: "🥛" },
    petfood: { price: 10, feed: 100, pic: "🦴" },
  };
  const PLOTS = [
    { id: "farm", en: "Farm", es: "Granja", lv: 5 },
    { id: "shop", en: "Shop", es: "Tienda", lv: 6 },
    { id: "market", en: "Market", es: "Mercado", lv: 8 },
    { id: "bus", en: "Bus stop", es: "Parada", lv: 9 },
    { id: "cafe", en: "Café", es: "Café", lv: 10 },
    { id: "zoo", en: "Zoo", es: "Zoo", lv: 3 },
    { id: "school", en: "School", es: "Escuela", lv: 12 },
    { id: "doctor", en: "Doctor", es: "Médico", lv: 13 },
    { id: "station", en: "Station", es: "Estación", lv: 14 },
  ];

  // ── texty rozhraní (cizí jazyk + česky, dokud slovo neumíš) ──
  const UI = {
    back: ["Back", "Atrás", "Zpět", "back"],
    map: ["Map", "Mapa", "Mapa", "map"],
    level: ["Level", "Nivel", "Level"],
    words: ["Words", "Palabras", "Slova"],
    sents: ["Sentences", "Frases", "Věty"],
    next: ["Next", "Siguiente", "Další"],
    close: ["Close", "Cerrar", "Zavřít"],
    start: ["Start", "Empezar", "Začít"],
    ok: ["OK", "OK", "Potvrdit"],
    buy: ["Buy", "Comprar", "Koupit", "buy"],
    build: ["Build", "Construir", "Stavět", "build"],
    coins: ["Coins", "Monedas", "Mince", "coin"],
    food: ["Food", "Comida", "Jídlo", "food"],
    water: ["Water", "Agua", "Voda", "water"],
    shop: ["Shop", "Tienda", "Obchod", "shop"],
    price: ["Price", "Precio", "Cena", "price"],
    hungry: ["Hungry", "Hambriento", "Hladový", "hungry"],
    pet: ["Pet", "Mascota", "Mazlíček", "animal"],
    house: ["House", "Casa", "Dům", "house"],
    name: ["Name", "Nombre", "Jméno", "name"],
    soon: ["Coming soon", "Muy pronto", "Připravujeme"],
    practice: ["Practice", "Practicar", "Procvičit"],
    adopt: ["Adopt", "Adoptar", "Adoptovat"],
    new: ["new", "nueva", "nové"],
    done: ["Done!", "¡Hecho!", "Hotovo!"],
    ask: ["How much is it?", "¿Cuánto cuesta?", "Kolik to stojí?"],
  };
  function st(id) {
    const c = C();
    return c.st[id] || (c.st[id] = { c: 0, w: 0 });
  }
  const known = (id) => !!id && st(id).c >= NEED;
  function ui(k) {
    const u = UI[k],
      i = L() === "es" ? 1 : 0;
    return `<span class="ui">${esc(u[i])}${known(u[3]) ? "" : `<small>${esc(u[2])}</small>`}</span>`;
  }
  const bi = (o) => `<span class="bi">${esc(o[L()])}<small>${esc(o.cs)}</small></span>`;
  const writeIn = () =>
    L() === "es"
      ? { es: "Escribe en español:", cs: "Napiš španělsky:" }
      : { en: "Write in English:", cs: "Napiš anglicky:" };

  // ── stav ──
  const P = () => {
    const s = S();
    return s.cityP || (s.cityP = {});
  };
  // Z-97 uložený stav doplnit výchozími hodnotami (starý, poškozený nebo ručně upravený stav nesmí shodit hru)
  const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
  function normalizeState(s, c) {
    if (!isObj(s.cityP)) s.cityP = {};
    const O = [
      "st",
      "b",
      "goods",
      "slots",
      "quiz",
      "learned",
      "tsel",
      "qs",
      "pend",
      "exp",
      "cw",
      "starter",
      "tips",
      "zoo2",
      "farm2",
    ];
    O.forEach((k) => {
      if (c[k] != null && !isObj(c[k])) c[k] = {};
    });
    ["st", "b", "slots", "quiz", "learned", "tsel", "qs", "pend"].forEach((k) => {
      if (!isObj(c[k])) c[k] = {};
    });
    if (!isObj(c.goods)) c.goods = { bread: 0, milk: 0, petfood: 0 };
    if (!Array.isArray(c.orders)) c.orders = [];
    if (!Number.isFinite(+c.lv) || c.lv < 1) c.lv = 1;
    c.lv = +c.lv;
    if (!Number.isFinite(+c.ch) || c.ch < 0) c.ch = 0;
    c.ch = +c.ch;
    if (!Number.isFinite(+c.coins)) c.coins = 0;
    if (c.part !== "w" && c.part !== "s") c.part = "w";
    if (c.pet != null && (!isObj(c.pet) || !/^(dog|cat)$/.test(c.pet.kind))) c.pet = null;
    if (c.eco != null && !isObj(c.eco)) delete c.eco;
    if (isObj(c.eco)) {
      const e = c.eco;
      ["bank", "stars"].forEach((k) => {
        if (!isObj(e[k])) e[k] = {};
      });
      if (!isObj(e.food)) e.food = { stock: 0, cov: 1, prod: 0 };
    }
    return c;
  }
  function C() {
    const s = S();
    if (!isObj(s.city2)) s.city2 = {};
    const c =
      s.city2[s.lang] ||
      (s.city2[s.lang] = {
        v2: 1,
        v3: 1,
        v4: 1,
        ch: 0,
        lv: 1,
        part: "w",
        coins: 0,
        st: {},
        pet: null,
        b: {},
        goods: { bread: 0, milk: 0, petfood: 0 },
      });
    if (!c._n) {
      normalizeState(s, c);
      Object.defineProperty(c, "_n", { value: 1, enumerable: false });
    }
    if (!c.v2) {
      c.v2 = 1;
      c.fogGone = c.lv > 2;
      c.lv = 1;
      c.part = "w";
      c.ch = 0;
      c.learned = {};
      A.save();
    }
    if (!c.v4) {
      c.v4 = 1;
      if (c.lv >= 3) {
        c.lv++;
        const L2 = {};
        Object.entries(c.learned || {}).forEach(([k, v]) => {
          const m = k.match(/^(\d+)(\w)$/);
          L2[m && +m[1] >= 3 ? +m[1] + 1 + m[2] : k] = v;
        });
        c.learned = L2;
      }
      A.save();
    }
    if (!c.v7) {
      c.v7 = 1;
      if (c.slots && c.slots.shop != null && (c.ch || 0) < 5) {
        delete c.slots.shop;
        c.b.shop = false;
      }
      if ((c.shopLv || 0) > 1) c.shopLv = 1;
      if ((c.ch || 0) < 5) c.shopLv = 0;
      Object.keys(c.st || {}).forEach((k) => {
        if (/^sh[234]_/.test(k)) delete c.st[k];
      });
      ["sh2", "sh3", "sh4"].forEach((k) => {
        if (c.learned) delete c.learned[k];
      });
      A.save();
    }
    if (!c.v6) {
      c.v6 = 1;
      Object.keys(c.st || {}).forEach((k) => {
        if (/^a3_|^sh[234]_/.test(k)) delete c.st[k];
      });
      const L3 = LV.filter((l) => l.ch === 3).map((l) => LV.indexOf(l) + 1);
      if (c.learned)
        Object.keys(c.learned).forEach((k) => {
          if (L3.includes(parseInt(k))) delete c.learned[k];
        });
      ["living3", "zoo3"].forEach((k) => {
        if (c.quiz) delete c.quiz[k];
        if (c.qs) delete c.qs[k];
        if (c.runs) delete c.runs[k];
      });
      if ((c.shopLv || 0) > 1) c.shopLv = 1;
      ["sh2", "sh3", "sh4"].forEach((k) => {
        if (c.learned) delete c.learned[k];
      });
      A.save();
    }
    if (!c.v5) {
      c.v5 = 1;
      ["living2", "living3", "living4"].forEach((k) => {
        if (c.quiz) delete c.quiz[k];
        if (c.qs) delete c.qs[k];
        if (c.runs) delete c.runs[k];
      });
      if (c.qs)
        Object.keys(c.qs).forEach((k) => {
          if (/^zoo/.test(k)) delete c.qs[k];
        });
      A.save();
    }
    if (!c.v9) {
      c.v9 = 1;
      c.onb = c.lv > 1 || (c.ch || 0) >= 1 ? 3 : 1;
      A.save();
    }
    if (!c.v8) {
      c.v8 = 1;
      c.cw = c.cw || {};
      LV.forEach((l, i) => {
        if (l.ch && i + 1 < c.lv) c.cw[l.ch] = 1;
      });
      if (c.lv > 1) c.stSkip = 1;
      A.save();
    }
    if (!c.v3) {
      c.v3 = 1;
      if ((c.ch || 0) < 4) {
        c.pet = null;
        if (c.own) {
          delete c.own.collar;
          delete c.own.home;
        }
        delete c.fur;
        if (c.quiz)
          Object.keys(c.quiz).forEach((k) => {
            if (/^pet/.test(k)) delete c.quiz[k];
          });
        if (c.runs)
          Object.keys(c.runs).forEach((k) => {
            if (/^pet/.test(k)) delete c.runs[k];
          });
        if (c.tsel) delete c.tsel.pet;
      }
      A.save();
    }
    return c;
  }
  const save = () => A.save();
  const ctx = () => ({ name: P().name || "Alex", pet: C().pet && C().pet.kind, g: P().g });
  const tx = (it, f) => {
    const v = it[f];
    return typeof v === "function" ? v(ctx()) : v;
  };
  const wallet = () => C().lv > 1 || C().ch > 0;
  // odměny: 1. dokončení plně, 2. polovina, 3. a další čtvrtina (zlomky mincí se sčítají)
  const MULT = [1, 0.5, 0.25];
  const runs = (key) => {
    const r = (C().runs || {})[key];
    return r != null ? r : (C().quiz || {})[key] ? 1 : 0;
  };
  const mult = (key) => (key === "practice" ? 0.25 : MULT[Math.min(runs(key), 2)]);
  // Z-75 odměny se nepřičítají hned: čekají v bublině „🪙 N“ u budovy na mapě (nepropadají)
  let RWB = "main";
  const PENDB = (b) =>
    ({ zoo: "zoo", market: "market", farm: "farm", store: "shop", shop: "shop" })[b] || "main";
  function earn(v, bid) {
    v = Math.floor(v);
    if (v <= 0) return 0;
    const c = C(),
      p = c.pend || (c.pend = {}),
      b = PENDB(bid || RWB);
    p[b] = (p[b] || 0) + v;
    return v;
  }
  const WAIT = " čeká na mapě";
  function pay(base, key) {
    const c = C(),
      v = base * mult(key);
    c.cfrac = (c.cfrac || 0) + v;
    const add = Math.floor(c.cfrac + 1e-9);
    c.cfrac -= add;
    earn(add);
    return v;
  }
  function finishRun(key) {
    const c = C();
    c.runs = c.runs || {};
    c.runs[key] = runs(key) + 1;
    save();
  }
  // Z-26 jen celá čísla: dolů na celé, malá odměna se ukáže jako „<1“
  const fmt = (v) => (v > 0 && v < 1 ? "<1" : String(Math.floor(v + 1e-9)));
  function hunger() {
    const p = C().pet;
    if (!p || !p.ts) return 100;
    return Math.max(0, Math.round(p.h - ((Date.now() - p.ts) / 36e5) * DECAY));
  }
  function pending() {
    const c = C();
    if (c.lv > 1 && !P().g) return "avatar";
    if (c.ch >= 1 && !c.pet) return "pet";
    return null;
  }

  // ── kontrola ──
  function check(raw, answers, strip, needQ) {
    const n = (s) => {
      let t = norm(s).t;
      if (strip) t = t.replace(ART[L()], "");
      return t;
    };
    const i = n(raw);
    if (!i) return { s: "empty" };
    let best = null;
    const iq = norm(raw).q;
    for (const a of answers) {
      const t = n(a),
        nq = needQ && norm(a).q && !iq;
      if (i === t) {
        if (nq) {
          best = best || { s: "noq", a };
          continue;
        }
        return { s: "ok", a };
      }
      if (noAcc(i) === noAcc(t)) {
        if (nq) {
          best = best || { s: "noq", a };
          continue;
        }
        best = { s: "accent", a };
      }
    }
    return best || { s: "bad" };
  }
  const revHTML = (arr) =>
    arr
      .slice(0, 3)
      .map((v) => `<span>${esc(v)}</span>`)
      .join("");

  // ── grafika ──
  function AV(g, look) {
    look = look || P().look || {};
    const shirt = look.shirt || (g === "f" ? "#e86f9a" : "#4a7bd6"),
      hair = look.hair || "#6b4226",
      skin = "#f3c9a0";
    return `<ellipse cx="50" cy="132" rx="26" ry="6" fill="rgba(0,0,0,.15)"/><rect x="39" y="98" width="9" height="32" rx="4" fill="${look.trousers || "#3b3f58"}"/><rect x="52" y="98" width="9" height="32" rx="4" fill="${look.trousers || "#3b3f58"}"/>${look.shoes ? `<ellipse cx="42" cy="130" rx="8" ry="4.5" fill="${look.shoes}" stroke="#bbb"/><ellipse cx="58" cy="130" rx="8" ry="4.5" fill="${look.shoes}" stroke="#bbb"/>` : ""}<path d="M34 70 L20 92" stroke="${skin}" stroke-width="8" stroke-linecap="round"/><path d="M66 70 L80 92" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>${g === "f" ? `<path d="M36 62 h28 l10 44 h-48z" fill="${shirt}"/><path d="M25 46 Q22 14 50 15 Q78 14 75 46 L76 74 Q66 66 68 46 Q62 30 50 30 Q38 30 32 46 Q34 66 24 74Z" fill="${hair}"/>` : `<rect x="31" y="62" width="38" height="42" rx="12" fill="${shirt}"/>`}<circle cx="50" cy="42" r="22" fill="${skin}"/>${g === "f" ? `<path d="M28 40 Q30 18 50 18 Q70 18 72 40 Q60 30 50 30 Q40 30 28 40Z" fill="${hair}"/>` : `<path d="M27 40 Q28 16 50 17 Q73 16 73 40 Q66 27 50 29 Q35 27 27 40Z" fill="${hair}"/>`}<circle cx="42" cy="44" r="${look.eye ? 3.6 : 2.8}" fill="${look.eye || "#2a1d14"}"/><circle cx="58" cy="44" r="${look.eye ? 3.6 : 2.8}" fill="${look.eye || "#2a1d14"}"/>${look.nose ? `<ellipse cx="50" cy="49" rx="${look.nose === "big" ? 5.5 : 3}" ry="${look.nose === "big" ? 4.5 : 2.5}" fill="#e3a07a"/>` : ""}${look.lips === "small" ? `<path d="M46 54 Q50 58 54 54 Z" fill="#e0614f"/>` : look.lips ? `<path d="M42 51 Q50 61 58 51 Z" fill="${look.lips}"/>` : `<path d="M43 52 Q50 58 57 52" stroke="#2a1d14" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}${look.glasses ? `<circle cx="42" cy="44" r="7" fill="rgba(255,255,255,.25)" stroke="#2a1d14" stroke-width="2"/><circle cx="58" cy="44" r="7" fill="rgba(255,255,255,.25)" stroke="#2a1d14" stroke-width="2"/><path d="M49 44 h2 M35 43 l-6 -2 M65 43 l6 -2" stroke="#2a1d14" stroke-width="2"/>` : ""}${look.hat ? `<path d="M27 32 Q28 10 50 10 Q72 10 73 32 Z" fill="${look.hat}"/><path d="M68 30 h18 a3.5 3.5 0 0 1 0 7 h-18z" fill="${look.hat}"/>` : ""}<circle cx="36" cy="51" r="4" fill="#f77" opacity=".35"/><circle cx="64" cy="51" r="4" fill="#f77" opacity=".35"/>`;
  }
  function PETSVG(k, collar, pal, ex) {
    const X = ex
      ? `<circle cx="-5" cy="84" r="6" fill="#e0614f"/><path d="M78 82 h24 a12 7 0 0 1 -24 0z" fill="#3b6fd8"/><ellipse cx="90" cy="82" rx="12" ry="2.5" fill="#8a5a2b"/>` +
        (k === "dog"
          ? `<g transform="translate(6,52) rotate(-20)"><rect x="-8" y="-2" width="16" height="4" rx="2" fill="#fff" stroke="#bbb"/><circle cx="-8" cy="-2" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="-8" cy="2" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="8" cy="-2" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="8" cy="2" r="2.6" fill="#fff" stroke="#bbb"/></g>`
          : `<g transform="translate(8,66)"><ellipse rx="7" ry="3.5" fill="#7fa7c9"/><path d="M6 0 l6 -4 v8z" fill="#7fa7c9"/><circle cx="-4" cy="-1" r="1" fill="#222"/></g>`)
      : "";
    const P0 =
      k === "dog"
        ? {
            fur: "#c98b4f",
            head: "#d9a066",
            leg: "#b87a40",
            ear: "#8a5a2b",
            tail: "#c98b4f",
            eye: null,
            nose: "#2a1d14",
          }
        : {
            fur: "#f0a050",
            head: "#f0a050",
            leg: "#e98a3a",
            ear: null,
            tail: "#e98a3a",
            eye: null,
            nose: "#e0607a",
          };
    const q = Object.assign({}, P0, pal || {});
    const col = collar
      ? k === "dog"
        ? `<path d="M28 52 q9 7 18 -1" stroke="#e0614f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="37" cy="57" r="3.2" fill="#ffd23f"/>`
        : `<path d="M17 50 q11 7 22 0" stroke="#3566d6" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="55" r="3" fill="#ffd23f"/>`
      : "";
    if (k === "dog")
      return (
        `<ellipse cx="42" cy="76" rx="26" ry="5" fill="rgba(0,0,0,.15)"/><path d="M66 52 q14 -8 10 -22" stroke="${q.tail}" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="30" y="58" width="8" height="18" rx="4" fill="${q.leg}"/><rect x="54" y="58" width="8" height="18" rx="4" fill="${q.leg}"/>${q.paw ? `<ellipse cx="34" cy="76" rx="6" ry="3.5" fill="${q.paw}" stroke="#ccc"/><ellipse cx="58" cy="76" rx="6" ry="3.5" fill="${q.paw}" stroke="#ccc"/>` : ""}<ellipse cx="48" cy="56" rx="24" ry="15" fill="${q.fur}"/><circle cx="26" cy="38" r="17" fill="${q.head}"/><ellipse cx="12" cy="40" rx="6" ry="12" fill="${q.ear}"/><ellipse cx="40" cy="38" rx="6" ry="12" fill="${q.ear}"/>${q.eye ? `<circle cx="21" cy="36" r="3.4" fill="${q.eye}"/><circle cx="31" cy="36" r="3.4" fill="${q.eye}"/>` : `<circle cx="21" cy="36" r="2.6" fill="#2a1d14"/><circle cx="31" cy="36" r="2.6" fill="#2a1d14"/>`}<ellipse cx="26" cy="45" rx="4.5" ry="3.2" fill="${q.nose}"/>${q.tongue ? `<ellipse cx="26" cy="54" rx="3.5" ry="4.5" fill="${q.tongue}"/>` : ""}<path d="M22 50 q4 4 8 0" stroke="#2a1d14" stroke-width="2" fill="none" stroke-linecap="round"/>` +
        col +
        X
      );
    return (
      `<ellipse cx="42" cy="76" rx="24" ry="5" fill="rgba(0,0,0,.15)"/><path d="M64 66 Q84 60 74 38" stroke="${q.tail}" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="46" cy="60" rx="22" ry="16" fill="${q.fur}"/><path d="M12 30 L16 8 L30 22Z M44 30 L40 8 L26 22Z" fill="${q.head}"/>${q.ear ? `<path d="M15 24 L17 13 L24 21Z M41 24 L39 13 L32 21Z" fill="${q.ear}"/>` : ""}<circle cx="28" cy="36" r="17" fill="${q.head}"/>${q.eye ? `<circle cx="21" cy="33" r="3.4" fill="${q.eye}"/><circle cx="35" cy="33" r="3.4" fill="${q.eye}"/>` : `<path d="M17 33 q4 -4 8 0 M31 33 q4 -4 8 0" stroke="#2a1d14" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}<path d="M25 41 h6 l-3 3z" fill="${q.nose}"/><path d="M8 40 H20 M8 46 L20 44 M36 40 H48 M36 44 L48 46" stroke="#2a1d14" stroke-width="1.3" opacity=".6"/><ellipse cx="36" cy="74" rx="7" ry="4" fill="${q.paw || q.leg}" ${q.paw ? 'stroke="#ccc"' : ""}/><ellipse cx="56" cy="74" rx="7" ry="4" fill="${q.paw || q.leg}" ${q.paw ? 'stroke="#ccc"' : ""}/>` +
      col +
      X
    );
  }
  // ── grafika: sdílené přechody ──
  const DEFS = `<defs><radialGradient id="gpad"><stop offset="0" stop-color="#95b43a"/><stop offset=".75" stop-color="#90b23a"/><stop offset="1" stop-color="#8db03b" stop-opacity="0"/></radialGradient><filter id="gblur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="gblur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e8d6b2"/></linearGradient>
<linearGradient id="gSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dcc69c"/><stop offset="1" stop-color="#bfa173"/></linearGradient>
<linearGradient id="gRoof" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c24a2c"/><stop offset=".7" stop-color="#e5734a"/><stop offset="1" stop-color="#f39a6c"/></linearGradient>
<linearGradient id="gRoofS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4442a"/><stop offset="1" stop-color="#8a321e"/></linearGradient>
<linearGradient id="gRoofG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#23805a"/><stop offset=".7" stop-color="#36a273"/><stop offset="1" stop-color="#5cc493"/></linearGradient>
<linearGradient id="gRoofGS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f7450"/><stop offset="1" stop-color="#155a3c"/></linearGradient>
<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f6ff"/><stop offset=".55" stop-color="#8fcbf0"/><stop offset="1" stop-color="#5aa3d6"/></linearGradient>
<linearGradient id="gWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a2b"/><stop offset=".5" stop-color="#a56d38"/><stop offset="1" stop-color="#7a4e24"/></linearGradient>
<radialGradient id="gBadge" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8fd0ff"/><stop offset=".55" stop-color="#2f7be0"/><stop offset="1" stop-color="#1b4fa6"/></radialGradient>
<radialGradient id="gBadgeG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c9f59a"/><stop offset=".55" stop-color="#5cb83a"/><stop offset="1" stop-color="#3a8a22"/></radialGradient>
<radialGradient id="gBadgeL" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f2f2f2"/><stop offset=".6" stop-color="#a9aeb6"/><stop offset="1" stop-color="#7c818a"/></radialGradient>
<radialGradient id="gGrass" cx=".5" cy=".48" r=".62"><stop offset="0" stop-color="#bfe394"/><stop offset=".7" stop-color="#9ccf6c"/><stop offset="1" stop-color="#7fb655"/></radialGradient>
<linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead2"/><stop offset="1" stop-color="#cdb48a"/></linearGradient>
<linearGradient id="gWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a6e0fa"/><stop offset="1" stop-color="#3f97d1"/></linearGradient>
<radialGradient id="gTree" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#a6dc72"/><stop offset=".6" stop-color="#4f9a3a"/><stop offset="1" stop-color="#2f6e2a"/></radialGradient>
<radialGradient id="gDirt" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ecd9a8"/><stop offset="1" stop-color="#d4b97c"/></radialGradient>
<linearGradient id="gField" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d77a"/><stop offset="1" stop-color="#d9b44a"/></linearGradient>
</defs>`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const pts = (a) => a.map((p) => p.map((v) => Math.round(v * 10) / 10).join(",")).join(" ");
  function win(x, y, w = 11, h = 12) {
    return `<rect x="${x - 1.5}" y="${y - 1.5}" width="${w + 3}" height="${h + 3}" rx="1.5" fill="#fff" stroke="#b79a6c" stroke-width=".8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#gGlass)"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fff" stroke-width="1.4"/><path d="M${x + 1.5} ${y + h - 2}l${w * 0.45} ${-h * 0.7}" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/><rect x="${x - 3}" y="${y + h + 1.5}" width="${w + 6}" height="2.6" rx="1" fill="#d8c29a"/><rect x="${x - 3}" y="${y + h + 3.6}" width="${w + 6}" height="1.4" fill="rgba(0,0,0,.15)"/>`;
  }
  function door(x, w = 13, h = 19, c = "url(#gWood)") {
    return `<path d="M${x - w / 2 - 2} 0v${-h + w / 2}a${w / 2 + 2} ${w / 2 + 2} 0 0 1 ${w + 4} 0v${h - w / 2}z" fill="#c9ae7f"/><path d="M${x - w / 2} 0v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${c}"/><path d="M${x} 0v${-h + 1}" stroke="rgba(0,0,0,.2)" stroke-width="1"/><circle cx="${x + w / 2 - 3}" cy="${-h * 0.45}" r="1.3" fill="#ffd23f"/>`;
  }
  // budova v pohledu 3/4: počátek = střed přední hrany u země
  function bld({
    w = 60,
    h = 32,
    dx = 16,
    dy = 11,
    rh = 18,
    wall = "url(#gWall)",
    side = "url(#gSide)",
    roof = "url(#gRoof)",
    roofS = "url(#gRoofS)",
    front = "",
    onRoof = "",
  }) {
    const W = w / 2,
      R = -h - dy / 2 - rh,
      A = [-W - 3, -h + 2],
      B = [W + 3, -h + 2],
      C2 = [W + dx / 2, R],
      D = [-W + dx / 2, R];
    const tiles = [0.25, 0.5, 0.75]
      .map((t) => {
        const p = lerp(A, D, t),
          q = lerp(B, C2, t);
        return `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="rgba(0,0,0,.13)" stroke-width="1.2"/>`;
      })
      .join("");
    return (
      `<ellipse cx="${dx / 2 - 4}" cy="1" rx="${W + dx / 2 + 9}" ry="${dy / 2 + 4}" fill="rgba(40,60,20,.22)"/>` +
      `<polygon points="${pts([
        [W, 0],
        [W + dx, -dy],
        [W + dx, -h - dy],
        [W, -h],
      ])}" fill="${side}"/>` +
      `<rect x="${-W}" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${-W}" y="-3" width="${w}" height="3" fill="rgba(0,0,0,.1)"/>` +
      `<polygon points="${pts([B, [W + dx + 3, -h - dy + 2], C2])}" fill="${roofS}"/>` +
      `<polygon points="${pts([A, B, C2, D])}" fill="${roof}"/>${tiles}<path d="M${D[0]} ${D[1]}L${C2[0]} ${C2[1]}" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round"/><path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>` +
      onRoof +
      front
    );
  }
  const HOUSE = bld({
    w: 64,
    h: 34,
    onRoof: `<polygon points="18,-58 25,-58 25,-46 18,-50" fill="#a8432c"/><rect x="16" y="-61" width="11" height="4" rx="1" fill="#8a321e"/>`,
    front:
      door(0) +
      win(-26, -25) +
      win(15, -25) +
      `<g><circle cx="-24" cy="-3" r="5" fill="#4f9a3a"/><circle cx="-19" cy="-2" r="4" fill="#5fb045"/><circle cx="-23" cy="-5" r="1.4" fill="#ff7a9a"/><circle cx="-18" cy="-4" r="1.4" fill="#ffd23f"/></g><g><circle cx="22" cy="-3" r="5" fill="#4f9a3a"/><circle cx="27" cy="-2" r="4" fill="#5fb045"/><circle cx="23" cy="-5" r="1.4" fill="#ff7a9a"/></g>`,
  });
  const SHOP = (lbl) =>
    bld({
      w: 60,
      h: 32,
      roof: "url(#gRoofG)",
      roofS: "url(#gRoofGS)",
      front:
        `${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${-32 + k * 10.67} -27 h10.67 v7 a5.33 4 0 0 1 -10.67 0z" fill="${k % 2 ? "#fff" : "#2f9e6a"}"/>`).join("")}<rect x="-32" y="-28" width="64" height="2" fill="#1f7450"/>` +
        door(0, 12, 17, "#3b6fd8") +
        `<rect x="-26" y="-15" width="16" height="12" fill="url(#gGlass)" stroke="#fff" stroke-width="1.5"/><rect x="10" y="-15" width="16" height="12" fill="url(#gGlass)" stroke="#fff" stroke-width="1.5"/><circle cx="-22" cy="-6" r="2" fill="#e0614f"/><circle cx="-16" cy="-6" r="2" fill="#ffd23f"/><circle cx="18" cy="-7" r="2.5" fill="#f3c06a"/>`,
      onRoof: `<g transform="translate(8,-50)"><rect x="-22" y="-8" width="44" height="14" rx="3" fill="#1f7450" stroke="#fff" stroke-width="1.5"/><text y="2.5" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${lbl}</text></g>`,
    });
  const VB_H = "-46 -66 104 76",
    VB_S = "-46 -62 104 72";
  function badge(t, kind = "", r = 11) {
    const g = kind === "g" ? "gBadgeG" : kind === "l" ? "gBadgeL" : "gBadge";
    return `<g><circle r="${r + 1}" cy="1.5" fill="rgba(0,0,0,.25)"/><circle r="${r}" fill="url(#${g})" stroke="#fff" stroke-width="2.2"/><ellipse cy="${-r * 0.45}" rx="${r * 0.6}" ry="${r * 0.3}" fill="rgba(255,255,255,.45)"/>${t === "lock" ? `<g transform="scale(.62) translate(0,1)"><path d="M-6 -2 v-5 a6 6 0 0 1 12 0 v5" stroke="#fff" stroke-width="3" fill="none"/><rect x="-9" y="-3" width="18" height="13" rx="3" fill="#fff"/></g>` : `<text y="4.5" text-anchor="middle" font-size="${String(t).length > 1 ? 11 : 13}" font-weight="800" fill="#fff" style="paint-order:stroke" stroke="rgba(0,0,0,.25)" stroke-width="1.5">${t}</text>`}</g>`;
  }
  function banner(t, y = 12) {
    const w = Math.max(40, t.length * 6.4 + 14);
    return `<g transform="translate(0,${y})"><rect x="${-w / 2}" y="-7" width="${w}" height="15" rx="7.5" fill="rgba(0,0,0,.18)" transform="translate(0,1.5)"/><rect x="${-w / 2}" y="-7" width="${w}" height="15" rx="7.5" fill="#fff8e6" stroke="#c9a46a" stroke-width="1.2"/><text y="3.8" text-anchor="middle" font-size="10" font-weight="700" fill="#6b4a1e">${esc(t)}</text></g>`;
  }
  function tree(x, y, s = 1, k = 0) {
    return k % 3 === 2
      ? `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="3" cy="1" rx="7" ry="3" fill="rgba(40,60,20,.25)"/><ellipse cy="-14" rx="5.5" ry="15" fill="#2f6e2a"/><ellipse cx="-1.5" cy="-17" rx="3" ry="11" fill="#4f9a3a"/></g>`
      : `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="4" cy="1" rx="12" ry="4" fill="rgba(40,60,20,.25)"/><rect x="-1.5" y="-8" width="3" height="9" fill="#7a4e24"/><circle cy="-15" r="11" fill="url(#gTree)"/><circle cx="-4" cy="-19" r="4" fill="rgba(255,255,255,.18)"/></g>`;
  }
  function rnd(seed) {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  }
  const shopLbl = () => (L() === "es" ? "TIENDA" : "SHOP");
  function pic(p, en, cs) {
    if (typeof p === "function") p = p(ctx());
    {
      const col = colorOf(cs);
      if (col) return swatch(COLOR_HEX[col], "pimg");
      const abs = ABSTRACT.test(String(en || "").toLowerCase());
      const src = abs
        ? null
        : cardSrc(en) ||
          (typeof p === "string" && !/^[\x00-\x7f]*$/.test(p) ? cardSrc(emoCard(p)) : null) ||
          (p === "dog" || p === "cat" ? cardSrc(p) : null);
      if (src) return `<img class="cimg pimg" src="${src}" alt="" loading="lazy" decoding="async">`;
    }
    if (p === "m" || p === "f") return `<svg viewBox="0 0 100 140">${AV(p, {})}</svg>`;
    if (p === "house" || p === "shop")
      return `<img class="pimg mapi" src="img/map/${p}.webp?v=${MAPV}" alt="">`;
    if (p === "behind")
      return `<svg viewBox="0 0 100 100"><g transform="translate(22,-12) scale(.8)" opacity=".9">${`<g fill="#3b6fd8"><circle cx="50" cy="30" r="10" fill="#f3c9a0"/><rect x="40" y="42" width="20" height="30" rx="7"/><rect x="42" y="70" width="6" height="22" rx="3" fill="#3b3f58"/><rect x="52" y="70" width="6" height="22" rx="3" fill="#3b3f58"/></g>`}</g>${`<rect x="22" y="48" width="56" height="44" rx="4" fill="#d9a066" stroke="#a56d38" stroke-width="3"/><path d="M22 48 L50 26 L78 48Z" fill="#e0614f"/>`}</svg>`;
    if (p === "front")
      return `<svg viewBox="0 0 100 100">${`<rect x="22" y="48" width="56" height="44" rx="4" fill="#d9a066" stroke="#a56d38" stroke-width="3"/><path d="M22 48 L50 26 L78 48Z" fill="#e0614f"/>`}<g transform="translate(-6,8)">${`<g fill="#3b6fd8"><circle cx="50" cy="30" r="10" fill="#f3c9a0"/><rect x="40" y="42" width="20" height="30" rx="7"/><rect x="42" y="70" width="6" height="22" rx="3" fill="#3b3f58"/><rect x="52" y="70" width="6" height="22" rx="3" fill="#3b3f58"/></g>`}</g></svg>`;
    if (p === "dog" || p === "cat") return `<svg viewBox="0 0 90 84">${PETSVG(p)}</svg>`;
    return `<span class="emo">${p}</span>`;
  }
  function zooArt() {
    const f = [];
    for (let a = 0; a < 360; a += 20) {
      const r = (a * Math.PI) / 180;
      f.push([Math.cos(r) * 36, Math.sin(r) * 16 - 8]);
    }
    return (
      `<ellipse cx="0" cy="-6" rx="42" ry="20" fill="rgba(40,60,20,.2)"/><ellipse cx="0" cy="-8" rx="38" ry="17" fill="#b5dd84"/><ellipse cx="-14" cy="-12" rx="12" ry="5" fill="url(#gWater)"/>` +
      f
        .filter((p) => p[1] < -8)
        .map(
          (p) => `<rect x="${p[0] - 1.2}" y="${p[1] - 8}" width="2.4" height="9" fill="#8a5a2b"/>`,
        )
        .join("") +
      tree(16, -14, 0.55, 0) +
      tree(26, -6, 0.5, 2) +
      `<text x="-14" y="-4" font-size="15" text-anchor="middle">🦒</text><text x="6" y="2" font-size="14" text-anchor="middle">🐘</text><text x="-24" y="4" font-size="11" text-anchor="middle">🦓</text>` +
      f
        .filter((p) => p[1] >= -8)
        .map(
          (p) => `<rect x="${p[0] - 1.2}" y="${p[1] - 8}" width="2.4" height="9" fill="#a56d38"/>`,
        )
        .join("") +
      `<path d="M${f
        .filter((p) => p[1] >= -8)
        .map((p) => `${p[0]} ${p[1] - 5}`)
        .join("L")}" stroke="#a56d38" stroke-width="1.5" fill="none"/>` +
      `<g transform="translate(0,8)"><rect x="-16" y="-20" width="4" height="20" fill="#8a5a2b"/><rect x="12" y="-20" width="4" height="20" fill="#8a5a2b"/><path d="M-18 -18 q18 -14 36 0 v5 q-18 -12 -36 0z" fill="#ffd23f" stroke="#c99a2a" stroke-width="1"/><text y="-17" text-anchor="middle" font-size="8" font-weight="800" fill="#7a4b24">ZOO</text></g>`
    );
  }
  function siteArt() {
    return (
      `<polygon points="-34,2 0,-14 38,2 4,18" fill="rgba(40,60,20,.18)" transform="translate(0,2)"/><polygon points="-34,0 0,-16 38,0 4,16" fill="url(#gDirt)" stroke="#c9a46a" stroke-width="1.2"/>` +
      [
        [-26, -2],
        [-12, -9],
        [2, -15],
        [18, -8],
        [32, -1],
        [20, 6],
        [4, 13],
        [-12, 7],
      ]
        .map(
          ([x, y]) => `<rect x="${x - 1.2}" y="${y - 9}" width="2.4" height="10" fill="#a56d38"/>`,
        )
        .join("") +
      `<path d="M-26 -8L-12 -15L2 -21L18 -14L32 -7" stroke="#a56d38" stroke-width="1.5" fill="none"/><rect x="-6" y="-4" width="20" height="4" fill="#c98b4f" transform="rotate(-8)"/><rect x="-4" y="1" width="18" height="4" fill="#b87a40" transform="rotate(6)"/>`
    );
  }
  function pad() {
    return `<g pointer-events="none"><ellipse cx="0" cy="2" rx="40" ry="28" fill="url(#gpad)" filter="url(#gblur)"/>${[
      [-22, -6],
      [18, 14],
      [26, -8],
      [-14, 16],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y}l1.5-4 1.5 4m1-1 1.5-3 1 3" stroke="#6f9a2c" stroke-width="1" fill="none"/>`,
      )
      .join("")}</g>`;
  }
  function lotArt() {
    return `<polygon points="-34,0 0,-16 38,0 4,16" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.55)" stroke-width="1.5" stroke-dasharray="3 3"/><g opacity=".28" transform="translate(-4,6) scale(.7)">${bld({ w: 50, h: 28, wall: "#fff", side: "#e8f2dc", roof: "#fff", roofS: "#e8f2dc" })}</g>`;
  }

  // parcely na podkladu img/map-vesnice.webp (2688×1520, ve SVG 1344×760); souřadnice v prostoru budov: dům = 200,168, měřítko 2; 0–5 vnitřní okruh, 6–7 venku
  const SLOTP = [
    [194, 87],
    [306.5, 134.5],
    [306.5, 234.5],
    [196, 283],
    [80, 234.5],
    [80, 134.5],
    [-70, 193],
    [463.5, 193],
  ];
  // Z-28 telefon na výšku: img/map-vesnice-vyska.webp (1520×2688, ve SVG 760×1344), dům 380,643, parcely změřené na obrázku; vnější parcely se nezobrazují
  const SLOTP_P = [
    [200, 67.4],
    [313.9, 116.9],
    [313.9, 219.7],
    [200, 271.4],
    [86.1, 219.7],
    [86.1, 116.9],
  ];
  const INNER = [0, 1, 2, 3, 4, 5],
    OUTER = { 6: { id: "doctor", ch: 10 }, 7: { id: "bus", ch: 10 } };
  let PORT = false;
  // Z-65 na výšku: otevřená klávesnice zmenší výšku okna, ale telefon je pořád na výšku
  // Z-78 orientace se NEurčuje z innerWidth/innerHeight: s interactive-widget=resizes-content je otevřená klávesnice zmenší a telefon na výšku by vypadal naležato
  const typingNow = () => {
    const f = document.activeElement;
    return (
      (!!f &&
        /INPUT|TEXTAREA|SELECT/.test(f.tagName) &&
        !f.readOnly &&
        !/checkbox|radio|range|button/.test(f.type || "")) ||
      (f && f.isContentEditable)
    );
  };
  const isMob = () =>
    Math.min(screen.width, screen.height) < 760 &&
    (matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0);
  let LAND0 = null;
  function isLand() {
    if (isMob()) {
      const t = screen.orientation && screen.orientation.type;
      if (t) return t.startsWith("landscape");
      if (typeof window.orientation === "number") return Math.abs(window.orientation) === 90;
      return screen.width > screen.height;
    }
    // počítač / bez dotyku: podle okna, ale během psaní drž poslední stav
    if (typingNow() && LAND0 !== null) return LAND0;
    return (LAND0 = innerWidth > innerHeight);
  }
  const isPort = () => innerWidth < 760 && !isLand();
  const sp = (k) => (PORT && SLOTP_P[k]) || SLOTP[k];
  let MW = 1344,
    MH = 760,
    MOX = 280,
    MOY = -26,
    MS = 2,
    MIMG = "img/map-vesnice.webp?v=11301257";
  let VB = { x: 0, y: 0, w: MW, h: MH };
  // výška mapy na výšku = obrazovka bez horního okraje a panelu budov
  const PORT_FREE = 86;
  function mapVB() {
    PORT = isPort();
    if (!PORT) {
      MW = 1344;
      MH = 760;
      MOX = 280;
      MOY = -26;
      MS = 2;
      MIMG = "img/map-vesnice.webp?v=11301257";
      return (VB = { x: 0, y: 0, w: MW, h: MH });
    }
    MW = 760;
    MH = 1344;
    MS = 1.8;
    MOX = 380 - MS * 200;
    MOY = 643 - MS * 168;
    MIMG = "img/map-vesnice-vyska.webp?v=11301257";
    const W = Math.max(300, innerWidth),
      H = Math.max(
        360,
        (window.visualViewport && !document.body.classList.contains("kbd")
          ? visualViewport.height
          : innerHeight) -
          PORT_FREE -
          (DEV() ? 42 : 0),
      ),
      a = W / H;
    if (a < MW / MH) {
      const w = Math.max(560, MH * a);
      return (VB = { x: (MW - w) / 2, y: 0, w, h: w / a });
    }
    const h = MW / a;
    return (VB = { x: 0, y: Math.min(MH - h, Math.max(0, 643 - h / 2)), w: MW, h });
  }
  const mpos = (x, y) => [MOX + MS * x, MOY + MS * y];
  const unlockTxt = (n) =>
    n >= 99 ? "brzy" : `Otevře se po kapitole ${n} – ${CHS[n - 1] ? CHS[n - 1].t.cs : ""}`;
  const IMPL = ["zoo", "shop", "farm", "market"],
    PIC = {
      farm: "🚜",
      zoo: "🦁",
      shop: "🏪",
      market: "🧺",
      bus: "🚌",
      cafe: "☕",
      school: "🏫",
      doctor: "🩺",
      station: "🚉",
    };
  const avail = (pl) =>
    IMPL.includes(pl.id) && (C().ch >= needLv(pl) || (pl.id === "zoo" && slots().zoo != null));
  const needLv = (pl) => ({ zoo: 2, market: 2, farm: 3, shop: 5, cafe: 7 })[pl.id] || 99; // Z-90 zoo až po mazlíčkovi (kap. 2)
  function slots() {
    const c = C();
    if (!c.slots) {
      c.slots = {};
      if (c.b.shop) c.slots.shop = 0;
      save();
    }
    return c.slots;
  }
  const pendingPick = () => PLOTS.find((pl) => avail(pl) && slots()[pl.id] == null);
  const freeSlots = () => {
    const u = Object.values(slots());
    return INNER.filter((k) => !u.includes(k));
  };
  // denní doba: night · blue · day · gold
  function tod() {
    const q = new URLSearchParams(location.search).get("tod");
    if (q) return q;
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return h < 5 || h >= 21 ? "night" : h < 7.5 || h >= 19.5 ? "blue" : h >= 16.5 ? "gold" : "day";
  }
  function todLayer(t) {
    if (t === "day")
      return `<rect width="${MW}" height="${MH}" fill="#fff8e0" opacity=".06" style="mix-blend-mode:screen"/>`;
    if (t === "gold")
      return `<rect width="${MW}" height="${MH}" fill="#ff9a3c" opacity=".28" style="mix-blend-mode:multiply"/><radialGradient id="tg" cx=".85" cy=".1" r=".9"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient><rect width="${MW}" height="${MH}" fill="url(#tg)" style="mix-blend-mode:screen"/>`;
    const lights = `<radialGradient id="tl"><stop offset="0" stop-color="#ffd76a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>${[
      [190, 158, 22],
      [214, 166, 16],
      [200, 192, 30],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${MOX + MS * x}" cy="${MOY + MS * y}" r="${r * 2}" fill="url(#tl)" style="mix-blend-mode:screen"/>`,
      )
      .join("")}`;
    if (t === "blue")
      return (
        `<rect width="${MW}" height="${MH}" fill="#4d6fc4" opacity=".42" style="mix-blend-mode:multiply"/><rect width="${MW}" height="${MH}" fill="#9ab8ff" opacity=".12" style="mix-blend-mode:screen"/>` +
        lights.replace(/\.95/, ".6")
      );
    return (
      `<rect width="${MW}" height="${MH}" fill="#1a2550" opacity=".66" style="mix-blend-mode:multiply"/><rect width="${MW}" height="${MH}" fill="#203a80" opacity=".18" style="mix-blend-mode:screen"/>` +
      lights +
      [
        [60, 30],
        [140, 14],
        [330, 24],
        [372, 60],
        [250, 10],
        [30, 380],
        [390, 340],
      ]
        .map(
          ([x, y], k) =>
            `<circle cx="${x * 3.36}" cy="${y}" r="${k % 2 ? 1 : 1.4}" fill="#fff" opacity=".8"/>`,
        )
        .join("")
    );
  }
  function walkSVG(p, c) {
    const path =
      "M254 214 C268 238 236 250 200 250 C162 250 134 238 136 216 C137 206 144 200 152 200";
    const av = `<g><animateMotion dur="16s" path="${path}" keyPoints="0;1;1;0" keyTimes="0;.45;.55;1" calcMode="linear" fill="freeze"/><g class="walkbob">${`<image href="img/map/${p.g === "f" ? "girl" : "boy"}.webp?v=${MAPV}" x="-28" y="-54" width="56" height="56"/>`}</g></g>`;
    const dog = c.pet
      ? `<g><animateMotion dur="16s" begin=".7s" path="${path}" keyPoints="0;1;1;0" keyTimes="0;.45;.55;1" calcMode="linear" fill="freeze"/><g class="walkbob d"><image href="img/map/${c.pet.kind === "cat" ? "cat" : "dog"}.webp?v=${MAPV}" x="-22" y="-40" width="44" height="44"/></g></g>`
      : "";
    return `<g class="tap" data-act="me">${dog}${av}</g>`;
  }
  function plotCover(k, sign) {
    const [x, y] = sp(k);
    return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="2" rx="56" ry="40" fill="#9ab42f" filter="url(#gblur2)"/><ellipse cx="0" cy="2" rx="47" ry="32" fill="#9cb532"/><ellipse cx="-14" cy="-6" rx="20" ry="9" fill="#a6bd38" opacity=".7"/><circle cx="30" cy="14" r="7" fill="#6f9a2c"/><circle cx="35" cy="11" r="5.5" fill="#82ab34"/><circle cx="-34" cy="12" r="6" fill="#6f9a2c"/><circle cx="-30" cy="9" r="4.5" fill="#82ab34"/>${[
      [-24, -8],
      [16, 12],
      [26, -10],
      [-12, 16],
      [2, -14],
    ]
      .map(
        ([a, b]) =>
          `<path d="M${a} ${b}l1.5-4 1.5 4m1-1 1.5-3 1 3" stroke="#6f9a2c" stroke-width="1" fill="none"/>`,
      )
      .join(
        "",
      )}<circle cx="-18" cy="10" r="2" fill="#fff"/><circle cx="20" cy="-4" r="2" fill="#fff"/><circle cx="21" cy="-4" r=".9" fill="#ffd23f"/>${sign ? `<g class="tap" data-act="plotlock-${k}"><rect x="-44" y="-36" width="88" height="76" fill="transparent"/><rect x="-6" y="-2" width="3" height="16" fill="#7a5530"/><rect x="-20" y="-16" width="30" height="16" rx="3" fill="#c98b4f" stroke="#7a5530" stroke-width="1.5"/><text x="-5" y="-4.5" font-size="10" text-anchor="middle">🔒</text></g>` : ""}</g>`;
  }
  function mapSVG(pick, walkTo) {
    mapVB();
    const c = C(),
      p = P(),
      Lg = L(),
      out = [DEFS],
      S_ = slots(),
      t = tod();
    const used = Object.values(S_);
    // zakryté parcely: vše, co není postavené (při stavění se odkryjí volné vnitřní)
    INNER.forEach((k) => {
      if (!used.includes(k) && !pick) out.push(plotCover(k, true));
    });
    if (!PORT) Object.keys(OUTER).forEach((k) => out.push(plotCover(+k, true)));
    PLOTS.forEach((pl) => {
      const k = S_[pl.id];
      if (k == null) return;
      const [x, y] = sp(k),
        T = `transform="translate(${x.toFixed(1)},${y.toFixed(1)})"`;
      if (pl.id === "zoo") {
        const n = TOPIC.zoo.filter((_, i) => tDone("zoo", i)).length;
        out.push(
          `<g class="tap" data-act="zoo" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("zoo", 92, 22)}${mimg("zookeeper", 30, 26).replace('x="-15"', 'x="22"')}</g>`,
        );
      } else if (pl.id === "market")
        out.push(
          `<g class="tap" data-act="market" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("market", 88, 22)}</g>`,
        );
      else if (pl.id === "farm")
        out.push(
          `<g class="tap" data-act="farm" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("farm", 90, 22)}${mimg("farmer", 30, 26).replace('x="-15"', 'x="22"')}</g>`,
        );
      else if (pl.id === "shop" && c.b.shop)
        out.push(
          `<g class="tap" data-act="shop" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("shop", 88, 22)}</g>`,
        );
      else
        out.push(
          `<g class="tap" data-act="build-${pl.id}" ${T}><g transform="translate(0,6)">${siteArt()}</g><g class="pulse" transform="translate(0,-14)">${badge("+", "g", 13)}</g>${banner(pl[Lg], 26)}</g>`,
        );
    });
    const walking = !pick && !walkTo && c.walkNow && p.g;
    out.push(
      `<g class="tap" data-act="main" transform="translate(200,168)"><rect x="-46" y="-54" width="92" height="88" fill="transparent"/></g>`,
    );
    if (c.own && c.own.home)
      out.push(
        `<g transform="translate(128,210)">${c.pet && c.pet.kind === "cat" ? `<ellipse cy="10" rx="18" ry="7" fill="#e86f9a"/><ellipse cy="7" rx="12" ry="4.5" fill="#f7d3e4"/>` : `<g transform="scale(.45)">${bld({ w: 30, h: 20, dx: 10, dy: 7, rh: 10, wall: "#c98b4f", side: "#a86f3a", front: `<path d="M-6 0v-9a6 6 0 0 1 12 0v9z" fill="#3a2a1a"/>` })}</g>`}</g>`,
      );
    if (c.pet)
      out.push(
        `<g transform="translate(150,214)"><ellipse rx="10" ry="4" fill="#5b8fd6"/><ellipse cy="-2" rx="7.5" ry="2.3" fill="${hunger() > 40 ? "#b8864a" : "#cfe0f5"}"/></g>`,
      );
    out.push(decoSVG());
    out.push(transportSVG());
    if (walkTo) out.push(walkersSVG(walkTo));
    else if (walking) out.push(walkSVG(p, c));
    else {
      if (p.g)
        out.push(
          `<g class="tap" data-act="me" transform="translate(258,218)"><rect x="-40" y="-60" width="80" height="86" fill="transparent"/><image href="img/map/${p.g === "f" ? "girl" : "boy"}.webp?v=${MAPV}" x="-28" y="-54" width="56" height="56"/></g>`,
        );
      if (c.pet) {
        const h = hunger();
        out.push(
          `<g class="tap" data-act="pet" transform="translate(126,166) scale(.5)"><image href="img/map/${c.pet.kind === "cat" ? "cat" : "dog"}.webp?v=${MAPV}" x="-4" y="-8" width="96" height="96"/>${h < 40 ? `<g transform="translate(46,-6)"><circle r="14" fill="#fff" stroke="#e0614f" stroke-width="3"/><text y="6" text-anchor="middle" font-size="18" font-weight="700" fill="#e0614f">!</text></g>` : ""}</g>`,
        );
      }
    }
    if (pick)
      freeSlots().forEach((k) => {
        const [x, y] = sp(k);
        out.push(
          `<g class="drop tap" data-slot="${k}" data-act="slot-${k}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="-40" y="-32" width="80" height="64" rx="10" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5"/><g class="pulse">${badge("+", "g", 14)}</g></g>`,
        );
      });
    const L_ = todLayer(t);
    return `<svg class="map tod-${t}${PORT ? " port" : ""}" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="img" aria-label="Map"><image href="${MIMG}" width="${MW}" height="${MH}"/><g transform="translate(${MOX},${MOY}) scale(${MS})">${out.join("")}</g><g pointer-events="none">${L_}</g></svg>`;
  }
  function nextUnlocks() {
    const c = C();
    return PLOTS.filter((pl) => IMPL.includes(pl.id) && !avail(pl))
      .map(
        (pl) =>
          `<span class="unl">🔒 ${PIC[pl.id]} ${esc(pl[L()])} <i>${unlockTxt(needLv(pl))}</i></span>`,
      )
      .join("");
  }
  function renderPick(pl) {
    body().innerHTML = `<div class="pickh"><span class="pbig">${PIC[pl.id]}</span><div><b>${bi({ en: `Where shall we build the ${pl.en.toLowerCase()}?`, es: `¿Dónde construimos ${pl.id === "zoo" ? "el zoo" : "la tienda"}?`, cs: `Kde postavíme ${pl.id === "zoo" ? "zoo" : "obchod"}?` })}</b><span class="small">Klepni na volnou parcelu.</span></div></div><div class="mapwrap">${mapSVG(true)}</div>`;
  }

  // ── modální okno ──
  const modal = $("#cmodal"),
    mbody = $("#cmodalBody");
  function openModal(html, bind, cls) {
    mbody.innerHTML = html;
    modal.className = cls || "";
    modal.hidden = false;
    if (bind) bind(mbody);
  }
  function closeModal() {
    modal.hidden = true;
    modal.className = "";
    mbody.innerHTML = "";
  }
  modal.addEventListener("click", (e) => {
    if (modal.classList.contains("lock") && !e.target.closest("[data-close]")) return;
    if (e.target === modal || e.target.closest("[data-close]")) closeModal();
  });
  // Z-96 zamčené okno (výběr mazlíčka) nejde zavřít; askWord v něm schová tlačítko Zavřít
  new MutationObserver(() => {
    if (modal.classList.contains("lock"))
      mbody.querySelectorAll("[data-close]").forEach((b) => b.remove());
  }).observe(mbody, { childList: true, subtree: true });
  function askWord({ title, top = "", cs, answers, strip = true, okHtml, onOk, srsOff }) {
    let tries = 0;
    openModal(
      `${top}<h2>${title}</h2><p>${bi(writeIn())} <b class="ask">${esc(cs)}</b></p>
  <textarea rows="1" class="ain" lang="${L()}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea>
  <p class="amsg"></p><div class="row2"><button class="btn ghost" data-close>${ui("close")}</button><button class="btn" id="aok">${okHtml || ui("ok")}</button></div>`,
      (b) => {
        const inp = b.querySelector(".ain"),
          msg = b.querySelector(".amsg");
        const go = () => {
          const r = check(inp.value, answers, strip);
          if (r.s === "ok" || r.s === "accent") {
            r.bad = tries > 0;
            if (!srsOff) SR.res(cs, answers, !r.bad);
            onOk(r);
          } else if (r.s !== "empty") {
            tries++;
            inp.classList.remove("shake");
            void inp.offsetWidth;
            (inp.classList.add("shake"), SND.play("wrong"));
            msg.innerHTML = tries >= 2 ? `Správně: <b>${esc(answers[0])}</b>` : "Zkus to znovu.";
          }
        };
        b.querySelector("#aok").onclick = go;
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            go();
          }
        });
        setTimeout(() => inp.focus(), 50);
      },
    );
  }
  function info(title, text, btn = "close", then) {
    openModal(
      `<h2>${title}</h2><p>${text}</p><button class="btn wide" id="iok">${ui(btn)}</button>`,
      (b) =>
        (b.querySelector("#iok").onclick = () => {
          closeModal();
          then && then();
        }),
    );
  }

  // ── oslava ──
  const EXCL = { en: ["Nice!", "Awesome!", "Well done!"], es: ["¡Olé!", "¡Genial!", "¡Bravo!"] };
  function party(label, big, sub, art, ms = 4200) {
    const old = $("#lvl");
    if (old) old.remove();
    const col = ["#ff5c8a", "#ffd23f", "#4cc26a", "#2b5bd7", "#ff8a3d", "#9b5cff"];
    const conf = Array.from({ length: 50 }, () => {
      const a = Math.random() * Math.PI * 2,
        d = 120 + Math.random() * 180;
      return `<i class="cf" style="--x:${(Math.cos(a) * d) | 0}px;--y:${(Math.sin(a) * d - 50) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg;background:${pick(col)};animation-delay:${(Math.random() * 0.2).toFixed(2)}s"></i>`;
    }).join("");
    const o = document.createElement("div");
    o.id = "lvl";
    o.innerHTML = `<div class="lv-box">${conf}<div class="lv-say">${esc(pick(EXCL[L()]))}</div><div class="lv-crit">${art}</div><div class="lv-shadow"></div><div class="lv-label">${label}</div><div class="lv-num" style="font-size:clamp(34px,10vw,56px)">${big}</div><div class="lv-sub">${sub}</div></div>`;
    document.body.appendChild(o);
    return new Promise((res) => {
      const close = () => {
        if (!o.isConnected || o.classList.contains("out")) return;
        o.classList.add("out");
        setTimeout(() => {
          o.remove();
          res();
        }, 350);
      };
      o.addEventListener("pointerdown", close);
      setTimeout(close, ms);
    });
  }
  function fly(el, text) {
    const r = el.getBoundingClientRect(),
      f = document.createElement("div");
    f.className = "fly";
    f.textContent = text;
    f.style.left = r.left + r.width / 2 + "px";
    f.style.top = r.top + "px";
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1100);
    const pill = $("#cRes");
    if (pill) {
      pill.classList.remove("bump");
      void pill.offsetWidth;
      pill.classList.add("bump");
    }
  }

  // ── obrazovky ──
  let view = "map",
    LS = null,
    nextT = null;
  const body = () => $("#cityBody");
  function resHTML() {
    const c = C(),
      out = [];
    if (view === "map" && ecoBuilt().length) {
      ecoTick();
      out.push(
        `<button class="ratepill" data-act="eco" title="Příjem města">+${Math.floor(incomeH())}/h</button><button class="poppill" data-act="eco" title="Obyvatelé">👥 ${population()}</button>`,
      );
    }
    if (wallet()) out.push(`<span title="Coins / mince">🪙 ${c.coins}</span>`);
    return out.join("");
  }

  // ── budovy: co je otevřené a nehotové (bez toho nejde test kapitoly) ──
  const SGATE = [5, 6, 7, 7];
  const shopOpen = (i) => (SGATE[i] || 1) <= (C().ch || 0);
  const BNAME = {
    market: { en: "Market", es: "Mercado", cs: "Trh", e: "🧺", go: "market" },
    farm: { en: "Farm", es: "Granja", cs: "Farma", e: "🚜", go: "farm" },
    living: { en: "House", es: "Casa", cs: "Dům", e: "🏠", go: "house" },
    body: { en: "Me", es: "Yo", cs: "Já", e: "🙂", go: "me" },
    zoo: { en: "Zoo", es: "Zoo", cs: "Zoo", e: "🦁", go: "zoo" },
    pet: { en: "Pet", es: "Mascota", cs: "Mazlíček", e: "🐶", go: "pet" },
    shop: { en: "Shop", es: "Tienda", cs: "Obchod", e: "🏪", go: "shop" },
  };
  function bTodo() {
    const c = C(),
      out = [],
      ks = ["living", "body"];
    if (slots().zoo != null) ks.push("zoo");
    if (slots().farm != null) ks.push("farm");
    if (slots().market != null) ks.push("market");
    if (c.pet) ks.push("pet");
    ks.forEach((k) => {
      const i = TOPIC[k].findIndex((_, j) => !tDone(k, j));
      if (i >= 0 && tOpen(k, i)) out.push({ k, i, n: TOPIC[k].length });
    });
    if (c.b.shop && slots().shop != null) {
      const n = shopLv();
      if (n < SHOPB.length && shopOpen(n)) out.push({ k: "shop", i: n, n: SHOPB.length });
    }
    return out;
  }
  const todoChips = () =>
    bTodo()
      .map((t) => {
        const B = BNAME[t.k];
        return `<button class="tdchip" data-go="${B.go}">${B.e} ${esc(B[L()])} <small>L ${t.i + 1}/${t.n}</small></button>`;
      })
      .join("");
  // stav budovy pro plovoucí štítek na mapě
  function bStatus(k) {
    const c = C();
    if (k === "shop") {
      const n = shopLv();
      if (n >= SHOPB.length) return { done: 1 };
      if (shopOpen(n)) return { todo: 1, i: n, n: SHOPB.length };
      return { lock: SGATE[n], i: n, n: SHOPB.length };
    }
    const T = TOPIC[k],
      i = T.findIndex((_, j) => !tDone(k, j));
    if (i < 0) return { done: 1, n: T.length };
    if (tOpen(k, i)) return { todo: 1, i, n: T.length };
    return { lock: TGATE[k][i], i, n: T.length };
  }
  const pc = (x, y) => {
    const [nx, ny] = mpos(x, y);
    return `left:${Math.min(95, Math.max(5, ((nx - VB.x) / VB.w) * 100)).toFixed(2)}%;top:${Math.min(97, Math.max(3, ((ny - VB.y) / VB.h) * 100)).toFixed(2)}%`;
  };
  // Z-31: štítek jen tam, kde něco čeká; jinak malá ikona bez textu
  const tw = (en, cs) =>
    `<span class="tw" data-tw="${esc(en)}" data-cs="${esc(cs)}">${esc(en)}</span>`;
  function mmini(x, y, act, icon) {
    return `<button class="mmini" data-act="${act}" style="${pc(x, y)}" aria-label="${icon === "✓" ? "hotovo" : "zamčeno"}">${icon}</button>`;
  }
  function mtodo(x, y, act, icon, lab, sub, cls = "") {
    return `<button class="mchip todo ${cls}" data-act="${act}" style="${pc(x, y)}"><b>${icon} ${lab}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
  }
  function mchip(x, y, act, st, lab, cls = "") {
    const Lg = L();
    if (st.todo)
      return mtodo(
        x,
        y,
        act,
        st.i === 0 ? "✨" : "▶",
        esc(lab),
        `${tw("Level", "úroveň")} ${st.i + 1}/${st.n}`,
        cls,
      );
    return mmini(x, y, act, st.lock ? "🔒" : "✓");
  }
  // nejdůležitější akce budovy (pořadí podle naléhavosti)
  function bAction(id) {
    const c = C(),
      O_ = (c.orders || []).filter((o) => o.b === id);
    if (id === "zoo") {
      const z = zoo2(),
        own = owned(),
        open = [0, 1, 2, 3, 4, 5, 6, 7].filter(enclOpen);
      if (zooHungry() && own.length) return ["⚠️", tw("Hungry", "hlad"), "zvířata mají hlad"];
      if (open.length && !own.length) {
        const a =
          ZA.find((x) => x.encl === open[0] && x.sz === "S") || ZA.find((x) => x.encl === open[0]);
        return [
          "🐾",
          tw("Buy an animal", "kup zvíře"),
          `${a.e} ${a.cs} za ${ECO.ZOO.SIZE[a.sz].price} 🪙`,
        ];
      }
      const k = own.filter((a) => rowsToFill(a)).length;
      if (k)
        return [
          "✏️",
          `${k} ${k === 1 ? "karta" : k < 5 ? "karty" : "karet"}`,
          tw("Fill in", "doplnit"),
        ];
    }
    if (id === "farm") {
      const f = farmState();
      if (f.ready) return ["🧺", tw("Harvest", "sklizeň"), `×${f.ready}`];
      const emp = f.crops.length
        ? farm2()
            .fields.slice(0, fieldsOpen())
            .filter((x) => !x.crop).length
        : 0;
      if (emp)
        return [
          "🌱",
          tw("Sow", "zasít"),
          `${emp} ${emp === 1 ? "pole" : emp < 5 ? "pole" : "polí"}`,
        ];
    }
    if (O_.length) return ['<i class="odot"></i>', tw("Order", "zakázka"), `${O_.length}×`];
    const st = bStatus(id);
    if (st.todo)
      return [st.i === 0 ? "✨" : "▶", `${tw("Level", "úroveň")} ${st.i + 1}/${st.n}`, ""];
    return null;
  }
  function bchip(id, x, y, lab) {
    const act = bAction(id),
      st = bStatus(id);
    return act
      ? mtodo(x, y, id, act[0], act[1], act[2] ? `${esc(lab)} · ${act[2]}` : esc(lab))
      : mmini(x, y, id, st.lock ? "🔒" : "✓");
  }
  // Z-50 na mapě jen malé kulaté ikonky v pravém horním rohu: ❗ = něco čeká, šedý 🔒 = teď nic; podrobnosti až po klepnutí
  // Z-50/Z-60 ikonky na mapě: jen jedna nejdůležitější ❗ pulzuje, ostatní ❗ jsou menší bez pulzu; 🔒 jen u budov
  function mico(x, y, act, st, what, go, extra = "") {
    return `<button class="mico ${st}" ${go ? `data-go="${go}"` : `data-act="${act}"`} style="${pc(x, y)}" aria-label="${esc(what)}" title="${esc(what)}"><span>${st === "idle" ? uic("lock", "mlk") : ""}</span>${extra}</button>`;
  }
  function mapChips(picking) {
    if (picking) return "";
    const c = C(),
      S_ = slots(),
      tp = testPending(),
      E_ = ecoTick();
    ordersTick();
    const items = [],
      pd = c.pend || {},
      coin = (id) => {
        const v = Math.floor((E_.bank || {})[id] || 0) + Math.floor(pd[id] || 0);
        return v >= 1
          ? `<b class="micoin${pd[id] ? " new" : ""}" data-act="collect-${id}">${uic("coin")} ${v}</b>`
          : "";
      };
    // střed: hlavní budova + dům = jedna stavba, jedna ikonka
    const mainTodo = (c.lv <= LV.length && !tp) || (tp && !bTodo().length),
      hs = bStatus("living");
    items.push({
      x: 236,
      y: 126,
      act: mainTodo ? "main" : hs.todo ? "house" : "main",
      pri: mainTodo ? 0 : hs.todo ? 4 : 9,
      what: mainTodo
        ? "Hlavní budova – čeká lekce"
        : hs.todo
          ? "Dům – nový level"
          : "Hlavní budova",
      coin: coin("main"),
    });
    if (P().g) {
      const bs = bStatus("body");
      if (bs.todo || ONB() === 2)
        items.push({
          x: 284,
          y: 170,
          act: "me",
          pri: ONB() === 2 ? 0 : 4,
          what: "Já – nový level",
          noLock: 1,
        });
    }
    if (c.pet) {
      const ps = bStatus("pet"),
        hun = hunger() < 40;
      if (hun || ps.todo)
        items.push({
          x: 118,
          y: 172,
          act: "pet",
          pri: hun ? 1 : 4,
          what: hun ? "Mazlíček má hlad" : "Mazlíček – nový level",
          noLock: 1,
        });
    } else if (pending() === "pet")
      items.push({
        x: 130,
        y: 206,
        act: "pet",
        go: "pet-adopt",
        pri: 1,
        what: "Dárek: mazlíček! 🎁",
        noLock: 1,
        coin: `<b class="mgift">🎁</b>`,
      });
    ["zoo", "market", "farm", "shop"].forEach((id) => {
      if (S_[id] == null || (id === "shop" && !c.b.shop)) return;
      const [x, y] = sp(S_[id]),
        a = bAction(id);
      const pri = !a
        ? 9
        : /Harvest|Hungry|Buy an animal/.test(a[1])
          ? 1
          : /Order/.test(a[1])
            ? 2
            : /karta|karty|karet/.test(a[1])
              ? 3
              : 4;
      items.push({
        x: x + 34,
        y: y - 52,
        act: id,
        pri,
        what: a
          ? `${BNAME[id] ? BNAME[id].cs : id}: ${String(a[2] || "").replace(/<[^>]+>/g, "")}`
          : BNAME[id]
            ? BNAME[id].cs
            : id,
        coin: coin(id),
      });
    });
    const todo = items.filter((i) => i.pri < 9).sort((a, b) => a.pri - b.pri),
      top = todo[0];
    // Z-99 c: šedý zámek jen u stavby, kterou jde ještě odemknout (klepnutí řekne proč)
    const why = (i) => {
      if (i.act === "main" || i.act === "house") {
        if (c.lv > LV.length) return "";
        if (tp && bTodo().length)
          return "Hlavní budova: nejdřív dokonči otevřené levely v budovách, pak přijde test kapitoly.";
        return "";
      }
      const k = i.act === "me" ? "body" : i.act === "pet" ? "pet" : i.act;
      if (!TOPIC[k] && k !== "shop") return "";
      const st = bStatus(k);
      return st.lock
        ? `${BNAME[k] ? BNAME[k].cs : k}: další level se otevře po kapitole ${st.lock}.`
        : "";
    };
    const out = items.map((i) => {
      if (i.pri < 9 || (i.coin && i.pri < 9))
        return mico(i.x, i.y, i.act, i === top ? "todo" : "todo2", i.what, i.go, i.coin || "");
      const w = i.noLock ? "" : why(i);
      if (!w) return i.coin ? mico(i.x, i.y, i.act, "cn", i.what, i.go, i.coin) : "";
      return mico(i.x, i.y, "why", `idle`, w, null, i.coin || "").replace(
        'data-act="why"',
        `data-act="why" data-why="${esc(w)}"`,
      );
    });
    return `<div class="mchips">${out.join("")}</div>`;
  }
  function layoutIcons() {
    const ic = [...document.querySelectorAll("#cityBody .mico,#cityBody .mcoin")];
    ic.forEach((x) => (x.style.marginLeft = "0"));
    for (let it = 0; it < 4; it++) {
      let moved = false;
      for (let i = 0; i < ic.length; i++)
        for (let j = 0; j < i; j++) {
          const a = ic[j].getBoundingClientRect(),
            b = ic[i].getBoundingClientRect();
          if (
            a.left < b.right - 4 &&
            b.left < a.right - 4 &&
            a.top < b.bottom - 4 &&
            b.top < a.bottom - 4
          ) {
            ic[i].style.marginLeft =
              (parseFloat(ic[i].style.marginLeft) || 0) +
              (b.left >= a.left ? 1 : -1) *
                (Math.min(a.right, b.right) - Math.max(a.left, b.left) + 4) +
              "px";
            moved = true;
          }
        }
      if (!moved) break;
    }
  }
  // rozestrčit štítky, aby se nepřekrývaly
  function layoutChips() {
    layoutIcons();
    const ch = [...document.querySelectorAll("#cityBody .mchip")];
    if (!ch.length) return;
    ch.forEach((x) => (x.style.marginTop = "0"));
    for (let it = 0; it < 4; it++) {
      let moved = false;
      for (let i = 0; i < ch.length; i++)
        for (let j = 0; j < i; j++) {
          const a = ch[j].getBoundingClientRect(),
            b = ch[i].getBoundingClientRect();
          if (
            a.left < b.right - 2 &&
            b.left < a.right - 2 &&
            a.top < b.bottom - 2 &&
            b.top < a.bottom - 2
          ) {
            const up = b.top < a.top,
              el = ch[i].classList.contains("main") ? ch[j] : ch[i],
              dy = up ? -(b.bottom - a.top + 3) : a.bottom - b.top + 3;
            el.style.marginTop =
              (parseFloat(el.style.marginTop) || 0) + (el === ch[i] ? dy : -dy) + "px";
            moved = true;
          }
        }
      if (!moved) break;
    }
  }

  // ══ EKONOMIKA (Z-05, Z-06, Z-08 základ) – všechny konstanty tady ══
  const ECO = {
    BASE: { market: 6, cafe: 5, shop: 4, zoo: 3 }, // mince za hodinu při 3 ⭐ a plném jídle
    STAFF: { zoo: 3, shop: 2, farm: 3, market: 2, cafe: 2 }, // zaměstnanci
    HOME: 2, // obyvatelé domu
    BANK_H: 24, // sklad mincí nejvýš na 24 h
    MAINT: 0.1, // údržba = 10 % denního základu
    PORTION_DAY: 6, // 1 obyvatel = 1 porce / 4 h
    TRANS: [
      { cs: "ruce a košík", en: "basket", es: "cesta", cap: 40, e: "🚶🧺" },
      {
        cs: "trakař",
        en: "wheelbarrow",
        es: "carretilla",
        cap: 100,
        e: "🧑‍🌾🛒",
        price: 80,
        need: () => slots().farm != null,
        why: "po postavení farmy (kapitola 3)",
      },
      {
        cs: "koňský povoz",
        en: "cart",
        es: "carro",
        cap: 250,
        e: "🐎🛞",
        price: 200,
        need: () => (C().ch || 0) >= 7,
        why: "po kapitole 7 – Chci a mám rád",
      },
    ],
    // farma: viz ECO.FARM níže
    STAR0: 2,
    DAY: 864e5,
  }; // Z-72 každá budova začíná na 2 ⭐ z 5
  function eco() {
    const c = C();
    if (!c.eco)
      c.eco = {
        t: Date.now(),
        active: Date.now(),
        bank: {},
        stars: {},
        food: { stock: 0, cov: 1, prod: 0 },
        tr: 0,
        s2: 1,
      };
    const e = c.eco;
    // Z-72 jednorázově: existující hry spadnou na 2 ⭐, hvězdy se pak získávají prací
    if (!e.s2) {
      Object.keys(e.stars || (e.stars = {})).forEach((id) => {
        if (e.stars[id] > ECO.STAR0) e.stars[id] = ECO.STAR0;
      });
      e.s2 = 1;
    }
    return e;
  }
  const ecoBuilt = () =>
    Object.keys(ECO.BASE).filter((id) => slots()[id] != null && (id !== "shop" || C().b.shop));
  const starBuilt = () => [...ecoBuilt(), ...(slots().farm != null ? ["farm"] : [])];
  const stars = (id) => {
    const e = eco();
    return e.stars[id] == null ? (e.stars[id] = ECO.STAR0) : e.stars[id];
  };
  function addStar(id, n) {
    const e = eco();
    if (!ECO.BASE[id] && id !== "farm") return;
    e.stars[id] = Math.max(1, Math.min(5, stars(id) + n));
    save();
  }
  function population() {
    let p = ECO.HOME;
    Object.keys(ECO.STAFF).forEach((id) => {
      if (slots()[id] != null) p += ECO.STAFF[id];
    });
    return p;
  }
  const transCap = () => ECO.TRANS[eco().tr || 0].cap;
  const rateH = (id, mult) =>
    (id === "zoo"
      ? zooVisitorsH() * ECO.ZOO.TICKET * (stars("zoo") / 3)
      : ECO.BASE[id] * (stars(id) / 3) * mult) *
    ECO.UP.MULT[bLevel(id) - 1] *
    decoMult();
  const foodMult = () => 0.5 + 0.5 * (eco().food.cov == null ? 1 : eco().food.cov);
  // jeden výpočet za uplynulý čas: jídlo, příjem do skladu u budov, údržba, úpadek hodnocení
  function ecoTick() {
    const c = C(),
      e = eco(),
      now = Date.now(),
      dt = Math.max(0, (now - e.t) / 36e5);
    // úpadek: −1 ⭐ za každý celý den bez hraní, nikdy pod 1
    const away = (now - (e.active || now)) / ECO.DAY;
    managerTick();
    if (away >= 1 && !managerOn()) {
      const d = Math.floor(away);
      starBuilt().forEach((id) => {
        e.stars[id] = Math.max(1, stars(id) - d);
      });
      e.welcome = 1;
      e.wbShown = 0;
    }
    e.active = now;
    if (e.food.unit !== "p") {
      e.food.stock = (e.food.stock || 0) * ECO.PORTION_DAY;
      e.food.unit = "p";
    }
    if (dt > 0) {
      const P = population(),
        hasFarm = slots().farm != null,
        need = ((P * ECO.PORTION_DAY) / 24) * dt,
        needA = ((zooFood4h() * 6) / 24) * dt,
        cap = (transCap() / 24) * dt,
        del = hasFarm ? Math.min(e.food.stock, need, cap) : need;
      if (hasFarm) e.food.stock -= del;
      const delA = hasFarm ? Math.min(e.food.stock, needA) : needA;
      if (hasFarm) e.food.stock -= delA;
      e.food.covA = needA ? delA / needA : 1;
      const cov = need ? del / need : 1;
      e.food.cov = cov;
      e.food.need = P * ECO.PORTION_DAY + zooFood4h() * 6;
      if (
        hasFarm &&
        e.food.covA < 0.999 &&
        owned().length &&
        e.hungryDay !== new Date().toDateString()
      ) {
        e.hungryDay = new Date().toDateString();
        addStar("zoo", -1);
      }
      e.food.del = need ? (del / dt) * 24 : 0;
      const day = new Date().toDateString();
      if (hasFarm && cov >= 0.999 && e.fullDay !== day && dt < 6) {
        e.fullDay = day;
        ecoBuilt().forEach((id) => addStar(id, 1));
      }
      const mult = 0.5 + 0.5 * cov;
      let maint = 0;
      maint += ((owned().length * ECO.ZOO.CARE) / 24) * dt;
      ecoBuilt().forEach((id) => {
        const r = rateH(id, mult),
          capB = Math.max(1, r) * ECO.UP.BANK_H[bLevel(id) - 1];
        e.bank[id] = Math.min(capB, (e.bank[id] || 0) + r * dt);
        maint += id === "zoo" ? 0 : ((ECO.BASE[id] * 24 * ECO.MAINT) / 24) * dt;
      });
      e.maintAcc = (e.maintAcc || 0) + maint;
      const pay_ = Math.floor(e.maintAcc);
      if (pay_ >= 1) {
        const m = Math.min(c.coins, pay_);
        c.coins -= m;
        e.maintAcc -= pay_;
      }
      e.t = now;
      save();
    }
    return e;
  }
  const incomeH = () => ecoBuilt().reduce((a, id) => a + rateH(id, foodMult()), 0);
  function collect(id, from) {
    const c = C(),
      e = ecoTick(),
      pd = c.pend || (c.pend = {}),
      ids = id === "all" ? [...new Set([...Object.keys(e.bank), ...Object.keys(pd)])] : [id];
    let sum = 0;
    ids.forEach((k) => {
      const v = Math.floor(e.bank[k] || 0);
      if (v > 0) {
        e.bank[k] -= v;
        sum += v;
      }
      const w = Math.floor(pd[k] || 0);
      if (w > 0) {
        delete pd[k];
        sum += w;
      }
    });
    if (!sum) return A.toast("Zatím tu nic není – mince přibývají každou hodinu.");
    const old = Math.floor(c.coins);
    c.coins += sum;
    save();
    coinFly(from, old, sum, () => render());
  }
  // Z-75 mince přeletí z bubliny do počítadla vpravo nahoře, počítadlo naskakuje, cinká
  function coinFly(from, old, sum, done) {
    const to = document.getElementById("hudcoin"),
      cn = document.getElementById("hudcn");
    if (
      !from ||
      !to ||
      !from.getBoundingClientRect ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      SND.play("coin");
      A.toast(`+${sum} 🪙`);
      return done();
    }
    const a = from.getBoundingClientRect(),
      b = to.getBoundingClientRect(),
      n = Math.min(10, Math.max(3, Math.ceil(sum / 5)));
    from.style.visibility = "hidden";
    for (let i = 0; i < n; i++) {
      const d = document.createElement("img");
      d.src = `img/ui/coin.webp?v=${UIV}`;
      d.className = "cfly";
      d.style.left = a.left + a.width / 2 - 12 + "px";
      d.style.top = a.top + a.height / 2 - 12 + "px";
      document.body.appendChild(d);
      const dx = b.left + 18 - (a.left + a.width / 2),
        dy = b.top + b.height / 2 - (a.top + a.height / 2),
        k = d.animate(
          [
            { transform: "translate(0,0) scale(1)" },
            {
              transform: `translate(${dx * 0.4 + ((i % 3) - 1) * 30}px,${dy * 0.4 - 40}px) scale(1.2)`,
              offset: 0.4,
            },
            { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 0.9 },
          ],
          { duration: 650, delay: i * 70, easing: "ease-in" },
        );
      k.onfinish = () => {
        d.remove();
        SND.play("coin", 0.5);
        to.classList.remove("bump");
        void to.offsetWidth;
        to.classList.add("bump");
      };
    }
    const T0 = performance.now(),
      dur = 650 + n * 70;
    const tick = (t) => {
      const f = Math.min(1, (t - T0 - 350) / (dur - 350));
      if (cn) cn.textContent = old + Math.max(0, Math.round(sum * f));
      if (f < 1) requestAnimationFrame(tick);
      else setTimeout(done, 150);
    };
    requestAnimationFrame(tick);
  }
  const starTxt = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  function ecoPanel() {
    const e = ecoTick(),
      Lg = L(),
      P = population(),
      m = foodMult(),
      tr = ECO.TRANS[e.tr || 0];
    const rows = ecoBuilt()
      .map((id) => {
        const pl = PLOTS.find((p) => p.id === id);
        return `<tr><td>${PIC[id]} ${esc(pl[Lg])}${ECO.SPEND_UP && bLevel(id) > 1 ? ` <small>úr. ${bLevel(id)}</small>` : ""}</td><td>+${Math.floor(rateH(id, m))}/h</td><td class="st">${starTxt(stars(id))}</td><td>${id === "zoo" ? `−${owned().length * ECO.ZOO.CARE}/den` : `−${Math.floor(ECO.BASE[id] * 24 * ECO.MAINT)}/den`}</td><td>${ECO.STAFF[id] || 0}</td></tr>${id === "zoo" ? `<tr class="sub"><td colspan="5">🐾 ${owned().length} zvířat · 👥 ${Math.floor(zooVisitorsH())} návštěvníků/h · jídlo ${zooFood4h()} porcí za 4 h${zooHungry() ? " · ⚠️ hlad" : ""}</td></tr>` : ""}`;
      })
      .join("");
    const fs = farmState(),
      f2 = farm2(),
      prodD = fs.built
        ? Math.round(
            f2.fields.slice(0, fieldsOpen()).reduce((a, x) => {
              const i = fieldInfo(x);
              return a + (i.cr ? (i.y * 24) / ECO.FARM.TIER[i.cr.tier].h : 0);
            }, 0) +
              Object.keys(ECO.FARM.ANIM).reduce((a, k) => {
                const A_ = ECO.FARM.ANIM[k];
                return a + (f2.anim[k] && f2.anim[k].own && A_.food ? (A_.y * 24) / A_.h : 0);
              }, 0),
          )
        : 0,
      needD = P * ECO.PORTION_DAY + zooFood4h() * 6;
    openModal(
      `<h2>🪙 Příjem města: +${Math.floor(incomeH())}/h</h2>
 <table class="ecot"><tr><th>Budova</th><th>Příjem</th><th>⭐</th><th>Údržba</th><th>👥</th></tr>${rows || `<tr><td colspan="5">Zatím žádná budova nevydělává. Postav zoo nebo obchod.</td></tr>`}
 <tr><td>🏠 Dům</td><td>–</td><td></td><td></td><td>${ECO.HOME}</td></tr>${fs.built ? `<tr><td>🚜 Farma</td><td>jídlo</td><td class="st">${starTxt(stars("farm"))}</td><td>semínka, krmivo</td><td>${ECO.STAFF.farm}</td></tr>` : ""}<tr><td><b>👥 Obyvatel</b></td><td></td><td></td><td></td><td><b>${P}</b></td></tr></table>
 <div class="ecof"><b>🥕 Jídlo (porce)</b> · potřeba ${Math.round(needD / 6)} za 4 h / ${needD} za den (lidé ${P * ECO.PORTION_DAY}, zvířata ${zooFood4h() * 6}) · farma teď dá až ${Math.round(prodD / 6)} za 4 h / ${prodD} za den · na skladě ${Math.floor(e.food.stock)}${fs.built ? ` · doručeno ${Math.round(e.food.del || 0)}/den` : " · do postavení farmy mají všichni dost"}<br>
 <b>🛒 Doprava</b> ${tr.e} ${tr.cs} – uveze ${tr.cap} porcí/den${
   ECO.TRANS[(e.tr || 0) + 1]
     ? (() => {
         const n = ECO.TRANS[(e.tr || 0) + 1];
         return n.need()
           ? ` · <button class="btn sm" id="trbuy">${n.e} ${n.cs} (${n.cap} porcí/den) za ${n.price} 🪙</button>`
           : ` · další: ${n.e} ${n.cs} – ${n.why}`;
       })()
     : ""
 }<br>
 <b>Jídlo pro příjem</b> ${Math.floor(m * 100 + 1e-9)} % ${m < 1 ? (fs.built ? (e.food.stock < 1 ? "– dojde jídlo, sklízej farmu" : "– brzdí doprava") : "– postav farmu (otevře se po kapitole 3)") : "– všichni mají dost"}</div>
 <p class="small">Mince se ve skladu budov hromadí nejvýš 24 hodin. Hodnocení ⭐ zvedneš opakováním slov budovy a dokončenými levely; za den bez hraní klesne o 1 ⭐ za každý den bez hraní.</p>
 <button class="btn ghost wide" id="spend" style="margin-bottom:8px">🧑‍💼 Správce na dovolenou (když nebudeš hrát)</button><div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn" id="ecoall">🪙 Vybrat vše</button></div>`,
      (b) => {
        b.querySelector("#ecoall").onclick = () => {
          closeModal();
          collect("all");
        };
        b.querySelector("#spend").onclick = spendPanel;
        const t = b.querySelector("#trbuy");
        if (t) t.onclick = buyTransport;
      },
      "bottom",
    );
  }
  function ecoBar(id) {
    if (id === "farm" && slots().farm != null)
      return `<div class="ecobar"><span class="st" title="Hodnocení – roste za včasnou sklizeň">${starTxt(stars("farm"))}</span><span>👥 ${population()} obyvatel · potřeba ${population()} porcí za 4 h</span><button class="btn sm ghost" data-act="review-farm">🔁 Opakovat slova ${(eco().revDay || {}).farm === new Date().toDateString() ? "(dnes už bez odměny)" : "(+1 ⭐)"}</button></div>`;
    if (!ECO.BASE[id] || slots()[id] == null) return "";
    const e = ecoTick(),
      v = Math.floor(e.bank[id] || 0);
    return `<div class="ecobar"><span class="st" title="Hodnocení">${starTxt(stars(id))}</span><span>🪙 +${Math.floor(rateH(id, foodMult()))}/h</span>${v ? `<button class="btn sm" data-act="collect-${id}">Vybrat ${v} 🪙</button>` : ""}<button class="btn sm ghost" data-act="review-${id}">🔁 Opakovat slova ${(eco().revDay || {})[id] === new Date().toDateString() ? "(dnes už bez odměny)" : "(+1 ⭐)"}</button>${orderPool(id).length ? `<button class="btn sm ghost" data-act="orders-${id}"><i class="odot"></i> Zakázky (${ordersFor(id).length})</button>` : ""}</div>`;
  }
  // opakovací lekce budovy: 5 slov z hotových levelů
  function reviewWords(id) {
    const Lg = L();
    if (id === "shop")
      return SHOPB.filter((_, i) => shopLv() > i)
        .flatMap((l) => (l.w || []).filter((x) => x.t !== "s"))
        .map((x) => ({ cs: x.cs, a: x[Lg] }));
    const k = id;
    if (!TOPIC[k]) return [];
    if (k === "zoo") {
      const z = zoo2();
      const own_ = owned().flatMap((a) => {
        const rs = cardRows(a),
          f = z.cards[a.id] || [];
        return [
          { cs: a.cs, a: [a[Lg + "1"], a[Lg]] },
          ...rs.filter((_, i) => f[i] && i > 0).map((r) => ({ cs: r.b.cs, a: [r.b[Lg]] })),
        ];
      });
      return [
        ...TOPIC.zoo
          .filter((T, i) => tDone("zoo", i) && T.targets)
          .flatMap((T) => T.targets)
          .map((t) => ({ cs: t.cs, a: String(t[Lg]).split("|") })),
        ...own_,
      ];
    }
    if (k === "farm") {
      const f = farm2();
      const extra = CROPS.filter((x) => f.seen[x.id]).map((x) => ({
        cs: x.cs,
        a: [...x[Lg].split("|"), ...x[Lg + "1"].split("|")],
      }));
      return [
        ...TOPIC.farm
          .filter((T, i) => tDone("farm", i))
          .flatMap((T) => T.targets)
          .map((t) => ({ cs: t.cs, a: String(t[Lg]).split("|") })),
        ...extra,
      ];
    }
    return TOPIC[k]
      .filter((T, i) => tDone(k, i) && T.targets)
      .flatMap((T) => {
        let t = T.targets;
        if (typeof t === "function") t = t(C().pet ? C().pet.kind : "dog");
        return t;
      })
      .map((t) => ({ cs: t.cs, a: String(t[Lg]).split("|") }));
  }
  function review(id) {
    let ws = reviewWords(id);
    if (ws.length < 3) return A.toast("Nejdřív dokonči aspoň jeden level této budovy.");
    ws = pickWords(5, ws);
    let i = 0,
      ok = 0;
    const next = () => {
      if (i >= ws.length) {
        const e = eco(),
          day = new Date().toDateString(),
          rd = e.revDay || (e.revDay = {});
        let extra = "";
        if (e.welcome) {
          starBuilt().forEach((b) => addStar(b, 2));
          e.welcome = 0;
          extra = " Vítej zpět: všechny budovy +2 ⭐!";
        }
        if (rd[id] === day) {
          save();
          closeModal();
          render();
          return A.toast(
            `🔁 Hotovo ${ok}/${ws.length}. Dnes už odměna byla – opakovat ale můžeš dál.${extra}`,
          );
        }
        rd[id] = day;
        addStar(id, 1);
        earn(3, id);
        save();
        closeModal();
        render();
        return A.toast(`🔁 Hotovo ${ok}/${ws.length} · +1 ⭐ · +3 🪙${WAIT}.${extra}`);
      }
      const w = ws[i];
      askWord({
        title: `🔁 ${i + 1}/${ws.length}`,
        cs: w.cs,
        answers: Array.isArray(w.a) ? w.a : [w.a],
        onOk: () => {
          ok++;
          i++;
          next();
        },
      });
    };
    next();
  }
  function welcomeBack() {
    const e = eco();
    if (!e.welcome || e.wbShown) return;
    e.wbShown = 1;
    save();
    openModal(
      `<h2>👋 Vítej zpět!</h2><p>Zatímco jsi byl pryč, hodnocení budov trochu kleslo (−1 ⭐ za každý den bez hraní). Nic se nezavřelo ani nesmazalo.</p><p><b>První opakovací lekce</b> (🔁 Opakovat slova v zoo nebo obchodě) vrátí <b>všem budovám +2 ⭐</b>.</p><button class="btn wide" data-close>Jdu na to</button>`,
    );
  }

  // doprava: nákup dalšího stupně = napsat jeho slovíčko + zaplatit
  function buyTransport() {
    const c = C(),
      e = eco(),
      n = ECO.TRANS[(e.tr || 0) + 1],
      Lg = L();
    if (!n || !n.need()) return;
    if (c.coins < n.price) return A.toast(`Potřebuješ ${n.price} 🪙 (máš ${c.coins}).`);
    askWord({
      title: `${n.e} ${Lg === "es" ? "Nuevo transporte" : "New transport"}`,
      top: `<p class="small">Napiš, co kupuješ – ${Lg === "es" ? "španělsky" : "anglicky"}.</p>`,
      cs: n.cs,
      answers: n[Lg].split("|"),
      onOk: () => {
        c.coins -= n.price;
        e.tr = (e.tr || 0) + 1;
        save();
        closeModal();
        render();
        party(
          bi({ en: "NEW TRANSPORT", es: "NUEVO TRANSPORTE", cs: "NOVÁ DOPRAVA" }),
          n.e,
          `${n.cs}: ${n.cap} porcí za den`,
          A.CRIT[2],
          2600,
        );
      },
    });
  }
  // postavička s dopravou na okružní cestě (v prostoru budov: střed 194,198)
  function transportSVG() {
    if (!slots().farm && !ecoBuilt().length) return "";
    const t = ECO.TRANS[eco().tr || 0];
    const path = PORT ? "M200 26 A196 156 0 1 1 199.9 26" : "M194 48 A196 150 0 1 1 193.9 48",
      img = ["porter", "wheelbarrow", "horsecart"][Math.min(2, eco().tr || 0)],
      w = [34, 40, 52][Math.min(2, eco().tr || 0)];
    return `<g pointer-events="none"><g><animateMotion dur="${70 - (eco().tr || 0) * 15}s" repeatCount="indefinite" path="${path}"/><g class="walkbob">${mimg(img, w, 8)}</g></g></g>`;
  }

  // ══ ZAKÁZKY (Z-09) – 1–3 na budovu, termín 24 h, potřebují zboží ze skladu jídla ══
  const NUMW = {
    en: ["", "one", "two", "three", "four", "five", "six"],
    es: ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"],
  };
  const PEOPLE = ["Mrs Brown", "Mr Green", "Anna", "Tom", "Mrs Smith", "Leo"];
  const MFRUIT = [
    ["apple", "jablko", "apples", "manzanas", "🍎"],
    ["banana", "banán", "bananas", "plátanos", "🍌"],
    ["orange", "pomeranč", "oranges", "naranjas", "🍊"],
    ["lemon", "citron", "lemons", "limones", "🍋"],
    ["pear", "hruška", "pears", "peras", "🍐"],
    ["melon", "meloun", "melons", "melones", "🍈"],
  ];
  function orderPool(b) {
    const c = C();
    if (b === "market" && slots().market != null && slots().farm != null && tDone("market", 0)) {
      const fr = ["apple", "strawberry", "banana", "pineapple", "grapes", "pear", "tomato"];
      return farmState()
        .crops.filter((x) => fr.includes(x.id))
        .map((x) => ({ e: x.e, cs: x.cs, en: x.en, es: x.es.split("|")[0] }));
    }
    if (b === "zoo" && slots().zoo != null && slots().farm != null) {
      const cr = farmState().crops;
      return cr.map((x) => ({ e: x.e, cs: x.cs, en: x.en, es: x.es.split("|")[0] }));
    }
    return [];
  }
  function ordersTick() {
    const c = C(),
      o = c.orders || (c.orders = []),
      now = Date.now(),
      D = ECO.DAY;
    let ch = false;
    for (let i = o.length - 1; i >= 0; i--) {
      const ok = orderPool(o[i].b).some((g) => g.en === o[i].g.en);
      if (!ok) {
        o.splice(i, 1);
        ch = true;
        continue;
      }
      if (o[i].exp < now) {
        addStar(o[i].b, -1);
        o.splice(i, 1);
        ch = true;
      }
    }
    ["market", "zoo"].forEach((b) => {
      const pool = orderPool(b);
      if (!pool.length) return;
      const mine = o.filter((x) => x.b === b);
      const last = (c.orderT && c.orderT[b]) || 0;
      if (mine.length < 3 && now - last > (mine.length ? 6 : 0.02) * 36e5) {
        const g = pickWords(
            1,
            pool.map((g) => ({ g, cs: g.cs, a: [g[L()]] })),
          )[0].g,
          n = 2 + Math.floor(Math.random() * 4);
        o.push({
          id: Math.random().toString(36).slice(2, 8),
          b,
          who: PEOPLE[Math.floor(Math.random() * PEOPLE.length)],
          g,
          n,
          exp: now + D,
        });
        (c.orderT || (c.orderT = {}))[b] = now;
        ch = true;
      }
    });
    if (ch) save();
    return o;
  }
  function ordersFor(b) {
    return ordersTick().filter((x) => x.b === b);
  }
  function ordersModal(b) {
    const Lg = L(),
      os = ordersFor(b),
      stock = Math.floor(eco().food.stock);
    const hrs = (ms) => Math.max(0, Math.round(ms / 36e5));
    openModal(
      `<h2><i class="odot"></i> ${bi({ en: "Orders", es: "Pedidos", cs: "Zakázky" })} · ${BNAME[b][Lg]}</h2>${os.length ? os.map((o) => `<div class="ccard ordc"><div><b>${o.g.e.repeat(Math.min(o.n, 6))}</b><span><b>${esc(o.who)}</b> ${b === "zoo" ? "potřebuje pro zvířata" : "chce"}: ${o.n}× ${esc(o.g.cs)}</span><small>Zbývá ${hrs(o.exp - Date.now())} h · stojí ${o.n * 2} jídla ze skladu · odměna ${10 + 5 * o.n} 🪙 a +1 ⭐</small></div><button class="btn sm" data-ord="${o.id}">Splnit</button></div>`).join("") : `<p>Teď tu žádná zakázka není. Nové přicházejí během dne.</p>`}
 <p class="small">Na skladě je ${stock} jídla. Zakázka, kterou nestihneš do 24 hodin, propadne a budova ztratí 1 ⭐.</p><button class="btn ghost wide" data-close>Zavřít</button>`,
      (bd) =>
        bd.querySelectorAll("[data-ord]").forEach((x) => (x.onclick = () => fulfil(x.dataset.ord))),
    );
  }
  function fulfil(id) {
    const c = C(),
      o = (c.orders || []).find((x) => x.id === id),
      Lg = L(),
      e = eco();
    if (!o) return;
    if (e.food.stock < o.n * 2)
      return A.toast(`Na skladě není dost zboží (potřeba ${o.n * 2}). Sklízej farmu!`);
    const ans = [`${NUMW[Lg][o.n]} ${o.g[Lg]}`, `${o.n} ${o.g[Lg]}`];
    askWord({
      title: `🗣️ ${esc(o.who)}`,
      top: `<p class="small">${Lg === "es" ? "Dile qué le das" : "Tell them what you give"} – napiš počet a věc ${Lg === "es" ? "španělsky" : "anglicky"}, např. „${Lg === "es" ? "tres manzanas" : "three apples"}“.</p>`,
      cs: `${o.n}× ${o.g.cs}`,
      answers: ans,
      srsOff: true,
      onOk: (r) => {
        SR.res(o.g.cs, [o.g[Lg]], !r.bad, o.g.e);
        dailyMark("order");
        e.food.stock -= o.n * 2;
        c.orders = c.orders.filter((x) => x.id !== id);
        const v = earn(10 + 5 * o.n, o.b);
        addStar(o.b, 1);
        save();
        closeModal();
        render();
        party(
          bi({ en: "ORDER DONE", es: "PEDIDO LISTO", cs: "ZAKÁZKA SPLNĚNA" }),
          o.g.e,
          `+${v} 🪙${WAIT} · +1 ⭐`,
          A.CRIT[2],
          2200,
        );
      },
    });
  }

  // ══ ZA CO UTRÁCET (Z-10): vylepšení budov, výzdoba, správce ══
  ECO.SPEND_UP = false; // Z-24: vylepšení budov a výzdoba vypnuté (kód zůstává)
  ECO.UP = { COST: [0, 150, 400], MULT: [1, 1.5, 2], BANK_H: [24, 36, 48], NEED: [0, 2, 99] }; // NEED: kolik levelů budovy hotovo (99 = všechny)
  ECO.DECO = {
    tree: { e: "🌳", cs: "strom", en: "tree", es: "árbol", price: 20 },
    flowers: { e: "🌷", cs: "květiny", en: "flowers", es: "flores", price: 15 },
    bench: { e: "🪑", cs: "lavička", en: "bench", es: "banco", price: 25 },
    fountain: { e: "⛲", cs: "fontána", en: "fountain", es: "fuente", price: 120 },
  };
  // ══ Z-41 Chytré opakování: krabičky 0–5, příští opakování za 1/2/4/8/16 dní, slabá slova ══
  ECO.SRS = { INT: [1, 2, 4, 8, 16], WEAK_OK: 2, REVIEW_N: 10, MAX_WORDS: 3 };
  const DAYMS = 864e5,
    dayStart = (d = new Date()) => {
      const x = new Date(d);
      x.setHours(0, 0, 0, 0);
      return x.getTime();
    };
  const SR = {
    db() {
      const s = S();
      s.srs = s.srs || {};
      return s.srs[L()] || (s.srs[L()] = {});
    },
    key(a) {
      return noAcc(norm(String(a).split("|")[0]).t.replace(ART[L()], ""));
    },
    // jen slova a krátká spojení, ne celé věty
    ok4(answers) {
      const a = String(answers[0] || "");
      return a && a.split(/\s+/).length <= ECO.SRS.MAX_WORDS && !/[.?!¿¡]/.test(a);
    },
    res(cs, answers, good, pic) {
      answers = (Array.isArray(answers) ? answers : [answers])
        .flatMap((x) => String(x).split("|"))
        .filter(Boolean);
      if (!cs || !answers.length || !SR.ok4(answers)) return;
      const db = SR.db(),
        k = SR.key(answers[0]);
      if (!k) return;
      const now = Date.now(),
        w =
          db[k] || (db[k] = { cs, a: answers.slice(0, 4), b: 0, d: now, e: 0, wk: 0, s: 0, n: 0 });
      if (pic && !w.p) w.p = pic;
      w.n++;
      w.seen = now;
      if (good) {
        if (w.wk) {
          w.s++;
          if (w.s >= ECO.SRS.WEAK_OK) {
            w.wk = 0;
            w.s = 0;
            w.b = 1;
            w.d = dayStart() + ECO.SRS.INT[0] * DAYMS;
          }
        } else if (w.d <= now || w.n === 1) {
          w.b = Math.min(5, w.b + 1);
          w.d = dayStart() + ECO.SRS.INT[w.b - 1] * DAYMS;
        }
      } else {
        w.b = 0;
        w.wk = 1;
        w.s = 0;
        w.e++;
        w.d = now;
      }
      save();
    },
    isDue: (w) => w.wk || w.d <= Date.now(),
    dueList() {
      return Object.entries(SR.db())
        .filter(([, w]) => SR.isDue(w))
        .map(([k, w]) => ({ k, ...w }));
    },
    // přednost: slabá → splatná (nejstarší) → nová/neznámá → ostatní; pool = [{cs,a:[...]}] nebo nic (všechna naučená slova)
    pick(n, pool) {
      const db = SR.db();
      const items = (pool || Object.values(db)).map((x) => {
        const a = Array.isArray(x.a) ? x.a : [x.a];
        const w = db[SR.key(a[0])];
        const r = !w ? 2 : w.wk ? 0 : w.d <= Date.now() ? 1 : 3;
        return { x, r, d: w ? w.d : 0, z: Math.random() };
      });
      items.sort((p, q) => p.r - q.r || (p.r === 1 ? p.d - q.d : 0) || p.z - q.z);
      return items.slice(0, n).map((o) => o.x);
    },
  };
  const pickWords = (n, pool) => SR.pick(n, pool);
  // opakování dnešních slov (ukazatel 🔁 N na mapě)
  function srsReview() {
    let ws = SR.dueList();
    ws.sort((a, b) => b.wk - a.wk || a.d - b.d);
    if (!ws.length) {
      ws = pickWords(5);
      if (ws.length < 3)
        return A.toast("Zatím nemáš co opakovat. Nejdřív se nauč pár slov v lekcích a budovách.");
    }
    ws = ws.slice(0, ECO.SRS.REVIEW_N);
    let i = 0,
      ok = 0;
    const next = () => {
      if (i >= ws.length) {
        dailyMark("review");
        save();
        closeModal();
        render();
        const left = SR.dueList().length;
        return A.toast(
          `🔁 Hotovo ${ok}/${ws.length}.${left ? ` Zbývá ještě ${left} slov.` : " Na dnešek máš zopakováno."}`,
        );
      }
      const w = ws[i];
      askWord({
        title: `🔁 ${i + 1}/${ws.length}${w.wk ? " · slabé slovo" : ""}`,
        cs: w.cs,
        answers: w.a,
        onOk: (r) => {
          if (!r.bad) ok++;
          i++;
          next();
        },
      });
    };
    next();
  }
  // slovo (česky) → anglický název a emoji, pro obrázky v pexesu
  let ENMAP = null;
  function enOf(cs) {
    if (!ENMAP) {
      ENMAP = {};
      const put = (c, en, e) => {
        if (!c || !en) return;
        const k = String(c).toLowerCase();
        if (!ENMAP[k]) ENMAP[k] = { en: String(en).split("|")[0], e };
      };
      ZA.forEach((a) => {
        put(a.cs, a.en1, a.e);
      });
      CROPS.forEach((x) => {
        put(x.cs1, x.en1, x.e);
        put(x.cs, x.en, x.e);
      });
      Object.entries(ECO.FARM.ANIM).forEach(([k, a]) => {
        put(a.cs, k, a.e);
        put(a.p.cs, a.p.en, a.p.e);
      });
      Object.values(TOPIC).forEach((arr) =>
        (arr || []).forEach((T) => {
          const tg = typeof T.targets === "function" ? [] : T.targets || [];
          tg.forEach((t) => put(t.cs, t.en, t.emo));
        }),
      );
      LV.forEach((l) =>
        (l.w || []).forEach((w) => {
          if (w.t !== "s" && w.en)
            put(
              typeof w.cs === "string" ? w.cs : "",
              w.en[0],
              /^[\x00-\x7f]*$/.test(w.pic || "") ? "" : w.pic,
            );
        }),
      );
    }
    return ENMAP[String(cs || "").toLowerCase()] || null;
  }
  // ══ Z-51 obrázek musí jednoznačně ukazovat slovo: barva = puntík, abstraktní slova a počty bez obrázku ══
  const COLOR_HEX = {
    red: "#e53935",
    blue: "#1e88e5",
    green: "#43a047",
    yellow: "#fdd835",
    orange: "#fb8c00",
    brown: "#8d5524",
    black: "#222222",
    white: "#ffffff",
    pink: "#f06292",
    purple: "#8e44ad",
    grey: "#9e9e9e",
  };
  const CS_COLOR = [
    [/^červen/, "red"],
    [/^modr/, "blue"],
    [/^zelen/, "green"],
    [/^žlut/, "yellow"],
    [/^oranžov/, "orange"],
    [/^hněd/, "brown"],
    [/^čern/, "black"],
    [/^bíl/, "white"],
    [/^růžov/, "pink"],
    [/^fialov/, "purple"],
    [/^šed/, "grey"],
  ];
  const colorOf = (cs) => {
    const s = String(cs || "")
      .toLowerCase()
      .trim();
    if (/\s/.test(s)) return null;
    const m = CS_COLOR.find(([r]) => r.test(s));
    return m ? m[1] : null;
  };
  const ABSTRACT =
    /^(big|small|little|long|short|tall|hot|cold|warm|fast|slow|quick|happy|sad|old|new|young|good|bad|nice|beautiful|pretty|ugly|heavy|light|strong|weak|clean|dirty|full|empty|hungry|thirsty|tired|funny|kind|clever|lazy|busy|rich|poor|cheap|expensive|easy|difficult|right|wrong|many|much|some|very|too|here|there|today|tomorrow|yesterday|now|always|never|yes|no|please|thank you|thanks|hello|goodbye|hi|bye)$/;
  const NUMWORD =
    /^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|\d+)\b/;
  // slovo {cs,en,emo,k} → {color}|{src}|{e}|null
  function picFor(w) {
    if (!w) return null;
    const col = colorOf(w.cs);
    if (col) return { color: COLOR_HEX[col], key: col };
    let en = String(w.en || w.k || "")
      .split("|")[0]
      .toLowerCase()
      .trim()
      .replace(/^(the|a|an) /, "");
    if (!en) {
      const m = enOf(w.cs);
      en = m ? m.en.toLowerCase() : "";
    }
    if (!en || ABSTRACT.test(en) || (NUMWORD.test(en) && !/^one /.test(en))) return null;
    en = en.replace(/^one /, "");
    const src = cardSrc(en);
    if (src) return { src, key: en };
    const noun = /^(el|la|los|las|un|una) /i.test(String(w.es || "")) || (w.e && !w.es);
    return noun && (w.emo || w.e) ? { e: w.emo || w.e, key: en } : null;
  }
  const swatch = (hex, cls = "") => `<span class="cswatch ${cls}" style="--c:${hex}"></span>`;
  const picHTML = (pc, cls = "") =>
    !pc
      ? ""
      : pc.color
        ? swatch(pc.color, cls)
        : pc.src
          ? `<img class="cimg ${cls}" src="${pc.src}" alt="" loading="lazy" decoding="async">`
          : `<span class="cemo ${cls}">${pc.e}</span>`;
  const wordPic = (w) => {
    const m = enOf(w.cs);
    const pc = picFor({
      cs: w.cs,
      en: (m && m.en) || (L() === "en" ? w.a[0] : ""),
      emo: w.p || (m && m.e),
      e: m && m.e,
    });
    return pc ? { ...pc, en: pc.key } : null;
  };

  // ══ Z-42 Denní truhla: 3 úkoly, truhla 1× denně, série ══
  ECO.DAILY = { N: 3, COINS: [20, 30, 40, 50], BIG: 7 };
  const DTASK = {
    review: { e: "🔁", cs: "Zopakuj dnešní slova", en: "Review" },
    harvest: { e: "🧺", cs: "Skliď úrodu na farmě", en: "Harvest" },
    card: { e: "✏️", cs: "Doplň řádek karty zvířete", en: "Animal card" },
    pexeso: { e: "🎮", cs: "Zahraj si minihru", en: "Mini game" },
    order: { e: '<i class="odot"></i>', cs: "Splň zakázku", en: "Order" },
    lesson: { e: "📘", cs: "Dokonči lekci nebo level budovy", en: "Lesson" },
  };
  function dailyAvail() {
    const c = C(),
      s = slots(),
      out = [];
    if (s.farm != null) out.push("harvest");
    if (
      (s.zoo != null && owned().some((a) => rowsToFill(a))) ||
      (s.farm != null && FA.some((a) => animInfo(a.id).st !== "none" && rowsToFill(a)))
    )
      out.push("card");
    if (pexPool().length >= 6) out.push("pexeso");
    if ((c.orders || []).length || ["market", "zoo"].some((b) => orderPool(b).length))
      out.push("order");
    if (c.lv <= LV.length || bTodo().length) out.push("lesson");
    return out;
  }
  function daily() {
    const c = C(),
      d = c.daily || (c.daily = { streak: 0 }),
      today = dayStart();
    // Z-61 vždy 3 úkoly; když je činností málo, typ se opakuje (2× lekce) a nová činnost během dne nahradí opakovaný typ
    const av = dailyAvail(),
      fill = (arr) => {
        const pool = av.length ? av : ["review"];
        let k = 0;
        while (arr.length < ECO.DAILY.N) {
          const cand = shuffle(pool.filter((x) => !arr.includes(x)))[0];
          arr.push(cand || pool[k++ % pool.length]);
        }
        return arr;
      };
    if (d.day !== today) {
      d.day = today;
      d.done = {};
      d.opened = false;
      d.tasks = fill(["review", ...shuffle(av).slice(0, ECO.DAILY.N - 1)]);
      save();
    } else if (!d.opened) {
      d.tasks.forEach((k, i) => {
        if (i && !dTaskDone(d, i) && !av.includes(k) && k !== "review") {
          const alt = av.find((x) => !d.tasks.includes(x)) || av[0] || "review";
          d.tasks[i] = alt;
          save();
        }
      });
      const fresh = av.filter((x) => !d.tasks.includes(x));
      if (fresh.length) {
        for (let i = d.tasks.length - 1; i > 0 && fresh.length; i--) {
          const k = d.tasks[i];
          if (d.tasks.indexOf(k) !== i && !dTaskDone(d, i)) {
            d.tasks[i] = fresh.shift();
            save();
          }
        }
      }
      if (d.tasks.length < ECO.DAILY.N) {
        fill(d.tasks);
        save();
      }
    }
    return d;
  }
  const dailyOn = () => C().lv > 1 && !!P().name;
  const dTaskDone = (d, i) => {
    const k = d.tasks[i],
      occ = d.tasks.slice(0, i + 1).filter((x) => x === k).length;
    return (+d.done[k] || 0) >= occ;
  };
  const dDoneN = (d) => d.tasks.filter((_, i) => dTaskDone(d, i)).length;
  function dailyMark(k) {
    if (!dailyOn()) return;
    const d = daily(),
      need = d.tasks.filter((x) => x === k).length;
    if (!need || (+d.done[k] || 0) >= need) return;
    d.done[k] = (+d.done[k] || 0) + 1;
    save();
    const n = dDoneN(d);
    setTimeout(
      () =>
        A.toast(
          n >= d.tasks.length
            ? "🎁 Všechny úkoly dne hotové – otevři truhlu!"
            : `🎁 Úkol dne splněn (${n}/${d.tasks.length})`,
        ),
      700,
    );
  }
  function dailyGo(k) {
    closeModal();
    if (k === "review") return srsReview();
    if (k === "pexeso") return pexStart();
    const act = {
      harvest: "farm",
      card: "zoo",
      order: (C().orders || []).length ? C().orders[0].b : "market",
      lesson: "main",
    }[k];
    view = "map";
    render();
    setTimeout(
      () =>
        document
          .querySelector(`#cityBody [data-act="${act}"]`)
          ?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
      60,
    );
  }
  function dailyModal() {
    const d = daily(),
      n = dDoneN(d),
      all = n >= d.tasks.length,
      big = (d.streak + 1) % ECO.DAILY.BIG === 0 && !d.opened;
    openModal(
      `<h2>🎁 Úkoly dne <small>${n}/${d.tasks.length}</small></h2>
 <div class="dlist">${d.tasks
   .map((k, i) => {
     const T = DTASK[k],
       ok = dTaskDone(d, i),
       due = SR.dueList().length;
     return `<button class="dtask${ok ? " ok" : ""}" data-dt="${k}" data-di="${i}"><span class="e">${ok ? "✅" : T.e}</span><span><b>${esc(k === "review" && !due ? "Zopakuj 5 slov" : T.cs)}</b>${k === "review" && due ? `<small>${due} slov na dnes</small>` : ""}</span>${ok ? "" : `<span class="go">▶</span>`}</button>`;
   })
   .join("")}</div>
 <div class="dchest">${cpic(d.opened ? "chest-open" : big ? "chest-big" : "chest", "🎁", "chimg")}<p>${d.opened ? "Dnešní truhla je otevřená. Zítra tě čekají nové úkoly." : all ? "Truhla je připravená!" : `Splň všechny úkoly a otevři truhlu.${big ? " Dnes je 7. den série – velká truhla!" : ""}`}</p>${d.streak ? `<p class="small">🔥 Série: ${d.streak} ${d.streak === 1 ? "den" : d.streak < 5 ? "dny" : "dní"} · jeden vynechaný den v týdnu sérii nepřeruší</p>` : ""}</div>
 ${all && !d.opened ? `<button class="btn wide pulse" id="dopen">🎁 Otevřít truhlu</button>` : ""}
 <div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn ghost" id="dpex">🃏 Pexeso</button></div>`,
      (b) => {
        b.querySelectorAll("[data-dt]").forEach(
          (x) =>
            (x.onclick = () => {
              if (!dTaskDone(d, +x.dataset.di)) dailyGo(x.dataset.dt);
            }),
        );
        const o = b.querySelector("#dopen");
        if (o) o.onclick = openChest;
        b.querySelector("#dpex").onclick = () => {
          closeModal();
          pexStart();
        };
      },
    );
  }
  const CLOTHES = [
    { k: "hat", v: "#e74c3c", cs: "červená čepice", en: "a red cap", es: "una gorra roja" },
    { k: "hat", v: "#2e86de", cs: "modrá čepice", en: "a blue cap", es: "una gorra azul" },
    { k: "glasses", v: 1, cs: "brýle", en: "glasses", es: "gafas" },
    {
      k: "shirt",
      v: "#27ae60",
      cs: "zelené tričko",
      en: "a green T-shirt",
      es: "una camiseta verde",
    },
    {
      k: "shirt",
      v: "#f39c12",
      cs: "oranžové tričko",
      en: "an orange T-shirt",
      es: "una camiseta naranja",
    },
    { k: "shoes", v: "#ffffff", cs: "bílé boty", en: "white shoes", es: "zapatos blancos" },
  ];
  function chestReward(big) {
    const c = C(),
      Lg = L(),
      out = [],
      kinds = ["coins"];
    if (slots().farm != null) kinds.push("seed");
    if (
      slots().zoo != null &&
      ZA.some((a) => a.sz === "S" && !zoo2().own[a.id] && enclOpen(a.encl))
    )
      kinds.push("animal");
    if (P().g) kinds.push("clothes");
    const pickK = shuffle(kinds.slice()).slice(0, big ? 2 : 1);
    if (big && !pickK.includes("coins")) pickK.push("coins");
    pickK.forEach((k) => {
      if (k === "coins") {
        const v = earn(pick(ECO.DAILY.COINS) * (big ? 2 : 1), "main");
        out.push({ img: "coins", e: "🪙", t: `+${v} 🪙${WAIT}` });
      }
      if (k === "seed") {
        const f = farm2();
        f.rare = (f.rare || 0) + 1;
        out.push({
          img: "seeds",
          e: "🌱",
          t: "Vzácné semínko: další setí zdarma a s dvojnásobnou sklizní",
        });
      }
      if (k === "animal") {
        const z = zoo2();
        z.free = (z.free || 0) + 1;
        out.push({ img: "fox", e: "🦊", t: "Malé zvíře do zoo zdarma (v nabídce výběhu)" });
      }
      if (k === "clothes") {
        const p = P(),
          look = p.look || (p.look = {}),
          opts = CLOTHES.filter((x) => look[x.k] !== x.v),
          it = pick(opts.length ? opts : CLOTHES);
        look[it.k] = it.v;
        out.push({ img: null, e: "👕", t: `Oblečení pro postavu: ${it[Lg] || it.en} – ${it.cs}` });
      }
    });
    return out;
  }
  function openChest() {
    const d = daily();
    if (d.opened) return;
    SND.play("chest");
    const today = dayStart(),
      gap = d.last ? Math.round((today - d.last) / DAYMS) : 0,
      wk = Math.floor((today / DAYMS + 3) / 7);
    if (gap === 1) d.streak++;
    else if (gap === 2 && d.skipWk !== wk) {
      d.streak++;
      d.skipWk = wk;
    } else if (gap !== 0) d.streak = 1;
    if (!d.streak) d.streak = 1;
    const big = d.streak % ECO.DAILY.BIG === 0;
    d.opened = true;
    d.last = today;
    const rw = chestReward(big);
    save();
    openModal(
      `<div class="chest"><div class="chwrap shake">${cpic(big ? "chest-big" : "chest", "🎁", "chimg")}</div><h2 class="chh" hidden>${big ? "🎉 Velká truhla!" : "🎁 Truhla"}</h2><div class="rw" hidden>${rw.map((r) => `<div class="rwi">${r.img ? cpic(r.img, r.e, "rimg") : `<span class="cemo rimg">${r.e}</span>`}<b>${esc(r.t)}</b></div>`).join("")}</div><button class="btn wide" data-close hidden>Super!</button></div>`,
      (b) => {
        setTimeout(() => {
          const w = b.querySelector(".chwrap");
          if (!w) return;
          w.classList.remove("shake");
          w.innerHTML = cpic("chest-open", "🎁", "chimg");
          w.classList.add("pop");
          b.querySelectorAll("[hidden]").forEach((x) => (x.hidden = false));
        }, 1100);
      },
    );
    render();
  }

  // ══ Z-43 Pexeso: obrázek ↔ slovo, 6/8/12 dvojic ══
  function pexPool() {
    const seen = new Set(),
      out = [];
    const add = (w) => {
      const pc = wordPic(w);
      if (!pc) return;
      const k = SR.key(w.a[0]);
      if (seen.has(k)) return;
      seen.add(k);
      out.push({ cs: w.cs, a: w.a, pic: pc });
    };
    Object.values(SR.db()).forEach(add);
    if (out.length < 12) {
      const Lg = L();
      Object.keys(TOPIC).forEach((k) =>
        (TOPIC[k] || []).forEach((T, i) => {
          if (!tDone(k, i) || typeof T.targets === "function" || !T.targets) return;
          T.targets.forEach((t) => add({ cs: t.cs, a: String(t[Lg]).split("|"), p: t.emo }));
        }),
      );
    }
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
        "Na pexeso potřebuješ aspoň 6 naučených slov s obrázkem. Dokonči pár levelů v zoo nebo na farmě.",
      );
    const rec = A.S.pexRec || {};
    openModal(
      `<h2>🃏 Pexeso</h2><p>Najdi dvojice: obrázek a ${L() === "es" ? "španělské" : "anglické"} slovo. Slabá slova mají přednost.</p>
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
      ws = PXMETA && PXMETA.dev ? shuffle(pool.slice()).slice(0, n) : pickWords(n, pool);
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
      t0: Date.now(),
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
        ? `${w.pic.color ? swatch(w.pic.color, "pxsw") : w.pic.src ? `<img src="${w.pic.src}" alt="" loading="lazy">` : `<span class="pe">${w.pic.e}</span>`}${P_.kid && up ? `<i>${esc(w.a[0])}</i>` : ""}`
        : `<b>${esc(w.a[0])}</b>`;
      return `<button class="pxc${up ? " up" : ""}${P_.found.has(c.p) ? " ok" : ""}${P_.pop === c.p ? " pop" : ""}" data-pc="${i}" aria-label="Karta"><span class="bk"></span><span class="fr">${inner}</span></button>`;
    };
    const cols = P_.cards.length > 16 ? 4 : P_.cards.length > 12 ? 4 : 3;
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
      SND.play("match");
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
      s = Math.round((Date.now() - P_.t0) / 1000),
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
  ECO.DECO_BONUS = 0.02;
  ECO.DECO_MAX = 0.2;
  ECO.MANAGER_DAY = 30;
  const DECO_POS = [
    [150, 130],
    [250, 130],
    [120, 210],
    [280, 210],
    [200, 250],
    [95, 170],
    [305, 170],
    [160, 270],
    [240, 270],
    [200, 95],
  ];
  const bLevel = (id) => (ECO.SPEND_UP ? (eco().up || {})[id] || 1 : 1);
  const lvDoneOf = (id) =>
    id === "shop" ? shopLv() : TOPIC[id] ? TOPIC[id].filter((_, i) => tDone(id, i)).length : 0;
  const lvAllOf = (id) => (id === "shop" ? SHOPB.length : TOPIC[id] ? TOPIC[id].length : 0);
  const decoMult = () =>
    !ECO.SPEND_UP ? 1 : 1 + Math.min(ECO.DECO_MAX, (eco().deco || []).length * ECO.DECO_BONUS);
  const managerOn = () => (eco().manager || 0) > Date.now();
  function upgrade(id) {
    const c = C(),
      e = eco(),
      lv = bLevel(id);
    if (lv >= 3) return;
    const cost = ECO.UP.COST[lv],
      need = ECO.UP.NEED[lv] >= 99 ? lvAllOf(id) : ECO.UP.NEED[lv];
    if (lvDoneOf(id) < need)
      return A.toast(
        `Nejdřív dokonči ${need >= lvAllOf(id) ? "všechny" : need} levely budovy (máš ${lvDoneOf(id)}).`,
      );
    if (c.coins < cost) return A.toast(`Vylepšení stojí ${cost} 🪙.`);
    c.coins -= cost;
    (e.up || (e.up = {}))[id] = lv + 1;
    save();
    closeModal();
    render();
    party(
      bi({ en: "UPGRADE", es: "MEJORA", cs: "VYLEPŠENÍ" }),
      PIC[id],
      `${PIC[id]} úroveň ${lv + 1}: příjem ×${ECO.UP.MULT[lv]}, sklad ${ECO.UP.BANK_H[lv]} h`,
      A.CRIT[2],
      2400,
    );
  }
  function buyDeco(k) {
    const c = C(),
      e = eco(),
      d = ECO.DECO[k],
      Lg = L();
    const list = e.deco || (e.deco = []);
    if (list.length >= DECO_POS.length) return A.toast("Na náměstí už není místo.");
    if (c.coins < d.price) return A.toast(`${d.cs} stojí ${d.price} 🪙.`);
    askWord({
      title: `${d.e} ${Lg === "es" ? "Decoración" : "Decoration"}`,
      top: `<p class="small">Co kupuješ? Napiš to ${Lg === "es" ? "španělsky" : "anglicky"}.</p>`,
      cs: d.cs,
      answers: [d[Lg]],
      onOk: () => {
        c.coins -= d.price;
        list.push(k);
        save();
        closeModal();
        render();
        A.toast(`${d.e} postaveno · spokojenost +${Math.round(ECO.DECO_BONUS * 100)} %`);
      },
    });
  }
  function hireManager(days) {
    const c = C(),
      e = eco(),
      cost = days * ECO.MANAGER_DAY;
    if (c.coins < cost) return A.toast(`Správce na ${days} dny stojí ${cost} 🪙.`);
    c.coins -= cost;
    e.manager = Math.max(Date.now(), e.manager || 0) + days * ECO.DAY;
    save();
    closeModal();
    render();
    A.toast(
      `🧑‍💼 Správce se postará o město ${days} ${days === 1 ? "den" : "dny"}: sklízí farmu a drží ⭐.`,
    );
  }
  function managerTick() {
    if (!managerOn()) return;
    const f = farm2();
    if (!f || slots().farm == null) return;
    const e = eco();
    f.fields.forEach((x, i) => {
      if (i >= fieldsOpen()) return;
      const inf = fieldInfo(x);
      if (inf.st === "ready") {
        e.food.stock += inf.y;
        f.fields[i] = { last: inf.cr.id, rep: x.rep };
      }
    });
  }
  function spendPanel() {
    const c = C(),
      e = eco(),
      Lg = L();
    const ids = ecoBuilt();
    openModal(
      `<h2>🧑‍💼 ${bi({ en: "Manager", es: "Encargado", cs: "Správce na dovolenou" })}</h2>
 ${
   ECO.SPEND_UP
     ? `<h3>⬆️ Vylepšení budov</h3>${
         ids
           .map((id) => {
             const lv = bLevel(id),
               pl = PLOTS.find((p) => p.id === id),
               need = lv < 3 ? (ECO.UP.NEED[lv] >= 99 ? lvAllOf(id) : ECO.UP.NEED[lv]) : 0;
             return `<div class="ccard ordc"><div><b>${PIC[id]} ${esc(pl[Lg])} · úroveň ${lv}</b><small>${lv < 3 ? `→ úroveň ${lv + 1}: příjem ×${ECO.UP.MULT[lv]}, sklad ${ECO.UP.BANK_H[lv]} h · potřeba ${need} hotových levelů budovy (máš ${lvDoneOf(id)})` : "nejvyšší úroveň"}</small></div>${lv < 3 ? `<button class="btn sm" data-up="${id}">${ECO.UP.COST[lv]} 🪙</button>` : ""}</div>`;
           })
           .join("") || "<p class='small'>Zatím žádná budova nevydělává.</p>"
       }
 <h3>🌷 Výzdoba náměstí <small>(spokojenost +${Math.round((decoMult() - 1) * 100)} % příjmu, max +${ECO.DECO_MAX * 100} %)</small></h3><div class="sowrow">${Object.keys(
   ECO.DECO,
 )
   .map((k) => {
     const d = ECO.DECO[k];
     return `<button class="btn sm ghost" data-deco="${k}">${d.e} ${esc(d.cs)} · ${d.price} 🪙</button>`;
   })
   .join("")}</div>`
     : ""
 }
 <h3>🧑‍💼 Správce na dovolenou</h3><p class="small">${managerOn() ? `Správce je tu ještě ${hrsTxt(e.manager - Date.now())}. ` : ""}Sklízí zralá pole a hodnocení ⭐ neklesá. ${ECO.MANAGER_DAY} 🪙 za den.</p><div class="sowrow">${[1, 2, 3].map((d) => `<button class="btn sm ghost" data-mgr="${d}">${d} ${d === 1 ? "den" : "dny"} · ${d * ECO.MANAGER_DAY} 🪙</button>`).join("")}</div>
 <p class="small">Za mince nejde koupit postup v jazyce – levely se vždycky musí naučit.</p><button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) => {
        b.querySelectorAll("[data-up]").forEach((x) => (x.onclick = () => upgrade(x.dataset.up)));
        b.querySelectorAll("[data-deco]").forEach(
          (x) => (x.onclick = () => buyDeco(x.dataset.deco)),
        );
        b.querySelectorAll("[data-mgr]").forEach(
          (x) => (x.onclick = () => hireManager(+x.dataset.mgr)),
        );
      },
    );
  }
  function decoSVG() {
    if (!ECO.SPEND_UP) return "";
    return (eco().deco || [])
      .map((k, i) => {
        const [x, y] = DECO_POS[i];
        return `<text x="${x}" y="${y}" font-size="${k === "fountain" ? 20 : 13}" text-anchor="middle" pointer-events="none">${ECO.DECO[k].e}</text>`;
      })
      .join("");
  }
  // ══ TRH / MARKET (Z-11) – ovoce a zelenina, barvy, čísla a ceny ══
  function marketArt() {
    return `<g><ellipse cx="0" cy="18" rx="40" ry="9" fill="rgba(40,60,20,.25)"/><rect x="-34" y="-2" width="68" height="20" rx="2" fill="#b07a45" stroke="#7a5530" stroke-width="1.5"/>${[-26, -14, -2, 10, 22].map((x, k) => `<circle cx="${x + 4}" cy="-4" r="5" fill="${["#e0614f", "#ffd23f", "#7cc44a", "#ff9f0a", "#e0614f"][k]}"/>`).join("")}<rect x="-36" y="-38" width="3" height="40" fill="#7a5530"/><rect x="33" y="-38" width="3" height="40" fill="#7a5530"/><path d="M-40 -38 h80 v10 h-80z" fill="#e0614f"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<path d="M${-40 + k * 10} -28 q5 7 10 0" fill="${k % 2 ? "#fff" : "#e0614f"}"/>`).join("")}</g>`;
  }
  function renderMarket() {
    const Lg = L(),
      i = tCur("market"),
      T = TOPIC.market[i];
    body().innerHTML = `${bhead("market", Lg === "es" ? "El mercado" : "The market", "Trh")}<div class="bscene mk"><img class="bldhead" src="img/scenes/market.webp?v=${SCENE_V}" alt="">${slab("market", "market", "")}</div>${learnFS("market", Lg === "es" ? "El mercado" : "The market")}`;
    document.body.classList.toggle("lfs", LFS === "market");
    if (lockCard("market")) return;
    topicGame($("#game"), {
      key: tKey("market", i),
      sents: T.sents,
      qa: T.qa,
      vb: [0, 0, 400, 300],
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
  // ══ FARMA (Z-07) ══
  // ══ FARMA jako scéna (Z-13, Z-14, Z-15) – konstanty v ECO.FARM ══
  // plodiny: [id, tier, emoji, cs jedn., cs množ., en jedn., en množ., es jedn., es množ.]
  const CROP_T = [
    [
      "potato",
      1,
      "🥔",
      "brambora",
      "brambory",
      "potato",
      "potatoes",
      "patata|papa",
      "patatas|papas",
    ],
    ["carrot", 1, "🥕", "mrkev", "mrkve", "carrot", "carrots", "zanahoria", "zanahorias"],
    ["corn", 1, "🌽", "kukuřice", "kukuřice", "corn", "corn", "maíz", "maíces|maíz"],
    ["apple", 1, "🍎", "jablko", "jablka", "apple", "apples", "manzana", "manzanas"],
    ["tomato", 2, "🍅", "rajče", "rajčata", "tomato", "tomatoes", "tomate", "tomates"],
    ["bean", 2, "🫘", "fazole", "fazole", "bean", "beans", "judía|frijol", "judías|frijoles"],
    ["cabbage", 2, "🥬", "zelí", "zelí", "cabbage", "cabbages", "col", "coles"],
    ["strawberry", 2, "🍓", "jahoda", "jahody", "strawberry", "strawberries", "fresa", "fresas"],
    ["pumpkin", 3, "🎃", "dýně", "dýně", "pumpkin", "pumpkins", "calabaza", "calabazas"],
    ["onion", 3, "🧅", "cibule", "cibule", "onion", "onions", "cebolla", "cebollas"],
    ["grapes", 3, "🍇", "hrozen", "hrozny", "grape", "grapes", "uva", "uvas"],
    [
      "banana",
      3,
      "🍌",
      "banán",
      "banány",
      "banana",
      "bananas",
      "plátano|banana",
      "plátanos|bananas",
    ],
    ["pineapple", 3, "🍍", "ananas", "ananasy", "pineapple", "pineapples", "piña", "piñas"],
  ];
  const CROPS = CROP_T.map((r) => ({
    id: r[0],
    tier: r[1],
    e: r[2],
    cs: r[4],
    cs1: r[3],
    en1: r[5],
    en: r[6],
    es1: r[7],
    es: r[8],
  }));
  ECO.FARM = {
    TIER: {
      1: { seed: 5, h: 4, y: 10 },
      2: { seed: 10, h: 6, y: 18 },
      3: { seed: 20, h: 8, y: 36 },
    },
    ROT: 0,
    ROT_MIN: 1, // Z-46: střídání plodin zrušeno (30. 11.), stejná plodina dává vždy 100 %
    SPOIL_H: 24,
    FIELDS0: 4,
    ANIM: {
      cow: {
        e: "🐄",
        cs: "kráva",
        price: 40,
        feed: 8,
        h: 4,
        y: 10,
        food: true,
        p: { e: "🥛", cs: "mléko", en: "milk", es: "leche" },
      },
      sheep: {
        e: "🐑",
        cs: "ovce",
        price: 40,
        feed: 8,
        h: 6,
        y: 6,
        food: false,
        coin: 3,
        p: { e: "🧶", cs: "vlna", en: "wool", es: "lana" },
      },
      hen: {
        e: "🐔",
        cs: "slepice",
        price: 20,
        feed: 5,
        h: 4,
        y: 8,
        food: true,
        p: { e: "🥚", cs: "vejce", en: "eggs|egg", es: "huevos|huevo" },
      },
    },
  };
  const FARMDONE = () => TOPIC.farm.filter((_, i) => tDone("farm", i)).length;
  function farm2() {
    const c = C();
    if (!c.farm2) {
      c.farm2 = { fields: Array.from({ length: 8 }, () => ({})), anim: {}, seen: {}, wool: 0 };
      const o = c.farm;
      if (o && o.crop && CROPS.find((x) => x.id === o.crop))
        c.farm2.fields[0] = { crop: o.crop, t: o.t, rep: 0 };
      delete c.farm;
      save();
    }
    return c.farm2;
  }
  const fieldsOpen = () => {
    const d = FARMDONE();
    return ECO.FARM.FIELDS0 + (d >= 2 ? 2 : 0) + (d >= 3 ? 2 : 0);
  };
  function fieldInfo(f) {
    if (!f.crop) return { st: "empty" };
    const cr = CROPS.find((x) => x.id === f.crop),
      T = ECO.FARM.TIER[cr.tier],
      ready = f.t + T.h * 36e5,
      now = Date.now();
    const mult = Math.max(ECO.FARM.ROT_MIN, 1 - ECO.FARM.ROT * (f.rep || 0)),
      spoiled = now > ready + ECO.FARM.SPOIL_H * 36e5;
    return {
      st: now >= ready ? "ready" : "grow",
      cr,
      left: ready - now,
      y: Math.round(T.y * mult * (spoiled ? 0.5 : 1) * (f.rare ? 2 : 1)),
      spoiled,
      mult,
      rare: !!f.rare,
    };
  }
  function animInfo(k) {
    const a = farm2().anim[k],
      A_ = ECO.FARM.ANIM[k];
    if (!a || !a.own) return { st: "none" };
    if (!a.t) return { st: "hungry" };
    const ready = a.t + A_.h * 36e5;
    return Date.now() >= ready ? { st: "ready" } : { st: "grow", left: ready - Date.now() };
  }
  function farmState() {
    const built = slots().farm != null,
      d = FARMDONE(),
      f = farm2();
    const crops = CROPS.filter((x) => x.tier <= d);
    let ready = 0;
    if (built) {
      f.fields.slice(0, fieldsOpen()).forEach((x) => {
        if (fieldInfo(x).st === "ready") ready++;
      });
      Object.keys(ECO.FARM.ANIM).forEach((k) => {
        if (animInfo(k).st === "ready") ready++;
      });
    }
    return { built, crops, ready, f };
  }
  const hrsTxt = (ms) => {
    const m = Math.max(1, Math.ceil(ms / 6e4));
    return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + " min" : ""}` : `${m} min`;
  };
  const cropCard = (cr) => {
    const Lg = L();
    return `<div class="wcard">${cpic(cr.en, cr.e, "we")}<div><b>${esc((cr[Lg + "1"] || "").split("|")[0])}</b> · <b>${esc(cr[Lg].split("|")[0])}</b><small>${esc(cr.cs1)} · ${esc(cr.cs)} (jedno · víc)</small><i>${Lg === "es" ? `Son ${esc(cr.es.split("|")[0])}.` : `They are ${esc(cr.en)}.`} – Jsou to ${esc(cr.cs)}.</i></div></div>`;
  };
  function fieldTap(i) {
    const c = C(),
      f = farm2(),
      Lg = L();
    if (i >= fieldsOpen())
      return A.toast(`🔒 Toto pole se otevře s ${i < 6 ? 2 : 3}. levelem farmy.`);
    const fd = f.fields[i],
      inf = fieldInfo(fd);
    if (inf.st === "empty") {
      const cs = farmState().crops;
      if (!cs.length) return A.toast("Nejdřív dokonči 1. level farmy – naučíš se první plodiny.");
      return openModal(
        `<h2>🌱 ${bi({ en: "Sow a field", es: "Sembrar", cs: "Zasít pole" })} ${i + 1}</h2><div class="sowlist">${cs
          .map((cr) => {
            const T = ECO.FARM.TIER[cr.tier],
              same = fd.last === cr.id,
              m = same ? Math.max(ECO.FARM.ROT_MIN, 1 - ECO.FARM.ROT * ((fd.rep || 0) + 1)) : 1;
            return `<button class="sowb" data-crop="${cr.id}">${cpic(cr.en, cr.e, "we")}<span><b>${esc(cr[Lg].split("|")[0])}</b><small>${esc(cr.cs)}</small></span><span class="sm">${T.seed} 🪙 · ${T.h} h · ${Math.round(T.y * m)} porcí</span></button>`;
          })
          .join("")}</div><button class="btn ghost wide" data-close>Zavřít</button>`,
        (b) =>
          b
            .querySelectorAll("[data-crop]")
            .forEach((x) => (x.onclick = () => sowField(i, x.dataset.crop))),
      );
    }
    if (inf.st === "grow")
      return openModal(
        `<h2>${cpic(inf.cr.en1 || inf.cr.en, inf.cr.e, "hico")} ${esc(inf.cr[Lg].split("|")[0])}</h2>${cropCard(inf.cr)}<p>Roste – sklizeň za <b>${hrsTxt(inf.left)}</b>. Výnos ${inf.y} porcí.</p><div class="row2"><button class="btn ghost" id="fxm">✕ Změnit plodinu</button><button class="btn" data-close>OK</button></div>`,
        (b) => (b.querySelector("#fxm").onclick = () => fieldChange(i)),
      );
    harvestField(i);
  }
  function sowField(i, id) {
    const c = C(),
      f = farm2(),
      cr = CROPS.find((x) => x.id === id),
      T = ECO.FARM.TIER[cr.tier],
      fd = f.fields[i];
    const rare = (f.rare || 0) > 0;
    if (!rare && c.coins < T.seed) return A.toast(`Semínka stojí ${T.seed} 🪙 – nemáš dost mincí.`);
    SND.play("sow");
    if (rare) f.rare--;
    else c.coins -= T.seed;
    const rep = fd.last === id ? (fd.rep || 0) + 1 : 0;
    f.fields[i] = { crop: id, t: Date.now(), rep, last: id, rare: rare ? 1 : 0 };
    save();
    closeModal();
    render();
    A.toast(
      rare
        ? `✨ Vzácné semínko: ${cr.e} ${String(cr[L() + "1"] || cr.en1)} zdarma a s dvojnásobnou sklizní!`
        : `🌱 ${cr.e} ${String(cr[L() + "1"] || cr.en1)} / ${cr.cs1} – sklizeň za ${T.h} h.`,
    );
  }
  function askProduct(title, cr, onOk) {
    const Lg = L(),
      ans = [...String(cr[Lg]).split("|"), ...String(cr[Lg + "1"] || "").split("|")].filter(
        Boolean,
      );
    askWord({
      title,
      top: `${cpic(cr.en, cr.e, "mpic")}<p class="small">Napiš to ${Lg === "es" ? "španělsky" : "anglicky"} – jedno i víc se počítá.</p>`,
      cs: `${cr.cs} (jedno i víc)`,
      answers: ans,
      srsOff: true,
      onOk: (r) => {
        SR.res(cr.cs, String(cr[Lg]).split("|"), !r.bad, cr.e);
        onOk(r);
      },
    });
  }
  const REFUND_MS = 10 * 6e4;
  // Z-46 ✕ na osetém poli: odstranit plodinu (do 10 min se semínka vrátí) a vybrat jinou
  function fieldChange(i) {
    const c = C(),
      f = farm2(),
      fd = f.fields[i],
      inf = fieldInfo(fd);
    if (!fd || !fd.crop) return fieldTap(i);
    const cr = inf.cr,
      T = ECO.FARM.TIER[cr.tier],
      Lg = L(),
      back = Date.now() - fd.t < REFUND_MS && !fd.rare;
    openModal(
      `<h2>✕ ${bi({ en: "Change crop", es: "Cambiar cultivo", cs: "Změnit plodinu" })}</h2><p>Odstranit <b>${esc(cr[Lg].split("|")[0])}</b> (${esc(cr.cs)}) a zasít něco jiného?</p><p class="small">${back ? `Zaseto před méně než 10 minutami – semínka (${T.seed} 🪙) se vrátí.` : `Zaseto před víc než 10 minutami – semínka se už nevrátí.`}</p><div class="row2"><button class="btn ghost" data-close>Nechat</button><button class="btn" id="fx">Odstranit</button></div>`,
      (b) =>
        (b.querySelector("#fx").onclick = () => {
          if (back) c.coins += T.seed;
          f.fields[i] = { last: fd.last, rep: Math.max(0, (fd.rep || 0) - 1) };
          save();
          closeModal();
          render();
          fieldTap(i);
        }),
    );
  }
  function animStop(k) {
    const c = C(),
      f = farm2(),
      a = f.anim[k],
      A_ = ECO.FARM.ANIM[k];
    if (!a || !a.t) return;
    const back = Date.now() - a.t < REFUND_MS;
    openModal(
      `<h2>✕ ${A_.e} Přestat krmit?</h2><p>Zvíře přestane dávat ${A_.p.e} ${esc(A_.p.cs)} a po sběru se už samo nenakrmí. Nakrmit ho můžeš zase klepnutím.</p><p class="small">${back ? `Krmeno před méně než 10 minutami – krmivo (${A_.feed} 🪙) se vrátí.` : "Krmivo se už nevrátí."}</p><div class="row2"><button class="btn ghost" data-close>Nechat</button><button class="btn" id="ax">Přestat krmit</button></div>`,
      (b) =>
        (b.querySelector("#ax").onclick = () => {
          if (back) c.coins += A_.feed;
          a.t = 0;
          a.stop = 1;
          save();
          closeModal();
          render();
        }),
    );
  }
  function harvestField(i) {
    const f = farm2(),
      inf = fieldInfo(f.fields[i]),
      cr = inf.cr;
    const go = () =>
      askProduct(`🧺 ${cr.e}`, cr, () => {
        const e = eco(),
          c = C(),
          Lg = L();
        dailyMark("harvest");
        SND.play("harvest");
        e.food.stock += inf.y;
        e.food.prod = (e.food.prod || 0) + inf.y;
        f.seen[cr.id] = 1;
        if (!inf.spoiled) {
          const day = new Date().toDateString();
          if (e.farmStarDay !== day) {
            e.farmStarDay = day;
            addStar("farm", 1);
          }
        }
        // Z-46 automaticky znovu zasít stejnou plodinou
        const T = ECO.FARM.TIER[cr.tier],
          rep = (f.fields[i].rep || 0) + 1;
        let msg;
        if (c.coins >= T.seed) {
          c.coins -= T.seed;
          f.fields[i] = { crop: cr.id, t: Date.now(), rep, last: cr.id, auto: 1 };
          msg = `🌱 Znovu zaseto: ${cr[Lg].split("|")[0]} (${cr.cs}) −${T.seed} 🪙`;
        } else {
          f.fields[i] = { last: cr.id, rep: f.fields[i].rep };
          msg = "Na semínka nemáš dost mincí – pole zůstalo prázdné.";
        }
        save();
        closeModal();
        render();
        A.toast(
          `🧺 +${inf.y} porcí${inf.spoiled ? " (polovina se zkazila – sklízej do 24 h)" : ""} · ${msg}`,
        );
      });
    if (!f.seen[cr.id])
      return openModal(
        `<h2>✨ ${bi({ en: "New word!", es: "¡Palabra nueva!", cs: "Nové slovo!" })}</h2>${cropCard(cr)}<button class="btn wide" id="cc">Dál – napiš ho</button>`,
        (b) => (b.querySelector("#cc").onclick = go),
      );
    go();
  }
  // Z-76 zvíře se při zvuku zavrtí (obrázek ve scéně)
  function wiggle(el) {
    if (!el) return;
    el.querySelectorAll("image").forEach((im) => {
      const g = im.parentNode;
      if (!g || g === el) return;
      g.classList.remove("wig");
      void g.getBoundingClientRect();
      g.classList.add("wig");
    });
  }
  function animTap(k) {
    const c = C(),
      f = farm2(),
      A_ = ECO.FARM.ANIM[k],
      a = f.anim[k],
      inf = animInfo(k),
      Lg = L();
    if (inf.st !== "none") {
      SND.animal(k);
      wiggle(document.querySelector(`[data-anim="${k}"]`));
    }
    if (FARMDONE() < 2) return A.toast("🔒 Zvířata přijdou s 2. levelem farmy (Zvířata).");
    if (inf.st === "none")
      return openModal(
        `<h2>${cpic(k, A_.e, "hico")} ${Lg === "es" ? { cow: "la vaca", sheep: "la oveja", hen: "la gallina" }[k] : { cow: "cow", sheep: "sheep", hen: "hen" }[k]} <small>${esc(A_.cs)}</small></h2>${cpic(k, A_.e, "mpic")}<p>Koupit za <b>${A_.price} 🪙</b>? Pak ji krmíš (krmivo ${A_.feed} 🪙) a každých ${A_.h} h dá ${A_.y}× ${A_.p.e} ${A_.p.cs}${A_.food ? " (jídlo)" : " – prodáš do obchodu za mince"}.</p><div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn" id="ab">Koupit</button></div>`,
        (b) =>
          (b.querySelector("#ab").onclick = () => {
            if (c.coins < A_.price) return A.toast(`Potřebuješ ${A_.price} 🪙.`);
            c.coins -= A_.price;
            f.anim[k] = { own: 1 };
            save();
            closeModal();
            render();
          }),
      );
    if (inf.st === "hungry")
      return openModal(
        `<h2>${cpic(k, A_.e, "hico")} Krmení</h2><p>Nakrmit za <b>${A_.feed} 🪙</b>? Za ${A_.h} h bude ${A_.p.e} ${A_.p.cs}.</p><button class="btn ghost wide" id="fcard">📋 Karta zvířete${rowsToFill(animRec(k)) ? " ✏️" : ""}</button><div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn" id="fb">🌾 Nakrmit</button></div>`,
        (b) =>
          (((b.querySelector("#fcard").onclick = () => showCard(k)),
          b.querySelector("#fb")).onclick = () => {
            if (c.coins < A_.feed) return A.toast("Nemáš dost mincí.");
            SND.play("sow");
            SND.animal(k);
            c.coins -= A_.feed;
            a.t = Date.now();
            a.stop = 0;
            save();
            closeModal();
            render();
          }),
      );
    if (inf.st === "grow") {
      const Lg = L();
      return openModal(
        `<h2>${cpic(k, A_.e, "hico")} ${esc(k)} · ${esc(A_.cs)}</h2>${cpic(k, A_.e, "mpic")}<p>${A_.p.e} ${esc(A_.p.cs)} bude za <b>${hrsTxt(inf.left)}</b>.</p>
  <button class="btn ghost wide" id="acard">📋 Karta zvířete${rowsToFill(animRec(k)) ? " ✏️" : ""}</button><div class="row2"><button class="btn ghost" id="astop">✕ Přestat krmit</button><button class="btn" data-close>OK</button></div>`,
        (b) => {
          b.querySelector("#acard").onclick = () => showCard(k);
          b.querySelector("#astop").onclick = () => animStop(k);
        },
      );
    }
    const P_ = { e: A_.p.e, cs: A_.p.cs, en: A_.p.en, es: A_.p.es, en1: "", es1: "" };
    askProduct(`${A_.e} → ${A_.p.e}`, P_, () => {
      const e = eco();
      if (A_.food) {
        e.food.stock += A_.y;
        e.food.prod = (e.food.prod || 0) + A_.y;
      } else {
        const v = slots().shop != null && c.b.shop ? A_.y * A_.coin : 0;
        if (v) c.coins += v;
        else f.wool = (f.wool || 0) + A_.y;
      }
      let fed = "";
      if (!a.stop && c.coins >= A_.feed) {
        c.coins -= A_.feed;
        a.t = Date.now();
        fed = ` · 🌾 znovu nakrmeno −${A_.feed} 🪙`;
      } else {
        a.t = 0;
        if (!a.stop) fed = " · na krmivo nemáš dost mincí";
      }
      save();
      closeModal();
      render();
      A.toast(
        (A_.food
          ? `+${A_.y} porcí`
          : slots().shop != null && c.b.shop
            ? `🧶 prodáno do obchodu: +${A_.y * A_.coin} 🪙`
            : `🧶 +${A_.y} vlny na skladě (prodáš, až bude obchod)`) + fed,
      );
    });
  }
  const FPOS = {
    land: {
      img: "img/farma.webp",
      w: 1344,
      h: 760,
      fw: 190,
      fh: 100,
      f: [
        [297, 410],
        [550, 410],
        [805, 410],
        [1055, 410],
        [290, 565],
        [550, 565],
        [812, 565],
        [1070, 565],
      ],
      a: { cow: [245, 215], sheep: [390, 215], hen: [904, 262] },
    },
    port: {
      img: "img/farma-vyska.webp",
      w: 760,
      h: 1344,
      fw: 270,
      fh: 112,
      f: [
        [210, 514],
        [550, 514],
        [210, 680],
        [550, 680],
        [210, 844],
        [550, 844],
        [210, 1006],
        [550, 1006],
      ],
      a: { cow: [176, 350], sheep: [584, 350], hen: [384, 398] },
    },
  };
  const farmOri = () => (isPort() ? "port" : "land");
  function farmScene() {
    const P_ = FPOS[farmOri()],
      f = farm2(),
      Lg = L(),
      open = fieldsOpen(),
      fs = Math.round(P_.fh * 0.24);
    const flds = P_.f
      .map(([x, y], i) => {
        const fd = f.fields[i],
          inf = i < open ? fieldInfo(fd) : { st: "lock" },
          w = P_.fw,
          h = P_.fh;
        let inner = "";
        if (inf.st === "lock")
          inner = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="rgba(60,60,60,.45)"/><text y="6" font-size="${fs}" text-anchor="middle" fill="#fff" font-weight="700">🔒 ${i < 6 ? 2 : 3}. level farmy</text>`;
        else if (inf.st === "empty")
          inner = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="10 8"/><text y="8" font-size="${fs * 1.1}" text-anchor="middle" fill="#fff" font-weight="800" stroke="rgba(60,30,10,.5)" stroke-width="3" paint-order="stroke">＋ ${Lg === "es" ? "Sembrar" : "Sow"} · zasít</text>`;
        else {
          const ready = inf.st === "ready",
            n = ready ? 5 : 2;
          inner =
            (ready && cardSrc(inf.cr.en)
              ? cpicS(inf.cr.en, inf.cr.e, 0, -fs * 0.6, fs * 2.6)
              : [...Array(n)]
                  .map(
                    (_, k) =>
                      `<text x="${((k - (n - 1) / 2) * w) / (n + 0.5)}" y="${ready ? -2 : 4}" font-size="${ready ? fs * 1.6 : fs * 1.1}" text-anchor="middle">${inf.cr.e}</text>`,
                  )
                  .join("")) +
            `<g transform="translate(0,${h / 2 - 12})"><rect x="${-w * 0.42}" y="-${fs * 1.05}" width="${w * 0.84}" height="${fs * 1.4}" rx="${fs * 0.6}" fill="${ready ? (inf.spoiled ? "#e0614f" : "#ffd23f") : "rgba(255,255,255,.92)"}"/><text y="-${fs * 0.08}" font-size="${fs * 0.82}" text-anchor="middle" font-weight="800" fill="#2a1d14">${esc(inf.cr[Lg].split("|")[0])} · ${ready ? (inf.spoiled ? "½ zkažené!" : "Sklidit!") : hrsTxt(inf.left)}</text></g>`;
        }
        const xb = false
          ? `<g class="fx" data-fx="${i}" transform="translate(${w / 2 - fs * 0.75},${-h / 2 + fs * 0.75})"><circle r="${fs * 1.7}" fill="transparent"/><circle r="${fs * 0.62}" fill="rgba(255,255,255,.95)" stroke="#2a1d14" stroke-width="2"/><text y="${fs * 0.27}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">✕</text></g>`
          : "";
        const rot = false
          ? `<g transform="translate(0,${-h / 2 - fs * 0.55})"><rect x="${-w * 0.5}" y="${-fs * 0.62}" width="${w}" height="${fs * 1.1}" rx="${fs * 0.5}" fill="rgba(224,97,79,.92)"/><text y="${fs * 0.24}" font-size="${fs * 0.72}" text-anchor="middle" font-weight="800" fill="#fff">−${Math.round((1 - inf.mult) * 100)} % stejná plodina · ✕ jiná</text></g>`
          : "";
        return `<g class="tap fld" data-fld="${i}" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/>${inner}${rot}${xb}</g>`;
      })
      .join("");
    const anim = Object.keys(ECO.FARM.ANIM)
      .map((k) => {
        const [x, y] = P_.a[k],
          A_ = ECO.FARM.ANIM[k],
          inf = animInfo(k);
        const nm = { cow: "cow", sheep: "sheep", hen: "hen" }[k],
          lab =
            FARMDONE() < 2
              ? "🔒"
              : inf.st === "none"
                ? `＋ ${Lg === "es" ? { cow: "vaca", sheep: "oveja", hen: "gallina" }[k] : nm} · ${A_.cs}`
                : inf.st === "hungry"
                  ? `🌾 nakrmit`
                  : inf.st === "ready"
                    ? `${A_.p.e} ${Lg === "es" ? A_.p.es.split("|")[0] : A_.p.en.split("|")[0]}!`
                    : hrsTxt(inf.left);
        return `<g class="tap" data-anim="${k}" transform="translate(${x},${y})"><rect x="-70" y="-50" width="140" height="100" fill="transparent"/>${inf.st !== "none" && FARMDONE() >= 2 ? cpicS(k, A_.e, 0, -fs * 0.7, fs * 2.4) : ""}<g transform="translate(0,34)"><rect x="-62" y="-${fs}" width="124" height="${fs * 1.35}" rx="${fs * 0.6}" fill="${inf.st === "ready" ? "#ffd23f" : "rgba(255,255,255,.92)"}"/><text y="-${fs * 0.1}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">${lab}</text></g>${inf.st !== "none" && FARMDONE() >= 2 && rowsToFill(animRec(k)) ? `<g class="pulseb" transform="translate(-52,-30)"><circle r="${fs * 0.75}" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="${fs * 0.28}" font-size="${fs * 0.8}" text-anchor="middle">✏️</text></g>` : ""}${false ? `<g class="fx" data-ax="${k}" transform="translate(56,-38)"><circle r="${fs * 1.7}" fill="transparent"/><circle r="${fs * 0.62}" fill="rgba(255,255,255,.95)" stroke="#2a1d14" stroke-width="2"/><text y="${fs * 0.27}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">✕</text></g>` : ""}</g>`;
      })
      .join("");
    return `<div class="farmscene"><svg viewBox="0 0 ${P_.w} ${P_.h}" class="fsvg"><image href="${P_.img}?v=11300200" width="${P_.w}" height="${P_.h}"/>${flds}${anim}</svg></div>`;
  }
  function farmArt() {
    return `<g><ellipse cx="0" cy="16" rx="40" ry="10" fill="rgba(40,60,20,.25)"/>${[-30, -18, -6].map((x, k) => `<path d="M${x} 14 l22 -14" stroke="#7a5530" stroke-width="5" stroke-linecap="round"/><path d="M${x} 14 l22 -14" stroke="#9b6b3c" stroke-width="2.5"/>${[0, 1, 2].map((j) => `<circle cx="${x + 4 + j * 7}" cy="${11 - j * 4.6}" r="2.6" fill="${["#4caf50", "#e0614f", "#ff9f0a"][k]}"/>`).join("")}`).join("")}<g transform="translate(14,-18)"><path d="M0 22 V2 L14 -10 L28 2 V22Z" fill="#c0392b" stroke="#7a1f14" stroke-width="1.5"/><path d="M-3 4 L14 -12 L31 4" stroke="#f4efe6" stroke-width="3" fill="none"/><rect x="8" y="8" width="12" height="14" fill="#f4efe6"/><path d="M8 8 l12 14 M20 8 l-12 14" stroke="#c0392b" stroke-width="1.5"/></g></g>`;
  }
  function renderFarm() {
    const c = C(),
      Lg = L(),
      i = tCur("farm"),
      T = TOPIC.farm[i];
    body().innerHTML = `${bhead("farm", Lg === "es" ? "La granja" : "The farm", "Farma")}${farmScene().replace('<div class="farmscene">', `<div class="farmscene bscene ${farmOri()}" style="--ar:${FPOS[farmOri()].w / FPOS[farmOri()].h}">` + slab("farm", "farm", `Pole ${fieldsOpen()}/8${farm2().wool ? ` · 🧶 ${farm2().wool}` : ""}`))}${learnFS("farm", Lg === "es" ? "La granja" : "The farm")}`;
    document.body.classList.toggle("lfs", LFS === "farm");
    body()
      .querySelectorAll("[data-fld]")
      .forEach(
        (g) =>
          (g.onclick = (e) => {
            if (e.target.closest("[data-fx]")) return fieldChange(+g.dataset.fld);
            fieldTap(+g.dataset.fld);
          }),
      );
    body()
      .querySelectorAll("[data-anim]")
      .forEach(
        (g) =>
          (g.onclick = (e) => {
            if (e.target.closest("[data-ax]")) return animStop(g.dataset.anim);
            animTap(g.dataset.anim);
          }),
      );
    if (lockCard("farm")) return;
    topicGame($("#game"), {
      key: tKey("farm", i),
      sents: T.sents,
      qa: T.qa,
      vb: [0, 0, 400, 300],
      targets: withLabel(T.targets),
      svg: () => zooSVG(i, "farm"),
      onDone: () => {
        topicDone(
          "farm",
          i,
          `${ui("level")} ${i + 1} ✓`,
          bi(
            i === 0
              ? {
                  en: "New crops for your field!",
                  es: "¡Nuevos cultivos para tu campo!",
                  cs: "Nové plodiny na pole!",
                }
              : {
                  en: "2 more fields and new crops!",
                  es: "¡2 campos más y nuevos cultivos!",
                  cs: "2 nová pole a nové plodiny!",
                },
          ),
          `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="62" font-size="60" text-anchor="middle">🚜</text></svg>`,
        );
      },
    });
  }

  // ── HUD v rozích mapy (Z-30): zpět, průvodce, dev · mince, příjem, obyvatelé ──
  // Z-77 ikony aplikace (img/ui)
  const UIV = "12012116";
  const uic = (n, cls = "") =>
    `<img class="uic ${cls}" src="img/ui/${n}.webp?v=${UIV}" alt="" draggable="false">`;
  function hudHTML() {
    const c = C();
    ecoTick();
    return `<div class="hud l"><button class="hb ico" data-act="exit" aria-label="Zpět">${uic("back")}</button><button class="hb ico" data-act="guide" aria-label="Průvodce hrou">${uic("guide")}</button><button class="hb ico${DEV() ? " on" : ""}" data-act="settings" aria-label="Nastavení (jazyk, zvuk)">${uic("settings")}</button><button class="hb ico" data-act="snd" aria-label="${SND.on ? "Vypnout zvuk" : "Zapnout zvuk"}">${uic(SND.on ? "sound-on" : "sound-off")}</button></div>
 <div class="hud r">${wallet() ? `<button class="hb wide" data-act="eco" aria-label="Mince a příjem" id="hudcoin">${uic("coin")} <b id="hudcn">${Math.floor(c.coins)}</b>${ecoBuilt().length ? ` <small>+${Math.floor(incomeH())}/h</small>` : ""}</button>` : ""}${ecoBuilt().length || slots().farm != null ? `<button class="hb wide" data-act="eco" aria-label="Obyvatelé">${uic("people")} ${population()}</button>` : ""}</div>${hudB()}`;
  }
  function hudB() {
    if (!dailyOn()) return "";
    const d = daily(),
      n = dDoneN(d),
      due = SR.dueList().length,
      ready = n >= d.tasks.length && !d.opened;
    return `<div class="hud b">${Object.keys(SR.db()).length ? `<button class="hb wide${due ? "" : " dim"}" data-act="srs" aria-label="Dnes zopakovat">${uic("repeat")} ${due}</button>` : ""}<button class="hb wide${ready ? " pulse" : ""}" data-act="daily" aria-label="Úkoly dne a truhla">${d.opened ? uic("done") : uic("gift")} ${n}/${d.tasks.length}</button></div>`;
  }

  // ── Z-33: anglická slova v UI – poprvé bublina „🆕 sow = zasít“, pak podržením / klepnutím na slovo ──
  function twBubble() {
    const S = A.S,
      seen = S.twSeen || (S.twSeen = {});
    const el = [...document.querySelectorAll("#cityBody .tw")].find(
      (x) => !seen[x.dataset.tw] && x.getBoundingClientRect().width,
    );
    if (!el) return;
    seen[el.dataset.tw] = 1;
    save();
    const r = el.getBoundingClientRect(),
      b = document.createElement("div");
    b.className = "twb";
    b.textContent = `🆕 ${el.dataset.tw} = ${el.dataset.cs}`;
    b.style.left = Math.max(8, Math.min(innerWidth - 200, r.left)) + "px";
    b.style.top = r.bottom + 6 + scrollY + "px";
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 3500);
  }
  let TWT = null;
  document.addEventListener(
    "pointerdown",
    (e) => {
      const t = e.target.closest(".tw");
      if (!t) return;
      TWT = setTimeout(() => {
        A.toast(`${t.dataset.tw} = ${t.dataset.cs}`);
        TWT = "done";
      }, 450);
    },
    true,
  );
  document.addEventListener(
    "pointerup",
    (e) => {
      if (TWT && TWT !== "done") clearTimeout(TWT);
      if (TWT === "done") {
        e.preventDefault();
        e.stopPropagation();
      }
      TWT = null;
    },
    true,
  );
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".tw") && e.target.closest(".tw").dataset.hold) e.stopPropagation();
    },
    true,
  );
  // ── Z-27: klávesnice na telefonu nezakryje úkol ──
  // Z-27 klávesnice: zjistí ji podle zmenšení viditelné výšky (i s interactive-widget=resizes-content), přepne body.kbd a posune zadání nad klávesnici
  if (window.visualViewport) {
    const vv = visualViewport;
    let baseH = 0,
      baseW = 0;
    const typing = () => {
      const f = document.activeElement;
      return (
        f &&
        /INPUT|TEXTAREA/.test(f.tagName) &&
        !f.readOnly &&
        !/checkbox|radio|range|button/.test(f.type || "")
      );
    };
    const fit = () => {
      if (Math.abs(innerWidth - baseW) > 40) {
        baseW = innerWidth;
        baseH = 0;
      }
      if (!typing() || vv.height > baseH) baseH = Math.max(baseH, vv.height);
      const kb = typing() && baseH - vv.height > 120;
      const was = document.body.classList.contains("kbd");
      document.body.classList.toggle("kbd", kb);
      document.documentElement.style.setProperty("--vvh", vv.height + "px");
      if (kb && !was) setTimeout(kbScroll, 80);
    };
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", () =>
      document.documentElement.style.setProperty("--vvh", vv.height + "px"),
    );
    document.addEventListener("focusin", () => setTimeout(fit, 350));
    document.addEventListener("focusout", () => setTimeout(fit, 120));
    baseH = vv.height;
    baseW = innerWidth;
  }
  function kbScroll() {
    const f = document.activeElement;
    if (!f || !/INPUT|TEXTAREA/.test(f.tagName)) return;
    const m = $("#cmodal");
    if (m && !m.hidden && m.contains(f)) {
      const sh = f.closest(".sheet");
      if (sh) sh.scrollTop = 0;
      m.scrollTop = 0;
      return;
    }
    // začátek bloku se zadáním (obrázek + české slovo), ne střed pole
    const box = f.closest(".wbox") || f.closest(".card") || f.closest(".ask") || f;
    box.scrollIntoView({ block: "start", behavior: "auto" });
    const r = f.getBoundingClientRect(),
      vh = window.visualViewport ? visualViewport.height : innerHeight;
    if (r.bottom > vh - 8) scrollBy(0, r.bottom - vh + 60);
  }
  // ── průvodce hrou (📖) ──
  function guideHTML(first) {
    const en = L() !== "es",
      lng = en ? "anglicky" : "španělsky";
    return `<div class="guide">${first ? "" : `<button class="btn ghost sm" id="greset2" style="float:right;margin:0 0 6px 8px">🔄 Od začátku</button>`}<h2>📖 ${first ? "Vítej ve hře" : "Průvodce hrou"}</h2><p>Učíš se ${lng} a z každého levelu roste tvoje městečko.</p>
 <h3>🏛️ Hlavní budova = gramatika</h3><p>Uprostřed mapy je <b>hlavní budova</b> – klepni na ni a vstoupíš do lekcí. Oranžová tečka u ní ukazuje, že čeká lekce. Učíš se v ní po <b>kapitolách</b>, každá má několik levelů a na konci test. Kapitola určuje, jakou gramatiku už umíš: nejdřív „I am“, pak otázky, my a oni, mít, předložky, popis… později i časy. Slovíčka jako čísla nebo barvy se učíš v budovách.</p>
 <h3>🏠 🦁 🏪 Ostatní budovy = slovíčka</h3><p>Dům, zoo, trh, farma, obchod, postava a mazlíček mají vlastní levely. Každý level přinese nová slova (hlavně podstatná jména, později i slovesa) a věty jen z gramatiky, kterou už znáš. Další level budovy se otevře až po další kapitole v hlavní budově – proto vždycky nejdřív posuň hlavní budovu, pak dorovnej ostatní.</p>
 <h3>🧠 Jak probíhá level</h3><div class="flow"><span>1 Kartičky</span><span>2 Poznej</span><span>3 Spoj</span><span>4 Doplň</span><span>5 Napiš</span></div><p>Nové slovo nejdřív vidíš na kartičkách, poznáváš ho podle zvuku a obrázku, spojuješ s překladem, doplňuješ v tabulce a nakonec píšeš – každé slovo tak potkáš aspoň 8×. Gramatický level začíná kartou „Jak se to tvoří“ (vzor, příklady, Všimni si, Pozor a krátké procvičení), kterou kdykoli znovu otevřeš přes 💡. U vět skládáš slova z dlaždic. Každá položka musí být <b>2× správně</b>. Podruhé už se kontroluje přesněji (otazník u otázky${en ? "" : ", diakritika"}).</p>
 <h3>👆 Ovládání</h3><ul><li><b>Podrž</b> český text = nápověda se správnými variantami (bez odměny).</li><li>Správná odpověď blikne zeleně a samo se pokračuje.</li><li><b>‹ ›</b> nahoře přepínají levely budovy, <b>?</b> vysvětlí aktuální obrazovku.</li><li>Tlačítka jsou ${lng} s malým českým překladem, který po kapitole 6 zmizí.</li></ul>
 <h3>🪙 Město vydělává</h3><ul><li>Každá budova (zoo, trh, obchod) vydělává <b>mince za hodinu</b>. Ukazatel „🪙 +X/h“ nahoře otevře přehled; mince se hromadí u budov nejvýš 24 h – vyber je klepnutím na bublinu 🪙 u budovy nebo tlačítkem <b>Vybrat vše</b>. Odměny za lekce, levely, zakázky a truhlu se taky nepřičítají hned – čekají v bublině 🪙 u budovy (nebo u hlavní budovy) a nepropadají.</li><li><b>⭐ Hodnocení</b>: každá nová budova začíná na <b>2 ⭐ z 5</b>. Hvězdy se získávají jen prací – dokončené levely, opakování slov (🔁, +1 ⭐ jednou denně), splněné zakázky (oranžová tečka), plné zásoby jídla, včasná sklizeň a doplněné karty zvířat. Za každý den bez péče klesne o 1 ⭐ (nejníž na 1). Víc hvězd = vyšší příjem budovy.</li><li><b>👥 Obyvatelé</b> jedí: 1 porce za 4 hodiny. Málo jídla = nižší příjem (nejvýš o polovinu).</li><li><b>🚜 Farma</b>: klepni na pole a zasej (semínka za mince), za pár hodin skliď – napíšeš, co sklízíš. Zvířata se nesejí, ale <b>krmí</b> (mléko, vejce, vlna).</li><li><b>🦁 Zoo</b>: kupuješ zvířata do výběhů (napíšeš jejich jméno), přivádějí návštěvníky, kteří platí vstupné. Zvířata jedí ze skladu jídla. Každé má <b>kartu</b>, která s každou kapitolou dostane nový řádek k doplnění – hotová karta = +10 % návštěvníků.</li><li><b>🛒 Doprava</b> rozváží jídlo – košík, později trakař a povoz (kupuješ v přehledu).</li></ul>
 <h3>🔁 🎁 Každý den</h3><ul><li><b>🔁 N</b> vlevo dole na mapě = slova, která máš dnes zopakovat. Hra si pamatuje, co umíš: správně → slovo se vrátí za 1, 2, 4, 8 a 16 dní; chyba → slovo je <b>slabé</b> a přijde brzy znovu.</li><li><b>🎁 0/3</b> = tři úkoly dne. Když je splníš, otevřeš <b>truhlu</b> (mince, vzácné semínko, zvíře zdarma nebo oblečení). Sedmý den v řadě je velká truhla; jeden vynechaný den v týdnu sérii nepřeruší.</li><li><b>🃏 Pexeso</b> najdeš v úkolech dne: hledáš dvojice obrázek ↔ slovo.</li></ul>
 <h3>🏗️ Stavění</h3><p>Za levely dostáváš mince (opakování dává méně). Po kapitolách se odemykají nové budovy: v panelu budov se rozzáří a ty je <b>přetáhneš na volné místo na mapě</b>. V obchodě nakoupíš nábytek a barvy.</p>
 <button class="btn wide" id="hok" style="margin-top:16px">${first ? ui("start") : "OK"}</button>${first ? "" : `<button class="btn ghost wide" id="greset" style="margin-top:8px">🔄 Začít hru úplně od začátku</button>`}</div>`;
  }
  function showGuide(then) {
    openModal(guideHTML(!A.S.guideSeen), (b) => {
      b.querySelector("#hok").onclick = () => {
        A.S.guideSeen = 1;
        save();
        closeModal();
        then && then();
      };
      b.querySelectorAll("#greset,#greset2").forEach((r) => (r.onclick = askReset));
    });
  }
  function askReset() {
    openModal(
      `<h2>🔄 Začít od začátku?</h2><p>Smaže se celý postup ve hře (${L() === "es" ? "španělština" : "angličtina"}): kapitoly, budovy, mince, mazlíček, jméno i postava. Začneš úplně od nuly – úvodem, průvodcem a zadáním jména. Frázový trenér a slovník zůstanou beze změny.</p><div class="row2"><button class="btn ghost" data-close>Zrušit</button><button class="btn danger" id="rgo">Smazat a začít znovu</button></div>`,
      (b) => (b.querySelector("#rgo").onclick = resetGame),
    );
  }
  function resetGame() {
    const S = A.S;
    if (S.city2) delete S.city2[L()];
    delete S.cityP;
    delete S.guideSeen;
    if (S.helpSeen) delete S.helpSeen[L()];
    save();
    clearTimeout(nextT);
    LS = null;
    TS = null;
    view = "map";
    closeModal();
    render();
    window.scrollTo({ top: 0 });
    A.toast("Hra začíná od nuly");
  }
  // ── panel budov: odemčené se rozzáří a přetáhnou se na mapu ──
  function bstate(pl) {
    if (slots()[pl.id] != null) return "done";
    if (avail(pl)) return "ready";
    return "lock";
  }
  function bpanelHTML() {
    const Lg = L();
    const rk = { ready: 0, done: 1, lock: 2 },
      order = PLOTS.filter((pl) => needLv(pl) < 99 && IMPL.includes(pl.id)).sort(
        (a, b) => rk[bstate(a)] - rk[bstate(b)] || needLv(a) - needLv(b),
      );
    return `<div class="bpanel"><h4>${bi({ en: "Buildings", es: "Edificios", cs: "Budovy" })}</h4><div class="blist">${order
      .map((pl) => {
        const s = bstate(pl),
          n = needLv(pl);
        const sub =
          s === "done"
            ? "✓ " + (Lg === "es" ? "construido" : "built")
            : s === "ready"
              ? Lg === "es"
                ? "¡Arrástralo al mapa!"
                : "Drag to the map!"
              : n < 99
                ? unlockTxt(n)
                : "brzy";
        return `<div class="btile ${s}" ${s === "ready" ? `data-bdrag="${pl.id}"` : ""}><span class="e">${MAPIMG.has(pl.id) ? `<img src="img/map/${pl.id}.webp?v=${MAPV}" alt="">` : PIC[pl.id]}${s === "lock" ? uic("lock", "blk") : ""}</span><span><b>${esc(pl[Lg])}</b><small>${sub}</small></span>${
          s === "ready"
            ? [
                [8, 6],
                [84, 4],
                [110, 30],
                [40, 36],
              ]
                .map(
                  ([x, y], k) =>
                    `<i class="spark" style="left:${x}%;top:${y}px;animation-delay:${k * 0.4}s">✦</i>`,
                )
                .join("")
            : ""
        }</div>`;
      })
      .join(
        "",
      )}<div class="btile more"><span class="e">🏗️</span><span><small>Další budovy přibudou s rozšířením města</small></span></div></div></div>`;
  }
  function placeBuilding(id, k) {
    SND.play("build");
    const pl = PLOTS.find((p) => p.id === id);
    if (!pl || slots()[id] != null || !freeSlots().includes(k)) return;
    slots()[id] = k;
    if (id === "shop") C().b.shop = true;
    if (id === "farm") {
      const e = eco();
      e.food.unit = "p";
      e.food.stock += population() * ECO.PORTION_DAY + zooFood4h() * 6;
    }
    save();
    render();
    party(
      bi({ en: "NEW BUILDING", es: "NUEVO EDIFICIO", cs: "NOVÁ BUDOVA" }),
      PIC[id],
      bi(
        {
          zoo: { en: "The zoo is open!", es: "¡El zoo está abierto!", cs: "Zoo je otevřená!" },
          market: {
            en: "The market is open!",
            es: "¡El mercado está abierto!",
            cs: "Trh je otevřený!",
          },
          farm: {
            en: "The farm is ready – sow your first field!",
            es: "La granja está lista: ¡siembra tu primer campo!",
            cs: "Farma je hotová – zasej první pole!",
          },
          shop: {
            en: "The shop is open!",
            es: "¡La tienda está abierta!",
            cs: "Obchod je otevřený!",
          },
        }[id] || { en: "New building!", es: "¡Nuevo edificio!", cs: "Nová budova!" },
      ),
      A.CRIT[1],
      2600,
    );
  }
  let BD = null,
    MAPX = null,
    ORI = isLand();
  // Z-78 překreslení kvůli otočení nikdy během psaní – pole by ztratilo fokus a klávesnice by zmizela; odloží se na focusout
  let ORI_PEND = false;
  function oriCheck() {
    const o = isLand();
    if (o === ORI) return;
    if (typingNow()) {
      ORI_PEND = true;
      return;
    }
    ORI = o;
    ORI_PEND = false;
    MAPX = null;
    if (document.body.dataset.screen === "city" && ["map", "farm", "zoo", "market"].includes(view))
      render();
  }
  addEventListener("resize", oriCheck);
  if (screen.orientation && screen.orientation.addEventListener)
    screen.orientation.addEventListener("change", () => setTimeout(oriCheck, 60));
  document.addEventListener("focusout", () =>
    setTimeout(() => {
      if (ORI_PEND && !typingNow()) oriCheck();
    }, 150),
  );
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest("[data-bdrag]");
    if (!t) return;
    e.preventDefault();
    const g = document.createElement("div");
    g.className = "dragghost";
    g.textContent = PIC[t.dataset.bdrag];
    document.body.appendChild(g);
    BD = { id: t.dataset.bdrag, g, x0: e.clientX, y0: e.clientY, moved: false };
    mvBD(e);
    document.body.classList.add("bdragging");
  });
  function slotAt(x, y) {
    const sv = $("#cityBody svg.map");
    if (!sv) return null;
    const pt = sv.createSVGPoint();
    pt.x = x;
    pt.y = y;
    const m = sv.getScreenCTM();
    if (!m) return null;
    const q0 = pt.matrixTransform(m.inverse()),
      q = { x: (q0.x - MOX) / MS, y: (q0.y - MOY) / MS };
    let best = null,
      bd = 48;
    freeSlots().forEach((k) => {
      const [sx, sy] = sp(k),
        d = Math.hypot(sx - q.x, sy - q.y);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return best;
  }
  function mvBD(e) {
    if (!BD) return;
    BD.g.style.left = e.clientX + "px";
    BD.g.style.top = e.clientY + "px";
    if (Math.hypot(e.clientX - BD.x0, e.clientY - BD.y0) > 8) BD.moved = true;
    const k = slotAt(e.clientX, e.clientY);
    BD.g.classList.toggle("over", k != null);
    document
      .querySelectorAll("#cityBody .drop")
      .forEach((d) => d.classList.toggle("hot", +d.dataset.slot === k));
  }
  document.addEventListener("pointermove", mvBD);
  document.addEventListener("pointerup", (e) => {
    if (!BD) return;
    const b = BD;
    BD = null;
    b.g.remove();
    document.body.classList.remove("bdragging");
    document.querySelectorAll("#cityBody .drop.hot").forEach((d) => d.classList.remove("hot"));
    const k = slotAt(e.clientX, e.clientY);
    if (k != null) return placeBuilding(b.id, k);
    if (!b.moved)
      A.toast(
        L() === "es"
          ? "Arrastra el edificio a un lugar libre del mapa"
          : "Drag the building onto a free place on the map · Přetáhni budovu na volné místo na mapě",
      );
  });
  document.addEventListener("pointercancel", () => {
    if (BD) {
      BD.g.remove();
      BD = null;
    }
  });
  // ── vývojářský režim: lišta se šipkami pro rychlý přechod mezi levely ──
  const DEV = () => !!A.S.dev;
  function devStates() {
    const st = [];
    CHS.forEach((ch, k) => {
      LV.forEach((l, i) => {
        if (l.ch === k + 1)
          st.push({
            lv: i + 1,
            ch: k,
            lab: `Ch ${k + 1} · L ${l.li}/${chSize(k + 1)} · ${l.t.cs}`,
          });
      });
      st.push({ lv: CHEND[k] + 1, ch: k, lab: `Ch ${k + 1} · test` });
    });
    st.push({ lv: LV.length + 1, ch: NCH, lab: "A1 hotovo" });
    return st;
  }
  function devTopic() {
    return (
      { house: "living", me: "body", petv: "pet", zoo: "zoo", farm: "farm", market: "market" }[
        view
      ] || null
    );
  }
  function devLabel() {
    const c = C(),
      k = devTopic();
    if (k) {
      const i = tCur(k);
      return `${{ living: "Dům", body: "Postava", pet: "Mazlíček", zoo: "Zoo", farm: "Farma", market: "Trh" }[k] || k} · L ${i + 1}/${TOPIC[k].length}${tDone(k, i) ? " ✓" : ""}`;
    }
    if (view === "shopb")
      return `Obchod · L ${Math.min(shopLv() + 1, SHOPB.length)}/${SHOPB.length}${shopLv() >= SHOPB.length ? " ✓" : ""}`;
    const s = devStates(),
      i = devIdx();
    return s[i] ? s[i].lab : "?";
  }
  function devIdx() {
    const c = C(),
      s = devStates();
    let i = s.findIndex((x) => x.lv === c.lv && x.ch === (c.ch || 0));
    if (i < 0) i = s.findIndex((x) => x.lv === c.lv);
    return Math.max(0, i);
  }
  function devMove(d) {
    const c = C(),
      k = devTopic();
    if (d > 0 && view === "test" && TS) {
      const q = TS.qs[TS.i];
      TS.ok += TS.ans && TS.ans.ok ? 0 : 1;
      TS.ans = null;
      TS.i++;
      if (TS.i >= TS.qs.length) return testFinish();
      return render();
    }
    if (d > 0 && view === "lesson" && LS) return devStep();
    if (d > 0 && k && !tDone(k, tCur(k)) && tOpen(k, tCur(k))) {
      const key = tKey(k, tCur(k)),
        qs = c.qs || (c.qs = {}),
        stt = qs[key] || (qs[key] = { step: 1 }),
        T = TOPIC[k][tCur(k)];
      if (!T.qa && (stt.step || 1) < 5) {
        stt.step = Math.max(2, (stt.step || 1) + 1);
        save();
        return render();
      }
    }
    if (k) {
      const i = tCur(k),
        q = c.quiz || (c.quiz = {});
      if (d > 0) {
        if (tDone(k, i) && i >= tLim(k)) return A.toast("Další level ještě není otevřený");
        if (!tDone(k, i)) {
          (TOPIC[k][i].sents || []).forEach((x) => {
            st(x.id).c = Math.max(st(x.id).c, NEED);
          });
          if (c.qs) delete c.qs[tKey(k, i)];
          save();
          return topicDone(
            k,
            i,
            `${ui("level")} ${i + 1} ✓`,
            bi({
              en: "Next level is open.",
              es: "El siguiente nivel está abierto.",
              cs: "Další level je otevřený.",
            }),
            A.CRIT[2],
          );
        }
        c.tsel = c.tsel || {};
        c.tsel[k] = i + 1;
      } else {
        const j = TOPIC[k]
          .map((_, x) => x)
          .filter((x) => tDone(k, x))
          .pop();
        if (j == null) return A.toast("Nic k vrácení");
        delete q[tKey(k, j)];
        if (c.qs) delete c.qs[tKey(k, j)];
        c.tsel = c.tsel || {};
        c.tsel[k] = j;
      }
      save();
      return render();
    }
    if (view === "shopb") {
      c.shopLv = Math.max(0, Math.min(SHOPB.length, (c.shopLv || 0) + d));
      save();
      return render();
    }
    if (d > 0) {
      if ((c.lv || 1) > LV.length && (c.ch || 0) >= NCH) return A.toast("A1 je hotové");
      clearTimeout(nextT);
      TS = null;
      const tp = testPending();
      if (tp) {
        view = "map";
        LS = null;
        return chapterDone(tp, 100);
      }
      const lv = LV[c.lv - 1];
      if (!lv) return A.toast("Tady není co dokončit");
      ["w", "s"].forEach((p) =>
        (lv[p] || []).forEach((x) => {
          st(x.id).c = Math.max(st(x.id).c, NEED);
        }),
      );
      c.learned = c.learned || {};
      ["w", "s"].forEach((p) => {
        c.learned[c.lv + p] = 1;
      });
      if (view !== "map") view = "map";
      LS = null;
      return levelDone();
    }
    const s = devStates(),
      i = Math.max(0, Math.min(s.length - 1, devIdx() + d)),
      t = s[i];
    c.lv = t.lv;
    c.ch = t.ch;
    c.part = "w";
    c.unfog = false;
    if (t.ch >= 1) c.fogGone = true;
    Object.keys(slots()).forEach((id) => {
      const pl = PLOTS.find((p) => p.id === id);
      if (pl && c.ch < needLv(pl)) {
        delete slots()[id];
        if (id === "shop") c.b.shop = false;
      }
    });
    if (c.ch < 1 && c.pet) {
      c.pet = null;
    }
    clearTimeout(nextT);
    LS = null;
    TS = null;
    if (view === "lesson" || view === "test") view = "map";
    save();
    render();
  }
  function devStep() {
    const c = C();
    if (view === "lesson" && LS) {
      if (LS.learn) {
        const isS = SRC().lv.w[0].t === "s";
        if (LS.learn < (isS ? 3 : 4)) {
          LS.learn++;
          LS.solved = null;
          LS.order = null;
          LS.cq = null;
        } else {
          c.learned = c.learned || {};
          c.learned[SRC().key] = 1;
          LS.learn = 0;
        }
        save();
        return render();
      }
      SRC().lv.w.forEach((i) => {
        st(i.id).c = Math.max(st(i.id).c, NEED);
      });
      save();
      return roundDone();
    }
    if (view === "test" && TS) {
      TS.ok = TS.qs.length;
      return testFinish();
    }
    const k = devTopic();
    if (k) {
      const key = tKey(k, tCur(k)),
        qs = c.qs || (c.qs = {}),
        s = qs[key] || (qs[key] = { step: 1 });
      if (tDone(k, tCur(k))) return A.toast("Level je hotový – použij ›");
      if (s.step >= 5) {
        const T = TOPIC[k][tCur(k)];
        (T.sents || []).forEach((x) => {
          st(x.id).c = Math.max(st(x.id).c, NEED);
        });
        delete qs[key];
        (c.quiz || (c.quiz = {}))[key] = true;
        save();
        return render();
      }
      s.step = Math.max(2, s.step + 1);
      save();
      return render();
    }
    A.toast("Tady není co přeskočit");
  }
  function devBar() {
    let b = $("#devbar");
    if (!DEV()) {
      if (b) b.remove();
      document.body.classList.remove("devon");
      return;
    }
    if (!b) {
      b = document.createElement("div");
      b.id = "devbar";
      document.body.appendChild(b);
    }
    document.body.classList.add("devon");
    b.innerHTML = `<button data-dev="off" title="Vypnout vývojářský režim">🛠</button><button data-dev="-1" aria-label="Zpět">‹</button><span>${esc(devLabel())}</span><button data-dev="1" aria-label="Dál">›</button><button data-dev="step" title="Přeskočit krok">⏭</button><button data-dev="reset" title="Začít hru od nuly">🔄</button><button data-dev="games" title="Všechny minihry">🎮</button>`;
    b.querySelectorAll("[data-dev]").forEach(
      (x) =>
        (x.onclick = () => {
          const v = x.dataset.dev;
          if (v === "off") return devToggle();
          if (v === "reset") return askReset();
          if (v === "games") return devGamesMenu();
          if (v === "step") return devStep();
          devMove(+v);
        }),
    );
  }
  function devToggle() {
    const S = A.S;
    if (S.dev) {
      S.dev = false;
      save();
      A.toast("Vývojářský režim vypnut");
      return render();
    }
    openModal(
      `<h2>🛠 Vývojářský režim</h2><p>Opravdu chceš přejít do vývojářské verze? Nahoře se objeví lišta se šipkami pro přechod mezi levely a tlačítko ⏭ pro přeskočení kroku.</p><div style="display:flex;gap:8px"><button class="btn ghost" data-close style="flex:1">Ne</button><button class="btn" id="devYes" style="flex:1">Ano, zapnout</button></div>`,
      (b) =>
        (b.querySelector("#devYes").onclick = () => {
          S.dev = true;
          save();
          closeModal();
          render();
        }),
    );
  }
  // Z-97 chyba při vykreslení nesmí nechat prázdnou plochu
  let CRASH = 0;
  function render() {
    try {
      renderInner();
      CRASH = 0;
    } catch (e) {
      console.error(e);
      CRASH++;
      try {
        const s = S(),
          c = s.city2 && s.city2[s.lang];
        if (c) normalizeState(s, c);
      } catch (_) {}
      if (CRASH === 1) {
        view = "map";
        LS = null;
        LFS = null;
        GM = null;
        try {
          renderInner();
          CRASH = 0;
          return;
        } catch (e2) {
          console.error(e2);
        }
      }
      const cb = document.getElementById("cityBody");
      if (cb)
        cb.innerHTML = `<div class="ccard warn crash"><div><b>😕 Něco se pokazilo</b><span>Hra narazila na chybu (${esc(String((e && e.message) || e).slice(0, 120))}). Tvůj postup je uložený.</span></div></div><div class="row2" style="margin-top:12px"><button class="btn" id="crGo">Pokračovat</button><button class="btn ghost" id="crReset">Začít znovu</button></div>`;
      const g = document.getElementById("crGo"),
        r = document.getElementById("crReset");
      if (g)
        g.onclick = () => {
          CRASH = 0;
          view = "map";
          render();
        };
      if (r) r.onclick = () => askReset();
    }
  }
  function renderInner() {
    devBar();
    $("#cDev").classList.toggle("on", DEV());
    $("#cDev").onclick = devToggle;
    $("#cGuide").onclick = () => showGuide();
    // Z-91 průvodce jen na vyžádání (📖), sám se neotevírá
    $("#cBack").innerHTML = "✕";
    $("#cBack").setAttribute("aria-label", "Zavřít hru");
    $("#cRes").innerHTML = P().name ? resHTML() : "";
    $("#cRes").onclick = (e) => {
      if (e.target.closest("[data-act=eco]")) ecoPanel();
    };
    document.body.classList.toggle("nocs", (P().name && (C().ch || 0) >= 6) || false);
    $("#city").dataset.v = P().name ? (view === "lesson" && !LS ? "map" : view) : "start";
    if (view !== "map") RWB = view === "lesson" || view === "test" ? "main" : view;
    document.body.classList.remove("lfs");
    if (!P().name) return renderStart();
    if (view === "lesson" && LS) return LS.learn ? renderLearn() : renderLesson();
    if (view === "starter") return starterHub();
    if (view === "chw") {
      const ch = needChWords();
      if (ch) return chWordsRun(ch);
      view = "map";
    }
    if (view === "test" && TS) return renderTest();
    if (view === "house") return renderHouse();
    if (view === "me") return renderMe();
    if (view === "petv") return renderPetV();
    if (view === "zoo") return renderZoo();
    if (view === "farm") return renderFarm();
    if (view === "market") return renderMarket();
    if (view === "walk" && WALK) return renderWalk();
    if (view === "store") return renderStore();
    if (view === "shopb") return renderShopB();
    if (view === "pexeso") return renderPexeso();
    if (view === "game") return renderGame();
    renderMap();
  }
  // Z-79 první vstup do hry: nejdřív jazyk, pak jméno
  function renderLangPick() {
    body().innerHTML = `<div class="setup"><h1>Co se chceš učit?</h1><p class="lead">Vyber jazyk. Postup se ukládá zvlášť pro každý jazyk, kdykoli ho přepneš v ⚙️ nastavení.</p>
  <div class="lpick big"><button data-cpick="en"><span>🇬🇧</span><b>Angličtina</b></button><button data-cpick="es"><span>🇪🇸</span><b>Španělština</b></button></div></div>`;
    body()
      .querySelectorAll("[data-cpick]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            window.pickLang(b.dataset.cpick);
            render();
          }),
      );
  }
  // Z-79 přepnutí jazyka ve hře: nový jazyk začne úvodem, jméno a postava zůstanou
  function switchLang(l) {
    if (l === A.S.lang) return;
    const fresh = !(A.S.city2 && A.S.city2[l]);
    closeModal && closeModal();
    view = "map";
    LS = null;
    LFS = null;
    A.S.langPicked = 1;
    window.setLang(l);
    if (fresh && P().name) setTimeout(() => storyModal(1), 300);
    A.toast(l === "es" ? "Učíš se španělsky 🇪🇸" : "Učíš se anglicky 🇬🇧");
  }
  function settingsModal() {
    const l = A.S.lang,
      o = l === "es" ? "en" : "es",
      N = { en: "🇬🇧 Angličtina", es: "🇪🇸 Španělština" };
    openModal(
      `<h2>${uic("settings", "hico")} Nastavení</h2><p class="small">Učím se</p><div class="lpick big"><button data-sl="en" class="${l === "en" ? "on" : ""}"><span>🇬🇧</span><b>Angličtina</b></button><button data-sl="es" class="${l === "es" ? "on" : ""}"><span>🇪🇸</span><b>Španělština</b></button></div>
  <p class="small">Postup v každém jazyce zůstává uložený. Teď: <b>${N[l]}</b>, přepnout na ${N[o]}.</p>
  <div class="row2"><button class="btn ghost" id="stSnd">${SND.on ? "🔊 Zvuk: zapnutý" : "🔇 Zvuk: vypnutý"}</button><button class="btn ghost" id="stDev">🛠 Vývojářský režim: ${DEV() ? "zapnutý" : "vypnutý"}</button></div>${DEV() ? `<button class="btn ghost wide" id="stSnds" style="margin-bottom:8px">🔊 Ukázky zvuků (dev)</button>` : ""}<button class="btn ghost wide" id="stSt" style="margin-bottom:8px">⭐ Startovní slova (zopakovat)</button><button class="btn wide" data-close>Hotovo</button>`,
      (b) => {
        b.querySelectorAll("[data-sl]").forEach(
          (x) =>
            (x.onclick = () => {
              if (x.dataset.sl !== A.S.lang) switchLang(x.dataset.sl);
              else closeModal();
            }),
        );
        b.querySelector("#stSnd").onclick = (e) => {
          SND.set(!SND.on);
          e.target.textContent = SND.on ? "🔊 Zvuk: zapnutý" : "🔇 Zvuk: vypnutý";
          render();
        };
        b.querySelector("#stDev").onclick = () => {
          closeModal();
          devToggle();
        };
        b.querySelector("#stSt").onclick = () => {
          closeModal();
          starterHub();
        };
        const ss = b.querySelector("#stSnds");
        if (ss)
          ss.onclick = () => {
            closeModal();
            soundSamples();
          };
      },
    );
  }
  // Z-94 dev: všechny zvuky ze sounds/ s přehráním a výběrem varianty pro level a truhlu
  function soundSamples() {
    const P = SND.PICK,
      var_ = (k, a, b) =>
        `<div class="ssel"><b>${k === "level" ? "🏁 Dokončení levelu" : "🎁 Truhla"}</b>${[a, b].map((f) => `<label><input type="radio" name="sp_${k}" value="${f}" ${(P[k] || a) === f ? "checked" : ""}> ${f} <button class="ib" data-raw="${f}">▶</button></label>`).join("")}</div>`;
    openModal(
      `<h2>🔊 Ukázky zvuků</h2><p class="small">Klepni na ▶. U levelu a truhly vyber, která varianta se má hrát.</p>${var_("level", "ui-level", "ui-level-b")}${var_("chest", "ui-chest", "ui-chest-b")}
  <div class="slist">${SND.ALL.map((f) => `<button class="dchip" data-raw="${f}">▶ ${f}</button>`).join("")}</div><button class="btn wide" data-close style="margin-top:10px">Hotovo</button>`,
      (b) => {
        b.querySelectorAll("[data-raw]").forEach(
          (x) =>
            (x.onclick = (e) => {
              e.preventDefault();
              SND.raw(x.dataset.raw);
            }),
        );
        b.querySelectorAll("input[type=radio]").forEach(
          (x) =>
            (x.onchange = () => {
              const k = x.name.slice(3);
              SND.pick(k, x.value === (k === "level" ? "ui-level" : "ui-chest") ? null : x.value);
              SND.raw(x.value);
            }),
        );
      },
    );
  }
  function renderStart() {
    if (!A.S.langPicked) return renderLangPick();
    body().innerHTML = `<div class="setup"><div class="startpic">${pic("house")}</div><h1>${bi({ en: "Your new town", es: "Tu nuevo pueblo", cs: "Tvoje nové město" })}</h1>
  <p class="lead">Hra, ve které se učíš ${L() === "es" ? "španělsky" : "anglicky"} a s každým levelem buduješ vlastní městečko. Texty hry jsou ${L() === "es" ? "španělsky" : "anglicky"}; český překlad pod nimi zmizí, jakmile slovo umíš.</p>
  <p><b>${bi({ en: "What is your name?", es: "¿Cómo te llamas?", cs: "Jak se jmenuješ?" })}</b></p>
  <input class="tin" id="avName" maxlength="20" autocomplete="off" placeholder="Jakub"><button class="btn wide" id="avGo">${ui("start")}</button></div>`;
    const go = () => {
      const n = $("#avName").value.trim();
      if (!n) return A.toast("Napiš svoje jméno");
      P().name = n;
      save();
      render();
      storyModal(1);
    };
    $("#avGo").onclick = go;
    $("#avName").addEventListener("keydown", (e) => {
      if (e.key === "Enter") go();
    });
  }
  function storyModal(n) {
    if (testPending()) return testInfo();
    if (n > LV.length) return;
    const lv = LV[n - 1];
    if (!lv.story) return;
    info(
      `${bi({ en: "Chapter", es: "Capítulo", cs: "Kapitola" })} ${lv.ch}: ${bi(CHS[lv.ch - 1].t)}`,
      lv.ch === 1 ? esc(lv.story.cs) : bi(lv.story),
      "start",
    );
  } // Z-93 v kap. 1 ještě žádné cizí věty
  // ── cesta do obchodu a zpět ──
  let WALK = null;
  function goWalk(to) {
    const c = C();
    WALK = { to, t0: Date.now() };
    view = "walk";
    render();
    window.scrollTo({ top: 0 });
    clearTimeout(goWalk.t);
    goWalk.t = setTimeout(() => {
      if (view !== "walk") return;
      WALK = null;
      view = to === "store" ? "store" : "house";
      render();
      window.scrollTo({ top: 0 });
    }, 3600);
  }
  function walkPath(to) {
    const k = slots().shop;
    const [x, y] = k != null ? sp(k) : [200, 60];
    const H = [214, 212],
      S = [x, y + 26],
      mid = [(H[0] + S[0]) / 2, Math.max(H[1], S[1]) + 34];
    const [a, b] = to === "store" ? [H, S] : [S, H];
    return `M${a[0]} ${a[1]} Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  function walkersSVG(to) {
    const c = C(),
      p = P(),
      path = walkPath(to);
    const av = `<g><animateMotion dur="3.2s" path="${path}" fill="freeze"/><g class="walkbob">${`<image href="img/map/${p.g === "f" ? "girl" : "boy"}.webp?v=${MAPV}" x="-28" y="-54" width="56" height="56"/>`}</g></g>`;
    const dog = c.pet
      ? `<g><animateMotion dur="3.2s" begin=".35s" path="${path}" fill="freeze"/><g class="walkbob d"><image href="img/map/${c.pet.kind === "cat" ? "cat" : "dog"}.webp?v=${MAPV}" x="-36" y="-36" width="44" height="44"/></g></g>`
      : "";
    return `<g class="walkers">${dog}${av}</g>`;
  }
  function renderWalk() {
    const to = WALK.to;
    body().innerHTML = `<div class="walkh">${to === "store" ? "🛒 " + bi({ en: "Going to the shop…", es: "Vamos a la tienda…", cs: "Jdu do obchodu…" }) : "🏠 " + bi({ en: "Going home…", es: "Vamos a casa…", cs: "Jdu domů…" })}</div><div class="mapwrap tap" data-act="walk-skip">${mapSVG(false, to)}</div>`;
  }
  const CATS = [
    { id: "furn", en: "Furniture", es: "Muebles", cs: "Nábytek", items: ["sofa", "tv", "lamp"] },
    {
      id: "deco",
      en: "Decorations",
      es: "Decoración",
      cs: "Dekorace",
      items: ["picture", "plant", "rug"],
    },
    { id: "paint", en: "Wall paint", es: "Pintura", cs: "Barva na zeď" },
    { id: "food", en: "Food", es: "Comida", cs: "Potraviny" },
  ];
  const catOpen = (id) => (id === "food" ? false : true);
  function furnPreview(f, wall) {
    const src = cardSrc(f.id);
    if (src) return `<img class="cimg fpimg" src="${src}" alt="" loading="lazy">`;
    return `<span class="cemo fpimg">${f.id === "plant" ? "🪴" : "🟥"}</span>`;
  }
  function renderStore() {
    const c = C(),
      own = c.own || (c.own = {}),
      Lg = L();
    const greet = {
      en: "Hello! What would you like?",
      es: "¡Hola! ¿Qué desea?",
      cs: "Dobrý den! Co si přejete?",
    };
    let cat = c.storeCat && catOpen(c.storeCat) ? c.storeCat : CATS.find((k) => catOpen(k.id)).id;
    const CAT = CATS.find((k) => k.id === cat);
    let slides = [];
    if (CAT.items)
      slides = CAT.items.map((id) => {
        const f = FURN[id],
          has = own[id];
        return `<div class="slide"><div class="pv">${furnPreview(f, c.paint)}</div><div class="pinfo"><div><b>${esc(f[Lg][0])}</b><small>${esc(f.cs)}</small></div>${has ? `<span class="owned">✓ ${bi({ en: "At home", es: "En casa", cs: "Doma" })}</span>` : `<span class="price">${f.price} 🪙</span>${shopLv() >= SHOPB.length ? `<button class="btn" data-act="fbuy-${id}">${bi({ en: "Buy", es: "Comprar", cs: "Koupit" })}</button>` : `<button class="btn ghost" data-act="shopb-go">🔒 Otevře se po 4. levelu obchodu</button>`}`}</div></div>`;
      });
    else if (cat === "paint")
      slides = PAINT.map((p) => {
        const on = (c.paint || "#f6efe3") === p[0];
        return `<div class="slide"><div class="pv"><svg viewBox="0 0 300 400">${roomSVG(own, false, p[0], 0)}</svg></div><div class="pinfo"><div><b>${Lg === "es" ? { white: "blanco", blue: "azul", green: "verde", red: "rojo" }[p[1]] : p[1]}</b><small>${esc({ white: "bílá", blue: "modrá", green: "zelená", red: "červená" }[p[1]] || "")}</small></div>${on ? `<span class="owned">✓ ${bi({ en: "On the walls", es: "En las paredes", cs: "Na zdech" })}</span>` : `<span class="price">0 🪙</span>${shopLv() >= SHOPB.length ? `<button class="btn" data-act="paint-${p[0]}">${bi({ en: "Paint", es: "Pintar", cs: "Vymalovat" })}</button>` : `<button class="btn ghost" data-act="shopb-go">🔒 Otevře se po 4. levelu obchodu</button>`}`}</div></div>`;
      });
    else
      slides = Object.entries(GOODS).map(
        ([k, g]) =>
          `<div class="slide"><div class="pv emo">${g.pic}</div><div class="pinfo"><div><b>${esc(BYID[k][Lg][0])}</b><small>${esc(BYID[k].cs)}</small></div><span class="price">${g.price} 🪙</span><button class="btn" data-act="shop">${bi({ en: "Buy", es: "Comprar", cs: "Koupit" })}</button></div></div>`,
      );
    const N = slides.length,
      idx = Math.min((c.storeIdx || {})[cat] || 0, N - 1);
    body().innerHTML = `${topHead(Lg === "es" ? "La tienda" : "The shop", "Obchod", coinPill())}
 <div class="shopk small2"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi(greet)}</div></div>
 <div class="dmodes cats">${CATS.map((k) => `<button class="${k.id === cat ? "on" : ""}" ${catOpen(k.id) ? `data-act="scat-${k.id}"` : "disabled"}>${catOpen(k.id) ? "" : "🔒 "}${esc(k[Lg])}<small>${esc(k.cs)}</small></button>`).join("")}</div>
 <div class="carw"><button class="ib carb l" data-car="-1" aria-label="Předchozí">‹</button><div class="car" id="car">${slides.join("")}</div><button class="ib carb r" data-car="1" aria-label="Další">›</button></div>
 <div class="cardots">${slides.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("")}</div>
 ${(c.newFurn || []).length ? `<p class="small" style="text-align:center">🛍️ ${esc(c.newFurn.map((id) => FURN[id][Lg][0]).join(", "))}</p>` : ""}
 ${shopLv() < SHOPB.length ? `<button class="btn ghost wide" data-act="shopb-go2" style="margin-top:8px">📚 ${bi({ en: "Learn to shop", es: "Aprende a comprar", cs: "Naučit se nakupovat" })}</button>` : ""}
 <button class="btn wide" data-act="go-home" style="margin-top:8px">🏠 ${bi({ en: "Go home", es: "Ir a casa", cs: "Jít domů" })}</button>`;
    const car = $("#car"),
      dots = [...body().querySelectorAll(".cardots i")];
    car.scrollLeft = idx * car.clientWidth;
    let raf;
    car.addEventListener("scroll", () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(car.scrollLeft / car.clientWidth);
        dots.forEach((d, j) => d.classList.toggle("on", j === i));
        c.storeIdx = c.storeIdx || {};
        c.storeIdx[cat] = i;
      });
    });
    body()
      .querySelectorAll("[data-car]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            car.scrollBy({ left: +b.dataset.car * car.clientWidth, behavior: "smooth" })),
      );
  }
  // ── budova obchod: 3 levely (slova → fráze → nakupování) ──
  const SHOPB = [
    {
      t: { en: "In the shop", es: "En la tienda", cs: "V obchodě" },
      w: [
        ["pohovka", "sofa|couch", "el sofá", "🛋️"],
        ["lampa", "lamp", "la lámpara", "💡"],
        ["televize", "TV|television", "la televisión|la tele", "📺"],
        ["obraz", "picture|painting", "el cuadro", "🖼️"],
        ["bunda", "jacket", "la chaqueta", "🧥"],
        ["šaty", "dress", "el vestido", "👗"],
      ],
    },
    {
      t: { en: "What is it like?", es: "¿Cómo es?", cs: "Jaké to je?" },
      tip: {
        en: "Vlastnost stojí před věcí: a big sofa, a new lamp. Nebo po slovese být: The sofa is big. Very = velmi: very nice. U víc věcí se vlastnost nemění: big shoes.",
        es: "Vlastnost stojí za věcí a mění se podle rodu: un sofá grande, una lámpara nueva, los zapatos nuevos. Muy = velmi: muy bonito.",
      },
      w: [
        ["Pohovka je velká.", "The sofa is big.", "El sofá es grande.", "🛋️"],
        ["Je to nová lampa.", "It is a new lamp.", "Es una lámpara nueva.", "💡"],
        ["Šaty jsou velmi malé.", "The dress is very small.", "El vestido es muy pequeño.", "👗"],
        [
          "Je bunda stará?",
          "Is the jacket old?",
          "¿Es vieja la chaqueta?|¿La chaqueta es vieja?",
          "🧥",
        ],
        [
          "Je to malá televize.",
          "It is a small TV.|It is a small television.",
          "Es una televisión pequeña.|Es una tele pequeña.",
          "📺",
        ],
        [
          "Obraz je krásný.",
          "The picture is beautiful.|The painting is beautiful.",
          "El cuadro es precioso.|El cuadro es bonito.",
          "🖼️",
        ],
      ],
    },
    {
      t: { en: "Shopping phrases", es: "Frases de compras", cs: "Fráze k nakupování" },
      tip: {
        en: "V obchodě stačí pár pevných frází: Hello! (dobrý den), I want to buy… (chci koupit…), How much is it? (kolik to stojí?), Here you are. (tady máte – když podáváš peníze), Thank you! a Goodbye! Prodavač se ptá: Can I help you? (můžu vám pomoct?).",
        es: "V obchodě stačí pár pevných frází: ¡Hola! (dobrý den), Quiero comprar… (chci koupit…), ¿Cuánto cuesta? (kolik to stojí?), Aquí tiene. (tady máte – když podáváš peníze), ¡Gracias! a ¡Adiós! Prodavač se ptá: ¿En qué puedo ayudarle? (s čím vám můžu pomoct?).",
      },
      w: [
        [
          "Dobrý den! Můžu vám pomoct?",
          "Hello! Can I help you?",
          "¡Hola! ¿En qué puedo ayudarle?|¡Hola! ¿Puedo ayudarle?",
          "🙋",
        ],
        [
          "Chci koupit pohovku.",
          "I want to buy a sofa.|I want to buy a couch.",
          "Quiero comprar un sofá.",
          "🛋️",
        ],
        [
          "Kolik to stojí?",
          "How much is it?|How much does it cost?",
          "¿Cuánto cuesta?|¿Cuánto es?",
          "💰",
        ],
        ["Tady máte.", "Here you are.|Here you go.", "Aquí tiene.|Aquí tienes.", "🤲"],
        ["Děkuji!", "Thank you!|Thanks!", "¡Gracias!", "💐"],
        ["Na shledanou!", "Goodbye!|Bye!", "¡Adiós!|¡Hasta luego!", "👋"],
      ],
    },
    { t: { en: "Shopping", es: "De compras", cs: "Nakupování" }, conv: true },
  ];
  SHOPB.forEach((l, i) => {
    if (!l.w) return;
    const isS = !!l.tip;
    l.w = l.w.map((r, k) => ({
      t: isS ? "s" : "w",
      id: `sh${i + 1}_${k}`,
      cs: r[0],
      en: expEN(r[1].split("|")),
      es: r[2].split("|"),
      pic: r[3],
      lv: "sh" + (i + 1),
    }));
  });
  SHOPB.forEach((l) =>
    (l.w || []).forEach((i) => {
      BYID[i.id] = i;
    }),
  );
  const shopLv = () => C().shopLv || 0;
  function shopSrc(i) {
    const c = C(),
      l = SHOPB[i];
    return {
      key: "sh" + (i + 1),
      lv: l,
      older: SHOPB.slice(0, i).flatMap((x) => x.w || []),
      rk: "SB" + (i + 1),
      back: "shopb",
      done: () => shopLvDone(i + 1),
    };
  }
  function shopLvDone(n) {
    SND.play("level", 0.45, { fade: 2 });
    const c = C();
    dailyMark("lesson");
    const first = (c.shopLv || 0) < n;
    c.shopLv = Math.max(c.shopLv || 0, n);
    const v = first ? pay(20, "SB" + n + "x") : 0;
    c.walkPend = 1;
    save();
    LS = null;
    view = "shopb";
    render();
    window.scrollTo({ top: 0 });
    party(
      `${L() === "es" ? "TIENDA" : "SHOP"} · ${L() === "es" ? "NIVEL" : "LEVEL"} ${n}`,
      `✓ ${bi(SHOPB[n - 1].t)}${v ? ` · +${fmt(v)} 🪙${WAIT}` : ""}`,
      bi(
        n === SHOPB.length
          ? { en: "Now you can buy things!", es: "¡Ya puedes comprar!", cs: "Teď můžeš nakupovat!" }
          : shopOpen(n)
            ? {
                en: "Next: " + SHOPB[n].t.en,
                es: "Ahora: " + SHOPB[n].t.es,
                cs: "Další: " + SHOPB[n].t.cs,
              }
            : {
                en: `Level ${n + 1} opens after chapter ${SGATE[n]}.`,
                es: `El nivel ${n + 1} se abre tras el capítulo ${SGATE[n]}.`,
                cs: `Level ${n + 1} se otevře po kapitole ${SGATE[n]}.`,
              },
      ),
      A.CRIT[n % A.CRIT.length],
      2800,
    );
  }
  function renderShopB() {
    const c = C(),
      Lg = L(),
      n = shopLv(),
      cur = Math.min(n, SHOPB.length - 1);
    const rows = SHOPB.map((l, i) => {
      const d = n > i,
        isCur = i === n && shopOpen(i),
        lock = i > n || !shopOpen(i);
      return `<div class="ccard${isCur ? " main" : ""}${lock ? " dim" : ""}"><div><span class="kap">${Lg === "es" ? "Nivel" : "Level"} ${i + 1}/${SHOPB.length}${d ? " · ✓" : ""}</span><b>${bi(l.t)}</b><span>${["Slova: nábytek a oblečení", "Věty: jaké to je (velký, nový, hezký)", "Věty: fráze k nakupování", "Rozhovor s prodavačem – pak můžeš nakupovat"][i]}</span></div>${lock ? `<span class="lockwhy">🔒 ${!shopOpen(i) ? `${unlockTxt(SGATE[i])}` : `nejdřív level ${i}`}</span>` : `<button class="btn${d ? " ghost" : ""}" data-act="shopl-${i}">${d ? `🔁 ${ui("practice")}` : bi({ en: "Start", es: "Empezar", cs: "Začít" })}</button>`}</div>`;
    }).join("");
    body().innerHTML = `${topHead(Lg === "es" ? "La tienda" : "The shop", "Obchod", n >= SHOPB.length ? coinPill() : "")}<img class="bldhead" src="img/scenes/shop.webp?v=${SCENE_V}" alt="">${ecoBar("shop")}
 <div class="shopk small2"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi(n >= SHOPB.length ? { en: "Welcome back! Do you want to buy something?", es: "¡Bienvenido! ¿Quiere comprar algo?", cs: "Vítej zpátky! Chceš si něco koupit?" } : { en: "Hello! First learn the words, then you can buy.", es: "¡Hola! Primero aprende las palabras, luego puedes comprar.", cs: "Ahoj! Nejdřív se nauč slova, pak můžeš nakupovat." })}</div></div>
 <div class="cards">${rows}</div>
 <button class="btn ghost wide" data-act="store-open" style="margin-top:10px">🛍️ ${bi({ en: "Look around the shop", es: "Mirar la tienda", cs: "Prohlédnout obchod" })}</button>`;
  }
  function startShopLevel(i) {
    const c = C();
    if (i > shopLv()) return;
    if (!shopOpen(i)) return A.toast(`🔒 Level ${i + 1}: ${unlockTxt(SGATE[i])}`);
    if (SHOPB[i].conv) return converse(FURN.plant, () => shopLvDone(SHOPB.length), true);
    const src = shopSrc(i);
    c.learned = c.learned || {};
    startBLesson(src, !c.learned[src.key] && !src.lv.w.some((x) => st(x.id).c > 0));
  }
  // ── Z-91 seznámení krok za krokem: 1 = jen hlavní budova, 2 = „Tohle jsi ty!“ (postava L1), 3 = hotovo ──
  const ONB = () => C().onb || 3;
  const ONB_OK = new Set([
    "main",
    "guide",
    "snd",
    "exit",
    "settings",
    "stgo",
    "starter",
    "help",
    "gram",
    "avatar",
    "srs",
  ]);
  // jedna krátká bublina se šipkou, jen poprvé (mince, truhla, opakování…)
  function tipOnce(id, el, text) {
    const c = C(),
      t = c.tips || (c.tips = {});
    if (t[id] || !el || ONB() < 3) return;
    const r = el.getBoundingClientRect();
    if (!r.width || r.top < 0 || r.top > innerHeight) return;
    t[id] = 1;
    save();
    const b = document.createElement("div");
    b.className = "tip1";
    b.innerHTML = `${text}<small>klepni kamkoli</small>`;
    document.body.appendChild(b);
    const bw = b.offsetWidth,
      bh = b.offsetHeight,
      below = r.top < bh + 24;
    b.classList.toggle("below", below);
    b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.left + r.width / 2 - bw / 2)) + "px";
    b.style.top = (below ? r.bottom + 12 : r.top - bh - 12) + "px";
    b.style.setProperty("--ax", r.left + r.width / 2 - parseFloat(b.style.left) + "px");
    el.classList.add("tiphl");
    const off = () => {
      b.remove();
      el.classList.remove("tiphl");
      document.removeEventListener("pointerdown", off, true);
    };
    setTimeout(() => document.addEventListener("pointerdown", off, true), 300);
    setTimeout(off, 9000);
  }
  let TIPQ = 0;
  function onbTips() {
    if (
      ONB() < 3 ||
      view !== "map" ||
      pendingPick() ||
      document.querySelector(".buildhint") ||
      pending()
    )
      return;
    // Z-91 bubliny až po zavření všech oken (a po oslavě), vždy jen jedna
    if (!$("#cmodal").hidden || document.querySelector("#lvl,.tip1")) {
      clearTimeout(TIPQ);
      TIPQ = setTimeout(onbTips, 1500);
      return;
    }
    const q = (s) => document.querySelector(s);
    const co = q("#cityBody .micoin");
    if (co)
      return tipOnce("coin", co, "🪙 Tady čekají tvoje mince. Klepni a přiletí do počítadla.");
    const ch = q('#cityBody [data-act="daily"]');
    if (ch && dDoneN(daily()) > 0)
      return tipOnce("chest", ch, "🎁 Denní truhla: splň 3 malé úkoly a otevři ji.");
    const sr = q('#cityBody [data-act="srs"]:not(.dim)');
    if (sr) return tipOnce("srs", sr, "🔁 Chytré opakování: slova, která máš dnes zopakovat.");
  }
  function meIntro() {
    const c = C();
    openModal(
      `<div class="onbm"><div class="onbe">🙋</div><h2>Tohle jsi ty!</h2><p>Úkoly v hlavní budově máš hotové. Teď se seznam se svou postavou – klepni na sebe na mapě a nauč se pár slov o těle a oblečení.</p><p class="small">Kapitola 1 bude hotová, až splníš i tohle. Pak tě čeká odměna. 🎁</p><button class="btn wide" data-close>${bi({ en: "OK", es: "OK", cs: "Jdu na to" })}</button></div>`,
    );
  }
  // ── Z-88 / Z-95 zvířátka na louce (telefon na výšku): animace po snímcích (6 × 192×191), jednou za 30–90 s, nikdy dvě najednou ──
  const AMB = [
    { id: "deer", en: "deer", es: "ciervo", cs: "jelen", d: [5, 7] },
    { id: "rabbit", en: "rabbit", es: "conejo", cs: "zajíc", d: [4, 6] },
    { id: "butterfly", en: "butterfly", es: "mariposa", cs: "motýl", d: [6, 8], fly: 1 },
  ];
  // Z-99 e: jen louka pod okruhem (y ≥ 0,74), nikdy přes cestu a parcely
  const AMBR = [
      [
        [-0.12, 0.8],
        [1.12, 0.79],
      ],
      [
        [1.12, 0.77],
        [-0.12, 0.78],
      ],
      [
        [-0.12, 0.86],
        [1.12, 0.85],
      ],
      [
        [1.12, 0.83],
        [-0.12, 0.82],
      ],
    ],
    AMBF = [
      [
        [-0.12, 0.78],
        [1.12, 0.76],
      ],
      [
        [1.12, 0.8],
        [-0.12, 0.78],
      ],
    ];
  let AMBT = 0,
    AMBON = false;
  function ambSchedule(first) {
    clearTimeout(AMBT);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    AMBT = setTimeout(
      ambSpawn,
      first ? 8000 + Math.random() * 7000 : 30000 + Math.random() * 60000,
    );
  }
  function ambSpawn() {
    const w = document.querySelector("#cityBody .mapwrap");
    if (!w || view !== "map" || !isPort() || AMBON || document.hidden || !$("#cmodal").hidden) {
      return ambSchedule();
    }
    const a = pick(AMB),
      R = pick(a.fly ? AMBF : AMBR),
      [[x0, y0], [x1, y1]] = R,
      left = x1 < x0,
      dur = (a.d[0] + Math.random() * (a.d[1] - a.d[0])) * 1000,
      W = w.clientWidth,
      H = w.clientHeight;
    const el = document.createElement("button");
    el.className = `amb amb-${a.id}${left ? " left" : ""}`;
    el.setAttribute("aria-label", `${a.en} · ${a.cs}`);
    el.innerHTML = `<i style="background-image:url(img/map/anim-${a.id}.webp?v=${MAPV})"></i>`;
    w.appendChild(el);
    AMBON = true;
    const pt = (f) => {
      const x = (x0 + (x1 - x0) * f) * W,
        y = (y0 + (y1 - y0) * f) * H + (a.fly ? Math.sin(f * Math.PI * 6) * 18 : 0);
      return `translate(${x}px,${y}px)`;
    };
    const kf = [...Array(a.fly ? 25 : 2)].map((_, i, A_) => ({
      transform: pt(i / (A_.length - 1)),
    }));
    const an = el.animate(kf, { duration: dur, easing: "linear" });
    const done = () => {
      el.remove();
      AMBON = false;
      ambSchedule();
    };
    an.onfinish = done;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (SND.has(a.id)) SND.animal(a.id);
      el.classList.remove("hop");
      void el.offsetWidth;
      el.classList.add("hop");
      setTimeout(() => el.classList.remove("hop"), 320);
      const r = el.getBoundingClientRect(),
        b = document.createElement("div");
      b.className = "ambb";
      b.textContent = `${L() === "es" ? a.es : a.en} · ${a.cs}`;
      document.body.appendChild(b);
      const bw = b.offsetWidth;
      b.style.left =
        Math.max(8 + bw / 2, Math.min(innerWidth - 8 - bw / 2, r.left + r.width / 2)) + "px";
      b.style.top = Math.max(8 + b.offsetHeight, r.top - 8) + "px";
      setTimeout(() => b.remove(), 1800);
    });
  }
  function renderMap() {
    const c = C(),
      cards = [],
      pend = pending(),
      pk = pendingPick();
    const picking = !!(pk && P().g);
    if (picking && c.unfog) {
      c.unfog = false;
      save();
    }
    if (c.walkPend) {
      delete c.walkPend;
      c.walkNow = Math.random() < 0.6;
      save();
    } else if (c.walkNow) {
      c.walkNow = false;
      save();
    }
    if (pend === "avatar")
      cards.push(
        `<div class="ccard act"><div><b>${bi(OLD[0].done)}</b></div><button class="btn" data-go="avatar">${ui("next")}</button></div>`,
      );
    if (pend === "pet")
      cards.push(
        `<div class="ccard act"><div><b>${bi({ en: "Your reward: a pet! A dog or a cat?", es: "Tu premio: ¡una mascota! ¿Perro o gato?", cs: "Odměna za kapitolu 1: mazlíček! Pes, nebo kočka?" })}</b><span>🎁 zdarma</span></div><button class="btn" data-go="pet-adopt">${ui("adopt")}</button></div>`,
      );
    if (pend === "shop")
      cards.push(
        `<div class="ccard act"><div><b>${bi(OLD[5].done)}</b><span>${COST.shop} 🪙</span></div><button class="btn" data-go="build-shop">${ui("build")}</button></div>`,
      );
    if (c.pet && hunger() < 40)
      cards.push(
        `<div class="ccard warn"><div><b>${bi({ en: `${c.pet.name} is hungry!`, es: `¡${c.pet.name} tiene hambre!`, cs: `${c.pet.name} má hlad!` })}</b></div><button class="btn" data-go="pet">🦴</button></div>`,
      );
    const hint = picking
      ? `<div class="buildhint"><span class="e btile ready" data-bdrag="${pk.id}">${PIC[pk.id]}</span><div><b>${bi({ en: `New building: ${pk.en}!`, es: `Nuevo edificio: ${pk.es}!`, cs: `Nová budova: ${BNAME[pk.id] ? BNAME[pk.id].cs.toLowerCase() : pk.id}!` })}</b>Přetáhni ji odsud nebo z panelu budov na volné místo na mapě, nebo na volné místo klepni.</div></div>`
      : "";
    body().innerHTML = `${hint}<div class="citylay"><div><div class="mapbox${isPort() ? " port" : ""}">${hudHTML()}<div class="mapscroll"><div class="mapwrap">${mapSVG(picking)}${mapChips(picking)}</div></div><button class="mapnav l" data-mnav="-1" aria-label="Posunout mapu doleva">‹</button><button class="mapnav r" data-mnav="1" aria-label="Posunout mapu doprava">›</button></div><div class="cards">${cards.join("")}</div></div>${bpanelHTML()}</div>`;
    const ms = $("#cityBody .mapscroll");
    if (ms) {
      const m0 = ms.scrollWidth - ms.clientWidth;
      if (m0 > 0)
        ms.scrollLeft =
          MAPX == null ? ((MOX + MS * 200) / MW) * ms.scrollWidth - ms.clientWidth / 2 : MAPX * m0;
      const upd = () => {
        const m = ms.scrollWidth - ms.clientWidth;
        MAPX = m > 0 ? ms.scrollLeft / m : null;
        $("#cityBody .mapnav.l").disabled = ms.scrollLeft < 4;
        $("#cityBody .mapnav.r").disabled = ms.scrollLeft > m - 4;
      };
      ms.addEventListener("scroll", upd, { passive: true });
      upd();
      document
        .querySelectorAll("#cityBody [data-mnav]")
        .forEach(
          (b) =>
            (b.onclick = () =>
              ms.scrollBy({ left: +b.dataset.mnav * ms.clientWidth * 0.6, behavior: "smooth" })),
        );
    }
    requestAnimationFrame(layoutChips);
    if (isPort()) ambSchedule(true);
    document.body.dataset.onb = ONB();
    if (ONB() < 3) {
      const tg = $(
        ONB() === 1 ? '#cityBody .mico[data-act="main"]' : '#cityBody .mico[data-act="me"]',
      );
      if (tg)
        tg.insertAdjacentHTML(
          "beforeend",
          `<span class="onbhand">👆<b>${ONB() === 1 ? "Klepni sem" : "Tohle jsi ty!"}</b></span>`,
        );
    } else setTimeout(onbTips, 900);
    setTimeout(twBubble, 700);
    if (eco().welcome && !eco().wbShown && $("#cmodal").hidden) setTimeout(welcomeBack, 400);
    if (c.unfog)
      setTimeout(() => {
        c.unfog = false;
        save();
      }, 1700);
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#cityBody")) return;
    const t = e.target.closest("[data-act],[data-go]");
    if (!t) return;
    const a = t.dataset.act || t.dataset.go;
    if (
      ONB() < 3 &&
      view === "map" &&
      (!ONB_OK.has(a) || (ONB() === 2 && a === "main")) &&
      !(ONB() === 2 && a === "me")
    ) {
      A.toast(
        ONB() === 1
          ? "👆 Nejdřív hlavní budova – ostatní se otevře postupně."
          : "🙋 Teď klepni na sebe – na svou postavu.",
      );
      return;
    }
    if (a === "why") return A.toast("🔒 " + t.dataset.why);
    if (a === "stgo") {
      C().stSkip = 1;
      save();
      view = "map";
      render();
      return startLesson(false);
    }
    if (a === "starter") return starterHub();
    if (a === "main") {
      if (testPending()) return testInfo();
      if (C().lv === 1 && !C().stSkip && !starterFinished()) return starterHub();
      if (C().lv <= LV.length) return startLesson(false);
      return startLesson(true);
    }
    if (a === "exit") return $("#cBack").click();
    if (a === "guide") return showGuide();
    if (a.startsWith("games-")) return gamesMenu(a.slice(6));
    if (a === "snd") {
      SND.set(!SND.on);
      return render();
    }
    if (a === "srs") return srsReview();
    if (a === "daily") return dailyModal();
    if (a === "devtoggle") return devToggle();
    if (a === "settings") return settingsModal();
    if (a === "gram" && LS) return gramOpen(SRC().lv);
    if (a === "lesson") return startLesson(false);
    if (a === "test") return testInfo();
    if (a === "practice") return startLesson(true);
    if (a === "avatar") return chooseAvatar();
    if (a === "pet-adopt") return adopt();
    if (a === "build-shop") return build();
    if (a === "shop") {
      if (view === "store") return shop();
      view = "shopb";
      return render();
    }
    if (a.startsWith("shopl-")) return startShopLevel(+a.slice(6));
    if (a === "store-open") {
      view = "store";
      return render();
    }
    if (a === "pet") {
      if (C().pet) SND.animal(C().pet.kind);
      view = "petv";
      return render();
    }
    if (a.startsWith("room-")) {
      const r = ROOMS[+a.slice(5)];
      return A.toast(`${r[L()]} · ${L() === "es" ? "nivel" : "level"} ${r.lv}`);
    }
    if (a === "house") {
      view = "house";
      return render();
    }
    if (a === "me") {
      view = "me";
      return render();
    }
    if (a === "zoo") {
      view = "zoo";
      return render();
    }
    if (a === "farm") {
      view = "farm";
      return render();
    }
    if (a === "market") {
      view = "market";
      return render();
    }
    if (a === "eco") return ecoPanel();
    if (a.startsWith("collect-")) return collect(a.slice(8), t);
    if (a.startsWith("orders-")) return ordersModal(a.slice(7));
    if (a.startsWith("review-")) return review(a.slice(7));
    if (a === "help") return showHelp();
    if (a === "feed") return petModal();
    if (a.startsWith("plotlock-")) {
      const k = +a.slice(9);
      if (OUTER[k]) {
        const pl = PLOTS.find((p) => p.id === OUTER[k].id);
        return A.toast(`🔒 ${PIC[pl.id]} ${pl[L()]}: ${unlockTxt(OUTER[k].ch)}`);
      }
      const nx = PLOTS.filter((pl) => slots()[pl.id] == null).sort(
        (a, b) => needLv(a) - needLv(b),
      )[0];
      return A.toast(
        nx && needLv(nx) < 99
          ? `🔒 Tady může stát ${PIC[nx.id]} ${nx[L()]}. ${unlockTxt(needLv(nx))}.`
          : "🔒 Tady vyroste další budova – brzy.",
      );
    }
    if (a.startsWith("tlock-")) {
      const [, k, i] = a.split("-");
      return A.toast(`🔒 Level ${+i + 1}: ${unlockTxt(TGATE[k][+i])}`);
    }
    if (a === "tomap") {
      view = "map";
      LFS = null;
      return render();
    }
    if (a.startsWith("learn-")) {
      LFS = a.slice(6);
      const f = document.getElementById("learnfs");
      if (f) {
        f.hidden = false;
        f.scrollTop = 0;
        document.body.classList.add("lfs");
      }
      return;
    }
    if (a === "lfclose") {
      LFS = null;
      const f = document.getElementById("learnfs");
      if (f) f.hidden = true;
      document.body.classList.remove("lfs");
      return;
    }
    if (a === "go-store") return goWalk("store");
    if (a === "shopb-go2") {
      view = "shopb";
      return render();
    }
    if (a === "shopb-go") {
      A.toast("Nakupovat půjde po 4. levelu obchodu.");
      view = "shopb";
      return render();
    }
    if (a.startsWith("scat-")) {
      C().storeCat = a.slice(5);
      save();
      return render();
    }
    if (a === "go-home") return goWalk("house");
    if (a === "walk-skip") {
      clearTimeout(goWalk.t);
      const to = WALK && WALK.to;
      WALK = null;
      view = to === "store" ? "store" : "house";
      return render();
    }
    if (a.startsWith("fbuy-")) {
      const id = a.slice(5);
      if (view !== "store") return goWalk("store");
      return converse(FURN[id], () => {
        const c = C();
        c.own[id] = true;
        c.newFurn = (c.newFurn || []).concat(id);
      });
    }
    if (a.startsWith("pbuy-")) {
      const id = a.slice(5);
      return converse(petItem(id), () => {
        C().own[id] = true;
      });
    }
    if (a.startsWith("tsel-")) {
      const [, k, i] = a.split("-");
      const c = C();
      c.tsel = c.tsel || {};
      c.tsel[k] = +i;
      save();
      return render();
    }
    if (a.startsWith("wear-")) {
      const lk = P().look || (P().look = {}),
        k = a.slice(5);
      if (lk[k]) delete lk[k];
      else lk[k] = k === "hat" ? "#e0614f" : true;
      save();
      return render();
    }
    if (a.startsWith("paint-")) {
      C().paint = a.slice(6);
      save();
      return render();
    }
    if (a.startsWith("fur-")) {
      C().fur = a.slice(4);
      save();
      return render();
    }
    if (a.startsWith("look-")) {
      const [, k, v] = a.split("-");
      const lk = P().look || (P().look = {});
      lk[k] = v;
      save();
      return render();
    }
    if (a.startsWith("slot-")) {
      const pl = pendingPick();
      if (pl) placeBuilding(pl.id, +a.slice(5));
      return;
    }
    if (a.startsWith("locked-")) {
      const pl = PLOTS[+a.slice(7)];
      return A.toast(`${pl[L()]} · ${L() === "es" ? "nivel" : "level"} ${pl.lv}`);
    }
  });

  // ── lekce ──
  function weighted(pool, n) {
    const items = pool.map((i) => {
        const s = st(i.id);
        return { i, w: 1 + Math.max(0, NEED - s.c) * 1.5 + Math.min(s.w, 4) * 0.6 + i.lv * 0.3 };
      }),
      out = [];
    while (out.length < n && items.length) {
      let r = Math.random() * items.reduce((a, b) => a + b.w, 0),
        k = 0;
      while ((r -= items[k].w) > 0 && k < items.length - 1) k++;
      out.push(items.splice(k, 1)[0].i);
    }
    return out;
  }
  function startBLesson(src, learn) {
    clearTimeout(nextT);
    LS = {
      practice: false,
      lang: L(),
      src,
      items: shuffle(src.lv.w.concat(weighted(src.older, REVIEW))),
      learn: learn ? 1 : 0,
    };
    view = "lesson";
    render();
    window.scrollTo({ top: 0 });
    firstHelp();
  }
  function roundItems(practice) {
    const c = C();
    if (practice)
      return shuffle(
        weighted(
          ALL.filter((i) => i.lv < c.lv),
          6,
        ),
      );
    const nw = LV[c.lv - 1][c.part],
      older = LV.slice(0, c.lv - 1).flatMap((l) => l[c.part]);
    return shuffle(nw.concat(weighted(older, REVIEW)));
  }
  // ── nápověda k ovládání (poprvé) ──
  function helpHTML() {
    return `<h2>Jak se tu učí</h2>
<ol class="howto">
<li><b>🃏 Kartičky</b><span>Nová slova uvidíš na velkých kartičkách s obrázkem, ${L() === "es" ? "španělsky" : "anglicky"} i česky. Listuješ šipkou nebo prstem, nic nepíšeš.</span></li>
<li><b>👂 Poznej</b><span>Slyšíš nebo vidíš slovo a klepneš na správný obrázek – a pak obráceně.</span></li>
<li><b>🔀 Spoj</b><span>Přetáhni překlad na správné české slovo. Jde to i klepnutím: nejdřív na překlad, pak na slovo.</span></li>
<li><b>↔️ Doplň druhou stranu</b><span>V tabulce chybí u každého řádku jedna strana – vyber, co tam patří.</span></li>
<li><b>✏️ Napiš</b><span>Napiš překlad z češtiny. Správná odpověď se přijme sama a blikne zelená ✓. Enter = zkontrolovat.</span></li>
</ol>
<p class="howtip">💡 <b>Nápověda:</b> podrž prst na českém textu nebo na „💡 Podrž pro nápovědu“. Ukáže se odpověď i se všemi variantami. Za odpověď s nápovědou nejsou mince.</p>
<p class="howtip">✌️ <b>2× správně</b> a máš to. Napoprvé projde odpověď i bez otazníku${L() === "es" ? " a diakritiky" : ""}, podruhé už musí být přesně${L() === "es" ? " (otazník i diakritika)" : " (u otázky otazník)"}.</p>
<p class="howtip">🪙 Za nové věci dostaneš plnou odměnu, za opakování méně. Ovládání je stejné v angličtině i španělštině. Návod otevřeš znovu přes <b>?</b> nahoře.</p>
<button class="btn wide" id="hok">${bi({ en: "Got it, let's go!", es: "¡Entendido, vamos!", cs: "Rozumím, jdeme na to!" })}</button>`;
  }
  function showHelp(then) {
    openModal(
      helpHTML(),
      (b) =>
        (b.querySelector("#hok").onclick = () => {
          closeModal();
          then && then();
        }),
    );
  }
  function firstHelp() {
    const S = A.S;
    S.helpSeen = S.helpSeen || {};
    if (S.helpSeen[L()]) return;
    S.helpSeen[L()] = 1;
    save();
    setTimeout(() => showHelp(), 150);
  }
  const helpBtn = `<button class="ib" data-act="help" aria-label="Nápověda">?</button>`;
  // ── nová látka: ukázat → spojit, pak lekce (psaní) ──
  // zdroj lekce: hlavní budova, nebo level jiné budovy (LS.src)
  function SRC() {
    const c = C();
    if (LS && LS.src) return LS.src;
    return {
      key: c.lv + c.part,
      lv: LV[Math.min(c.lv, LV.length) - 1],
      older: LV.slice(0, c.lv - 1).flatMap((l) => l.w),
      rk: "L" + c.lv,
    };
  }
  // Z-95b jen jednoznačný obrázek (kartička, barva, číslo, kresba); emoji → textová kartička
  const picOK = (h) => (/<img|<svg|cswatch|numtile/.test(String(h || "")) ? h : "");
  // ── Z-80 víc opakování nového slova: Kartičky → Poznej → (Spoj) → Doplň druhou stranu → Napiš ──
  // položka: {id, w:[cizí tvary], cs, pic:HTML obrázku nebo "", say}
  function expSee(it) {
    const c = C(),
      e = c.exp || (c.exp = {});
    e[it.id] = (e[it.id] || 0) + 1;
  }
  const expBadge = (it) =>
    DEV()
      ? `<span class="xbadge" title="Kolikrát hráč slovo viděl (dev)">👁 ${(C().exp || {})[it.id] || 0}</span>`
      : "";
  const dPic = (it, cls = "dpic") =>
    it.pic
      ? `<span class="${cls}">${it.pic}</span>`
      : `<span class="${cls} dtxt"><b>${esc(it.cs)}</b></span>`;
  function drillCards(root, top, items, onDone) {
    let i = 0;
    const N = items.length;
    const paint = () => {
      const it = items[i];
      expSee(it);
      root.innerHTML =
        top +
        `<p class="small dhint">Prohlédni si slova. Listuj šipkou nebo tahem prstem – nic nepíšeš. <b>${i + 1}/${N}</b></p>
  <div class="dcard" id="dcard">${expBadge(it)}${it.pic ? dPic(it, "dcpic") + `<b class="dcw">${esc(it.w[0])}</b>` : `<span class="dcpic dtxt txcard"><b class="dcw">${esc(it.w[0])}</b></span>`}<span class="dccs">${esc(it.cs)}</span>${it.note ? `<span class="dnote">💡 ${esc(it.note)}</span>` : ""}<button class="say dsay" aria-label="Přehrát">${A.SPK}</button></div>
  <div class="dnav"><button class="btn ghost" id="dprev" ${i ? "" : "disabled"} aria-label="Předchozí">←</button><span class="ddots">${items.map((_, k) => `<i class="${k === i ? "on" : k < i ? "ok" : ""}"></i>`).join("")}</span>${i < N - 1 ? `<button class="btn" id="dnext" aria-label="Další">→</button>` : `<button class="btn" id="dgo">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>`}</div>`;
      A.say(it.say || it.w[0]);
      root.querySelector(".dsay").onclick = () => A.say(it.say || it.w[0]);
      const mv = (d) => {
        const j = i + d;
        if (j < 0 || j >= N) return;
        i = j;
        paint();
      };
      const p = root.querySelector("#dprev"),
        n = root.querySelector("#dnext"),
        g = root.querySelector("#dgo");
      if (p) p.onclick = () => mv(-1);
      if (n) n.onclick = () => mv(1);
      if (g)
        g.onclick = () => {
          save();
          onDone();
        };
      root._bind && root._bind();
      const cd = root.querySelector("#dcard");
      let sx = null;
      cd.addEventListener("pointerdown", (e) => {
        sx = e.clientX;
      });
      cd.addEventListener("pointerup", (e) => {
        if (sx == null) return;
        const dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) > 40) mv(dx < 0 ? 1 : -1);
      });
    };
    paint();
  }
  function drillRecog(root, top, items, older, onDone, opt = {}) {
    const pool = items.concat(older || []),
      MD = opt.modes || ["a", "b", "c"],
      qs = shuffle(items.concat((older || []).slice(0, 2)))
        .map((it) => ({ it, m: MD[0] }))
        .concat(...MD.slice(1).map((m) => shuffle(items.slice()).map((it) => ({ it, m }))));
    let k = 0;
    const opts = (it) => {
      const o = [it];
      shuffle(pool.filter((x) => x !== it && x.w[0] !== it.w[0])).forEach((x) => {
        if (o.length < 4 && !o.some((y) => (y.pic && y.pic === x.pic) || y.cs === x.cs)) o.push(x);
      });
      return shuffle(o);
    }; // Z-98 v jedné otázce nikdy dva stejné obrázky
    const paint = () => {
      const q = qs[k],
        it = q.it,
        o = opts(it);
      expSee(it);
      root.innerHTML =
        top +
        `<p class="small dhint">${q.m === "a" ? "Přečti si slovo a klepni na správný obrázek." : q.m === "c" ? "Jen poslouchej: klepni na obrázek, který slyšíš." : "Podívej se na obrázek a vyber správné slovo."} <b>${k + 1}/${qs.length}</b>${older && older.includes(it) ? ` <span class="tag">opakování</span>` : ""}</p>
  <div class="dq">${q.m !== "b" ? `<button class="btn ghost dqs" id="dqs">${A.SPK}${q.m === "a" ? ` <b>${esc(it.w[0])}</b>` : ` <small>znovu</small>`}</button>` : `${dPic(it, "dqpic")}<b class="dqcs">${esc(it.cs)}</b>`}${expBadge(it)}</div>
  <p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button></p><div class="dopts ${q.m === "b" ? "b" : "a"}">${o.map((x, j) => `<button class="dopt" data-j="${j}">${q.m !== "b" ? dPic(x, "dopic") : `<b>${esc(x.w[0])}</b>`}</button>`).join("")}</div>`;
      if (q.m !== "b") {
        A.say(it.say || it.w[0]);
        root.querySelector("#dqs").onclick = () => A.say(it.say || it.w[0]);
      }
      root._bind && root._bind();
      let miss = false,
        hn = false;
      root.querySelector("#dHint").onclick = () => {
        hn = true;
        const r = root.querySelectorAll(".dopt")[o.indexOf(it)];
        if (r) r.classList.add("hint");
        if (q.m !== "b") A.say(it.say || it.w[0]);
      };
      root.querySelectorAll(".dopt").forEach(
        (b) =>
          (b.onclick = () => {
            const x = o[+b.dataset.j];
            if (x === it) {
              b.classList.add("ok");
              okFlash();
              if (q.m === "b") A.say(it.say || it.w[0]);
              if (hn && !opt.soft) qs.push({ it, m: q.m });
              root.querySelectorAll(".dopt").forEach((z) => (z.disabled = true));
              setTimeout(() => {
                k++;
                if (k >= qs.length) {
                  save();
                  return onDone();
                }
                const th = Math.ceil(qs.length / 3);
                if (qs.length >= 9 && k % th === 0)
                  A.toast(
                    pick(["Super", "Skvěle", "Výborně", "Jen tak dál"]) +
                      `, už jen ${qs.length - k}!`,
                  );
                paint();
              }, 650);
            } else {
              SND.play("wrong");
              b.classList.add("no");
              b.disabled = true;
              if (!miss) {
                miss = true;
              }
              const r = root.querySelectorAll(".dopt")[o.indexOf(it)];
              if (r) r.classList.add(opt.soft ? "ok" : "hint");
              if (opt.soft) {
                root.querySelectorAll(".dopt").forEach((z) => (z.disabled = true));
                A.say(it.say || it.w[0]);
                setTimeout(() => {
                  k++;
                  if (k >= qs.length) {
                    save();
                    return onDone();
                  }
                  paint();
                }, 1300);
              }
            }
          }),
      );
    };
    paint();
  }
  function drillTwoSide(root, top, items, onDone) {
    const Lg = L(),
      rows = shuffle(
        items.flatMap((it) => [
          { it, side: "f", done: false },
          { it, side: "c", done: false },
        ]),
      );
    const paint = () => {
      const left = rows.filter((r) => !r.done).length;
      root.innerHTML =
        top +
        `<p class="small dhint">Doplň druhou stranu tabulky: u každého řádku chybí buď ${Lg === "es" ? "španělské" : "anglické"}, nebo české slovo.</p>
  <div class="d2t"><div class="d2h"><b>${Lg === "es" ? "🇪🇸 Español" : "🇬🇧 English"}</b><b>🇨🇿 Česky</b></div>${rows
    .map((r, i) => {
      const it = r.it,
        blank = r.done
          ? ""
          : `<div class="d2o">${shuffle(
              [it].concat(shuffle(items.filter((x) => x !== it)).slice(0, 2)),
            )
              .map(
                (x) =>
                  `<button class="dchip" data-r="${i}" data-id="${esc(x.id)}">${esc(r.side === "f" ? x.w[0] : x.cs)}</button>`,
              )
              .join("")}</div>`;
      const F =
          r.side === "f" && !r.done
            ? blank
            : `<span class="${r.side === "f" ? "d2new" : ""}">${esc(it.w[0])}</span>`,
        Cc =
          r.side === "c" && !r.done
            ? blank
            : `<span class="${r.side === "c" ? "d2new" : ""}">${esc(it.cs)}</span>`;
      return `<div class="d2r${r.done ? " ok" : ""}"><div>${F}</div><div>${Cc}</div></div>`;
    })
    .join("")}</div>
  ${left ? `<p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button></p>` : `<button class="btn wide" id="d2go" style="margin-top:12px">${bi({ en: "Now write it", es: "Ahora escríbelo", cs: "Teď to napiš" })} →</button>`}`;
      root.querySelectorAll("[data-r]").forEach(
        (b) =>
          (b.onclick = () => {
            const r = rows[+b.dataset.r];
            if (b.dataset.id === String(r.it.id)) {
              r.done = true;
              if (r.hn) rows.push({ it: r.it, side: r.side, done: false });
              expSee(r.it);
              okFlash();
              A.say(r.it.say || r.it.w[0]);
              paint();
            } else {
              SND.play("wrong");
              b.classList.add("no");
              b.disabled = true;
            }
          }),
      );
      root._bind && root._bind();
      const hb = root.querySelector("#dHint");
      if (hb)
        hb.onclick = () => {
          const i = rows.findIndex((r) => !r.done);
          if (i < 0) return;
          rows[i].hn = true;
          const ch = [...root.querySelectorAll(`[data-r="${i}"]`)].find(
            (b) => b.dataset.id === String(rows[i].it.id),
          );
          if (ch) ch.classList.add("hint");
          ch && ch.scrollIntoView({ block: "center", behavior: "smooth" });
        };
      const g = root.querySelector("#d2go");
      if (g)
        g.onclick = () => {
          save();
          onDone();
        };
    };
    paint();
  }
  // položky pro drill z hlavní lekce a ze starších levelů
  const dItemLV = (it) => ({
    id: it.id,
    note: (it.n && it.n[L()]) || "",
    w: tx(it, L()),
    cs: tx(it, "cs"),
    pic: it.pic ? picOK(pic(it.pic, tx(it, "en")[0], tx(it, "cs"))) : "",
    say: tx(it, L())[0],
  });
  const dOlderLV = (lvIdx) =>
    shuffle(
      LV.slice(0, Math.max(0, lvIdx - 1))
        .flatMap((l) => l.w)
        .filter((x) => x.t === "w"),
    )
      .slice(0, 2)
      .map(dItemLV);
  // ── Z-81 karta gramatiky: Vzor → Příklady → Všimni si / Pozor → Procvičení (4× vyber, 3× slož, 2× napiš) ──
  const gKey = (lv) => {
    const m = String(lv.w[0].id).match(/^a(\d+)_([^_]+)_/);
    return m ? m[1] + "_" + m[2] : "";
  };
  const gData = (lv) => {
    const g = (window.GRAM || {})[gKey(lv)];
    return g && g[L()] ? g[L()] : null;
  };
  const PRON =
    /(?<![\p{L}])(I|you|he|she|it|we|they|You|He|She|It|We|They|yo|tú|él|ella|nosotros|vosotros|ellos|Yo|Tú|Él|Ella)(?![\p{L}])/gu;
  function gHL(text, g) {
    let h = esc(text);
    const terms = g.hl
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp(`(?<![\\p{L}'’])(${terms.join("|")})(?![\\p{L}'’])`, "giu");
    h = h
      .replace(re, "\u0001$1\u0002")
      .replace(PRON, (m) => `<i class="gp">${m}</i>`)
      .replace(/\u0001/g, '<b class="gh">')
      .replace(/\u0002/g, "</b>");
    return h;
  }
  function gExamples(lv, g) {
    const Lg = L(),
      own = lv.w.map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it }));
    const terms = g.hl.map((t) => t.toLowerCase()),
      has = (s) =>
        terms.some((t) =>
          new RegExp(
            `(?<![\\p{L}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`,
            "iu",
          ).test(s),
        );
    const more = shuffle(
      LV.filter((l) => l !== lv && l.ch <= lv.ch && l.w[0].t === "s")
        .flatMap((l) => l.w)
        .map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it }))
        .filter((x) => has(x.t)),
    );
    const qm = shuffle(
      LV.filter((l) => l !== lv && l.ch <= lv.ch && l.w[0].t === "s")
        .flatMap((l) => l.w)
        .map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it }))
        .filter((x) => /[?¿]/.test(x.t) && own.some((o) => /[?¿]/.test(o.t))),
    );
    const pad = shuffle(
      LV.filter((l) => l !== lv && l.ch === lv.ch && l.w[0].t === "s")
        .flatMap((l) => l.w)
        .map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it })),
    );
    const out = own
      .concat(more, qm, pad)
      .filter((x, i, a) => a.findIndex((y) => y.t === x.t) === i);
    return out.slice(0, Math.min(10, out.length));
  }
  // malý obrázek k příkladu: první slovo věty, které má kartičku
  function gIcon(t) {
    const w = String(t)
      .toLowerCase()
      .replace(/[¿¡?.!,]/g, "")
      .split(/\s+/)
      .reverse();
    for (const x of w) {
      const s = cardSrc(x) || cardSrc(x.replace(/s$/, ""));
      if (s) return `<img class="gico" src="${s}" alt="">`;
    }
    return `<span class="gico e">💬</span>`;
  }
  function gramCard(root, lv, { practice, onDone, top = "" }) {
    const g = gData(lv);
    if (!g) return onDone && onDone();
    const Lg = L(),
      ex = gExamples(lv, g),
      P_ = practice ? 4 : 3;
    let pg = 0;
    const nav = (extra = "") =>
      `<div class="gnav"><button class="btn ghost" id="gpv" ${pg ? "" : "disabled"}>←</button><span class="ddots">${[...Array(P_)].map((_, k) => `<i class="${k === pg ? "on" : k < pg ? "ok" : ""}"></i>`).join("")}</span>${extra || (pg < P_ - 1 ? `<button class="btn" id="gnx">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>` : `<button class="btn" id="gend">${bi({ en: "Back to the level", es: "Volver", cs: "Zpět do levelu" })}</button>`)}</div>`;
    const box = (h, inner) =>
      `<div class="gcard"><div class="gch"><span>💡</span><b>${esc(h)}</b><small>${esc(lv.t[Lg])} · ${esc(lv.t.cs)}</small></div>${inner}</div>`;
    const pages = [
      () =>
        box(
          "Jak se to tvoří",
          `<p class="gsub">Vzor:</p><table class="gpat">${g.pat.map((r) => `<tr><td class="gp">${esc(r[0])}</td><td class="gh">${esc(r[1])}</td><td class="gcs">${esc(r[2])}</td></tr>`).join("")}</table>${((q) => `<p class="gleg"><i class="gp">${q ? "otázka / kdo, co" : "kdo"}</i> · <b class="gh">${q ? "sloveso a zbytek věty" : "tvar"}</b> · česky</p>`)(g.pat.some((r) => /[?¿]/.test(r.join(" "))))}`,
        ),
      () =>
        box(
          "Příklady",
          `<ul class="gex">${ex.map((x) => `<li><button class="gsay" data-say="${esc(x.t)}" aria-label="Přehrát">${gIcon(tx(x.it, "en")[0])}</button><div><b>${gHL(x.t, g)}</b><small>${esc(x.cs)}</small></div></li>`).join("")}</ul>`,
        ),
      () =>
        box(
          "Všimni si",
          `<div class="gnote">👀 ${esc(g.note)}</div><div class="gbad"><b>⚠️ Pozor</b><p>❌ <s>${esc(g.bad[0])}</s></p><p>✅ <b>${esc(g.bad[1])}</b></p><small>${esc(g.bad[2])}</small></div>`,
        ),
    ];
    const draw = () => {
      if (pg === 3) return drill();
      root.innerHTML =
        top +
        pages[pg]() +
        nav(
          pg === 2 && practice
            ? `<button class="btn" id="gnx">${bi({ en: "Practise", es: "Practicar", cs: "Procvičit" })} →</button>`
            : "",
        );
      root.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => A.say(b.dataset.say)));
      const pv = root.querySelector("#gpv"),
        nx = root.querySelector("#gnx"),
        en = root.querySelector("#gend");
      if (pv)
        pv.onclick = () => {
          pg--;
          draw();
        };
      if (nx)
        nx.onclick = () => {
          pg++;
          draw();
          window.scrollTo({ top: 0 });
        };
      if (en) en.onclick = () => onDone && onDone();
      root._bind && root._bind();
    };
    // procvičení
    const drill = () => {
      const terms = g.hl,
        reT = (t) =>
          new RegExp(
            `(?<![\\p{L}'’])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}'’])`,
            "u",
          );
      const ch = shuffle(ex.filter((x) => terms.some((t) => reT(t).test(x.t))))
        .slice(0, 4)
        .map((x) => {
          const t = terms.filter((t) => reT(t).test(x.t)).sort((a, b) => b.length - a.length)[0];
          const others = shuffle(
            terms.filter(
              (o) =>
                o.toLowerCase() !== t.toLowerCase() && !reT(o).test(x.t.replace(reT(t), "___")),
            ),
          ).slice(0, 2);
          return {
            k: "c",
            x,
            t,
            opts: shuffle(
              [t].concat(
                others.length ? others : shuffle(terms.filter((o) => o !== t)).slice(0, 2),
              ),
            ),
          };
        });
      const bl = shuffle(ex.slice())
          .slice(0, 3)
          .map((x) => ({ k: "b", x })),
        wr = shuffle(ex.slice())
          .slice(0, 2)
          .map((x) => ({ k: "w", x }));
      const Q = ch.concat(bl, wr);
      let i = 0;
      const head = () =>
        `${top}<div class="gcard"><div class="gch"><span>✏️</span><b>Procvičení</b><small>${i + 1}/${Q.length} · chyby hned vysvětlím</small></div>`;
      const fb = (ok, right) =>
        `<div class="gfb ${ok ? "ok" : "no"}">${ok ? "✓ Správně!" : `✗ Správně je: <b>${esc(right)}</b><br><small>👀 ${esc(g.note)}</small>`}</div>`;
      const nextQ = () => {
        i++;
        if (i >= Q.length) {
          root.innerHTML =
            top +
            box(
              "Hotovo",
              `<p class="gnote">🎉 Pravidlo máš v ruce. Teď ho použiješ v levelu. Kartu najdeš kdykoli pod 💡.</p>`,
            ) +
            `<button class="btn wide" id="gstart">${bi({ en: "Start the level", es: "Empezar el nivel", cs: "Začít level" })} →</button>`;
          root._bind && root._bind();
          root.querySelector("#gstart").onclick = () => onDone && onDone();
          return;
        }
        paint();
      };
      const cont = `<button class="btn wide" id="gcont" style="margin-top:10px">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>`;
      const paint = () => {
        const q = Q[i],
          x = q.x;
        if (q.k === "c") {
          const blank = esc(x.t).replace(
            new RegExp(
              `(?<![\\p{L}'’])${esc(q.t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}'’])`,
              "u",
            ),
            '<span class="gblank">___</span>',
          );
          root.innerHTML =
            head() +
            `<p class="gsub">Vyber správný tvar:</p><p class="gq2"><b>${blank}</b></p><p class="small">${esc(x.cs)}</p><div class="gopts">${q.opts.map((o, j) => `<button class="gopt" data-j="${j}">${esc(o)}</button>`).join("")}</div><div id="gfb"></div></div>`;
          root.querySelectorAll(".gopt").forEach(
            (b) =>
              (b.onclick = () => {
                const o = q.opts[+b.dataset.j],
                  ok = o === q.t;
                root.querySelectorAll(".gopt").forEach((z) => {
                  z.disabled = true;
                  if (q.opts[+z.dataset.j] === q.t) z.classList.add("ok");
                });
                if (!ok) {
                  b.classList.add("no");
                  SND.play("wrong");
                } else {
                  okFlash();
                  A.say(x.t);
                }
                root.querySelector("#gfb").innerHTML = fb(ok, x.t) + (ok ? "" : cont);
                if (ok) setTimeout(nextQ, 800);
                else root.querySelector("#gcont").onclick = nextQ;
              }),
          );
        } else if (q.k === "b") {
          const toks = x.t
              .replace(/[¿¡?.!,]/g, "")
              .split(/\s+/)
              .filter(Boolean),
            pool = shuffle(toks.map((t, j) => ({ t, j })));
          let built = [];
          const pb = () => {
            root.innerHTML =
              head() +
              `<p class="gsub">Slož větu z dlaždic:</p><p class="small">${esc(x.cs)}</p><div class="cmpline">${built.map((b, j) => `<button class="dchip on" data-b="${j}">${esc(b.t)}</button>`).join("") || `<span class="small">Klepni na slova dole…</span>`}</div><div class="dtray cmptray">${pool
                .filter((p) => !built.includes(p))
                .map((p) => `<button class="dchip" data-p="${p.j}">${esc(p.t)}</button>`)
                .join("")}</div><div id="gfb"></div></div>`;
            root.querySelectorAll("[data-p]").forEach(
              (b) =>
                (b.onclick = () => {
                  built.push(pool.find((p) => p.j === +b.dataset.p));
                  if (built.length === toks.length) {
                    const ok =
                      built.map((p) => p.t.toLowerCase()).join(" ") ===
                      toks.map((t) => t.toLowerCase()).join(" ");
                    pb();
                    if (ok) {
                      okFlash();
                      A.say(x.t);
                      root.querySelector("#gfb").innerHTML = fb(true);
                      setTimeout(nextQ, 800);
                    } else {
                      SND.play("wrong");
                      root.querySelector("#gfb").innerHTML =
                        fb(false, x.t) +
                        `<button class="btn ghost wide" id="gre" style="margin-top:8px">↺ Zkusit znovu</button>` +
                        cont;
                      root.querySelector("#gre").onclick = () => {
                        built = [];
                        pb();
                      };
                      root.querySelector("#gcont").onclick = nextQ;
                    }
                    return;
                  }
                  pb();
                }),
            );
            root.querySelectorAll("[data-b]").forEach(
              (b) =>
                (b.onclick = () => {
                  built.splice(+b.dataset.b, 1);
                  pb();
                }),
            );
            root._bind && root._bind();
          };
          return pb();
        } else {
          const ans = tx(x.it, Lg);
          root.innerHTML =
            head() +
            `<p class="gsub">Napiš ${Lg === "es" ? "španělsky" : "anglicky"}:</p><p class="gq2"><b>${esc(x.cs)}</b></p><textarea class="tin gin" rows="1" lang="${Lg}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><button class="btn wide" id="gok" style="margin-top:8px">${ui("ok")}</button><div id="gfb"></div></div>`;
          const inp = root.querySelector(".gin");
          let tries = 0;
          const sub = () => {
            const r = check(inp.value, ans, false);
            if (r.s === "empty") return;
            const ok = r.s === "ok" || r.s === "accent";
            if (ok) {
              okFlash();
              A.say(ans[0]);
              root.querySelector("#gfb").innerHTML = fb(true);
              inp.readOnly = true;
              setTimeout(nextQ, 800);
            } else {
              tries++;
              SND.play("wrong");
              inp.classList.remove("shake");
              void inp.offsetWidth;
              inp.classList.add("shake");
              root.querySelector("#gfb").innerHTML =
                tries >= 2
                  ? fb(false, ans[0]) + cont
                  : `<div class="gfb no">Ještě ne – zkus to znovu. <small>👀 ${esc(g.note)}</small></div>`;
              const c2 = root.querySelector("#gcont");
              if (c2) c2.onclick = nextQ;
            }
          };
          root.querySelector("#gok").onclick = sub;
          inp.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              sub();
            }
          });
          setTimeout(() => inp.focus({ preventScroll: true }), 60);
        }
        root._bind && root._bind();
      };
      paint();
    };
    draw();
  }
  function gramOpen(lv) {
    openModal(
      `<div id="gmod"></div><button class="btn ghost wide" data-close style="margin-top:8px">${ui("close")}</button>`,
      (b) =>
        gramCard(b.querySelector("#gmod"), lv, { practice: false, onDone: () => closeModal() }),
    );
  }
  // ── Z-85 ⭐ Startovní slova: povědomí bez zkoušení (kartičky, poznej, pexeso), chyba jen ukáže správnou odpověď ──
  const NUMS = {
    en: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
    es: ["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"],
    cs: ["jedna", "dvě", "tři", "čtyři", "pět", "šest", "sedm", "osm", "devět", "deset"],
  };
  const STARTER = [
    {
      id: "hi",
      t: "Pozdravy",
      e: "👋",
      w: [
        ["hello", "hola", "ahoj", ""],
        ["bye", "adiós", "ahoj (na rozloučenou)", ""],
        ["yes", "sí", "ano", ""],
        ["no", "no", "ne", ""],
        ["please", "por favor", "prosím", ""],
        ["thank you", "gracias", "děkuju", ""],
      ],
    },
    {
      id: "fam",
      t: "Lidé a rodina",
      e: "👪",
      w: [
        ["mum", "mamá", "máma", "mother"],
        ["dad", "papá", "táta", "father"],
        ["man", "hombre", "muž", "man"],
        ["woman", "mujer", "žena", "woman"],
        ["boy", "niño", "kluk", "boy"],
        ["girl", "niña", "holka", "girl"],
        ["baby", "bebé", "miminko", "baby"],
      ],
    },
    {
      id: "ani",
      t: "Zvířata",
      e: "🐾",
      w: [
        ["dog", "perro", "pes", "dog"],
        ["cat", "gato", "kočka", "cat"],
        ["cow", "vaca", "kráva", "cow"],
        ["bird", "pájaro", "pták", "bird"],
        ["fish", "pez", "ryba", "fish"],
      ],
    },
    {
      id: "food",
      t: "Jídlo",
      e: "🍎",
      w: [
        ["apple", "manzana", "jablko", "apple"],
        ["banana", "plátano", "banán", "banana"],
        ["bread", "pan", "chleba", "bread"],
        ["milk", "leche", "mléko", "milk"],
        ["egg", "huevo", "vejce", "egg"],
      ],
    },
    {
      id: "col",
      t: "Barvy",
      e: "🎨",
      w: [
        ["red", "rojo", "červená", "#e0483e"],
        ["blue", "azul", "modrá", "#2f6fdc"],
        ["green", "verde", "zelená", "#2f9e4f"],
        ["yellow", "amarillo", "žlutá", "#f5c518"],
        ["white", "blanco", "bílá", "#ffffff"],
        ["black", "negro", "černá", "#222222"],
      ],
    },
    {
      id: "num",
      t: "Čísla 1–10",
      e: "🔢",
      w: NUMS.en.map((n, i) => [n, NUMS.es[i], NUMS.cs[i], "#" + (i + 1)]),
    },
    // Z-92 slova, která hráč vidí v prostředí hry (ikony z img/ui a mapy)
    {
      id: "game",
      t: "Ve hře",
      e: "🏘️",
      w: [
        ["coin", "moneda", "mince", "ui:coin"],
        ["star", "estrella", "hvězda", "ui:star"],
        ["level", "nivel", "level (úroveň)", "level"],
        ["chapter", "capítulo", "kapitola", ""],
        ["building", "edificio", "budova", "building"],
        ["house", "casa", "dům", "house"],
        ["people", "gente", "lidé, obyvatelé", "ui:people"],
        ["task", "tarea", "úkol", "task"],
        ["map", "mapa", "mapa", "map"],
        ["chest", "cofre", "truhla", "chest"],
        ["town", "pueblo", "město", ""],
      ],
    },
  ];
  const numTile = (n, cls = "") => `<span class="numtile ${cls}">${n}</span>`;
  function stPic(p) {
    if (!p) return "";
    if (p === "m" || p === "f") return `<svg viewBox="0 0 100 140">${AV(p, {})}</svg>`;
    if (p.startsWith("ui:"))
      return `<img class="cimg uiw" src="img/ui/${p.slice(3)}.webp?v=${UIV}" alt="">`;
    if (p.startsWith("map:"))
      return `<img class="cimg uiw" src="img/map/${p.slice(4)}.webp?v=${MAPV}" alt="">`;
    if (p[0] === "#" && /^#\d+$/.test(p)) return numTile(p.slice(1));
    if (p[0] === "#") return swatch(p, "big");
    const s = cardSrc(p);
    return s ? `<img class="cimg" src="${s}" alt="">` : `<span class="cemo">${p}</span>`;
  }
  const stItems = (g) => {
    const Lg = L();
    return g.w.map((r, i) => ({
      id: "st_" + g.id + "_" + i,
      w: [Lg === "es" ? r[1] : r[0]],
      cs: r[2],
      say: Lg === "es" ? r[1] : r[0],
      pic: stPic(r[3]),
      p: r[3],
    }));
  };
  const stDone = () => C().starter || (C().starter = {});
  const starterFinished = () => STARTER.every((g) => stDone()[g.id]);
  // do chytrého opakování jako „viděná“ (ne naučená): přijde na řadu zítra, nezvyšuje úroveň
  function srSeen(it) {
    const a = it.w;
    if (!SR.ok4(a)) return;
    const db = SR.db(),
      k = SR.key(a[0]);
    if (!k || db[k]) return;
    db[k] = {
      cs: it.cs,
      a: a.slice(0, 4),
      b: 0,
      d: dayStart() + DAYMS,
      e: 0,
      wk: 0,
      s: 0,
      n: 0,
      v: 1,
      p: it.p && !/^#/.test(it.p) ? it.p : undefined,
    };
  }
  function starterHub() {
    const Lg = L(),
      dn = stDone();
    view = "starter";
    body().innerHTML = `<div class="thead"><button class="ib" data-go="tomap" aria-label="Mapa">←</button><div class="tt"><b>⭐ ${Lg === "es" ? "Primeras palabras" : "First words"}</b><small>Startovní slova</small></div></div>
 <div class="ccard"><div><b>Rozkoukej se v prvních slovech.</b><span>Jen se díváš, posloucháš a klepeš na obrázky – nic nepíšeš a nic nemůžeš pokazit. Skupina je hotová, když ji jednou projdeš. Kapitola 1 je otevřená i tak.</span></div></div>
 <div class="sthub">${STARTER.map((g) => `<button class="stg${dn[g.id] ? " ok" : ""}" data-stg="${g.id}"><span class="e">${g.e}</span><b>${esc(g.t)}</b><small>${g.w.length} slov${dn[g.id] ? " · ✓ hotovo" : ""}</small></button>`).join("")}</div>
 <button class="btn wide" data-act="stgo" style="margin-top:14px">${starterFinished() ? "✓ " : ""}${bi({ en: "Chapter 1", es: "Capítulo 1", cs: "Kapitola 1" })} →</button>`;
    body()
      .querySelectorAll("[data-stg]")
      .forEach(
        (b) => (b.onclick = () => starterGroup(STARTER.find((g) => g.id === b.dataset.stg))),
      );
  }
  // Z-92 skupina = kartičky → Poslouchej a ukaž → pexeso → Chytej; bez psaní, chyba jen ukáže správnou odpověď; na konci oslava
  const stGame = (x) => {
    const p = x.p || "";
    let pic = null;
    if (/^#\d+$/.test(p)) pic = { e: p.slice(1), key: "n" + p };
    else if (p[0] === "#") pic = { color: p, key: p };
    else if (p.startsWith("ui:")) pic = { src: `img/ui/${p.slice(3)}.webp?v=${UIV}`, key: p };
    else if (p.startsWith("map:")) pic = { src: `img/map/${p.slice(4)}.webp?v=${MAPV}`, key: p };
    else if (cardSrc(p)) pic = { src: cardSrc(p), key: p };
    return pic ? { cs: x.cs, a: x.w, label: x.say, pic, grp: { cs: x.g, en: x.g } } : null;
  };
  function starterGroup(g) {
    const items = stItems(g).map((x) => ({ ...x, g: g.t })),
      top = `<div class="thead"><button class="ib" id="stBack" aria-label="Zpět">←</button><div class="tt"><b>${g.e} ${esc(g.t)}</b><small>Startovní slova · jen poznávání, nic nepíšeš</small></div></div>`;
    const root = () => body();
    body()._bind = () => {
      const b = body().querySelector("#stBack");
      if (b) b.onclick = () => starterHub();
    };
    const mine = items.map(stGame).filter(Boolean),
      others = shuffle(
        STARTER.filter((x) => x !== g)
          .flatMap((x) => stItems(x).map((y) => ({ ...y, g: x.t })))
          .map(stGame)
          .filter(Boolean),
      );
    const finish = () => {
      items.forEach(srSeen);
      stDone()[g.id] = 1;
      save();
      view = "starter";
      SND.play("level", 0.45, { fade: 2 });
      burst();
      const nx = STARTER.find((x) => !stDone()[x.id]);
      body().innerHTML =
        top +
        `<div class="ccard stdone"><div><b>🎉 ${esc(g.t)} – hotovo!</b><span>Těchhle ${items.length} slov uvidíš znovu v kapitolách a v chytrém opakování.</span></div></div>
  <div class="row2" style="margin-top:12px"><button class="btn ghost" id="stHub">← Startovní slova</button>${nx ? `<button class="btn" id="stNx">${nx.e} ${esc(nx.t)} →</button>` : `<button class="btn" data-act="stgo">${bi({ en: "Chapter 1", es: "Capítulo 1", cs: "Kapitola 1" })} →</button>`}</div>`;
      body()._bind();
      body().querySelector("#stHub").onclick = () => starterHub();
      const n2 = body().querySelector("#stNx");
      if (n2) n2.onclick = () => starterGroup(nx);
    };
    const catchStep = () => {
      if (mine.length < 3) return finish();
      const ws = mine.concat(others).slice(0, Math.max(6, mine.length));
      gStart("catch", "starter", true, ws, finish);
    };
    const pexStep = () => {
      if (mine.length < 3) return finish();
      const pool = mine
        .concat(others.filter((o) => !mine.some((m) => m.pic.key === o.pic.key)))
        .slice(0, 6);
      PXPOOL = pool;
      PXMETA = { bid: "starter", dev: true, onEnd: catchStep };
      pexGame(6, false);
    };
    drillCards(root(), top, items, () =>
      drillRecog(
        root(),
        top.replace("jen poznávání, nic nepíšeš", "Poslouchej a ukaž"),
        items,
        [],
        pexStep,
        { soft: true, modes: ["a", "c"] },
      ),
    );
  }
  // ── Z-86 Slova kapitoly: před 1. levelem kapitoly slova, která kapitola ve větách použije ──
  // pomocná slova, která se dřív objevila jen v tipu gramatiky (pro en a es zvlášť)
  const CHW = {
    1: [
      ["am", "soy", "(já) jsem"],
      ["are", "eres", "(ty) jsi"],
      ["not", "no", "ne"],
    ],
    2: [
      ["at", "en", "v, na"],
      ["here", "aquí", "tady"],
      ["there", "allí", "tam"],
    ],
    3: [
      ["we", "nosotros", "my"],
      ["they", "ellos", "oni"],
    ],
    4: [
      ["have", "tengo", "mám"],
      ["has", "tiene", "má"],
      ["many", "muchos", "mnoho"],
      ["do", null, "(do v otázce: Do you have…? = máš…?)"],
    ],
    5: [["there is", "hay", "je tam"]],
    6: [
      ["color", "color", "barva"],
      ["very", "muy", "velmi"],
      ["like", null, "jaký (What is he like? = jaký je?)"],
    ],
    7: [
      ["much", "cuánto", "kolik (cena)"],
      ["want", "quiero", "chci"],
    ],
    8: [["every day", "todos los días", "každý den"]],
    9: [
      ["left", "izquierda", "vlevo"],
      ["right", "derecha", "vpravo"],
    ],
    10: [["can", "puedo", "můžu, umím"]],
  };
  function chWords(ch) {
    const Lg = L(),
      lvs = LV.filter((l) => l.ch === ch),
      sents = lvs
        .filter((l) => l.w[0].t === "s")
        .flatMap((l) => l.w)
        .map((it) => String(tx(it, Lg)[0]).toLowerCase())
        .join(" "),
      words = lvs
        .filter((l) => l.w[0].t === "w")
        .flatMap((l) => l.w)
        .filter((it) => {
          const f = String(tx(it, Lg)[0])
            .toLowerCase()
            .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
          return sents.includes(f);
        })
        .map(dItemLV);
    const fw = (CHW[ch] || [])
      .filter((r) => Lg !== "es" || r[1])
      .map((r, i) => ({
        id: `chw${ch}_${i}`,
        w: [Lg === "es" ? r[1] : r[0]],
        cs: r[2],
        say: Lg === "es" ? r[1] : r[0],
        pic: "",
      }));
    const base = (x) =>
      String(x.w[0])
        .toLowerCase()
        .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
    const all = fw.concat(words).filter((x, i, a) => a.findIndex((y) => base(y) === base(x)) === i);
    const extra = lvs
      .filter((l) => l.w[0].t === "w")
      .flatMap((l) => l.w)
      .map(dItemLV)
      .filter((x) => !all.some((y) => base(y) === base(x)));
    return all.concat(extra).slice(0, Math.max(8, Math.min(12, all.length)));
  }
  const chFirst = (ch) => LV.findIndex((l) => l.ch === ch) + 1;
  function needChWords() {
    const c = C();
    if (c.lv > LV.length) return 0;
    const ch = LV[c.lv - 1].ch;
    if (c.lv !== chFirst(ch) || c.part !== "w") return 0;
    c.cw = c.cw || {};
    return c.cw[ch] ? 0 : ch;
  }
  function chWordsRun(ch) {
    const c = C(),
      items = chWords(ch),
      Lg = L(),
      S5 = [
        ["🃏", "Kartičky"],
        ["👂", "Poznej"],
        ["🔀", "Spoj"],
        ["↔️", "Doplň"],
        ["✏️", "Napiš"],
      ];
    view = "chw";
    const bar = (k) =>
      `<div class="stepbar"><div class="segs">${S5.map((_, i) => `<i class="${i < k ? "ok" : i === k ? "on" : ""}"></i>`).join("")}</div><span><b>${k + 1}/5</b> ${S5[k][0]} ${S5[k][1]}</span></div>`;
    const head = `<div class="thead"><button class="ib" id="chBack" aria-label="Mapa">←</button><div class="tt"><b>${bi({ en: `Chapter ${ch}: words`, es: `Capítulo ${ch}: palabras`, cs: `Kapitola ${ch}: slova` })}</b><small>Slova kapitoly · ${items.length} slov, která uslyšíš ve větách</small></div></div>`;
    const root = body();
    root._bind = () => {
      const b = root.querySelector("#chBack");
      if (b)
        b.onclick = () => {
          view = "map";
          render();
        };
    };
    const fin = () => {
      c.cw = c.cw || {};
      c.cw[ch] = 1;
      items.forEach((it) => SR.res(it.cs, it.w, true));
      save();
      view = "map";
      render();
      A.toast("Slova kapitoly ✓ – teď první level!");
      setTimeout(() => startLesson(false), 400);
    };
    drillCards(root, head + bar(0), items, () =>
      drillRecog(
        root,
        head + bar(1),
        items,
        [],
        () =>
          drillMatch(root, head + bar(2), items, () =>
            drillTwoSide(root, head + bar(3), items, () =>
              drillWrite(root, head + bar(4), items, fin),
            ),
          ),
        { modes: ["a", "b"] },
      ),
    );
  } // Z-99 a: 2 kola na slovo
  // spoj (klepni na slovo a pak na překlad) a napiš (každé slovo 2× správně) pro samostatné balíčky
  function drillMatch(root, top, items, onDone) {
    const solved = new Set();
    let sel = null;
    const order = shuffle(items.map((_, i) => i));
    const paint = () => {
      root.innerHTML =
        top +
        `<p class="small dhint">Klepni na ${L() === "es" ? "španělské" : "anglické"} slovo a pak na jeho český překlad.</p><div class="dlist">${items.map((it, i) => `<div class="drow drop${solved.has(i) ? " ok" : ""}" data-i="${i}">${it.pic ? `<div class="cpic sm">${it.pic}</div>` : ""}<span class="cz">${esc(it.cs)}</span><span class="slot">${solved.has(i) ? esc(it.w[0]) : ""}</span></div>`).join("")}</div>
  ${solved.size < items.length ? `<p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button></p>` : ""}<div class="dtray">${
    order
      .filter((i) => !solved.has(i))
      .map(
        (i) =>
          `<button class="dchip${sel === i ? " sel" : ""}" data-c="${i}">${esc(items[i].w[0])}</button>`,
      )
      .join("") ||
    `<button class="btn" id="dmgo">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>`
  }</div>`;
      root._bind && root._bind();
      root.querySelectorAll("[data-c]").forEach(
        (b) =>
          (b.onclick = () => {
            sel = sel === +b.dataset.c ? null : +b.dataset.c;
            paint();
          }),
      );
      {
        const hb = root.querySelector("#dHint");
        if (hb)
          hb.onclick = () => {
            if (sel == null) sel = order.find((i) => !solved.has(i));
            paint();
            const r = root.querySelector(`.drop[data-i="${sel}"]`);
            if (r) {
              r.classList.add("hint");
              r.scrollIntoView({ block: "center", behavior: "smooth" });
            }
          };
      }
      root.querySelectorAll(".drop").forEach(
        (r) =>
          (r.onclick = () => {
            if (sel == null || r.classList.contains("ok")) return;
            const j = +r.dataset.i;
            if (items[j].w[0] === items[sel].w[0]) {
              solved.add(j);
              expSee(items[j]);
              okFlash();
              A.say(items[j].say || items[j].w[0]);
              sel = null;
              paint();
            } else {
              SND.play("wrong");
              r.classList.add("bad");
              setTimeout(() => r.classList.remove("bad"), 400);
              sel = null;
              setTimeout(paint, 420);
            }
          }),
      );
      const g = root.querySelector("#dmgo");
      if (g)
        g.onclick = () => {
          save();
          onDone();
        };
    };
    paint();
  }
  function drillWrite(root, top, items, onDone) {
    const Lg = L(),
      need = 2,
      cnt = {};
    const queue = shuffle(items.concat(items));
    let k = 0;
    const paint = () => {
      const it = queue[k];
      root.innerHTML =
        top +
        `<p class="small dhint">Napiš ${Lg === "es" ? "španělsky" : "anglicky"} – každé slovo 2× správně. <b>${k + 1}/${queue.length}</b></p><div class="dq">${it.pic ? `<span class="dqpic">${it.pic}</span>` : ""}<b class="dqcs">${esc(it.cs)}</b></div><textarea class="tin gin" rows="1" lang="${Lg}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><div class="hrow2"><button class="btn" id="dwok">${ui("ok")}</button><button class="btn ghost hintb" type="button" id="dHint">💡 Nápověda</button></div><p class="hintv" hidden></p><p class="amsg"></p>`;
      root._bind && root._bind();
      const inp = root.querySelector(".gin"),
        msg = root.querySelector(".amsg");
      let tries = 0,
        hn = 0;
      root.querySelector("#dHint").onclick = () => {
        hn++;
        const a = String(it.w[0]),
          n = Math.max(1, Math.ceil(a.length / 3)),
          hv = root.querySelector(".hintv");
        hv.hidden = false;
        hv.innerHTML = `<b>${esc(hn >= 2 ? a : a.slice(0, n) + "…")}</b><small>tohle slovo přijde ještě jednou bez nápovědy</small>`;
        inp.focus({ preventScroll: true });
      };
      const sub = () => {
        const r = check(inp.value, it.w, true);
        if (r.s === "empty") return;
        if (r.s === "ok" || r.s === "accent") {
          expSee(it);
          okFlash();
          A.say(it.say || it.w[0]);
          inp.readOnly = true;
          if (hn) queue.push(it);
          setTimeout(() => {
            k++;
            if (k >= queue.length) {
              save();
              return onDone();
            }
            paint();
          }, 500);
        } else {
          tries++;
          SND.play("wrong");
          inp.classList.remove("shake");
          void inp.offsetWidth;
          inp.classList.add("shake");
          msg.innerHTML =
            tries >= 2
              ? `Správně: <b>${esc(it.w[0])}</b> – napiš to a pokračuj.`
              : "Zkus to znovu.";
        }
      };
      root.querySelector("#dwok").onclick = sub;
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          sub();
        }
      });
      setTimeout(() => inp.focus({ preventScroll: true }), 60);
    };
    paint();
  }
  function needLearn() {
    const c = C();
    if (c.lv > LV.length) return false;
    const k = c.lv + c.part,
      nw = LV[c.lv - 1][c.part];
    c.learned = c.learned || {};
    return !c.learned[k];
  } // Z-83: učení (1/3 Uč se, 2/3 Spoj) se nepřeskakuje jen proto, že slova mají body z dev režimu nebo z jiné části hry
  function renderLearn() {
    const c = C(),
      Lg = L(),
      SR = SRC(),
      lv = SR.lv,
      nw = lv.w,
      isW = nw[0].t !== "s",
      k = SR.key;
    const S3 = isW
        ? [
            ["🃏", "Kartičky"],
            ["👂", "Poznej"],
            ["🔀", "Spoj"],
            ["↔️", "Doplň"],
            ["✏️", "Napiš"],
          ]
        : [
            ["📖", "Uč se"],
            ["🔀", "Spoj"],
            ["🧩", "Slož"],
            ["✏️", "Napiš"],
          ],
      step = LS.learn;
    const bar = `<div class="stepbar"><div class="segs">${S3.map((_, i) => `<i class="${i < step - 1 ? "ok" : i === step - 1 ? "on" : ""}"></i>`).join("")}</div><span><b>${step}/${S3.length}</b> ${S3[step - 1][0]} ${S3[step - 1][1]}</span></div>`;
    const head = `<div class="thead"><button class="ib" id="lBack" aria-label="Mapa">←</button><div class="tt"><b>${esc(lv.t[Lg])}</b><small>${isW ? "nová slova" : "nové věty"}</small></div>${gData(lv) ? `<button class="ib gbulb" data-act="gram" aria-label="Jak se to tvoří">💡</button>` : ""}${helpBtn}</div>`;
    const done = () => {
      c.learned = c.learned || {};
      c.learned[k] = 1;
      save();
      LS.learn = 0;
      render();
    };
    body()._bind = () => {
      const b = $("#lBack");
      if (b)
        b.onclick = () => {
          view = LS && LS.src ? LS.src.back : "map";
          LS = null;
          render();
        };
    };
    if (step === 1 && !LS.tipOk && gData(lv)) {
      return gramCard(body(), lv, {
        practice: true,
        top: head + bar,
        onDone: () => {
          LS.tipOk = 1;
          render();
          window.scrollTo({ top: 0 });
        },
      });
    }
    if (isW && !(step === 1 && lv.tip && lv.tip[Lg] && !LS.tipOk) && step !== 3) {
      const items = nw.map(dItemLV),
        top = head + bar;
      if (step === 1)
        return drillCards(body(), top, items, () => {
          LS.learn = 2;
          render();
        });
      if (step === 2)
        return drillRecog(body(), top, items, LS.src ? [] : dOlderLV(c.lv), () => {
          LS.learn = 3;
          render();
        });
      if (step === 4) return drillTwoSide(body(), top, items, done);
    }
    if (step === 3 && !isW) {
      // skládání vět z dlaždic
      const q = LS.cq || (LS.cq = { i: 0, order: shuffle(nw.map((_, i) => i)) });
      const it = nw[q.order[q.i]],
        full = tx(it, Lg)[0],
        toks = full
          .replace(/[¿¡?.!,]/g, "")
          .split(/\s+/)
          .filter(Boolean);
      if (!q.pool || q.for !== q.i) {
        q.for = q.i;
        q.pool = shuffle(toks.map((t, j) => ({ t, j })));
        q.built = [];
      }
      const paint = () => {
        body().innerHTML =
          head +
          bar +
          `<p class="small" style="margin:0 4px 8px">Slož větu z dlaždic ve správném pořadí. <b>${q.i + 1}/${nw.length}</b></p>
   <div class="ccard cmp"><div class="cmpcz">${esc(tx(it, "cs"))}</div><div class="cmpline">${q.built.map((b, j) => `<button class="dchip on" data-b="${j}">${esc(b.t)}</button>`).join("") || `<span class="small">Klepni na slova dole…</span>`}</div></div>
   <div class="dtray cmptray">${q.pool
     .filter((x) => !q.built.includes(x))
     .map((x) => `<button class="dchip" data-p="${x.j}">${esc(x.t)}</button>`)
     .join("")}</div>
   <div style="text-align:center;margin-top:8px"><button class="btn ghost sm" id="cRes2">↺ ${bi({ en: "Again", es: "Otra vez", cs: "Znovu" })}</button></div>`;
        $("#lBack").onclick = () => {
          view = LS && LS.src ? LS.src.back : "map";
          LS = null;
          render();
        };
        $("#cRes2").onclick = () => {
          q.built = [];
          paint();
        };
        body()
          .querySelectorAll("[data-p]")
          .forEach(
            (b) =>
              (b.onclick = () => {
                q.built.push(q.pool.find((x) => x.j === +b.dataset.p));
                if (q.built.length === toks.length) {
                  const ok =
                    q.built.map((x) => x.t.toLowerCase()).join(" ") ===
                    toks.map((t) => t.toLowerCase()).join(" ");
                  if (ok) {
                    okFlash();
                    A.say(full);
                    paint();
                    setTimeout(() => {
                      q.i++;
                      if (q.i >= nw.length) {
                        LS.cq = null;
                        done();
                      } else render();
                    }, 700);
                    return;
                  }
                  paint();
                  const ln = body().querySelector(".cmpline");
                  ln.classList.add("bad");
                  setTimeout(() => {
                    q.built = [];
                    paint();
                  }, 650);
                  return;
                }
                paint();
              }),
          );
        body()
          .querySelectorAll("[data-b]")
          .forEach(
            (b) =>
              (b.onclick = () => {
                q.built.splice(+b.dataset.b, 1);
                paint();
              }),
          );
      };
      return paint();
    }
    if (step === 1 && !LS.tipOk && gData(lv)) {
      return gramCard(body(), lv, {
        practice: true,
        top: head + bar,
        onDone: () => {
          LS.tipOk = 1;
          render();
          window.scrollTo({ top: 0 });
        },
      });
    }
    if (step === 1 && lv.tip && lv.tip[Lg] && !LS.tipOk) {
      const sen = lv.tip[Lg].split(/(?<=[.!?])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ])/)
        .map((x) => x.trim())
        .filter(Boolean);
      const fmtT = (t) =>
        esc(t).replace(
          /([A-Za-z¿¡][A-Za-z'’¿¡ñáéíóú]*(?:\s+(?:\/\s+)?[A-Za-z'’ñáéíóú?!]+)*[?!.]?)(?=\s*\()/g,
          "<b>$1</b>",
        );
      body().innerHTML =
        head +
        bar +
        `<div class="tipbig"><div class="tiph"><span>💡</span><div><b>Jak se to tvoří</b><small>Přečti si to, v levelu to budeš potřebovat.</small></div></div><ul>${sen.map((x) => `<li>${fmtT(x)}</li>`).join("")}</ul><label class="tipok"><input type="checkbox" id="tipchk"> Přečetl${P().g === "f" ? "a" : ""} jsem si to a rozumím</label><button class="btn wide" id="tipgo" disabled>${bi({ en: "Next →", es: "Siguiente →", cs: "Dál →" })}</button></div>`;
      $("#lBack").onclick = () => {
        view = LS && LS.src ? LS.src.back : "map";
        LS = null;
        render();
      };
      $("#tipchk").onchange = (e) => {
        $("#tipgo").disabled = !e.target.checked;
      };
      $("#tipgo").onclick = () => {
        LS.tipOk = 1;
        render();
        window.scrollTo({ top: 0 });
      };
      return;
    }
    if (step === 1) {
      body().innerHTML =
        head +
        bar +
        (lv.tip && lv.tip[Lg]
          ? `<details class="tipc"><summary><b>💡 Jak na to</b> <small>(znovu přečíst)</small></summary><p>${esc(lv.tip[Lg])}</p></details>`
          : "") +
        `<div class="lrn">${nw
          .map(
            (it) =>
              `<div class="lcard">${isW ? `<div class="cpic">${pic(it.pic, tx(it, "en")[0], it.t === "w" ? tx(it, "cs") : "")}</div>` : ""}<div class="lt"><span class="lcz">${esc(tx(it, "cs"))}</span><span class="lfo">${tx(
                it,
                Lg,
              )
                .slice(0, 3)
                .map((v) => `<span>${esc(v)}</span>`)
                .join(
                  "",
                )}</span></div><button class="say" data-say="${esc(tx(it, Lg)[0])}" aria-label="Přehrát">${A.SPK}</button></div>`,
          )
          .join("")}</div>
  <button class="btn wide" id="lnext" style="margin-top:12px">${bi({ en: "Next: match →", es: "Siguiente: unir →", cs: "Dál → spojování" })}</button>`;
      body()
        .querySelectorAll("[data-say]")
        .forEach((b) => (b.onclick = () => A.say(b.dataset.say)));
      $("#lnext").onclick = () => {
        LS.learn = 2;
        render();
      };
    } else {
      const solved = LS.solved || (LS.solved = new Set()),
        order = LS.order || (LS.order = shuffle(nw.map((_, i) => i)));
      let sel = null;
      const paint = () => {
        body().innerHTML =
          head +
          bar +
          `<p class="small" style="margin:0 4px 8px">Přetáhni ${Lg === "es" ? "španělský" : "anglický"} překlad na české ${isW ? "slovo" : "větu"} (nebo klepni na překlad a pak na ${isW ? "slovo" : "větu"}).</p>
   <div class="dlist">${nw.map((it, i) => `<div class="drow drop${solved.has(i) ? " ok" : ""}" data-i="${i}">${isW ? `<div class="cpic sm">${pic(it.pic, it.t === "w" ? tx(it, "en")[0] : "", it.t === "w" ? tx(it, "cs") : "")}</div>` : ""}<span class="cz">${esc(tx(it, "cs"))}</span><span class="slot">${solved.has(i) ? esc(tx(it, Lg)[0]) : ""}</span></div>`).join("")}</div>
   ${solved.size < nw.length ? `<p class="dhrow"><button class="hintb3" type="button" id="lHint">💡 Nápověda</button></p>` : ""}   <div class="dtray">${
     order
       .filter((i) => !solved.has(i))
       .map(
         (i) =>
           `<button class="dchip${sel === i ? " sel" : ""}" data-i="${i}">${esc(tx(nw[i], Lg)[0])}</button>`,
       )
       .join("") ||
     `<button class="btn" id="lgo">${isW ? "✏️ " + bi({ en: "Now write it", es: "Ahora escríbelo", cs: "Teď to napiš" }) : "🧩 " + bi({ en: "Now build the sentences", es: "Ahora forma las frases", cs: "Teď slož věty" })}</button>`
   }</div>`;
        bindL();
        {
          const hb = body().querySelector("#lHint");
          if (hb)
            hb.onclick = () => {
              if (sel == null) sel = order.find((i) => !solved.has(i));
              paint();
              const r = body().querySelector(`.drop[data-i="${sel}"]`);
              if (r) {
                r.classList.add("hint");
                r.scrollIntoView({ block: "center", behavior: "smooth" });
              }
            };
        }
      };
      const tryDrop = (i, row) => {
        if (!row || row.classList.contains("ok")) return false;
        const j = +row.dataset.i;
        if (i === j || tx(nw[i], Lg)[0] === tx(nw[j], Lg)[0]) {
          solved.add(j);
          expSee(nw[j]);
          if (i !== j) {
            const oi = LS.order.indexOf(i),
              oj = LS.order.indexOf(j);
            LS.order[oi] = j;
            LS.order[oj] = i;
          }
          sel = null;
          okFlash();
          A.say(tx(nw[j], Lg)[0]);
          paint();
          return true;
        }
        row.classList.add("bad");
        setTimeout(() => row.classList.remove("bad"), 400);
        sel = null;
        return false;
      };
      const bindL = () => {
        const el = body();
        $("#lBack").onclick = () => {
          view = LS && LS.src ? LS.src.back : "map";
          LS = null;
          render();
        };
        const g = $("#lgo");
        if (g)
          g.onclick = isW
            ? () => {
                LS.learn = 4;
                render();
              }
            : () => {
                LS.learn = 3;
                render();
              };
        el.querySelectorAll(".drop").forEach(
          (r) =>
            (r.onclick = () => {
              if (sel != null && !tryDrop(sel, r)) paint();
            }),
        );
        el.querySelectorAll(".dchip").forEach((ch) => {
          const i = +ch.dataset.i;
          let gh = null,
            sx = null,
            moved = false;
          ch.addEventListener("pointerdown", (e) => {
            sx = e.clientX;
            sy0 = e.clientY;
            moved = false;
            ch.setPointerCapture(e.pointerId);
          });
          ch.addEventListener("pointermove", (e) => {
            if (sx == null) return;
            if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy0) < 8) return;
            if (!moved) {
              moved = true;
              gh = ch.cloneNode(true);
              gh.classList.add("ghostchip");
              document.body.appendChild(gh);
            }
            gh.style.left = e.clientX + "px";
            gh.style.top = e.clientY + "px";
            el.querySelectorAll(".drop.hov").forEach((x) => x.classList.remove("hov"));
            gh.style.display = "none";
            const r = document.elementFromPoint(e.clientX, e.clientY);
            gh.style.display = "";
            const row = r && r.closest(".drop");
            if (row) row.classList.add("hov");
          });
          ch.addEventListener("pointerup", (e) => {
            sx = null;
            if (!moved) {
              sel = sel === i ? null : i;
              paint();
              return;
            }
            gh.style.display = "none";
            const r = document.elementFromPoint(e.clientX, e.clientY);
            gh.remove();
            if (!tryDrop(i, r && r.closest(".drop"))) paint();
          });
        });
      };
      let sy0 = 0;
      paint();
      return;
    }
    $("#lBack").onclick = () => {
      view = LS && LS.src ? LS.src.back : "map";
      LS = null;
      render();
    };
  }
  function startLesson(practice) {
    const c = C();
    if (!practice && (pending() || c.lv > LV.length || testPending())) return;
    if (!practice) {
      const ch = needChWords();
      if (ch) return chWordsRun(ch);
    }
    clearTimeout(nextT);
    LS = {
      practice,
      lang: L(),
      items: roundItems(practice),
      learn: !practice && needLearn() ? 1 : 0,
    };
    view = "lesson";
    render();
    window.scrollTo({ top: 0 });
    firstHelp();
  }
  function renderLesson() {
    const c = C(),
      Lg = L(),
      lv = SRC().lv;
    const head = LS.practice
      ? ui("practice")
      : `${ui("level")} ${c.lv} · ${ui(c.part === "w" ? "words" : "sents")}`;
    body().innerHTML = `<div class="thead"><button class="ib" id="lBack" aria-label="Mapa">←</button><div class="tt"><b>${LS.practice ? esc(Lg === "es" ? "Práctica" : "Practice") : esc(lv.t[Lg])}</b><small>${LS.practice ? "procvičování" : `${esc(lv.t.cs)} · ${lv.w[0].t === "w" ? "slova" : "věty"}`}</small></div>${!LS.practice && gData(lv) ? `<button class="ib gbulb" data-act="gram" aria-label="Jak se to tvoří">💡</button>` : ""}${helpBtn}</div>${LS.practice ? "" : ((n) => `<div class="stepbar"><div class="segs">${"<i class='ok'></i>".repeat(n - 1)}<i class="on"></i></div><span><b>${n}/${n}</b> ✏️ Napiš</span></div>`)(lv.w[0].t === "w" ? 5 : 4)}<div id="lList"></div><p class="help">Podrž český text pro nápovědu (bez odměny) · Enter = zkontrolovat</p>`;
    $("#lBack").onclick = () => {
      clearTimeout(nextT);
      view = LS && LS.src ? LS.src.back : "map";
      LS = null;
      render();
    };
    const list = $("#lList"),
      cards = [];
    LS.items.forEach((it) => {
      if (!LS.practice) expSee(it);
      const isNew = !LS.practice && (LS.src ? lv.w.includes(it) : it.lv === c.lv),
        ans = tx(it, Lg),
        rew = RW[it.t],
        el = document.createElement("div"),
        s0 = st(it.id);
      el.className = "card cc";
      el.innerHTML = `<div class="crow"><div class="cpic">${pic(it.pic, it.t === "w" ? tx(it, "en")[0] : "", it.t === "w" ? tx(it, "cs") : "")}</div><div class="cs">${esc(tx(it, "cs"))}</div>${HOLDL}</div><div class="meta"><span class="dots">${[...Array(NEED).keys()].map((k) => `<i class="${k < s0.c ? "on" : ""}"></i>`).join("")}</span>${isNew ? `<span class="tag new">${ui("new")}</span>` : ""}${L() === "es" && s0.c >= 2 ? `<span class="tag st">přesně s diakritikou</span>` : ""}${ans.length > 1 ? `<span class="tag">${ans.length} ${ans.length >= 5 ? "variant" : "varianty"}</span>` : ""}</div>
  <div class="field"><textarea rows="1" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"></textarea><div class="reveal">${revHTML(ans)}</div><button class="say" aria-label="Play">${A.SPK}</button></div><div class="msg"></div><div class="mini"></div><div class="info">${it.n && it.n[Lg] ? `<span class="dnote">💡 ${esc(it.n[Lg])}</span>` : ""}</div>`;
      list.appendChild(el);
      const inp = el.querySelector("textarea"),
        cs = el.querySelector(".crow"),
        stt = { done: false, peek: false, wrong: false };
      cards.push({ el, inp, stt });
      holdHint(
        cs,
        cs,
        () => revHTML(ans),
        () => {
          stt.peek = true;
          el.classList.add("peeked");
        },
        () => !stt.done,
      );
      el.querySelector(".meta").insertAdjacentHTML(
        "beforeend",
        `<button class="hintb2" type="button" aria-label="Nápověda">💡 Nápověda</button>`,
      );
      el.querySelector(".hintb2").onclick = () => {
        if (stt.done) return;
        stt.peek = true;
        el.classList.add("peeked");
        hintShow(
          cs,
          revHTML(ans) + `<small class="hs">s nápovědou se kolo nepočítá – zopakuješ ho</small>`,
        );
        hintHide(3000);
      };
      const fit = () => {
        inp.style.height = "auto";
        inp.style.height = inp.scrollHeight + "px";
      };
      const win = (r) => {
        okFlash();
        stt.done = true;
        inp.readOnly = true;
        el.classList.remove("bad");
        el.classList.add("ok");
        if (it.t === "w" && !stt.peek)
          SR.res(tx(it, "cs"), ans, !stt.wrong, /^[\x00-\x7f]*$/.test(it.pic || "") ? "" : it.pic);
        const s = st(it.id);
        if (!stt.peek) {
          s.c++;
          const v = pay(rew, LS.practice ? "practice" : SRC().rk);
          if (wallet()) fly(el, `+${fmt(v)} 🪙`);
          $("#cRes").innerHTML = resHTML();
        }
        save();
        el.querySelector(".dots").innerHTML = [...Array(NEED).keys()]
          .map((k) => `<i class="${k < s.c ? "on" : ""}"></i>`)
          .join("");
        const n = it.n && it.n[Lg];
        el.querySelector(".info").innerHTML =
          (r.s === "accent" ? `<div class="warn">Pozor na diakritiku: ${esc(r.a)}</div>` : "") +
          (ans.length > 1
            ? `<div class="vars">Dá se říct i: ${ans.map((v) => `<b>${esc(v)}</b>`).join(" / ")}</div>`
            : "") +
          (n ? `<div>💡 ${esc(n)}</div>` : "");
        el.querySelector(".mini").innerHTML =
          `<span class="mcs">${esc(tx(it, "cs"))}</span><span class="man">${esc(r.a)}</span><button class="say" aria-label="Play">${A.SPK}</button>`;
        el.querySelector(".mini").onclick = (e) => {
          if (e.target.closest(".say")) A.say(r.a);
          else el.classList.toggle("open");
        };
        const next = cards.find((x) => !x.stt.done);
        if (next && document.activeElement === inp) next.inp.focus({ preventScroll: true });
        setTimeout(() => {
          el.classList.add("compact");
          if (next) next.inp.scrollIntoView({ block: "center", behavior: "smooth" });
        }, 600);
        if (cards.every((x) => x.stt.done)) nextT = setTimeout(roundDone, 900);
      };
      const strict = () => L() === "es" && st(it.id).c >= 1,
        sq = () => st(it.id).c >= 1,
        msg = el.querySelector(".msg");
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/\s*\n\s*/g, " ");
        fit();
        if (stt.done) return;
        el.classList.remove("bad");
        msg.textContent = "";
        msg.classList.remove("strict");
        const r = check(inp.value, ans, it.t === "w", sq());
        if (r.s === "ok" || (r.s === "accent" && !strict())) win(r);
      });
      const judge = () => {
        if (stt.done) return;
        const r = check(inp.value, ans, it.t === "w", sq());
        if (r.s === "empty") return;
        const sa = r.s === "accent" && strict();
        if (r.s === "ok" || (r.s === "accent" && !sa)) return win(r);
        el.classList.remove("bad");
        void el.offsetWidth;
        el.classList.add("bad");
        msg.classList.toggle("strict", sa);
        if (r.s === "noq") msg.textContent = "Chybí otazník.";
        if (sa)
          msg.innerHTML = `Oprav diakritiku: ${[...r.a].map((ch) => (noAcc(ch) !== ch ? `<u>${esc(ch)}</u>` : esc(ch))).join("")}`;
        if (!stt.wrong) {
          stt.wrong = true;
          st(it.id).w++;
          save();
        }
      };
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          judge();
        }
      });
      inp.addEventListener("blur", judge);
      el.querySelector(".say").onclick = () => A.say(ans[0]);
    });
  }
  function roundDone() {
    if (!LS) return;
    const c = C();
    if (LS.practice) {
      A.toast(L() === "es" ? "Otra ronda" : "Next round");
      return startLesson(true);
    }
    if (LS.src) {
      const sr = LS.src;
      if (!sr.lv.w.every((i) => st(i.id).c >= NEED)) {
        A.toast(L() === "es" ? "Otra ronda" : "Next round");
        return startBLesson(sr, false);
      }
      return sr.done();
    }
    const nw = LV[c.lv - 1][c.part];
    if (!nw.every((i) => st(i.id).c >= NEED)) {
      A.toast(L() === "es" ? "Otra ronda" : "Next round");
      return startLesson(false);
    }
    if (c.part === "w" && LV[c.lv - 1].s.length) {
      c.part = "s";
      save();
      return info(
        `${ui("words")}: ${ui("done")}`,
        bi({
          en: "Now: sentences with the same words.",
          es: "Ahora: frases con las mismas palabras.",
          cs: "Teď věty se stejnými slovy.",
        }),
        "next",
        () => startLesson(false),
      );
    }
    levelDone();
  }
  // ── test kapitoly ──
  let TS = null;
  const TCFG = (ch) =>
    ch >= NCH
      ? { n: 30, choice: 6, pass: 0.8, old: 0.6 }
      : ch <= 3
        ? { n: 10, choice: 6, pass: 0.7, old: 0.2 }
        : ch <= 7
          ? { n: 15, choice: 5, pass: 0.8, old: 0.3 }
          : { n: 20, choice: 5, pass: 0.8, old: 0.4 };
  const notSame = (x) => {
    const f = (t) => A.noAcc(A.norm(String(t)).t).replace(/^(the|a|an|el|la|los|las) /, "");
    return !(x[L()] || []).some((v) => f(v) === f(x.cs));
  };
  function testCount(ch) {
    const g = TCFG(ch),
      cur = LV.filter((l) => l.ch === ch)
        .flatMap((l) => l.w)
        .filter(notSame),
      old = LV.filter((l) => l.ch < ch)
        .flatMap((l) => l.w)
        .filter(notSame),
      nOld = old.length ? Math.round(g.n * g.old) : 0;
    return Math.min(cur.length, g.n - nOld) + Math.min(old.length, nOld);
  }
  function testInfo() {
    const ch = testPending();
    if (!ch) return;
    const g = TCFG(ch);
    if (bTodo().length)
      return openModal(
        `<h2>🔒 ${bi({ en: `Chapter ${ch} test`, es: `Examen del capítulo ${ch}`, cs: `Test kapitoly ${ch}` })}</h2><p>Než půjdeš na test, dokonči otevřené levely v budovách. Procvičíš v nich slovíčka, která budeš v další kapitole potřebovat.</p><div class="tdchips">${todoChips()}</div><button class="btn ghost wide" data-close style="margin-top:12px">OK</button>`,
        (b) =>
          b
            .querySelectorAll("[data-go]")
            .forEach((x) => x.addEventListener("click", () => closeModal())),
      );
    openModal(
      `<h2>${bi({ en: `Chapter ${ch} test`, es: `Examen del capítulo ${ch}`, cs: `Test kapitoly ${ch}` })}</h2><p>${esc(CHS[ch - 1].t.cs)}: ${((R) => (R && R.ch === ch && R.left.length ? `máš už ${R.ok} z ${R.N} správně, zbývají jen ${R.left.length} – ty, ve kterých se to minule spletlo.` : `${testCount(ch)} otázek, nejdřív výběr, pak psaní. Na postup potřebuješ ${Math.round(g.pass * 100)} %.`))(C().tret)}</p><p class="small">V testu není nápověda a každá odpověď se píše jen jednou, rovnou přesně${L() === "es" ? " (i s diakritikou)" : ""}. Když to nevyjde, ukážu ti chyby a můžeš to zkusit znovu.</p><button class="btn wide" id="tgo">${bi(C().tret && C().tret.ch === ch ? { en: "Continue", es: "Continuar", cs: "Pokračovat" } : { en: "Start the test", es: "Empezar", cs: "Začít test" })}</button>`,
      (b) =>
        (b.querySelector("#tgo").onclick = () => {
          closeModal();
          startTest();
        }),
    );
  }
  // Z-82 opakovaný pokus: jen položky s chybou, správné zůstávají splněné (c.tret ukládá rozpracovaný test)
  const itemById = (id) => ALL.find((x) => x.id === id);
  function startRetry() {
    const c = C(),
      R = c.tret;
    if (!R) return startTest(true);
    const qs = R.left
      .map((o) => {
        const it = itemById(o.id);
        if (!it) return null;
        const q = { it, mode: o.mode };
        if (q.mode === "c") {
          const pool = ALL.filter(
            (x) => x.t === it.t && x.lv < C().lv && tx(x, L())[0] !== tx(it, L())[0],
          );
          q.opts = shuffle(
            [tx(it, L())[0]].concat(
              shuffle(pool.slice())
                .slice(0, 3)
                .map((x) => tx(x, L())[0]),
            ),
          );
        }
        q.learn = (R.fails[o.id] || 0) >= 2;
        return q;
      })
      .filter(Boolean);
    TS = { ch: R.ch, qs, i: 0, ok: 0, wrong: [], ans: null, retry: { N: R.N, okBefore: R.ok } };
    view = "test";
    render();
    window.scrollTo({ top: 0 });
  }
  function startTest(fresh) {
    const ch = testPending();
    if (!ch) return;
    const g = TCFG(ch);
    const c = C();
    if (!fresh && c.tret && c.tret.ch === ch && c.tret.left && c.tret.left.length)
      return startRetry();
    if (c.tret) {
      delete c.tret;
      save();
    }
    const cur = LV.filter((l) => l.ch === ch)
        .flatMap((l) => l.w)
        .filter(notSame),
      old = LV.filter((l) => l.ch < ch)
        .flatMap((l) => l.w)
        .filter(notSame);
    const nOld = old.length ? Math.round(g.n * g.old) : 0,
      items = shuffle(cur.slice())
        .slice(0, g.n - nOld)
        .concat(shuffle(old.slice()).slice(0, nOld));
    const words = shuffle(items.filter((i) => i.t !== "s")),
      sents = shuffle(items.filter((i) => i.t === "s"));
    const ordered = words.concat(sents),
      qs = ordered.map((it, k) => ({ it, mode: k < g.choice ? "c" : "t" }));
    qs.forEach((q) => {
      if (q.mode === "c") {
        const pool = ALL.filter(
          (x) => x.t === q.it.t && x.lv < C().lv && tx(x, L())[0] !== tx(q.it, L())[0],
        );
        q.opts = shuffle(
          [tx(q.it, L())[0]].concat(
            shuffle(pool.slice())
              .slice(0, 3)
              .map((x) => tx(x, L())[0]),
          ),
        );
      }
    });
    TS = { ch, qs, i: 0, ok: 0, wrong: [], ans: null };
    view = "test";
    render();
    window.scrollTo({ top: 0 });
  }
  function renderTest() {
    const q = TS.qs[TS.i],
      Lg = L(),
      it = q.it,
      N = TS.qs.length,
      ans = tx(it, Lg);
    const head = `<div class="thead"><button class="ib" id="tBack" aria-label="Mapa">←</button><div class="tt"><b>${bi({ en: `Test ${TS.ch}`, es: `Examen ${TS.ch}`, cs: `Test ${TS.ch}` })}</b><small>${esc(CHS[TS.ch - 1].t.cs)}</small></div></div>
 <div class="stepbar"><div class="tprog"><i style="width:${(TS.i / N) * 100}%"></i></div><span>${TS.retry ? `Zbývají <b>${N - TS.i}</b> z ${TS.retry.N}` : `<b>${TS.i + 1}/${N}</b> ✓ ${TS.ok}`}</span></div>`;
    // Z-82 po 2. neúspěchu u stejné položky nejdřív kartička (učení), pak otázka
    if (q.learn && !q.seen) {
      body().innerHTML =
        head +
        `<div class="ccard tq tlearn"><p class="small">Tohle slovo ti zatím nejde – podívej se na něj ještě jednou.</p><div class="tlc">${it.pic ? `<span class="cpic">${pic(it.pic, tx(it, "en")[0], tx(it, "cs"))}</span>` : ""}<b class="tlw">${esc(ans[0])}</b><span>${esc(tx(it, "cs"))}</span><button class="say" id="tsay" aria-label="Přehrát">${A.SPK}</button></div><button class="btn wide" id="tlgo">${bi({ en: "Got it – ask me", es: "Entendido – pregúntame", cs: "Rozumím – zeptej se mě" })}</button></div>`;
      $("#tBack").onclick = () => {
        view = "map";
        TS = null;
        render();
      };
      $("#tsay").onclick = () => A.say(ans[0]);
      A.say(ans[0]);
      $("#tlgo").onclick = () => {
        q.seen = 1;
        render();
      };
      return;
    }
    const fb = TS.ans
      ? `<div class="tfb ${TS.ans.ok ? "ok" : "no"}">${TS.ans.ok ? "✓ Správně" : `✗ Správně je: <b>${esc(ans[0])}</b>`}</div>${TS.ans.ok ? "" : `<button class="btn wide" id="tnext" style="margin-top:10px">${bi({ en: "Next →", es: "Siguiente →", cs: "Dál →" })}</button>`}`
      : "";
    let main;
    if (q.mode === "c")
      main = `<p class="small">${bi({ en: "Choose the translation.", es: "Elige la traducción.", cs: "Vyber překlad." })}</p><div class="topts">${q.opts.map((o, k) => `<button class="topt${TS.ans ? (o === ans[0] ? " ok" : TS.ans.pick === k ? " no" : "") : ""}" data-o="${k}" ${TS.ans ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
    else
      main = `<p class="small">${bi({ en: "Write it.", es: "Escríbelo.", cs: "Napiš překlad." })} <span class="tag st">${Lg === "es" ? "přesně, s diakritikou" : "přesně"}</span></p><textarea class="tin tta" rows="1" autocomplete="off" autocapitalize="off" spellcheck="false" ${TS.ans ? "readonly" : ""}>${TS.ans ? esc(TS.ans.val) : ""}</textarea>${TS.ans ? "" : `<button class="btn wide" id="tok" style="margin-top:8px">${bi({ en: "Check", es: "Comprobar", cs: "Zkontrolovat" })}</button>`}`;
    body().innerHTML =
      head +
      `<div class="ccard tq"><div class="tqcz">${it.t === "w" && it.pic ? `<span class="cpic sm">${pic(it.pic, tx(it, "en")[0], it.t === "w" ? tx(it, "cs") : "")}</span>` : ""}<b>${esc(tx(it, "cs"))}</b></div>${main}${fb}</div>`;
    $("#tBack").onclick = () => {
      view = "map";
      TS = null;
      render();
    };
    const next = () => {
      TS.i++;
      TS.ans = null;
      if (TS.i >= N) return testFinish();
      render();
    };
    const answer = (ok, extra) => {
      if (TS.ans) return;
      TS.ans = Object.assign({ ok }, extra);
      if (ok) {
        TS.ok++;
        okFlash();
        A.say(ans[0]);
      } else TS.wrong.push({ it, val: extra.val != null ? extra.val : q.opts[extra.pick] });
      render();
      if (ok) setTimeout(next, 750);
    };
    if (TS.ans && !TS.ans.ok) $("#tnext").onclick = next;
    if (q.mode === "c" && !TS.ans)
      body()
        .querySelectorAll("[data-o]")
        .forEach(
          (b) =>
            (b.onclick = () => {
              const k = +b.dataset.o;
              answer(q.opts[k] === ans[0], { pick: k });
            }),
        );
    if (q.mode === "t" && !TS.ans) {
      const inp = body().querySelector(".tta");
      const strict = (v) => check(v, ans, it.t === "w", true).s === "ok";
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/\s*\n\s*/g, " ");
        if (strict(inp.value)) answer(true, { val: inp.value });
      });
      const sub = () => {
        if (!inp.value.trim()) return;
        answer(strict(inp.value), { val: inp.value });
      };
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          sub();
        }
      });
      $("#tok").onclick = sub;
      setTimeout(() => inp.focus({ preventScroll: true }), 60);
    }
  }
  function testFinish() {
    const g = TCFG(TS.ch),
      c = C(),
      N0 = TS.retry ? TS.retry.N : TS.qs.length,
      okAll = (TS.retry ? TS.retry.okBefore : 0) + TS.ok,
      sc = okAll / N0,
      pct = Math.round(sc * 100);
    if (sc >= g.pass) {
      delete c.tret;
      if (TS.ch === 1 && c.onb && c.onb < 3 && !tDone("body", 0)) {
        c.onb = 2;
        c.t1pct = pct;
        TS = null;
        view = "map";
        save();
        render();
        return setTimeout(meIntro, 300);
      }
      save();
      return chapterDone(TS.ch, pct);
    }
    {
      const R = c.tret && TS.retry ? c.tret : { ch: TS.ch, N: N0, fails: {} };
      R.ok = okAll;
      R.left = TS.qs
        .filter((q) => TS.wrong.some((w) => w.it === q.it))
        .map((q) => ({ id: q.it.id, mode: q.mode }));
      R.left.forEach((o) => (R.fails[o.id] = (R.fails[o.id] || 0) + 1));
      c.tret = R;
      save();
    }
    const left = c.tret.left.length;
    body().innerHTML = `<div class="thead"><button class="ib" id="tBack" aria-label="Mapa">←</button><div class="tt"><b>${pct} %</b><small>na postup je potřeba ${Math.round(g.pass * 100)} %</small></div></div>
 <div class="ccard"><div><b>Už máš ${okAll} z ${N0} – skoro tam!</b><span>Správné odpovědi ti zůstávají. Příště dostaneš jen ${left === 1 ? "to jedno slovo" : `těch ${left}`}, ${left === 1 ? "ve kterém" : "ve kterých"} se to spletlo. Podívej se na ně:</span></div></div>
 <div class="dlist" style="margin-top:8px">${TS.wrong.map((w) => `<div class="drow"><span class="cz">${esc(tx(w.it, "cs"))}</span><span class="en" style="flex:1;text-align:right"><s style="opacity:.55">${esc(w.val || "")}</s><br>${esc(tx(w.it, L())[0])}</span></div>`).join("")}</div>
 <div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" id="tMap" style="flex:1">← ${bi({ en: "Map", es: "Mapa", cs: "Mapa" })}</button><button class="btn" id="tAgain" style="flex:1">${bi({ en: `Try again (${left})`, es: `Intentar otra vez (${left})`, cs: `Zkusit ${left === 1 ? "to jedno" : `těch ${left}`}` })}</button></div>`;
    $("#tBack").onclick = $("#tMap").onclick = () => {
      view = "map";
      TS = null;
      render();
    };
    $("#tAgain").onclick = () => {
      TS = null;
      startRetry();
    };
  }
  const UNLOCK = {
    1: {
      en: "Your reward: a pet!",
      es: "Tu premio: ¡una mascota!",
      cs: "Odměna: mazlíček! Vyber si psa, nebo kočku.",
    },
    2: {
      en: "The zoo and the market are open!",
      es: "¡El zoo y el mercado abren!",
      cs: "Otevírá se zoo a trh! Přetáhni je na mapu.",
    },
    3: {
      en: "The market needs goods – build a farm!",
      es: "El mercado necesita productos: ¡construye una granja!",
      cs: "Trh potřebuje zboží – postav farmu!",
    },
    4: {
      en: "New levels in your buildings!",
      es: "¡Nuevos niveles en tus edificios!",
      cs: "V budovách přibyly nové levely!",
    },
    5: {
      en: "The shop is open! Clothes and furniture.",
      es: "¡La tienda abre! Ropa y muebles.",
      cs: "Otevírá se obchod! Oblečení a nábytek.",
    },
    10: { en: "You finished A1!", es: "¡Terminaste el A1!", cs: "Dokončil(a) jsi úroveň A1!" },
  };
  // Z-94 konfety přes celou obrazovku (kapitola)
  function burst() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = document.createElement("div");
    d.className = "gconf burst";
    d.innerHTML = Array.from({ length: 60 }, (_, k) => {
      const a = Math.random() * Math.PI * 2,
        r = 120 + Math.random() * 260;
      return `<i class="cf" style="--x:${(Math.cos(a) * r) | 0}px;--y:${(Math.sin(a) * r - 60) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg;background:${["#F2D675", "#F59E0B", "#4cc26a", "#2E6B4F", "#ff5c8a"][k % 5]};animation-delay:${(Math.random() * 0.25).toFixed(2)}s"></i>`;
    }).join("");
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
  function chapterDone(ch, pct) {
    SND.play("level");
    burst();
    const c = C();
    c.ch = Math.max(c.ch || 0, ch);
    if (ch === 1) c.unfog = true;
    const v = pay(10, "T" + ch);
    c.walkPend = 1;
    save();
    TS = null;
    view = "map";
    render();
    window.scrollTo({ top: 0 });
    party(
      bi({ en: `CHAPTER ${ch}`, es: `CAPÍTULO ${ch}`, cs: `KAPITOLA ${ch}` }),
      `✓ ${pct} % · +${fmt(v)} 🪙${WAIT}`,
      bi(
        UNLOCK[ch] || {
          en: "Main level up!",
          es: "¡Subes de nivel!",
          cs: "Hlavní level o jeden výš!",
        },
      ),
      A.CRIT[ch % A.CRIT.length],
      3200,
    ).then(() => {
      if (ch === 6 && !c.nocsInfo) {
        c.nocsInfo = 1;
        save();
        return openModal(
          `<h2>🎉 Umíš už dost!</h2><p>Od teď jsou tlačítka a nápisy ve hře jen ${L() === "es" ? "španělsky" : "anglicky"}, bez českého překladu pod nimi. Slova jako Next, Start nebo Back už znáš. Když si nebudeš jistý, podrž text nebo klepni na ?.</p><button class="btn wide" id="ncok">OK</button>`,
          (b) =>
            (b.querySelector("#ncok").onclick = () => {
              closeModal();
              storyModal(c.lv);
            }),
        );
      }
      if (view !== "map") return;
      const pend = pending();
      if (pend === "avatar") return chooseAvatar();
      if (pend === "pet") return adopt();
      if (pendingPick()) return render();
      storyModal(c.lv);
    });
  }
  function levelDone() {
    const c = C(),
      n = c.lv,
      lv = LV[n - 1];
    c.lv++;
    c.part = "w";
    earn(BONUS, "main");
    c.walkPend = 1;
    SND.play("level", 0.45, { fade: 2 });
    dailyMark("lesson");
    save();
    view = "map";
    LS = null;
    render();
    window.scrollTo({ top: 0 });
    const last = n === CHEND[lv.ch - 1];
    const sub = last
      ? bi({
          en: "Chapter finished! Now the chapter test.",
          es: "¡Capítulo terminado! Ahora el examen.",
          cs: "Kapitola hotová! Teď test kapitoly.",
        })
      : bi({ en: `Next: ${LV[n].t.en}`, es: `Ahora: ${LV[n].t.es}`, cs: `Další: ${LV[n].t.cs}` });
    party(
      `${L() === "es" ? "NIVEL" : "LEVEL"} ${lv.ch}.${lv.li}`,
      `✓ ${esc(lv.t[L()])}`,
      sub,
      A.CRIT[n % A.CRIT.length],
    ).then(() => {
      if (view !== "map") return;
      const pend = pending();
      if (pend === "avatar") return chooseAvatar();
      storyModal(c.lv);
    });
  }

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
      title: bi({ en: "Boy or girl?", es: "¿Niño o niña?", cs: "Chlapec, nebo dívka?" }),
      top: `<div class="petpick"><img src="img/map/boy.webp" alt="boy"><img src="img/map/girl.webp" alt="girl"></div>`,
      cs: "chlapec / dívka",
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
  // Z-96 výběr mazlíčka klepnutím na obrázek (psaní jen jako bonus); okno nejde zavřít bez výběru, jinak čeká dárek 🎁 na mapě
  function adopt() {
    const c = C(),
      Lg = L(),
      W = {
        dog: { en: "dog", es: "el perro", cs: "pes" },
        cat: { en: "cat", es: "el gato", cs: "kočka" },
      };
    const name = (kind) => {
      openModal(
        `<div class="petpick one"><img src="img/cards/${kind}.webp" alt="${kind}"></div><h2>${bi({ en: "What is its name?", es: "¿Cómo se llama?", cs: "Jak se jmenuje?" })}</h2><input class="tin" id="petName" maxlength="16" placeholder="${kind === "dog" ? "Rex" : "Micka"}"><button class="btn wide" id="petOk">${ui("ok")}</button>`,
        (b) => {
          const go = () => {
            const nm =
              b.querySelector("#petName").value.trim() || (kind === "dog" ? "Rex" : "Micka");
            c.pet = { kind, name: nm, h: 100, ts: 0 };
            save();
            closeModal();
            render();
            SND.animal(kind);
            party(
              bi({ en: "NEW FRIEND", es: "NUEVO AMIGO", cs: "NOVÝ PARŤÁK" }),
              esc(nm),
              bi(
                kind === "dog"
                  ? { en: "This is your dog!", es: "¡Este es tu perro!", cs: "Tohle je tvůj pes!" }
                  : {
                      en: "This is your cat!",
                      es: "¡Este es tu gato!",
                      cs: "Tohle je tvoje kočka!",
                    },
              ),
              `<img src="img/cards/${kind}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
              3200,
            ).then(() => storyModal(C().lv));
          };
          b.querySelector("#petOk").onclick = go;
          b.querySelector("#petName").addEventListener("keydown", (e) => {
            if (e.key === "Enter") go();
          });
          setTimeout(() => b.querySelector("#petName").focus(), 50);
        },
        "lock",
      );
    };
    openModal(
      `<h2>🎁 ${bi({ en: "Your reward: a pet!", es: "Tu premio: ¡una mascota!", cs: "Odměna: mazlíček!" })}</h2><p class="small" style="text-align:center">Klepni na toho, kterého chceš.</p>
  <div class="petpick2">${["dog", "cat"].map((k) => `<button class="ppk" data-k="${k}"><img src="img/cards/${k}.webp" alt=""><b>${esc(W[k][Lg] || W[k].en)}</b><small>${W[k].cs}</small></button>`).join("")}</div>
  <button class="btn ghost wide" id="ppw" style="margin-top:10px">✏️ ${bi({ en: "Try to write it", es: "Intenta escribirlo", cs: "Zkus to napsat (bonus)" })}</button>`,
      (b) => {
        b.querySelectorAll(".ppk").forEach(
          (x) =>
            (x.onclick = () => {
              SND.animal(x.dataset.k);
              x.classList.add("on");
              setTimeout(() => name(x.dataset.k), 350);
            }),
        );
        b.querySelector("#ppw").onclick = () => {
          const ans =
            Lg === "es"
              ? {
                  dog: ["el perro", "perro", "quiero un perro"],
                  cat: ["el gato", "gato", "la gata", "quiero un gato"],
                }
              : { dog: ["dog", "a dog", "I want a dog"], cat: ["cat", "a cat", "I want a cat"] };
          askWord({
            title: bi({
              en: "A dog or a cat?",
              es: "¿Un perro o un gato?",
              cs: "Pes, nebo kočka?",
            }),
            top: `<div class="petpick"><img src="img/cards/dog.webp" alt="dog"><img src="img/cards/cat.webp" alt="cat"></div>`,
            cs: "pes / kočka",
            answers: ans.dog.concat(ans.cat),
            okHtml: `${ui("adopt")} 🎁`,
            onOk: (r) => {
              earn(5, "main");
              name(ans.dog.includes(r.a) ? "dog" : "cat");
            },
          });
          setTimeout(() => {
            modal.classList.add("lock");
            mbody.insertAdjacentHTML(
              "beforeend",
              `<button class="btn ghost wide" id="ppBack" style="margin-top:8px">← Vybrat klepnutím na obrázek</button>`,
            );
            mbody.querySelector("#ppBack").onclick = () => adopt();
          }, 0);
        };
      },
      "lock",
    );
  }
  function build() {
    const c = C();
    if (c.coins < COST.shop)
      return info(
        bi({ en: "Not enough coins", es: "No tienes suficientes monedas", cs: "Málo mincí" }),
        `${COST.shop} 🪙 · ${bi({ en: `You have ${c.coins}.`, es: `Tienes ${c.coins}.`, cs: `Máš ${c.coins}. Procvičuj a vyděláš si.` })}`,
      );
    askWord({
      title: `${ui("build")}: ${COST.shop} 🪙`,
      top: `<div class="petpick"><svg viewBox="${VB_S}">${DEFS}${SHOP(shopLbl())}</svg></div><p class="small">Řekni stavitelům, co mají postavit.</p>`,
      cs: "obchod",
      answers: BYID.shop[L()],
      okHtml: ui("build"),
      onOk: () => {
        c.coins -= COST.shop;
        c.b.shop = true;
        save();
        closeModal();
        render();
        party(
          bi({ en: "NEW BUILDING", es: "NUEVO EDIFICIO", cs: "NOVÁ BUDOVA" }),
          `<svg viewBox="${VB_S}" style="height:1.6em">${DEFS}${SHOP(shopLbl())}</svg>`,
          bi({
            en: "The shop is open, but it is empty.",
            es: "La tienda está abierta, pero está vacía.",
            cs: "Obchod je otevřený, ale je prázdný.",
          }),
          A.CRIT[1],
          3200,
        ).then(() => storyModal(C().lv));
      },
    });
  }
  function shop(knowPrice) {
    const c = C(),
      Lg = L();
    const greet = {
      en: "Hello! What would you like?",
      es: "¡Hola! ¿Qué desea?",
      cs: "Dobrý den! Co si přejete?",
    };
    if (c.ch < 4)
      return openModal(
        `<div class="shopk"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi({ en: "Hello! Sorry, the shelves are empty.", es: "¡Hola! Lo siento, no hay nada.", cs: "Dobrý den! Promiň, regály jsou zatím prázdné." })}</div></div><p class="small">Zboží přibude po levelu 7.</p><button class="btn ghost wide" data-close>${ui("close")}</button>`,
      );
    openModal(
      `<div class="shopk"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi(greet)}</div></div>
  <p class="small">🪙 ${c.coins}</p>
  <div class="items">${Object.entries(GOODS)
    .map(
      ([k, g]) =>
        `<button class="item" data-buy="${k}"><span class="emo">${g.pic}</span><b>${esc(BYID[k].cs)}</b><span>${knowPrice ? g.price + " 🪙" : "? 🪙"}</span></button>`,
    )
    .join("")}</div>
  ${knowPrice ? "" : `<button class="btn ghost wide" id="askPrice">💬 ${ui("ask")}</button>`}<button class="btn ghost wide" data-close style="margin-top:8px">${ui("back")}</button>`,
      (b) => {
        const ap = b.querySelector("#askPrice"),
          q = OLD[5].s[1];
        if (ap)
          ap.onclick = () =>
            askWord({
              title: bi({
                en: "Ask the shopkeeper",
                es: "Pregunta al tendero",
                cs: "Zeptej se prodavače",
              }),
              cs: q.cs,
              answers: q[Lg],
              strip: false,
              onOk: () => {
                A.say(q[Lg][0]);
                shop(true);
              },
            });
        b.querySelectorAll("[data-buy]").forEach(
          (btn) =>
            (btn.onclick = () => {
              const k = btn.dataset.buy,
                g = GOODS[k];
              if (!knowPrice) return A.toast("Nejdřív se zeptej na cenu.");
              if (c.coins < g.price) return A.toast(`${g.price} 🪙`);
              askWord({
                title: bi({ en: "What would you like?", es: "¿Qué desea?", cs: "Co si přejete?" }),
                cs: BYID[k].cs,
                answers: BYID[k][Lg],
                okHtml: `${ui("buy")} · ${g.price} 🪙`,
                onOk: () => {
                  c.coins -= g.price;
                  c.goods[k]++;
                  if (k === "petfood" && c.pet) {
                    c.pet.h = 100;
                    c.pet.ts = Date.now();
                  }
                  save();
                  render();
                  A.toast(k === "petfood" && c.pet ? `🦴 ${c.pet.name}: Mňam!` : `${g.pic} +1`);
                  shop(true);
                },
              });
            }),
        );
      },
    );
  }
  function petModal() {
    const c = C(),
      p = c.pet;
    if (!p) return;
    const h = hunger(),
      fed = true;
    const feed = (v) => {
      p.h = Math.min(100, hunger() + v);
      p.ts = Date.now();
      save();
      A.toast(pick(["Mňam!", "Ňam ňam!", L() === "es" ? "¡Gracias!" : "Thank you!"]));
      petModal();
      render();
    };
    openModal(
      `<div class="petpick"><img src="img/map/${p.kind === "cat" ? "cat" : "dog"}.webp" alt="" class="${h < 40 ? "" : "happy"}"></div><h2>${esc(p.name)}</h2>
  ${
    fed
      ? `<p>${ui("hungry")}</p><div class="hbar"><div style="width:${100 - h}%;background:${h < 40 ? "#e0614f" : "#3fae5a"}"></div></div>
  <div class="items" style="margin-top:12px">
   <button class="item" data-f="petfood" ${c.coins >= GOODS.petfood.price ? "" : "disabled"}><span class="emo">🦴</span><b>Granule</b><span>${GOODS.petfood.price} 🪙</span></button>
   <button class="item" data-f="water"><span class="emo">💧</span><b>${ui("water")}</b><span>zdarma</span></button>
  </div><p class="small" style="margin-top:8px">🪙 ${c.coins}</p><div>
  </div>`
      : `<p>${bi({ en: "Your pet is happy.", es: "Tu mascota está feliz.", cs: "Mazlíček je spokojený." })}</p>`
  }
  <button class="btn ghost wide" data-close style="margin-top:12px">${ui("close")}</button>`,
      (b) => {
        b.querySelectorAll("[data-f]").forEach(
          (btn) =>
            (btn.onclick = () => {
              const k = btn.dataset.f;
              if (k === "water") return feed(5);
              if (c.coins < GOODS.petfood.price) return A.toast(`${GOODS.petfood.price} 🪙`);
              c.coins -= GOODS.petfood.price;
              feed(GOODS.petfood.feed);
            }),
        );
      },
    );
  }
  // ── štítková hra (přetahování) ──
  const UI2 = {
    hide: ["Hide labels", "Ocultar", "Schovat štítky"],
    show: ["Show labels", "Mostrar", "Ukázat štítky"],
    hair: ["Hair", "Pelo", "Vlasy"],
    shirt: ["T-shirt", "Camiseta", "Tričko"],
    feedB: ["Food", "Comida", "Jídlo", "food"],
  };
  Object.assign(UI, UI2);
  function okFlash() {
    SND.play("correct");
    const f = document.createElement("div");
    f.className = "okflash";
    f.textContent = "✓";
    document.body.appendChild(f);
    sparkle(f);
    setTimeout(() => f.remove(), 650);
  }
  // Z-87 nápověda podržením: bublina NAD řádkem (prst ji nezakrývá), velké písmo, dokud prst drží + 1,5 s po puštění
  const HOLDL = `<span class="holdl" aria-hidden="true">💡 Podrž pro nápovědu</span>`;
  let HB = null,
    HBt = 0;
  function hintShow(row, html) {
    clearTimeout(HBt);
    if (!HB) {
      HB = document.createElement("div");
      HB.className = "hbub";
      HB.setAttribute("role", "status");
      document.body.appendChild(HB);
    }
    HB.innerHTML = html;
    HB.hidden = false;
    const r = row.getBoundingClientRect(),
      W = innerWidth;
    HB.style.maxWidth = Math.min(W - 16, 520) + "px";
    HB.style.left = "8px";
    HB.style.top = "0px";
    const bw = HB.offsetWidth,
      bh = HB.offsetHeight;
    let x = Math.max(8, Math.min(W - bw - 8, r.left));
    let y = r.top - bh - 10;
    if (y < 8) y = Math.min(innerHeight - bh - 8, r.bottom + 10 + 60);
    HB.style.left = x + "px";
    HB.style.top = y + "px";
    HB.classList.toggle("below", y > r.top);
  }
  function hintHide(d = 1500) {
    clearTimeout(HBt);
    HBt = setTimeout(() => {
      if (HB) HB.hidden = true;
    }, d);
  }
  window.hintShow = hintShow;
  window.hintHide = hintHide;
  // obecné „podrž“: el = kde se drží, row = nad čím se ukáže bublina, html() = obsah; onPeek = poprvé ukázáno
  function holdHint(el, row, html, onPeek, ok = () => true) {
    let tm;
    const end = () => {
      clearTimeout(tm);
      hintHide();
    };
    el.addEventListener("pointerdown", () => {
      if (!ok()) return;
      tm = setTimeout(() => {
        hintShow(row, html());
        onPeek && onPeek();
      }, 450);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => el.addEventListener(ev, end));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  function holdPeek(root, def) {
    if (!root) return;
    root.querySelectorAll(".hold").forEach((h) => {
      if (h.dataset.hh) return;
      h.dataset.hh = 1;
      const alt = h.dataset.alt || def;
      holdHint(
        h,
        h.closest("p,.cs,.crow,div") || h,
        () => `<b>${esc(alt)}</b>`,
        () => {
          h.classList.add("peek");
          h.dispatchEvent(new CustomEvent("peek", { bubbles: true }));
        },
      );
    });
  }
  function topicGame(el, { key, svg, vb, targets, sents, onDone, qa, tap, parts, areas }) {
    const IMG = () => (typeof areas === "function" ? areas() : areas),
      hotK = () =>
        parts && parts.length
          ? parts.map((q) => ({ k: q.en, word: Lg === "es" ? q.es : q.en, cs: q.cs }))
          : targets.map((t) => ({ k: akey(t.k), word: t.label, cs: t.cs }));
    firstHelp();
    const c = C(),
      qs = c.qs || (c.qs = {}),
      stt = qs[key] || (qs[key] = { step: 1 }),
      q = c.quiz || (c.quiz = {}),
      Lg = L();
    const done = !!q[key],
      [x0, y0, w, h] = vb,
      sw = w / 400;
    let step = done ? 0 : stt.step,
      practice = false;
    const lab = (t) => `<b>${esc(t.label)}</b><small>${esc(t.cs)}</small>`;
    const SN = [
      { en: "Learn", es: "Aprende", cs: "Uč se" },
      tap ? { en: "Tap", es: "Toca", cs: "Ukaž" } : { en: "Drag", es: "Arrastra", cs: "Přetáhni" },
      { en: "Write", es: "Escribe", cs: "Napiš" },
      { en: "Fill in", es: "Completa", cs: "Doplň" },
      { en: "Sentences", es: "Frases", cs: "Věty" },
    ];
    const bar = () => {
      if (done) return "";
      const k = Math.max(1, step) - 1,
        s0 = SN[k];
      return `<div class="stepbar"><div class="segs">${SN.map((_, i) => `<i class="${i < k ? "ok" : i === k ? "on" : ""}"></i>`).join("")}</div><span><b>${k + 1}/5</b> ${esc(s0[Lg])} <small>${esc(s0.cs)}</small></span></div>`;
    };
    const lines = targets
      .map(
        (t) =>
          `<line x1="${t.ax}" y1="${t.ay}" x2="${t.lx}" y2="${t.ly}" stroke="#2a1d14" stroke-width="${1.3 * sw}" stroke-dasharray="${4 * sw} ${3 * sw}" opacity=".5"/><circle cx="${t.ax}" cy="${t.ay}" r="${3.4 * sw}" fill="#fff" stroke="#2a1d14" stroke-width="${1.2 * sw}"/>`,
      )
      .join("");
    const scene = (ghost, frame, noLines) =>
      `<div class="scene" style="aspect-ratio:${w}/${h}${h > w ? `;max-width:min(640px,calc((100vh - 150px)*${(w / h).toFixed(3)}))` : ""}"><svg viewBox="${vb.join(" ")}">${svg(ghost)}${noLines ? "" : lines}</svg>${targets
        .map((t, i) => {
          const f = frame(t, i);
          return `<div class="frame ${f[0]}" data-i="${i}" style="left:${((t.lx - x0) / w) * 100}%;top:${((t.ly - y0) / h) * 100}%">${f[1]}</div>`;
        })
        .join("")}</div>`;
    const go = (n) => {
      step = n;
      if (!done) {
        stt.step = n;
        save();
      }
      practice = false;
      draw();
    };
    const btn = (id, cls, html) => `<button class="btn ${cls}" id="${id}">${html}</button>`;
    // kompaktní zadání pro otevřenou klávesnici: malý obrázek vedle českého slova
    const ktask = (t, cs) => {
      const pc = picFor({ cs: t.cs, en: (t.sg && t.sg.en) || t.en || t.k, es: t.es, emo: t.emo });
      return `<div class="ktask">${picHTML(pc, "kpic")}<b>${esc(cs || t.cs)}</b></div>`;
    };
    const draw = () =>
      [study, study, tap ? tapWhere : drag, write, fill, sentences][Math.min(step, 5)]();
    // Z-80 položky pro kartičky / poznej / doplň druhou stranu
    const dIt = (t) => ({
      id: key + ":" + t.k,
      w: t.alts || [t.label],
      cs: t.cs,
      say: t.label,
      pic: picOK(
        picHTML(
          picFor({ cs: t.cs, en: (t.sg && t.sg.en) || t.en || t.k, es: t.es, emo: t.emo }),
          "kpic",
        ),
      ),
    });
    const dItems = () => targets.map(dIt);
    const dOlder = () => {
      const m = String(key).match(/^([a-z]+?)(\d*)$/),
        k0 = m && m[1],
        i0 = m && m[2] ? +m[2] - 1 : 0;
      if (!k0 || !TOPIC[k0] || !i0) return [];
      return shuffle(
        TOPIC[k0]
          .slice(0, i0)
          .flatMap((T) =>
            (T.targets || []).map((t) => ({
              id: k0 + ":" + t.k,
              w: [Lg === "es" ? String(t.es || "").split("|")[0] : t.en || t.k].filter(Boolean),
              cs: t.cs,
              say: Lg === "es" ? String(t.es || "").split("|")[0] : t.en,
              pic: picOK(
                picHTML(picFor({ cs: t.cs, en: t.en || t.k, es: t.es, emo: t.emo }), "kpic"),
              ),
            })),
          ),
      )
        .filter((x) => x.w[0])
        .slice(0, 2);
    };
    // bod v obrázku → souřadnice SVG
    const svgPt = (sv, e) => {
      const pt = sv.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const m = sv.getScreenCTM();
      return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
    };
    // štítek s čárkou ukazující na místo (EN + CZ)
    const popLabel = (sv, x, y, word, cs, ok = true) => {
      sv.querySelectorAll(".pop").forEach((n) => n.remove());
      const fs = (13 * w) / 300,
        tw = Math.max(word.length, cs.length) * fs * 0.58 + (16 * w) / 300,
        th = fs * 2.6;
      let lx = x < x0 + w / 2 ? x + tw * 0.45 + (18 * w) / 300 : x - tw * 0.45 - (18 * w) / 300;
      lx = Math.max(x0 + tw / 2 + 4, Math.min(x0 + w - tw / 2 - 4, lx));
      let ly = y < y0 + th * 1.6 ? y + th * 1.2 : y - th * 1.1;
      sv.insertAdjacentHTML(
        "beforeend",
        `<g class="pop"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${ok ? "#2f9e6a" : "#e0614f"}" stroke-width="${(2.2 * w) / 300}"/><circle cx="${x}" cy="${y}" r="${(4 * w) / 300}" fill="${ok ? "#2f9e6a" : "#e0614f"}"/><rect x="${lx - tw / 2}" y="${ly - th / 2}" width="${tw}" height="${th}" rx="${(8 * w) / 300}" fill="#fff" stroke="${ok ? "#2f9e6a" : "#e0614f"}" stroke-width="${(2 * w) / 300}"/><text x="${lx}" y="${ly - fs * 0.15}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#2a1d14">${esc(word)}</text><text x="${lx}" y="${ly + fs * 0.95}" font-size="${fs * 0.8}" text-anchor="middle" fill="#6b6259">${esc(cs)}</text></g>`,
      );
    };
    const hotList = () =>
      parts && parts.length
        ? parts.map((q) => ({ x: q.x, y: q.y, r: q.r, word: Lg === "es" ? q.es : q.en, cs: q.cs }))
        : targets.map((t) => ({ x: t.ax, y: t.ay, r: 26 * sw, word: t.label, cs: t.cs }));
    const nearest = (list, p) => {
      let best = null,
        bd = 1e9;
      list.forEach((q, i) => {
        const d = Math.hypot(q.x - p.x, q.y - p.y) - q.r;
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      return bd <= (14 * w) / 300 ? best : null;
    };
    function tapWhere() {
      const order = shuffle(targets.map((_, i) => i));
      let k = 0,
        miss = 0;
      const ask = (t) => {
        const pl = /s$/.test(t.label) && !/(glasses|shorts)$/.test(t.label) && t.k !== "hair",
          pl2 = /^(los|las) /i.test(String(t.es || ""));
        return Lg === "es"
          ? `¿Dónde está${pl2 ? "n" : ""} <span class="hl">${esc(String(t.es).split("|")[0])}</span>?`
          : `Where ${pl ? "are" : "is"} the <span class="hl">${esc(t.label)}</span>?`;
      };
      const paint = () => {
        const t = targets[order[k]];
        el.innerHTML =
          bar() +
          `<div class="whereq"><button class="ib" id="wsay" aria-label="Přehrát">🔊</button><div><b>${ask(t)}</b><small>Kde ${/^(oči|uši|ruce|nohy|prsty|tlapky|boty|kraťasy|brýle|vlasy)$/.test(t.cs) ? "jsou" : "je"} ${esc(t.cs)}? Klepni na obrázek.</small></div><span class="wk">${k + 1}/${targets.length}</span>${IMG() ? devAreaBtn() : ""}</div>` +
          scene(false, () => ["hide", ""], true) +
          `<p class="small" style="text-align:center">Klepni přímo na místo v obrázku.</p>`;
        A.say &&
          A.say(
            Lg === "es"
              ? String(t.es).split("|")[0]
              : `Where ${/s$/.test(t.label) && t.k !== "hair" && !/(glasses|shorts)$/.test(t.label) ? "are" : "is"} the ${t.label}?`,
          );
        el.querySelector("#wsay").onclick = () => A.say(t.label);
        const sv = el.querySelector(".scene svg");
        sv.style.cursor = "pointer";
        const img = IMG();
        if (img) devAreaWire(el, sv, img);
        sv.onclick = (e) => {
          const p = svgPt(sv, e),
            tt = targets[order[k]],
            tl = svTol(sv);
          let hit = img ? areaHit(img, tt.k, p.x, p.y, tl) : null;
          if (hit == null) hit = Math.hypot(tt.ax - p.x, tt.ay - p.y) <= (34 * w) / 300;
          if (hit) {
            expSee(dIt(tt));
            sv.querySelectorAll(".amk").forEach((n) => n.remove());
            popLabel(
              sv,
              img && AREAS[img][akey(tt.k)] ? p.x : tt.ax,
              img && AREAS[img][akey(tt.k)] ? p.y : tt.ay,
              tt.label,
              tt.cs,
              true,
            );
            A.say(tt.label);
            SR.res(tt.cs, tt.alts || [tt.label], !miss, tt.emo);
            sv.onclick = null;
            setTimeout(() => {
              k++;
              miss = 0;
              if (k < targets.length) return paint();
              if (practice) {
                const v = pay(8, key);
                A.toast(`+${fmt(v)} 🪙${WAIT}`);
                step = 4;
                draw();
              } else go(3);
            }, 900);
          } else {
            miss++;
            SND.play("wrong");
            const hk = hotK(),
              h = img
                ? areaAt(
                    img,
                    p.x,
                    p.y,
                    0,
                    hk.map((x) => x.k),
                  )
                : null,
              hq = h && hk.find((x) => x.k === h.k);
            if (hq) popLabel(sv, p.x, p.y, hq.word, hq.cs, false);
            else if (!img) {
              const hl = hotList(),
                j = nearest(hl, p);
              if (j != null) popLabel(sv, hl[j].x, hl[j].y, hl[j].word, hl[j].cs, false);
              else sv.querySelectorAll(".pop").forEach((n) => n.remove());
            } else sv.querySelectorAll(".pop").forEach((n) => n.remove());
            const shown = img && areaMark(sv, img, tt.k);
            A.toast(
              shown
                ? "Tady to není – správná místa svítí zeleně."
                : miss >= 2
                  ? "Ukážu ti to – podívej se na zelenou čárku."
                  : "Tady to není, zkus to znovu",
            );
            if (!shown && miss >= 2)
              setTimeout(() => popLabel(sv, tt.ax, tt.ay, tt.label, tt.cs, true), 700);
          }
        };
      };
      paint();
    }
    function study() {
      const pls = levelPlurals({ targets, sents }, Lg);
      el.innerHTML =
        bar() +
        scene(done, (t) => ["ok", `${lab(t)} <span class="spk">🔊</span>`]) +
        (pls.length
          ? `<div class="plbox"><b>👥 ${bi({ en: "One → many", es: "Uno → muchos", cs: "Jeden → víc" })}</b>${pls.map((e) => `<button class="plp" data-pl="${esc(e.pl)}"><b>${esc(e.sg)} → ${esc(e.pl)}</b><small>${esc(e.cs)}${e.csP ? ` → ${esc(e.csP)}` : ""}</small></button>`).join("")}<p class="small">${Lg === "es" ? "Víc věcí: -s, po souhlásce -es, z → ces (pez → peces)." : "Víc věcí: -s; po s, x, ch, sh -es (fox → foxes); souhláska + y → -ies (fly → flies); fish, sheep, deer se nemění."}</p></div>`
          : "") +
        `<p class="small" style="text-align:center">${done ? `Hotovo ✓ · procvičení: přetáhni, doplň a napiš věty (každé další opakování dává méně 🪙).` : "Klepni na štítek a poslechni si výslovnost. Pak pokračuj."}</p><div class="gbtns">${done ? btn("gP", "ghost", `🙈 ${ui("practice")}`) : btn("gN", "", `${ui("next")} →`)}</div>`;
      el.querySelectorAll(".frame").forEach(
        (f) => (f.onclick = () => A.say(targets[+f.dataset.i].label)),
      );
      el.querySelectorAll("[data-pl]").forEach((b) => (b.onclick = () => A.say(b.dataset.pl)));
      {
        const sv = el.querySelector(".scene svg"),
          img = IMG();
        if (sv && img) {
          const hk = hotK();
          sv.addEventListener("click", (e) => {
            if (e.target.closest(".frame")) return;
            const p = svgPt(sv, e),
              h = areaAt(
                img,
                p.x,
                p.y,
                svTol(sv),
                hk.map((x) => x.k),
              ),
              hq = h && hk.find((x) => x.k === h.k);
            if (!hq) return;
            popLabel(sv, p.x, p.y, hq.word, hq.cs, true);
            A.say(hq.word);
          });
        } else if (sv) {
          const hl = hotList();
          sv.addEventListener("click", (e) => {
            if (e.target.closest(".frame")) return;
            const j = nearest(hl, svgPt(sv, e));
            if (j == null) return;
            popLabel(sv, hl[j].x, hl[j].y, hl[j].word, hl[j].cs, true);
            A.say(hl[j].word);
          });
        }
      }
      const n = el.querySelector("#gN");
      if (n)
        n.onclick = () => {
          const it = dItems();
          drillCards(el, bar(), it, () => drillRecog(el, bar(), it, dOlder(), () => go(2)));
        };
      const p = el.querySelector("#gP");
      if (p)
        p.onclick = () => {
          practice = true;
          step = 2;
          draw();
        };
    }
    function drag() {
      let placed = 0,
        sel = null;
      el.innerHTML =
        bar() +
        scene(false, () => ["", "&nbsp;"]) +
        `<div class="tray">${shuffle(targets.map((_, i) => i))
          .map((i) => `<button class="chipl" data-i="${i}">${esc(targets[i].label)}</button>`)
          .join(
            "",
          )}</div><p class="small" style="text-align:center">Přetáhni štítek na správné místo (nebo klepni na štítek a pak na rámeček).</p>`;
      const attempt = (i, fr, ch) => {
        sel = null;
        el.querySelectorAll(".chipl").forEach((x) => x.classList.remove("sel"));
        if (+fr.dataset.i === i) {
          expSee(dIt(targets[i]));
          fr.classList.add("ok");
          fr.innerHTML = lab(targets[i]);
          ch.remove();
          A.say(targets[i].label);
          SR.res(targets[i].cs, targets[i].alts || [targets[i].label], true, targets[i].emo);
          if (++placed === targets.length)
            setTimeout(() => {
              if (practice) {
                const v = pay(8, key);
                A.toast(`+${fmt(v)} 🪙${WAIT}`);
                step = 4;
                draw();
              } else go(3);
            }, 700);
        } else {
          fr.classList.remove("no");
          void fr.offsetWidth;
          fr.classList.add("no");
          A.toast("Tam to nepatří");
        }
      };
      el.querySelectorAll(".frame").forEach(
        (f) =>
          (f.onclick = () => {
            if (sel && !f.classList.contains("ok")) attempt(+sel.dataset.i, f, sel);
          }),
      );
      el.querySelectorAll(".chipl").forEach((ch) =>
        ch.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          const i = +ch.dataset.i,
            g = ch.cloneNode(true);
          g.classList.add("drag");
          document.body.appendChild(g);
          const sx = e.clientX,
            sy = e.clientY;
          let moved = false;
          const mv = (ev) => {
            if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) moved = true;
            g.style.left = ev.clientX + "px";
            g.style.top = ev.clientY + "px";
          };
          mv(e);
          const up = (ev) => {
            document.removeEventListener("pointermove", mv);
            document.removeEventListener("pointerup", up);
            document.removeEventListener("pointercancel", up);
            g.remove();
            if (!moved) {
              const was = ch.classList.contains("sel");
              el.querySelectorAll(".chipl").forEach((x) => x.classList.remove("sel"));
              if (!was) {
                ch.classList.add("sel");
                sel = ch;
              } else sel = null;
              return;
            }
            const fr = [...el.querySelectorAll(".frame:not(.ok)")].find((f) => {
              const r = f.getBoundingClientRect();
              return (
                ev.clientX >= r.left - 10 &&
                ev.clientX <= r.right + 10 &&
                ev.clientY >= r.top - 10 &&
                ev.clientY <= r.bottom + 10
              );
            });
            if (fr) attempt(i, fr, ch);
          };
          document.addEventListener("pointermove", mv);
          document.addEventListener("pointerup", up);
          document.addEventListener("pointercancel", up);
        }),
      );
    }
    // jedno pole s textem + kontrola; použito pro krok 3 a 4
    // Z-89 💡 Nápověda: první písmena, pak celé slovo; kolo s nápovědou se nepočítá (položka se vrátí na konec fronty, SR ji nehodnotí)
    function askBox(html, answers, onOk, hint, peek, scs, spic) {
      let tries = 0,
        hinted = false,
        hl = 0;
      const sr = (r) => {
        if (scs && !hinted) SR.res(scs, answers, !tries, spic);
      };
      el.insertAdjacentHTML(
        "beforeend",
        `<div class="wbox">${html}<textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><p class="amsg"></p><div class="hrow2">${btn("wOk", "", ui("ok"))}<button class="btn ghost hintb" id="wHint" type="button">💡 Nápověda</button></div><p class="hintv" hidden></p></div>`,
      );
      const wb = el.querySelector(".wbox");
      wb.addEventListener("peek", () => {
        hinted = true;
        wb.classList.add("hinted");
      });
      wb.querySelector("#wHint").onclick = () => {
        hinted = true;
        wb.classList.add("hinted");
        hl++;
        const a = String(answers[0]),
          n = Math.max(1, Math.ceil(a.length / 3)),
          hv = wb.querySelector(".hintv");
        hv.hidden = false;
        hv.innerHTML = `${spic && cardSrc(spic) ? `<img class="hpic" src="${cardSrc(spic)}" alt="">` : ""}<b>${esc(hl >= 2 ? a : a.slice(0, n) + "…")}</b><small>${hl >= 2 ? "" : "Klepni znovu pro celé slovo · "}tohle kolo se zopakuje bez nápovědy</small>`;
        const i2 = wb.querySelector(".ain");
        setTimeout(() => i2.focus({ preventScroll: true }), 30);
      };
      const inp = el.querySelector(".wbox .ain"),
        msg = el.querySelector(".wbox .amsg");
      const ok = () => {
        const r = check(inp.value, answers, true);
        if (r.s === "empty") return;
        if (r.s === "ok" || r.s === "accent") {
          if (r.s === "accent") A.toast(`Pozor na diakritiku: ${r.a}`);
          sr(r);
          onOk(r, hinted);
        } else {
          tries++;
          inp.classList.remove("shake");
          void inp.offsetWidth;
          (inp.classList.add("shake"), SND.play("wrong"));
          msg.innerHTML =
            tries >= 2
              ? `Správně: <b>${esc(answers[0])}</b>${hint ? ` (${esc(hint)})` : ""}`
              : "Zkus to znovu.";
        }
      };
      el.querySelector("#wOk").onclick = ok;
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          ok();
        }
      });
      let fired = false;
      inp.addEventListener("input", () => {
        if (fired) return;
        const r = check(inp.value, answers, true);
        if (r.s === "ok") {
          fired = true;
          inp.readOnly = true;
          inp.classList.add("good");
          okFlash();
          sr(r);
          setTimeout(() => onOk(r, hinted), 380);
        }
      });
      holdPeek(el.querySelector(".wbox"), peek || answers[0]);
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
    }
    function write() {
      if (!practice && !done && !stt.ts)
        return drillTwoSide(el, bar(), dItems(), () => {
          stt.ts = 1;
          save();
          write();
        });
      const order = shuffle(targets.map((_, i) => i)),
        filled = {};
      let k = 0;
      const paint = () => {
        const cur = order[k],
          t = targets[cur];
        el.innerHTML =
          bar() +
          scene(false, (t, i) =>
            filled[i] ? ["ok", lab(t)] : i === cur ? ["cur", "?"] : ["", "&nbsp;"],
          );
        askBox(
          `${ktask(t)}<p>${bi({ en: "What is it? Write it.", es: "¿Qué es? Escríbelo.", cs: "Co to je? Napiš to." })} <span class="small">(${k + 1}/${order.length})</span></p><p class="hold peekb" data-alt="${esc(t.cs)} → ${esc(t.label)}">💡 Podrž pro nápovědu</p>`,
          t.alts || [t.label],
          (r, hn) => {
            A.say(t.label);
            if (hn) {
              order.push(cur);
              A.toast("💡 S nápovědou se nepočítá – slovo přijde ještě jednou na konci.");
            } else filled[cur] = 1;
            k++;
            if (k === order.length) setTimeout(() => go(4), 600);
            else paint();
          },
          t.cs,
          null,
          t.cs,
          t.emo,
        );
      };
      paint();
    }
    function fill() {
      const order = shuffle(sents.slice()),
        dn = new Set();
      let k = 0;
      const paint = () => {
        const s = order[k],
          g = typeof s.g[Lg] === "function" ? s.g[Lg](ctx()) : s.g[Lg],
          [pre, post] = g[0].split("_");
        el.innerHTML =
          bar() +
          scene(false, (t, i) =>
            i === s.ti ? ["cur", "?"] : dn.has(i) ? ["ok", lab(t)] : ["", "&nbsp;"],
          );
        askBox(
          `${ktask(targets[s.ti] || {}, tx(s, "cs"))}<p>${bi({ en: "Fill in the missing word.", es: "Completa la palabra.", cs: "Doplň chybějící slovo." })} <span class="small">(${k + 1}/${order.length})</span></p><p class="gcs hold crow" data-alt="${esc(tx(s, Lg).slice(0, 3).join("  ·  "))}"><span>${esc(tx(s, "cs"))}</span>${HOLDL}</p><p class="gap">${esc(pre)}<span>?</span>${esc(post)}</p>`,
          g[1],
          (r, hn) => {
            A.say(tx(s, Lg)[0]);
            if (hn) {
              order.push(s);
              A.toast("💡 S nápovědou se nepočítá – věta přijde ještě jednou na konci.");
            } else dn.add(s.ti);
            k++;
            if (k === order.length) setTimeout(() => go(5), 600);
            else paint();
          },
          null,
          null,
          (targets[s.ti] || {}).cs,
          (targets[s.ti] || {}).emo,
        );
      };
      paint();
    }
    function sentences() {
      el.innerHTML =
        bar() +
        scene(false, (t) => ["ok", lab(t)]) +
        `<p class="small" style="text-align:center;margin-top:10px">${bi({ en: "Now write the whole sentence. Each one 2× correct.", es: "Ahora escribe la frase entera. Cada una 2× bien.", cs: "Teď napiš celou větu. Každou 2× správně." })}</p><div id="sl"></div>`;
      const list = el.querySelector("#sl"),
        cards = [];
      shuffle(sents.slice()).forEach((it) => {
        const ans = tx(it, Lg),
          s0 = st(it.id),
          cel = document.createElement("div");
        cel.className = "card cc";
        cel.innerHTML = `<div class="cs crow">${esc(tx(it, "cs"))}${HOLDL}</div><div class="meta"><span class="dots">${[...Array(NEED).keys()].map((j) => `<i class="${j < s0.c ? "on" : ""}"></i>`).join("")}</span>${s0.c >= 1 && (Lg === "es" || ans.some((a) => /[?？]/.test(a))) ? `<span class="tag st">${Lg === "es" ? "přesně s diakritikou" : "s otazníkem"}</span>` : ""}</div>
    <div class="field"><textarea rows="1" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"></textarea><div class="reveal">${revHTML(ans)}</div><button class="say" aria-label="Play">${A.SPK}</button></div><div class="msg"></div><div class="mini"></div><div class="info"></div>`;
        list.appendChild(cel);
        const inp = cel.querySelector("textarea"),
          cs = cel.querySelector(".cs"),
          msg = cel.querySelector(".msg"),
          S2 = { done: false, peek: false, wrong: false };
        cards.push({ inp, S2 });
        holdHint(
          cs,
          cs,
          () => revHTML(ans),
          () => {
            S2.peek = true;
            cel.classList.add("peeked");
          },
          () => !S2.done,
        );
        cel
          .querySelector(".meta")
          .insertAdjacentHTML(
            "beforeend",
            `<button class="hintb2" type="button" aria-label="Nápověda">💡 Nápověda</button>`,
          );
        cel.querySelector(".hintb2").onclick = () => {
          if (S2.done) return;
          S2.peek = true;
          cel.classList.add("peeked");
          hintShow(
            cs,
            revHTML(ans) + `<small class="hs">s nápovědou se kolo nepočítá – zopakuješ ho</small>`,
          );
          hintHide(3000);
        };
        const strict = () => Lg === "es" && st(it.id).c >= 1,
          sq = () => st(it.id).c >= 1;
        const win = (r) => {
          okFlash();
          S2.done = true;
          inp.readOnly = true;
          cel.classList.remove("bad");
          cel.classList.add("ok");
          const s = st(it.id);
          if (!S2.peek) {
            s.c++;
            fly(cel, `+${fmt(pay(RW.s, key))} 🪙`);
            $("#cRes").innerHTML = resHTML();
          }
          save();
          cel.querySelector(".dots").innerHTML = [...Array(NEED).keys()]
            .map((j) => `<i class="${j < s.c ? "on" : ""}"></i>`)
            .join("");
          const nn = it.n && it.n[Lg];
          cel.querySelector(".info").innerHTML =
            (r.s === "accent" ? `<div class="warn">Pozor na diakritiku: ${esc(r.a)}</div>` : "") +
            (ans.length > 1
              ? `<div class="vars">Dá se říct i: ${ans.map((v) => `<b>${esc(v)}</b>`).join(" / ")}</div>`
              : "") +
            (nn ? `<div>💡 ${esc(nn)}</div>` : "");
          cel.querySelector(".mini").innerHTML =
            `<span class="mcs">${esc(tx(it, "cs"))}</span><span class="man">${esc(r.a)}</span><button class="say" aria-label="Play">${A.SPK}</button>`;
          cel.querySelector(".mini").onclick = (e) => {
            if (e.target.closest(".say")) A.say(r.a);
            else cel.classList.toggle("open");
          };
          const next = cards.find((x) => !x.S2.done);
          if (next && document.activeElement === inp) next.inp.focus({ preventScroll: true });
          setTimeout(() => {
            cel.classList.add("compact");
            if (next) next.inp.scrollIntoView({ block: "center", behavior: "smooth" });
          }, 600);
          if (cards.every((x) => x.S2.done))
            setTimeout(() => {
              if (done) {
                finishRun(key);
                A.toast("Hotovo ✓");
                step = 0;
                return render();
              }
              if (sents.every((x) => st(x.id).c >= NEED)) {
                delete qs[key];
                save();
                onDone(true);
              } else {
                A.toast(Lg === "es" ? "Otra ronda" : "Next round");
                sentences();
                window.scrollTo({ top: el.offsetTop });
              }
            }, 900);
        };
        inp.addEventListener("input", () => {
          inp.value = inp.value.replace(/\s*\n\s*/g, " ");
          inp.style.height = "auto";
          inp.style.height = inp.scrollHeight + "px";
          if (S2.done) return;
          cel.classList.remove("bad");
          msg.textContent = "";
          msg.classList.remove("strict");
          const r = check(inp.value, ans, false, sq());
          if (r.s === "ok" || (r.s === "accent" && !strict())) win(r);
        });
        const judge = () => {
          if (S2.done) return;
          const r = check(inp.value, ans, false, sq());
          if (r.s === "empty") return;
          if (r.s === "noq") msg.textContent = "Chybí otazník.";
          const sa = r.s === "accent" && strict();
          if (r.s === "ok" || (r.s === "accent" && !sa)) return win(r);
          cel.classList.remove("bad");
          void cel.offsetWidth;
          cel.classList.add("bad");
          SND.play("wrong");
          msg.classList.toggle("strict", sa);
          if (sa)
            msg.innerHTML = `Oprav diakritiku: ${[...r.a].map((ch) => (noAcc(ch) !== ch ? `<u>${esc(ch)}</u>` : esc(ch))).join("")}`;
          if (!S2.wrong) {
            S2.wrong = true;
            st(it.id).w++;
            save();
          }
        };
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            judge();
          }
        });
        inp.addEventListener("blur", judge);
        cel.querySelector(".say").onclick = () => A.say(ans[0]);
      });
    }
    // ── kvíz: otázky a odpovědi v cizím jazyce ──
    function qaRun() {
      let order = shuffle(qa.slice()),
        k = 0,
        tries = 0,
        shown = false;
      const paint = () => {
        const it = order[k],
          q = typeof it.q === "function" ? it.q(ctx()) : it.q,
          ans = typeof it.a[Lg] === "function" ? it.a[Lg](ctx()) : it.a[Lg];
        const t = it.ti != null ? targets[it.ti] : null;
        el.innerHTML = `<div class="scene" style="aspect-ratio:${w}/${h}"><svg viewBox="${vb.join(" ")}">${svg(false)}${t ? `<line x1="${t.ax}" y1="${t.ay}" x2="${t.lx}" y2="${t.ly}" stroke="#2a1d14" stroke-width="${1.3 * sw}" stroke-dasharray="${4 * sw} ${3 * sw}" opacity=".6"/><circle cx="${t.ax}" cy="${t.ay}" r="${3.6 * sw}" fill="#fff" stroke="#2a1d14" stroke-width="${1.2 * sw}"/>` : ""}</svg>${t ? `<div class="frame cur" style="left:${((t.lx - x0) / w) * 100}%;top:${((t.ly - y0) / h) * 100}%">?</div>` : ""}</div>
    <div class="wbox">${t ? ktask(t) : ""}<p class="small">${bi({ en: "Answer the question.", es: "Responde a la pregunta.", cs: "Odpověz na otázku." })} · ${k + 1}/${order.length} · <span class="dots">${[...Array(NEED).keys()].map((j) => `<i class="${j < st(it.id).c ? "on" : ""}"></i>`).join("")}</span></p>
     <p class="qq">${esc(q[Lg])} <button class="say" id="qSay" aria-label="Play">${A.SPK}</button></p><p class="small" id="qcs"><a href="#" id="qShow">💡 Co to znamená?</a></p>
     <textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><p class="amsg"></p>${btn("qOk", "wide", ui("ok"))}</div>`;
        const inp = el.querySelector(".ain"),
          msg = el.querySelector(".amsg");
        el.querySelector("#qSay").onclick = () => A.say(q[Lg]);
        el.querySelector("#qShow").onclick = (e) => {
          e.preventDefault();
          el.querySelector("#qcs").textContent = "💡 " + q.cs;
        };
        const ok = () => {
          const r = check(inp.value, ans, false);
          if (r.s === "empty") return;
          if (r.s === "ok" || r.s === "accent") {
            if (!shown) {
              const s = st(it.id);
              s.c++;
              fly(inp, `+${fmt(pay(RW.s, key))} 🪙`);
              $("#cRes").innerHTML = resHTML();
              save();
            }
            A.say(r.a);
            if (r.s === "accent") A.toast(`Pozor na diakritiku: ${r.a}`);
            k++;
            tries = 0;
            shown = false;
            if (k < order.length) return setTimeout(paint, 500);
            if (qa.every((x) => st(x.id).c >= NEED)) {
              delete qs[key];
              save();
              if (done) {
                finishRun(key);
                A.toast("Hotovo ✓");
                return setTimeout(render, 500);
              }
              return setTimeout(() => onDone(true), 500);
            }
            A.toast(Lg === "es" ? "Otra ronda" : "Next round");
            order = shuffle(qa.slice());
            k = 0;
            return setTimeout(paint, 700);
          }
          tries++;
          inp.classList.remove("shake");
          void inp.offsetWidth;
          (inp.classList.add("shake"), SND.play("wrong"));
          if (tries >= 2) {
            shown = true;
            msg.innerHTML = `Například: <b>${esc(ans[0])}</b> (napiš to a pokračuj, bez odměny)`;
          } else msg.textContent = "Zkus to znovu.";
          st(it.id).w++;
          save();
        };
        el.querySelector("#qOk").onclick = ok;
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            ok();
          }
        });
        setTimeout(() => inp.focus({ preventScroll: true }), 50);
      };
      paint();
    }
    if (qa) {
      if (done) {
        el.innerHTML = `<p class="small" style="text-align:center">Hotovo ✓ · opakování: ${fmt(RW.s * mult(key))} 🪙 za odpověď (každé další opakování méně).</p><div class="gbtns">${btn("qAgain", "", `🔁 ${ui("practice")}`)}</div>`;
        el.querySelector("#qAgain").onclick = qaRun;
        return;
      }
      return qaRun();
    }

    draw();
  }

  // ── věty pro témata (stejné vzorce u domu, postavy i mazlíčka) ──
  // ── věty pro témata: stejná gramatika na stejném levelu u domu, postavy i mazlíčka ──
  // L1 věci (This is / That is / Here is / I see / Where is? / We have) · L2 jak to vypadá (X is + přídavné jméno)
  // L3 co mám (I have / it has + přídavné jméno před slovem) · L4 kolik (čísla, množné číslo)
  const XC = [
    [/^That is /, "That's "],
    [/^It is /, "It's "],
    [/^Here is /, "Here's "],
    [/^Where is /, "Where's "],
    [/^There is /, "There's "],
    [/^I have (?!got)/, "I've got "],
    [/^We have (?!got)/, "We've got "],
    [/^It has /, "It's got "],
    [/^My (dog|cat) has /, "My $1's got "],
    [/^I see /, "I can see "],
  ];
  const E = (...a) =>
    a.flatMap((s) => [s, ...XC.filter(([r]) => r.test(s)).map(([r, b]) => s.replace(r, b))]);
  const SX = (id, ti, cs, en, es, gen, ges, n) => ({
    id,
    ti,
    cs,
    en,
    es,
    g: { en: gen, es: ges },
    n,
  });
  const T3 = (k, cs, en, es, ax, ay, lx, ly) => ({ k, cs, en, es, ax, ay, lx, ly });
  const WD = {
    white: ["bílá", "white", "blanco"],
    blue: ["modrá", "blue", "azul"],
    green: ["zelená", "green", "verde"],
    brown: ["hnědá", "brown", "marrón"],
    black: ["černá", "black", "negro"],
    red: ["červená", "red", "rojo"],
    orange: ["oranžová", "orange", "naranja"],
    pink: ["růžová", "pink", "rosa"],
    big: ["velký", "big", "grande"],
    small: ["malý", "small", "pequeño"],
    long: ["dlouhý", "long", "largo"],
    short: ["krátký", "short", "corto"],
    one: ["jeden", "one", "uno"],
    two: ["dva", "two", "dos"],
    three: ["tři", "three", "tres"],
    four: ["čtyři", "four", "cuatro"],
    five: ["pět", "five", "cinco"],
  };
  const TW = (k, ax, ay, lx, ly) => T3(k, WD[k][0], WD[k][1], WD[k][2], ax, ay, lx, ly);
  const withLabel = (arr) =>
    arr.map((t) => {
      const v = String(t[L()]).split("|");
      return { ...t, label: v[0], alts: v };
    });
  const AG = {
    es: "Přídavné jméno se ve španělštině shoduje s rodem: rojo → roja, negro → negra, pequeño → pequeña.",
  };
  const COLS = {
    white: WD.white,
    blue: WD.blue,
    green: WD.green,
    brown: WD.brown,
    black: WD.black,
    red: WD.red,
  };

  // ── dům ──
  const ROOMS = [
    { id: "living", en: "Living room", es: "Salón", cs: "Obývák", lv: 1 },
    { id: "kitchen", en: "Kitchen", es: "Cocina", cs: "Kuchyň", lv: 8 },
    { id: "bedroom", en: "Bedroom", es: "Dormitorio", cs: "Ložnice", lv: 9 },
    { id: "bathroom", en: "Bathroom", es: "Baño", cs: "Koupelna", lv: 10 },
    { id: "garage", en: "Garage", es: "Garaje", cs: "Garáž", lv: 11 },
  ];
  const ROOM_P = [
    [150, 60, 150, 22],
    [80, 130, 45, 22],
    [255, 160, 255, 22],
    [40, 345, 40, 378],
    [165, 290, 185, 378],
    [100, 300, 110, 378],
  ];
  // ── Z-84 čísla, hodiny a kalendář (dům) – kreslené v SVG ve stylu hry (zlatý rám, zelená, krémová) ──
  const ZG = {
    g1: "#1F4D3A",
    g2: "#2E6B4F",
    gold: "#C9A227",
    gold2: "#F2D675",
    cream: "#FFF8EC",
    ink: "#1F2937",
  };
  const svFrame = (title) =>
    `<rect x="4" y="4" width="292" height="392" rx="22" fill="${ZG.cream}" stroke="${ZG.gold}" stroke-width="6"/><rect x="10" y="10" width="280" height="380" rx="17" fill="none" stroke="${ZG.gold2}" stroke-width="2"/>${title ? `<rect x="70" y="0" width="160" height="26" rx="13" fill="${ZG.g1}" stroke="${ZG.gold}" stroke-width="2"/><text x="150" y="18" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${title}</text>` : ""}`;
  const ROWY = (n, top, step) => [...Array(n)].map((_, i) => top + i * step);
  // čísla: dlaždice s číslicí vlevo, štítek vpravo
  function numScene(nums) {
    const ys = NUMY(nums.length);
    return (
      svFrame(nums.length > 8 ? "1 – 10" : "11 – 100") +
      nums
        .map(
          (n, i) =>
            `<g><rect x="22" y="${ys[i] - 15}" width="80" height="30" rx="9" fill="#fff" stroke="${ZG.gold}" stroke-width="2"/><text x="62" y="${ys[i] + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${ZG.g1}">${n}</text></g>`,
        )
        .join("")
    );
  }
  const NUMY = (n) => ROWY(n, n > 8 ? 46 : 56, n > 8 ? 35 : 42);
  const NUM1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    NUM2 = [11, 12, 15, 20, 30, 50, 80, 100];
  const NT = (n, i, ys, en, es, cs) => T3(en, cs, en, es, 62, ys[i], 205, ys[i]);
  // kalendář na týden (kuchyň): řádky Po–Ne, nahoře týden, dole dnes / zítra
  const DAYCS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"],
    DAYY = ROWY(7, 84, 34);
  function weekScene() {
    return (
      svFrame("📅") +
      `<rect x="22" y="36" width="160" height="26" rx="8" fill="${ZG.g2}"/><text x="102" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">1 2 3 4 5 6 7</text>` +
      DAYCS.map(
        (d, i) =>
          `<rect x="22" y="${DAYY[i] - 14}" width="160" height="28" rx="7" fill="${i > 4 ? "#fdf1c7" : "#fff"}" stroke="${ZG.gold}" stroke-width="1.5"/><text x="40" y="${DAYY[i] + 6}" font-size="15" font-weight="800" fill="${ZG.g1}">${d}</text><circle cx="150" cy="${DAYY[i]}" r="9" fill="${i === 2 ? "#F59E0B" : "#e9dfc8"}"/>`,
      ).join("") +
      `<g><rect x="40" y="318" width="96" height="50" rx="12" fill="#fff" stroke="#F59E0B" stroke-width="3"/><circle cx="88" cy="343" r="13" fill="#F59E0B"/></g><g><rect x="164" y="318" width="96" height="50" rx="12" fill="#fff" stroke="${ZG.g2}" stroke-width="3"/><text x="212" y="352" text-anchor="middle" font-size="24" font-weight="800" fill="${ZG.g2}">+1</text></g>`
    );
  }
  // hodiny: analogové se hýbou do správné polohy, sekundová ručička běží; digitální displej
  function clockFace(cx, cy, r, h, m, opt = {}) {
    const ha = (h % 12) * 30 + m / 2,
      ma = m * 6;
    const tick = [...Array(12)]
      .map((_, i) => {
        const a = (i * Math.PI) / 6,
          x1 = cx + Math.sin(a) * r * 0.82,
          y1 = cy - Math.cos(a) * r * 0.82,
          x2 = cx + Math.sin(a) * r * 0.94,
          y2 = cy - Math.cos(a) * r * 0.94;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ZG.g1}" stroke-width="${i % 3 ? 1.5 : 3}"/>`;
      })
      .join("");
    const nums =
      r >= 60
        ? [12, 3, 6, 9]
            .map((n, i) => {
              const a = (i * Math.PI) / 2;
              return `<text x="${cx + Math.sin(a) * r * 0.66}" y="${cy - Math.cos(a) * r * 0.66 + 6}" text-anchor="middle" font-size="${r * 0.26}" font-weight="800" fill="${ZG.g1}">${n}</text>`;
            })
            .join("")
        : "";
    const anim = (to, dur) =>
      opt.still
        ? ""
        : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${to} ${cx} ${cy}" dur="${dur}s" fill="freeze" calcMode="spline" keySplines=".2 .7 .3 1" keyTimes="0;1"/>`;
    return `<g class="clk"><circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="${ZG.gold}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${ZG.gold2}" stroke-width="2"/>${tick}${nums}
 <g class="hh" transform="rotate(${ha} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.5}" stroke="${ZG.g1}" stroke-width="${Math.max(4, r * 0.09)}" stroke-linecap="round"/>${anim(ha, 1.4)}</g>
 <g class="mh" transform="rotate(${ma} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.78}" stroke="${ZG.g2}" stroke-width="${Math.max(3, r * 0.06)}" stroke-linecap="round"/>${anim(ma, 1.4)}</g>
 ${opt.sec === false ? "" : `<g><line x1="${cx}" y1="${cy + r * 0.12}" x2="${cx}" y2="${cy - r * 0.82}" stroke="#e0614f" stroke-width="1.4"/>${opt.still ? "" : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="60s" repeatCount="indefinite"/>`}</g>`}<circle cx="${cx}" cy="${cy}" r="${Math.max(3, r * 0.07)}" fill="${ZG.gold}"/></g>`;
  }
  const digital = (cx, cy, h, m) =>
    `<g><rect x="${cx - 46}" y="${cy - 24}" width="92" height="48" rx="10" fill="${ZG.g1}" stroke="${ZG.gold}" stroke-width="4"/><text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="28" font-weight="800" font-family="ui-monospace,monospace" fill="${ZG.gold2}">${h}:${String(m).padStart(2, "0")}</text></g>`;
  const CLK = [
      [1, 0, 0],
      [3, 0, 0],
      [3, 30, 0],
      [7, 0, 1],
      [7, 30, 1],
      [12, 0, 0],
    ],
    CLKP = [
      [80, 78],
      [220, 78],
      [80, 198],
      [220, 198],
      [80, 318],
      [220, 318],
    ];
  function clockScene() {
    return (
      svFrame("🕒") +
      CLK.map(([h, m, dg], i) =>
        dg ? digital(CLKP[i][0], CLKP[i][1], h, m) : clockFace(CLKP[i][0], CLKP[i][1], 40, h, m),
      ).join("")
    );
  }
  // rok: čtyři roční období, v každém tři měsíce (čísla), uprostřed rok
  const SEAS = [
    ["🌸", 10, 40, "#eaf6e4", [3, 4, 5]],
    ["☀️", 155, 40, "#fff3c4", [6, 7, 8]],
    ["🍂", 10, 205, "#fbe3cf", [9, 10, 11]],
    ["❄️", 155, 205, "#e3eefb", [12, 1, 2]],
  ];
  function yearScene() {
    return (
      svFrame("") +
      SEAS.map(
        ([e, x, y, bg, ms]) =>
          `<rect x="${x}" y="${y}" width="135" height="155" rx="14" fill="${bg}" stroke="${ZG.gold}" stroke-width="2"/><text x="${x + 28}" y="${y + 40}" text-anchor="middle" font-size="30">${e}</text>${ms.map((m, j) => `<rect x="${x + 12 + j * 40}" y="${y + 98}" width="34" height="34" rx="8" fill="#fff" stroke="${ZG.g2}" stroke-width="1.5"/><text x="${x + 29 + j * 40}" y="${y + 121}" text-anchor="middle" font-size="16" font-weight="800" fill="${ZG.g1}">${m}</text>`).join("")}`,
      ).join("") +
      `<circle cx="150" cy="200" r="24" fill="${ZG.g1}" stroke="${ZG.gold}" stroke-width="4"/><text x="150" y="206" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">1–12</text>`
    );
  }
  const mCell = (q, j) => [SEAS[q][1] + 29 + j * 40, SEAS[q][2] + 115];
  // kalendář ve kuchyni (na stěně nad skříní) – přidá se ke scéně kuchyně
  const KITCAL = `<g class="kcal"><rect x="222" y="46" width="40" height="42" rx="4" fill="#fff" stroke="${ZG.gold}" stroke-width="2"/><rect x="222" y="46" width="40" height="11" rx="3" fill="#e0614f"/><circle cx="231" cy="46" r="2" fill="#555"/><circle cx="253" cy="46" r="2" fill="#555"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${226 + c * 9}" y="${61 + r * 6.4}" width="6" height="4" rx="1" fill="${r === 1 && c === 2 ? "#F59E0B" : "#d9cfb5"}"/>`).join("")).join("")}</g>`;
  const HOURW = { en: [...NUMS.en, "eleven", "twelve"], es: [...NUMS.es, "once", "doce"] };
  const timeEN = (h, m) => (m ? `half past ${HOURW.en[h - 1]}` : `${HOURW.en[h - 1]} o'clock`);
  const timeES = (h, m) => `${h === 1 ? "la una" : "las " + HOURW.es[h - 1]}${m ? " y media" : ""}`;
  const timeCS = (h, m) => {
    const g = [
        "jedna hodina",
        "dvě hodiny",
        "tři hodiny",
        "čtyři hodiny",
        "pět hodin",
        "šest hodin",
        "sedm hodin",
        "osm hodin",
        "devět hodin",
        "deset hodin",
        "jedenáct hodin",
        "dvanáct hodin",
      ],
      p = [
        "půl druhé",
        "půl třetí",
        "půl čtvrté",
        "půl páté",
        "půl šesté",
        "půl sedmé",
        "půl osmé",
        "půl deváté",
        "půl desáté",
        "půl jedenácté",
        "půl dvanácté",
        "půl jedné",
      ];
    return m ? p[h - 1] : g[h - 1];
  };
  const TOPIC = {
    living: [
      {
        t: { en: "Things", es: "Cosas", cs: "Věci" },
        targets: [
          T3("wall", "zeď", "wall", "la pared", ...ROOM_P[0]),
          T3("window", "okno", "window", "la ventana", ...ROOM_P[1]),
          T3("door", "dveře", "door", "la puerta", ...ROOM_P[2]),
          T3("floor", "podlaha", "floor", "el suelo", ...ROOM_P[3]),
          T3("table", "stůl", "table", "la mesa", ...ROOM_P[4]),
          T3("chair", "židle", "chair", "la silla", ...ROOM_P[5]),
        ],
        sents: [
          SX(
            "h1_0",
            0,
            "Je to zeď.",
            E("It is a wall.", "It is the wall."),
            ["Es la pared.", "Es una pared."],
            ["It is a _.", ["wall"]],
            ["Es una _.", ["pared"]],
          ),
          SX(
            "h1_1",
            1,
            "Je to okno?",
            E("Is it a window?", "Is this a window?"),
            ["¿Es una ventana?", "¿Esto es una ventana?"],
            ["Is it a _?", ["window"]],
            ["¿Es una _?", ["ventana"]],
            { en: "Otázka: Is it…? (prohozené pořadí).", es: "Otázka jen s otazníky ¿…?" },
          ),
          SX(
            "h1_2",
            2,
            "To jsou dveře.",
            E("It is a door.", "This is a door.", "It is the door."),
            ["Es una puerta.", "Esto es una puerta.", "Es la puerta."],
            ["It is a _.", ["door"]],
            ["Es una _.", ["puerta"]],
            { en: "Dveře = a door (anglicky jednotné číslo)." },
          ),
          SX(
            "h1_3",
            3,
            "Ano, to je podlaha.",
            E("Yes, it is the floor.", "Yes, it is a floor."),
            ["Sí, es el suelo.", "Sí, es un suelo."],
            ["Yes, it is the _.", ["floor"]],
            ["Sí, es el _.", ["suelo"]],
          ),
          SX(
            "h1_4",
            4,
            "Je to stůl?",
            E("Is it a table?", "Is this a table?"),
            ["¿Es una mesa?", "¿Esto es una mesa?"],
            ["Is it a _?", ["table"]],
            ["¿Es una _?", ["mesa"]],
          ),
          SX(
            "h1_5",
            5,
            "Ne, to není židle.",
            E("No, it is not a chair.", "No, it isn't a chair."),
            ["No, no es una silla."],
            ["No, it is not a _.", ["chair"]],
            ["No, no es una _.", ["silla"]],
            { en: "Zápor: is not (isn't).", es: "Zápor: no před sloveso – no es." },
          ),
        ],
      },
      {
        t: { en: "Kitchen", es: "Cocina", cs: "Kuchyň" },
        room: { en: "Kitchen", es: "La cocina", cs: "Kuchyň" },
        scene: () => sceneImg("kitchen"),
        targets: [
          T3("fridge", "lednice", "fridge", "la nevera", 18, 180, 35, 378),
          T3("cupboard", "skříňka", "cupboard", "el armario", 258, 165, 258, 22),
          T3("cup", "hrnek", "cup", "la taza", 58, 86, 110, 22),
          T3("oven", "trouba", "oven", "el horno", 75, 215, 110, 378),
          T3("sink", "dřez", "sink", "el fregadero", 162, 178, 185, 378),
          T3("plate", "talíř", "plate", "el plato", 25, 82, 35, 22),
        ],
        sents: [
          SX(
            "k1_0",
            0,
            "Co je to? Je to lednice.",
            E("What is it? It is a fridge."),
            ["¿Qué es? Es una nevera.", "¿Qué es? Es un refrigerador."],
            ["What is it? It is a _.", ["fridge"]],
            ["¿Qué es? Es una _.", ["nevera"]],
          ),
          SX(
            "k1_1",
            3,
            "Kde je trouba?",
            E("Where is the oven?"),
            ["¿Dónde está el horno?"],
            ["Where is the _?", ["oven"]],
            ["¿Dónde está el _?", ["horno"]],
          ),
          SX(
            "k1_2",
            4,
            "Dřez je tady.",
            E("The sink is here."),
            ["El fregadero está aquí."],
            ["The _ is here.", ["sink"]],
            ["El _ está aquí.", ["fregadero"]],
          ),
          SX(
            "k1_3",
            1,
            "Skříňka je tam.",
            E("The cupboard is there."),
            ["El armario está allí.", "El armario está ahí."],
            ["The _ is there.", ["cupboard"]],
            ["El _ está allí.", ["armario"]],
          ),
          SX(
            "k1_4",
            2,
            "Kde je hrnek? Je tady.",
            E("Where is the cup? It is here."),
            ["¿Dónde está la taza? Está aquí."],
            ["Where is the _? It is here.", ["cup"]],
            ["¿Dónde está la _? Está aquí.", ["taza"]],
          ),
          SX(
            "k1_5",
            5,
            "Je to talíř?",
            E("Is it a plate?", "Is this a plate?"),
            ["¿Es un plato?"],
            ["Is it a _?", ["plate"]],
            ["¿Es un _?", ["plato"]],
          ),
        ],
      },
      {
        t: { en: "Bedroom", es: "Dormitorio", cs: "Ložnice" },
        room: { en: "Bedroom", es: "El dormitorio", cs: "Ložnice" },
        scene: () => sceneImg("bedroom"),
        targets: [
          T3("book", "kniha", "book", "el libro", 130, 205, 110, 22),
          T3("clock", "hodiny", "clock", "el reloj", 225, 75, 230, 22),
          T3("wardrobe", "skříň", "wardrobe", "el armario", 232, 200, 258, 378),
          T3("pillow", "polštář", "pillow", "la almohada", 55, 210, 35, 22),
          T3("bed", "postel", "bed", "la cama", 60, 295, 40, 378),
          T3("blanket", "deka", "blanket", "la manta", 85, 250, 125, 378),
        ],
        sents: [
          SX(
            "r1_0",
            4,
            "Je to postel? Ano.",
            E("Is it a bed? Yes, it is.", "Is it a bed? Yes."),
            ["¿Es una cama? Sí.", "¿Es una cama? Sí, es una cama."],
            ["Is it a _? Yes, it is.", ["bed"]],
            ["¿Es una _? Sí.", ["cama"]],
          ),
          SX(
            "r1_1",
            3,
            "To jsou polštáře.",
            E("They are pillows.", "These are pillows."),
            ["Son almohadas.", "Estas son almohadas."],
            ["They are _.", ["pillows"]],
            ["Son _.", ["almohadas"]],
            { en: "Víc kusů: + s." },
          ),
          SX(
            "r1_2",
            5,
            "Deka je tady.",
            E("The blanket is here."),
            ["La manta está aquí."],
            ["The _ is here.", ["blanket"]],
            ["La _ está aquí.", ["manta"]],
          ),
          SX(
            "r1_3",
            2,
            "To není postel, je to skříň.",
            E("It is not a bed, it is a wardrobe."),
            ["No es una cama, es un armario."],
            ["It is not a bed, it is a _.", ["wardrobe"]],
            ["No es una cama, es un _.", ["armario"]],
          ),
          SX(
            "r1_4",
            1,
            "Hodiny jsou tam.",
            E("The clock is there."),
            ["El reloj está allí.", "El reloj está ahí."],
            ["The _ is there.", ["clock"]],
            ["El _ está allí.", ["reloj"]],
            { en: "Hodiny = a clock (anglicky jednotné číslo)." },
          ),
          SX(
            "r1_5",
            0,
            "Knihy jsou tady.",
            E("The books are here."),
            ["Los libros están aquí."],
            ["The _ are here.", ["books"]],
            ["Los _ están aquí.", ["libros"]],
            { es: "El libro → los libros." },
          ),
        ],
      },
      {
        t: { en: "Bathroom", es: "Baño", cs: "Koupelna" },
        room: { en: "Bathroom", es: "El baño", cs: "Koupelna" },
        scene: () => sceneImg("bathroom"),
        targets: [
          T3("shower", "sprcha", "shower", "la ducha", 48, 122, 35, 22),
          T3("mirror", "zrcadlo", "mirror", "el espejo", 180, 100, 185, 22),
          T3("towel", "ručník", "towel", "la toalla", 100, 112, 110, 22),
          T3("bath", "vana", "bath", "la bañera", 60, 258, 40, 378),
          T3("soap", "mýdlo", "soap", "el jabón", 226, 210, 185, 378),
          T3("toilet", "záchod", "toilet", "el váter", 262, 245, 260, 378),
        ],
        sents: [
          SX(
            "t1_0",
            3,
            "Máme vanu.",
            E("We have a bath.", "We have a bathtub."),
            ["Tenemos una bañera."],
            ["We have a _.", ["bath", "bathtub"]],
            ["Tenemos una _.", ["bañera"]],
            { en: "We have = máme.", es: "Tenemos = máme." },
          ),
          SX(
            "t1_1",
            0,
            "Máš sprchu?",
            E("Do you have a shower?", "Have you got a shower?"),
            ["¿Tienes una ducha?", "¿Tienes ducha?"],
            ["Do you have a _?", ["shower"]],
            ["¿Tienes una _?", ["ducha"]],
          ),
          SX(
            "t1_2",
            5,
            "Kde je záchod?",
            E("Where is the toilet?"),
            ["¿Dónde está el váter?", "¿Dónde está el baño?"],
            ["Where is the _?", ["toilet"]],
            ["¿Dónde está el _?", ["váter", "baño"]],
          ),
          SX(
            "t1_3",
            1,
            "Moje sestra má zrcadlo.",
            E("My sister has a mirror."),
            ["Mi hermana tiene un espejo."],
            ["My sister has a _.", ["mirror"]],
            ["Mi hermana tiene un _.", ["espejo"]],
          ),
          SX(
            "t1_4",
            2,
            "To je můj ručník.",
            E("It is my towel.", "This is my towel."),
            ["Es mi toalla.", "Esta es mi toalla."],
            ["It is my _.", ["towel"]],
            ["Es mi _.", ["toalla"]],
          ),
          SX(
            "t1_5",
            4,
            "Je to moje mýdlo?",
            E("Is it my soap?", "Is this my soap?"),
            ["¿Es mi jabón?", "¿Es mi jabón?"],
            ["Is it my _?", ["soap"]],
            ["¿Es mi _?", ["jabón"]],
          ),
        ],
      },
    ],
    body: [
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
            E("It is an eye.", "This is an eye."),
            ["Es un ojo.", "Esto es un ojo."],
            ["It is an _.", ["eye"]],
            ["Es un _.", ["ojo"]],
            { en: "Před samohláskou se píše an: an eye." },
          ),
          SX(
            "b1_2",
            2,
            "Je to ruka?",
            E("Is it a hand?", "Is this a hand?"),
            ["¿Es una mano?"],
            ["Is it a _?", ["hand"]],
            ["¿Es una _?", ["mano"]],
            { es: "Mano je ženského rodu: una mano." },
          ),
          SX(
            "b1_3",
            3,
            "Ano, to je hlava.",
            E("Yes, it is a head.", "Yes, it is the head."),
            ["Sí, es una cabeza.", "Sí, es la cabeza."],
            ["Yes, it is a _.", ["head"]],
            ["Sí, es una _.", ["cabeza"]],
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
            "Ne, to není ruka, je to noha.",
            E("No, it is not a hand, it is a leg."),
            ["No, no es una mano, es una pierna."],
            ["No, it is not a hand, it is a _.", ["leg"]],
            ["No, no es una mano, es una _.", ["pierna"]],
          ),
        ],
      },
      {
        t: { en: "Looks", es: "Aspecto", cs: "Jak vypadám" },
        look: { shirt: "#e0614f", eye: "#3b6fd8", nose: "big", lips: "small" },
        targets: (g) => [
          TW(g === "f" ? "long" : "short", g === "f" ? 205 : 140, g === "f" ? 110 : 24, 50, 22),
          TW("brown", 131, 77, 35, 100),
          TW("white", 150, 180, 265, 160),
          TW("big", 176, 62, 255, 22),
          TW("small", 228, 226, 265, 300),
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
            3,
            "Moje hlava je velká.",
            E("My head is big."),
            ["Mi cabeza es grande."],
            ["My head is _.", ["big"]],
            ["Mi cabeza es _.", ["grande"]],
          ),
          SX(
            "b2_3",
            4,
            "Ruka je malá.",
            E("The hand is small."),
            ["La mano es pequeña."],
            ["The hand is _.", ["small"]],
            ["La mano es _.", ["pequeña"]],
            AG,
          ),
          SX(
            "b2_4",
            2,
            "Moje tričko je bílé.",
            E("My T-shirt is white.", "My shirt is white."),
            ["Mi camiseta es blanca."],
            ["My T-shirt is _.", ["white"]],
            ["Mi camiseta es _.", ["blanca"]],
            { en: "T-shirt = tričko.", es: "Camiseta = tričko, la camiseta → blanca." },
          ),
        ],
      },
      {
        t: { en: "Clothes", es: "Ropa", cs: "Oblečení" },
        wardrobe: ["hat", "glasses"],
        targets: [
          T3("hat", "čepice", "hat|cap", "el gorro|el sombrero|la gorra", 34, 200, 35, 130),
          T3("glasses", "brýle", "glasses", "las gafas", 266, 200, 265, 130),
          T3("tshirt", "tričko", "T-shirt", "la camiseta", 165, 170, 255, 22),
          T3("shorts", "kraťasy", "shorts", "los pantalones cortos", 150, 262, 35, 300),
          T3("shoes", "boty", "shoes", "los zapatos", 180, 362, 265, 300),
        ],
        sents: [
          SX(
            "b3_0",
            0,
            "Mám čepici.",
            E("I have a hat.", "I have a cap."),
            ["Tengo un gorro.", "Tengo un sombrero.", "Tengo una gorra."],
            ["I have a _.", ["hat", "cap"]],
            ["Tengo un _.", ["gorro", "sombrero"]],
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
    ],
    pet: [
      {
        t: { en: "Body", es: "Cuerpo", cs: "Tělo" },
        targets: (k) =>
          k === "cat"
            ? [
                T3("head", "hlava", "head", "la cabeza", 122, 62, 200, 22),
                T3("eye", "oko", "eye", "el ojo", 136, 98, 265, 90),
                T3("nose", "nos", "nose", "la nariz", 93, 112, 35, 150),
                T3("ear", "ucho", "ear", "la oreja", 70, 48, 40, 22),
                T3("tail", "ocas", "tail", "la cola", 258, 150, 265, 230),
                T3("paw", "tlapka", "paw", "la pata", 75, 335, 150, 378),
              ]
            : [
                T3("head", "hlava", "head", "la cabeza", 110, 60, 200, 22),
                T3("eye", "oko", "eye", "el ojo", 117, 95, 265, 70),
                T3("nose", "nos", "nose", "la nariz", 65, 95, 40, 22),
                T3("ear", "ucho", "ear", "la oreja", 35, 110, 35, 210),
                T3("tail", "ocas", "tail", "la cola", 245, 140, 265, 230),
                T3("paw", "tlapka", "paw", "la pata", 65, 345, 150, 378),
              ],
        sents: [
          SX(
            "p1_0",
            0,
            "To je hlava.",
            E("It is the head.", "It is a head.", "This is the head.", "This is a head."),
            ["Es la cabeza.", "Esta es la cabeza."],
            ["It is the _.", ["head"]],
            ["Es la _.", ["cabeza"]],
          ),
          SX(
            "p1_1",
            1,
            "Je to oko?",
            E("Is it an eye?", "Is this an eye?"),
            ["¿Es un ojo?"],
            ["Is it an _?", ["eye"]],
            ["¿Es un _?", ["ojo"]],
          ),
          SX(
            "p1_2",
            2,
            "Je to nos? Ano.",
            E("Is it the nose? Yes, it is.", "Is it the nose? Yes."),
            ["¿Es la nariz? Sí."],
            ["Is it the _? Yes, it is.", ["nose"]],
            ["¿Es la _? Sí.", ["nariz"]],
            { es: "Nariz je ženského rodu." },
          ),
          SX(
            "p1_3",
            3,
            "To není ocas, to je ucho.",
            E("It is not the tail, it is the ear.", "It isn't the tail, it is the ear."),
            ["No es la cola, es la oreja."],
            ["It is not the tail, it is the _.", ["ear"]],
            ["No es la cola, es la _.", ["oreja"]],
          ),
          SX(
            "p1_4",
            4,
            "To je ocas.",
            E("It is the tail.", "It is a tail.", "That is the tail.", "That is a tail."),
            ["Es la cola.", "Esa es la cola."],
            ["It is the _.", ["tail"]],
            ["Es la _.", ["cola"]],
          ),
          SX(
            "p1_5",
            5,
            "To je tlapka.",
            E("It is a paw.", "It is the paw.", "This is a paw.", "This is the paw."),
            ["Es una pata.", "Esta es una pata."],
            ["It is a _.", ["paw"]],
            ["Es una _.", ["pata"]],
          ),
        ],
      },
      {
        t: { en: "Looks", es: "Aspecto", cs: "Jak vypadá" },
        pal: {
          eye: "#3b6fd8",
          nose: "#1a1a1a",
          fur: "#b87a40",
          head: "#c98b4f",
          leg: "#a86f3a",
          tail: "#b87a40",
        },
        targets: (k) =>
          k === "cat"
            ? [
                TW("long", 258, 150, 265, 230),
                TW("big", 70, 48, 40, 22),
                TW("pink", 93, 112, 35, 150),
                TW("white", 128, 230, 35, 300),
                TW("orange", 190, 240, 265, 320),
              ]
            : [
                TW("long", 245, 140, 265, 230),
                TW("big", 35, 110, 35, 210),
                TW("black", 65, 95, 40, 22),
                TW("white", 65, 345, 150, 378),
                TW("brown", 185, 205, 265, 320),
              ],
        sents: [
          SX(
            "p2_0",
            0,
            "Ocas je dlouhý.",
            E("The tail is long."),
            ["La cola es larga."],
            ["The tail is _.", ["long"]],
            ["La cola es _.", ["larga"]],
            AG,
          ),
          SX(
            "p2_1",
            1,
            "Ucho je velké.",
            E("The ear is big."),
            ["La oreja es grande."],
            ["The ear is _.", ["big"]],
            ["La oreja es _.", ["grande"]],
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
            3,
            "Tlapka je bílá.",
            E("The paw is white."),
            ["La pata es blanca."],
            ["The paw is _.", ["white"]],
            ["La pata es _.", ["blanca"]],
            AG,
          ),
          SX(
            "p2_4",
            4,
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
                T3("bowl", "miska", "bowl", "el cuenco", 55, 362, 40, 300),
              ]
            : [
                T3("collar", "obojek", "collar", "el collar", 110, 160, 35, 210),
                T3("bone", "kost", "bone", "el hueso", 190, 355, 265, 300),
                T3("fur", "srst", "fur", "el pelo", 180, 205, 265, 170),
                T3("bowl", "miska", "bowl", "el cuenco", 65, 375, 40, 300),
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
          SX(
            "p3_2",
            2,
            (c) => (c.pet === "cat" ? "Míček je růžový." : "Kost je bílá."),
            (c) => E(c.pet === "cat" ? "The ball is pink." : "The bone is white."),
            (c) => [c.pet === "cat" ? "La pelota es rosa." : "El hueso es blanco."],
            (c) => (c.pet === "cat" ? ["The _ is pink.", ["ball"]] : ["The _ is white.", ["bone"]]),
            (c) =>
              c.pet === "cat" ? ["La _ es rosa.", ["pelota"]] : ["El _ es blanco.", ["hueso"]],
          ),
          SX(
            "p3_3",
            3,
            (c) => (c.pet === "cat" ? "Srst je oranžová." : "Srst je hnědá."),
            (c) => E(`The fur is ${c.pet === "cat" ? "orange" : "brown"}.`),
            (c) => [`El pelo es ${c.pet === "cat" ? "naranja" : "marrón"}.`],
            (c) => [`The _ is ${c.pet === "cat" ? "orange" : "brown"}.`, ["fur"]],
            (c) => [`El _ es ${c.pet === "cat" ? "naranja" : "marrón"}.`, ["pelo"]],
            { en: "Fur = srst (bez a).", es: "Srst = el pelo." },
          ),
          SX(
            "p3_4",
            4,
            (c) => (c.pet === "cat" ? "Miska je růžová." : "Miska je červená."),
            (c) => E(`The bowl is ${c.pet === "cat" ? "pink" : "red"}.`),
            (c) => [c.pet === "cat" ? "El cuenco es rosa." : "El cuenco es rojo."],
            (c) => [`The _ is ${c.pet === "cat" ? "pink" : "red"}.`, ["bowl"]],
            (c) => [`El _ es ${c.pet === "cat" ? "rosa" : "rojo"}.`, ["cuenco"]],
          ),
        ],
      },
      {
        t: { en: "How many", es: "Cuántos", cs: "Kolik" },
        targets: (k) =>
          k === "cat"
            ? [
                T3("ears", "uši", "ears", "las orejas", 70, 48, 40, 22),
                T3("eyes", "oči", "eyes", "los ojos", 118, 96, 265, 90),
                T3("tail", "ocas", "tail", "la cola", 258, 150, 265, 230),
                T3("paws", "tlapky", "paws", "las patas", 100, 335, 150, 378),
              ]
            : [
                T3("ears", "uši", "ears", "las orejas", 35, 110, 35, 210),
                T3("eyes", "oči", "eyes", "los ojos", 96, 85, 200, 22),
                T3("tail", "ocas", "tail", "la cola", 245, 140, 265, 230),
                T3("paws", "tlapky", "paws", "las patas", 90, 350, 150, 378),
              ],
        sents: [
          SX(
            "p4_0",
            3,
            (c) => (c.pet === "cat" ? "Moje kočka má čtyři tlapky." : "Můj pes má čtyři tlapky."),
            (c) => E(`My ${c.pet || "dog"} has four paws.`),
            (c) => [
              c.pet === "cat" ? "Mi gato tiene cuatro patas." : "Mi perro tiene cuatro patas.",
            ],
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
    ],
  };
  const tKey = (k, i) => {
    const T = TOPIC[k] && TOPIC[k][i];
    return (T && T.key) || (i ? `${k}${i + 1}` : k);
  };
  const tDone = (k, i) => !!(C().quiz || {})[tKey(k, i)];
  // která kapitola hlavní budovy musí být hotová, aby šel level budovy otevřít
  const TGATE = {
    living: [1, 2, 3, 4, 6],
    body: [1, 4, 4, 5, 6],
    pet: [1, 2, 4, 5, 6],
    zoo: [2, 2, 3, 4, 5, 6, 7],
  }; // Z-90 mazlíček po kap. 1, zoo po kap. 2
  const tOpen = (k, i) =>
    tDone(k, i) ||
    (TGATE[k][i] || 1) <= (C().ch || 0) ||
    (k === "body" && i === 0 && C().onb === 2);
  function tLim(k) {
    const first = TOPIC[k].findIndex((_, i) => !tDone(k, i));
    let lim = first < 0 ? TOPIC[k].length - 1 : first;
    while (lim > 0 && !tOpen(k, lim)) lim--;
    return lim;
  }
  function lockCard(k) {
    const i = tCur(k);
    if (tOpen(k, i)) return false;
    $("#game").innerHTML =
      `<div class="ccard lockc big"><div><b>🔒 ${bi({ en: "Not yet", es: "Todavía no", cs: "Zatím zamčeno" })}</b><span>${unlockTxt(TGATE[k][i])} v hlavní budově. Tam se naučíš gramatiku, kterou tu budeš potřebovat.</span></div><button class="btn" data-go="tomap">← ${bi({ en: "Map", es: "Mapa", cs: "Mapa" })}</button></div>`;
    return true;
  }
  function tCur(k) {
    const c = C();
    c.tsel = c.tsel || {};
    const lim = tLim(k);
    let s = c.tsel[k];
    if (s == null || s > lim) s = lim;
    return s;
  }
  function tChips(k) {
    const cur = tCur(k),
      first = TOPIC[k].findIndex((_, i) => !tDone(k, i)),
      Lg = L();
    return `<div class="chips tchips">${TOPIC[k]
      .map((t, i) => {
        const open = first < 0 || i <= first;
        return `<button class="chip${i === cur ? " on" : ""}" ${open ? `data-act="tsel-${k}-${i}"` : "disabled"}>${tDone(k, i) ? "✓" : open ? "" : "🔒"} ${i + 1}. ${esc(t.t[Lg])}</button>`;
      })
      .join("")}</div>`;
  }

  const coinPill = () => `<span class="coin">🪙 ${C().coins}</span>`;
  const VIEW_GB = {
    zoo: "zoo",
    farm: "farm",
    market: "market",
    house: "house",
    shopb: "shop",
    me: "me",
    petv: "pet",
  };
  function topHead(title, cs, extra = "", sub = "", cls = "") {
    const gb = VIEW_GB[view];
    return `<div class="thead${cls}"><button class="ib ico" data-go="tomap" aria-label="Mapa">${uic("back", "hbk")}</button><div class="tt"><b>${esc(title)}</b>${cs ? `<small>${esc(cs)}</small>` : ""}${sub}</div>${extra}${gb && view !== "game" ? `<button class="ib wide gbtn" data-act="games-${gb}" aria-label="Hry">${uic("games")} <span>Hry</span></button>` : ""}${helpBtn}</div>`;
  }

  // ── Z-73 obrazovka budovy: nízká lišta, stavový štítek u hlavní stavby ve scéně, učení přes celou obrazovku ──
  let LFS = null;
  const starIc = (n) =>
    `<span class="bst" aria-label="${n} z 5 hvězd">${[0, 1, 2, 3, 4].map((i) => uic(i < n ? "star" : "star-empty", "sti")).join("")}</span>`;
  function bhead(id, title, cs) {
    const rd = (eco().revDay || {})[id] === new Date().toDateString(),
      e = ecoTick(),
      v = Math.floor((e.bank || {})[id] || 0),
      op = ECO.BASE[id] && orderPool(id).length;
    const chips =
      `<span class="bchip" title="Obyvatelé města">${uic("people")}${population()}</span>${id === "farm" ? `<span class="bchip" title="Jídlo na skladě (porce)">🍽️${Math.floor(eco().food.stock)}</span>` : ""}` +
      `<button class="bchip rv${rd ? " dim" : ""}" data-act="review-${id}" aria-label="Opakovat slova" title="${rd ? "Opakovat slova (dnes už bez odměny)" : "Opakovat slova: +1 ⭐ jednou denně"}">${uic("repeat")}${rd ? "" : "<small>+1⭐</small>"}</button>` +
      (op
        ? `<button class="bchip" data-act="orders-${id}" aria-label="Zakázky"><i class="odot"></i>${ordersFor(id).length}</button>`
        : "") +
      (v
        ? `<button class="bchip cn" data-act="collect-${id}" aria-label="Vybrat mince">${uic("coin")}${v}</button>`
        : "");
    return topHead(title, "", chips, starIc(stars(id)), " bh");
  }
  // pozice štítku (0–1) zvlášť pro široký obrázek a obrázek na výšku
  const SLAB = {
    farm: { land: [0.515, 0.28], port: [0.47, 0.165] },
    zoo: { land: [0.52, 0.655], port: [0.5, 0.835] },
    market: { land: [0.5, 0.55], port: [0.5, 0.55] },
  };
  function slab(k, id, warn) {
    const st = bStatus(k),
      N = TOPIC[k].length,
      dn = TOPIC[k].filter((_, i) => tDone(k, i)).length,
      cur = tCur(k),
      T = TOPIC[k][cur],
      [x, y] = SLAB[id][farmOri()] || [0.5, 0.5],
      Lg = L();
    return `<button class="slab${st.todo ? " todo" : ""}" data-act="learn-${k}" style="--x:${x};--y:${y}" aria-label="Učení a úkoly"><span class="sl1">${st.todo ? `<i class="odot w"></i>` : uic(st.done ? "done" : "play", "sli")}<b>${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}/${N}</b><span>${esc(T.t[Lg])}</span></span><i class="sbar"><i style="width:${Math.round((dn / N) * 100)}%"></i></i>${warn ? `<small>${warn}</small>` : ""}</button>`;
  }
  function learnFS(k, title) {
    return `<div class="learnfs" id="learnfs"${LFS === k ? "" : " hidden"}><div class="lfh"><b>${esc(title)}</b><button class="ib" data-act="lfclose" aria-label="Zpět do scény">${uic("close", "lfx")}</button></div>${lvNav(k)}<div id="game"></div></div>`;
  }
  function lvNav(k) {
    const cur = tCur(k),
      N = TOPIC[k].length,
      lim = tLim(k),
      T = TOPIC[k][cur],
      Lg = L(),
      d = tDone(k, cur),
      nx = cur + 1 < N && !tOpen(k, cur + 1);
    const nums = TOPIC[k]
      .map((_, i) => {
        const o = tOpen(k, i) && i <= lim,
          dn = tDone(k, i);
        return `<button class="lvb${dn ? " ok" : ""}${i === cur ? " cur" : ""}${o ? "" : " lk"}" data-act="${o ? `tsel-${k}-${i}` : `tlock-${k}-${i}`}" aria-label="Level ${i + 1}">${o ? (dn ? "✓" : i + 1) : "🔒"}</button>`;
      })
      .join("");
    const right =
      cur < lim
        ? `data-act="tsel-${k}-${cur + 1}"`
        : cur + 1 < N
          ? `data-act="tlock-${k}-${cur + 1}"`
          : "disabled";
    return `<div class="lvnav"><button class="ib" ${cur > 0 ? `data-act="tsel-${k}-${cur - 1}"` : "disabled"} aria-label="Předchozí level">‹</button><div class="lvc"><div class="lvt"><span class="lvn">${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}<i>/${N}</i></span><b>${esc(T.t[Lg])}</b><small>${esc(T.t.cs)}</small><span class="rw">${d ? "✓" : tOpen(k, cur) ? "🎁 20 🪙" : ""}</span></div><div class="lvbs">${nums}</div></div><button class="ib${cur >= lim && cur + 1 < N ? " lkb" : ""}" ${right} aria-label="Další level">${cur < lim || cur + 1 >= N ? "›" : "🔒"}</button></div>${d && cur === lim && nx ? `<div class="lockban"><span class="e">🔒</span><div><b>Level ${cur + 2} je zatím zamčený</b><span><b>${unlockTxt(TGATE[k][cur + 1])}</b> v hlavní budově. Tam se naučíš gramatiku, kterou bude level potřebovat.</span></div><button class="btn sm" data-go="tomap">🏛️ ${bi({ en: "Main building", es: "Edificio principal", cs: "Hlavní budova" })}</button></div>` : ""}`;
  }
  const FURN = {
    sofa: {
      price: 80,
      cs: "pohovka",
      cs4: "pohovku",
      en: ["sofa", "couch"],
      es: ["sofá"],
      esA: "un",
      esD: "el",
      g: [114, 179, 72, 72],
    },
    tv: {
      price: 120,
      cs: "televize",
      cs4: "televizi",
      en: ["TV", "television"],
      es: ["televisión", "tele"],
      esA: "una",
      esD: "la",
      g: [248, 214, 46, 46],
    },
    picture: {
      price: 40,
      cs: "obraz",
      cs4: "obraz",
      en: ["picture", "painting"],
      es: ["cuadro"],
      esA: "un",
      esD: "el",
      g: [160, 105, 40, 40],
    },
    lamp: {
      price: 50,
      cs: "lampa",
      cs4: "lampu",
      en: ["lamp"],
      es: ["lámpara"],
      esA: "una",
      esD: "la",
      g: [190, 190, 36, 36],
    },
    plant: {
      price: 30,
      cs: "květina",
      cs4: "květinu",
      en: ["plant", "flower"],
      es: ["planta"],
      esA: "una",
      esD: "la",
      g: [10, 250, 34, 34],
    },
    rug: {
      price: 60,
      cs: "koberec",
      cs4: "koberec",
      en: ["rug", "carpet"],
      es: ["alfombra"],
      esA: "una",
      esD: "la",
      g: [80, 260, 140, 70],
    },
  };
  Object.keys(FURN).forEach((k) => (FURN[k].id = k));
  const RDEFS = `<defs>
<linearGradient id="rShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>
<linearGradient id="rVig" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
<linearGradient id="rFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98652"/><stop offset="1" stop-color="#9c5f33"/></linearGradient><linearGradient id="rCurt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6e9cf"/><stop offset=".5" stop-color="#fff8e8"/><stop offset="1" stop-color="#e9d6b0"/></linearGradient><linearGradient id="rOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6fb"/><stop offset=".55" stop-color="#dff3ff"/><stop offset=".56" stop-color="#7cc45a"/><stop offset="1" stop-color="#4f9a3a"/></linearGradient>
<linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4f0"/><stop offset="1" stop-color="#d4efff"/></linearGradient>
<linearGradient id="rDoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3fae5a"/><stop offset="1" stop-color="#2c8a45"/></linearGradient>
<linearGradient id="rTable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4e2e"/><stop offset="1" stop-color="#4a2c18"/></linearGradient>
<linearGradient id="rRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ef7a62"/><stop offset="1" stop-color="#c2412f"/></linearGradient>
<linearGradient id="rSofa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d97e6"/><stop offset="1" stop-color="#2f5cc4"/></linearGradient>
<linearGradient id="rGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#c99a2a"/></linearGradient>
<linearGradient id="rPot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e08a55"/><stop offset="1" stop-color="#b65a2e"/></linearGradient>
<radialGradient id="rGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
<radialGradient id="rBall" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#ff9a85"/><stop offset="1" stop-color="#c2412f"/></radialGradient>
<linearGradient id="rScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f86ea"/><stop offset="1" stop-color="#1d3f8f"/></linearGradient>
</defs>`;
  const sh = (x, y, rx, ry = 4, o = 0.18) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(60,30,10,${o})"/>`;
  const leaf = (x, y, a, l = 16, c = "#3fae5a") =>
    `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0 0 Q${l * 0.35} ${-l * 0.45} 0 ${-l} Q${-l * 0.35} ${-l * 0.45} 0 0Z" fill="${c}"/><path d="M0 0V${-l * 0.85}" stroke="rgba(255,255,255,.35)" stroke-width=".8"/></g>`;
  const FART = {
    rug: `<ellipse cx="215" cy="248" rx="86" ry="15" fill="rgba(60,30,10,.12)"/><ellipse cx="215" cy="246" rx="84" ry="13" fill="#c13b79"/><ellipse cx="215" cy="246" rx="70" ry="10" fill="none" stroke="#f7d3e4" stroke-width="2" stroke-dasharray="6 4"/><ellipse cx="215" cy="246" rx="52" ry="7" fill="#e86f9a"/><ellipse cx="200" cy="243" rx="30" ry="3" fill="rgba(255,255,255,.25)"/>`,
    sofa:
      sh(85, 243, 74, 5) +
      `<rect x="22" y="182" width="126" height="40" rx="12" fill="url(#rSofa)"/><rect x="30" y="186" width="54" height="26" rx="8" fill="#5a86de"/><rect x="88" y="186" width="54" height="26" rx="8" fill="#5a86de"/><path d="M34 190h46M92 190h46" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/><rect x="16" y="208" width="138" height="28" rx="10" fill="url(#rSofa)"/><rect x="12" y="196" width="18" height="40" rx="8" fill="#3566d6"/><rect x="140" y="196" width="18" height="40" rx="8" fill="#3566d6"/><path d="M16 200h10M144 200h10" stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-linecap="round"/><rect x="40" y="194" width="20" height="16" rx="5" fill="#ffd23f" transform="rotate(-10 50 202)"/><rect x="24" y="235" width="7" height="8" rx="1" fill="#5a3a1a"/><rect x="139" y="235" width="7" height="8" rx="1" fill="#5a3a1a"/>`,
    tv: `<rect x="150" y="95" width="64" height="40" rx="4" fill="rgba(0,0,0,.18)"/><rect x="148" y="92" width="64" height="40" rx="4" fill="#1d1f24"/><rect x="152" y="96" width="56" height="32" rx="1.5" fill="url(#rScreen)"/><path d="M160 124 l10 -10 l8 6 l12 -12 l16 16z" fill="#86a8ff"/><circle cx="196" cy="104" r="4" fill="#ffd23f"/><path d="M152 96 L176 96 L152 118Z" fill="rgba(255,255,255,.18)"/><circle cx="208" cy="130" r="1" fill="#46c27d"/>`,
    picture: `<rect x="252" y="81" width="44" height="34" fill="rgba(0,0,0,.18)"/><rect x="250" y="78" width="44" height="34" fill="url(#rGold)"/><rect x="254" y="82" width="36" height="26" fill="#bfe3ee"/><path d="M254 108 l12 -12 l8 8 l6 -5 l10 9z" fill="#4c9a5a"/><circle cx="282" cy="90" r="4" fill="#ffd23f"/><path d="M250 78h44l-4 4h-36z" fill="rgba(255,255,255,.4)"/>`,
    lamp:
      `<circle cx="164" cy="140" r="34" fill="url(#rGlow)"/>` +
      sh(164, 243, 14, 3.5, 0.25) +
      `<rect x="162" y="150" width="4" height="90" fill="#4a4a52"/><rect x="162" y="150" width="1.4" height="90" fill="rgba(255,255,255,.35)"/><path d="M151 150 h26 l-6 -22 h-14z" fill="#ffd23f"/><path d="M157 128 h4 l-4 22 h-6z" fill="rgba(255,255,255,.45)"/><ellipse cx="164" cy="241" rx="10" ry="3" fill="#4a4a52"/>`,
    plant:
      `<path d="M206 186 h20 l-2 14 h-16z" fill="url(#rPot)"/><rect x="204" y="183" width="24" height="5" rx="1.5" fill="#c96a3a"/>` +
      leaf(216, 184, -35, 18) +
      leaf(216, 184, 30, 17, "#4fbf68") +
      leaf(216, 184, -5, 22, "#2f8a47") +
      leaf(216, 184, 60, 13) +
      leaf(216, 184, -65, 13, "#4fbf68"),
  };
  const PAINT = [
    ["#f6efe3", "white"],
    ["#d6e6fb", "blue"],
    ["#dff2e3", "green"],
    ["#f8dcd6", "red"],
  ];
  function chairArt(x) {
    return (
      sh(x + 16, 252, 20, 3.5, 0.22) +
      `<path d="M${x + 2} 196 q0 -16 14 -16 q14 0 14 16 v28 h-28z" fill="url(#rRed)"/><path d="M${x + 6} 194 q1 -9 10 -10" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="${x - 3}" y="214" width="38" height="14" rx="6" fill="#e0614f"/><rect x="${x - 3}" y="214" width="38" height="4" rx="2" fill="rgba(255,255,255,.35)"/><rect x="${x - 5}" y="206" width="8" height="24" rx="4" fill="#c94a37"/><rect x="${x + 29}" y="206" width="8" height="24" rx="4" fill="#c94a37"/><path d="M${x + 1} 228 l-2 24 M${x + 31} 228 l2 24" stroke="#6a3a1e" stroke-width="3.5" stroke-linecap="round"/>`
    );
  }
  // Z-49 místnosti jako malované obrázky (img/scenes, 4:3 = 400×300); obývák je prázdný a koupený nábytek se do něj vykreslí na pevná místa
  const SCENE_V = "12012116";
  const sceneImg = (n) =>
    `<image href="img/scenes/${n}.webp?v=${SCENE_V}" width="300" height="400"/>` +
    (n === "kitchen" ? KITCAL : "");
  const sticker = (en, emo, x, y, s) => {
    const src = cardSrc(en);
    return src
      ? `<g><rect x="${x - s / 2 + 2}" y="${y - s / 2 + 3}" width="${s}" height="${s}" rx="${s * 0.2}" fill="rgba(60,30,10,.22)"/><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#FFF8EC"/><image href="${src}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" style="clip-path:inset(0 round ${s * 0.2}px)"/></g>`
      : `<text x="${x}" y="${y + s * 0.32}" font-size="${s * 0.9}" text-anchor="middle">${emo}</text>`;
  };
  const LIV_WALL = ["0,28 300,28 300,203 0,203"];
  function roomSVG(own, ghost, wall, li = 0) {
    const o = [sceneImg("living")];
    if (wall && wall !== "#f6efe3")
      o.push(
        `<g style="mix-blend-mode:multiply" opacity=".45">${LIV_WALL.map((p) => `<polygon points="${p}" fill="${wall}"/>`).join("")}</g>`,
      );
    // stůl a židle (1. level domu: Věci)
    o.push(sticker("table", "🪑", 165, 290, 62), sticker("chair", "🪑", 100, 300, 46));
    ["rug", "plant", "picture", "lamp", "tv", "sofa"].forEach((k) => {
      if (!own[k]) return;
      const [x, y, w, h] = FURN[k].g;
      if (k === "rug")
        o.push(
          `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 3}" fill="#e0614f" opacity=".55"/>`,
        );
      else o.push(sticker(k, k === "plant" ? "🪴" : "", x + w / 2, y + h / 2, w));
    });
    if (ghost)
      Object.values(FURN).forEach((f) => {
        if (own[f.id]) return;
        const [x, y, w, h] = f.g;
        o.push(
          `<g class="tap ghost" data-act="fbuy-${f.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="rgba(255,255,255,.45)" stroke="#2f9e6a" stroke-width="2" stroke-dasharray="5 4"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#2f9e6a">+</text></g>`,
        );
      });
    return o.join("");
  }
  const colName = (k) => {
    const cl = WD[k];
    return `${esc(L() === "es" ? cl[2] : cl[1])}<small>${cl[0]}</small>`;
  };
  function topicDone(k, i, title, sub, art) {
    if (k === "body" && i === 0 && C().onb === 2) {
      const c = C();
      c.onb = 3;
      const q = c.quiz || (c.quiz = {});
      q[tKey(k, i)] = true;
      LFS = null;
      save();
      return chapterDone(1, c.t1pct || 100);
    }
    SND.play("level", 0.45, { fade: 2 });
    LFS = null;
    document.body.classList.remove("lfs");
    const c = C();
    addStar(k, 1);
    dailyMark("lesson");
    c.walkPend = 1;
    const q = c.quiz || (c.quiz = {});
    q[tKey(k, i)] = true;
    finishRun(tKey(k, i));
    earn(20, k === "zoo" ? "zoo" : "main");
    c.tsel = c.tsel || {};
    delete c.tsel[k];
    save();
    render();
    party(title, "+20 🪙" + WAIT, sub, art, 3600);
  }
  function renderHouse() {
    const c = C(),
      own = c.own || (c.own = {}),
      Lg = L(),
      i = tCur("living"),
      T = TOPIC.living[i];
    const RM = T.room || T.hdr || ROOMS[0];
    body().innerHTML = `${topHead(RM[Lg], RM.cs, tDone("living", 0) ? coinPill() : "")}${lvNav("living")}<div id="game"></div><div class="cards" id="hinfo"></div>`;
    if (lockCard("living")) return;
    topicGame($("#game"), {
      key: tKey("living", i),
      sents: T.sents,
      qa: T.qa,
      vb: [0, 0, 300, 400],
      targets: withLabel(T.targets),
      svg: (g) => (T.scene ? T.scene() : roomSVG(own, false, g ? c.paint : null, g ? 0 : i)),
      areas: T.num ? null : T.scene && T.room ? String(T.room.en).toLowerCase() : "living",
      onDone: () =>
        topicDone(
          "living",
          i,
          `${ui("level")} ${i + 1} ✓`,
          ((N) =>
            N
              ? bi({
                  en: `Next: ${N.t.en}.`,
                  es: `Siguiente: ${N.t.es}.`,
                  cs: `Další level: ${N.t.cs}${TGATE.living[i + 1] > (c.ch || 0) ? ` (otevře se po kapitole ${TGATE.living[i + 1]})` : ""}.`,
                })
              : bi({
                  en: "Your whole house is open!",
                  es: "¡Toda tu casa está abierta!",
                  cs: "Celý dům je otevřený!",
                }))(TOPIC.living[i + 1]),
          A.CRIT[2],
        ),
    });
    const cards = [];
    if (tDone("living", 0))
      cards.push(
        c.b.shop
          ? `<div class="ccard"><div><b>🛒 ${bi({ en: "Shopping", es: "De compras", cs: "Nákup" })}</b><span>${shopLv() >= SHOPB.length ? "Nábytek a barvy na zeď koupíš v obchodě." : "Nábytek si v obchodě prohlédneš. Nakupovat půjde po 4. levelu obchodu."}</span></div><button class="btn" data-act="go-store">${bi({ en: "Go to the shop", es: "Ir a la tienda", cs: "Jít do obchodu" })}</button></div>`
          : `<div class="ccard"><div><b>🔒 🛒 ${bi({ en: "Shopping", es: "De compras", cs: "Nákup" })}</b><span>Nábytek koupíš v obchodě. Obchod se otevře po kapitole ${needLv({ id: "shop" })} v hlavní budově.</span></div></div>`,
      );
    $("#hinfo").innerHTML = cards.join("");
    if ((c.newFurn || []).length) {
      const nf = c.newFurn;
      c.newFurn = [];
      save();
      setTimeout(() => A.toast(`✨ ${nf.map((id) => FURN[id][L()][0]).join(", ")}`), 400);
      const sv = $("#game svg");
      if (sv) sv.classList.add("newin");
    }
  }

  // ── postava ──
  const HAIRC = [
    ["#6b4226", "brown"],
    ["#2a1d14", "black"],
    ["#c0522b", "red"],
    ["#e8e4dc", "white"],
  ];
  const SHIRTC = [
    ["#4a7bd6", "blue"],
    ["#e0614f", "red"],
    ["#3fae5a", "green"],
    ["#2a2a2a", "black"],
    ["#f4f4f4", "white"],
  ];
  // Z-52 postava a mazlíček: malované obrázky 3:4 (img/scenes/me-*, pet-*), klikací části těla, oblečení jako kartičky (šatník)
  const BODYP = [
    ["head", "hlava", "la cabeza", 176, 58, 26],
    ["hair", "vlasy", "el pelo", 140, 26, 18],
    ["eye", "oko", "el ojo", 131, 77, 9],
    ["ear", "ucho", "la oreja", 98, 86, 11],
    ["nose", "nos", "la nariz", 147, 89, 8],
    ["mouth", "pusa", "la boca", 148, 105, 11],
    ["neck", "krk", "el cuello", 148, 124, 10],
    ["arm", "paže", "el brazo", 100, 168, 16],
    ["hand", "ruka", "la mano", 68, 226, 18],
    ["finger", "prst", "el dedo", 236, 242, 9],
    ["belly", "bříško", "la barriga", 150, 200, 22],
    ["leg", "noha", "la pierna", 176, 282, 18],
    ["knee", "koleno", "la rodilla", 124, 306, 11],
    ["foot", "chodidlo", "el pie", 118, 362, 20],
  ];
  const PETP = {
    dog: [
      ["head", "hlava", "la cabeza", 112, 58, 30],
      ["ear", "ucho", "la oreja", 35, 110, 24],
      ["eye", "oko", "el ojo", 117, 95, 10],
      ["nose", "nos", "la nariz", 65, 95, 12],
      ["mouth", "pusa", "la boca", 86, 122, 13],
      ["collar", "obojek", "el collar", 110, 160, 16],
      ["fur", "srst", "el pelo", 182, 205, 34],
      ["leg", "noha", "la pata", 130, 282, 18],
      ["paw", "tlapka", "la pata", 65, 345, 18],
      ["tail", "ocas", "la cola", 245, 140, 28],
      ["bowl", "miska", "el cuenco", 65, 375, 30],
      ["bone", "kost", "el hueso", 190, 355, 26],
    ],
    cat: [
      ["head", "hlava", "la cabeza", 122, 62, 30],
      ["ear", "ucho", "la oreja", 70, 48, 18],
      ["eye", "oko", "el ojo", 136, 98, 10],
      ["nose", "nos", "la nariz", 93, 112, 8],
      ["mouth", "pusa", "la boca", 101, 126, 10],
      ["collar", "obojek", "el collar", 100, 182, 14],
      ["fur", "srst", "el pelo", 170, 240, 34],
      ["leg", "noha", "la pata", 130, 290, 16],
      ["paw", "tlapka", "la pata", 75, 335, 16],
      ["tail", "ocas", "la cola", 258, 150, 26],
      ["bowl", "miska", "el cuenco", 55, 362, 28],
      ["ball", "míč", "la pelota", 265, 360, 25],
    ],
  };
  // Z-70 klikací oblasti v souřadnicích obrázku 0–1: ["e",cx,cy,rx,ry,(vyjmout)] elipsa, ["p",[x,y,…],(vyjmout)] polygon
  const AREAS = {
    "me-boy": {
      hair: [["e", 0.5, 0.08, 0.2, 0.07]],
      head: [["e", 0.5, 0.165, 0.173, 0.14]],
      eye: [
        ["e", 0.44, 0.185, 0.03, 0.028],
        ["e", 0.553, 0.185, 0.03, 0.028],
      ],
      ear: [
        ["e", 0.353, 0.225, 0.03, 0.033],
        ["e", 0.653, 0.225, 0.03, 0.033],
      ],
      nose: [["e", 0.5, 0.21, 0.02, 0.015]],
      mouth: [["e", 0.5, 0.26, 0.043, 0.022]],
      neck: [["e", 0.5, 0.307, 0.04, 0.018]],
      arm: [
        ["p", [0.317, 0.395, 0.367, 0.415, 0.32, 0.53, 0.267, 0.515]],
        ["p", [0.683, 0.395, 0.633, 0.415, 0.68, 0.53, 0.733, 0.515]],
      ],
      hand: [
        ["e", 0.26, 0.565, 0.073, 0.048],
        ["e", 0.74, 0.565, 0.073, 0.048],
      ],
      finger: [
        ["e", 0.233, 0.583, 0.053, 0.035],
        ["e", 0.767, 0.583, 0.053, 0.035],
      ],
      belly: [["e", 0.5, 0.49, 0.107, 0.05]],
      tshirt: [
        [
          "p",
          [
            0.317, 0.355, 0.417, 0.31, 0.583, 0.31, 0.683, 0.355, 0.667, 0.43, 0.62, 0.42, 0.62,
            0.555, 0.373, 0.555, 0.373, 0.42, 0.327, 0.43,
          ],
        ],
      ],
      shorts: [["p", [0.333, 0.535, 0.66, 0.535, 0.66, 0.715, 0.333, 0.715]]],
      leg: [
        ["e", 0.427, 0.78, 0.043, 0.09],
        ["e", 0.573, 0.78, 0.043, 0.09],
      ],
      knee: [
        ["e", 0.427, 0.75, 0.037, 0.025],
        ["e", 0.573, 0.75, 0.037, 0.025],
      ],
      foot: [
        ["e", 0.383, 0.92, 0.1, 0.04],
        ["e", 0.617, 0.92, 0.1, 0.04],
      ],
      shoes: [
        ["e", 0.383, 0.92, 0.1, 0.04],
        ["e", 0.617, 0.92, 0.1, 0.04],
      ],
      hat: [["e", 0.113, 0.5, 0.1, 0.075]],
      glasses: [["e", 0.887, 0.5, 0.1, 0.075]],
    },
    "me-girl": {
      hair: [
        ["e", 0.5, 0.1, 0.2, 0.085],
        ["e", 0.323, 0.23, 0.06, 0.09],
        ["e", 0.69, 0.242, 0.093, 0.105],
      ],
      head: [["e", 0.49, 0.19, 0.167, 0.14]],
      eye: [
        ["e", 0.433, 0.195, 0.03, 0.028],
        ["e", 0.543, 0.195, 0.03, 0.028],
      ],
      ear: [
        ["e", 0.36, 0.23, 0.027, 0.03],
        ["e", 0.627, 0.23, 0.027, 0.03],
      ],
      nose: [["e", 0.493, 0.223, 0.02, 0.015]],
      mouth: [["e", 0.5, 0.265, 0.043, 0.02]],
      neck: [["e", 0.493, 0.31, 0.037, 0.018]],
      arm: [
        ["p", [0.343, 0.395, 0.387, 0.415, 0.327, 0.53, 0.28, 0.515]],
        ["p", [0.643, 0.395, 0.6, 0.415, 0.66, 0.53, 0.707, 0.515]],
      ],
      hand: [
        ["e", 0.26, 0.57, 0.073, 0.048],
        ["e", 0.727, 0.57, 0.073, 0.048],
      ],
      finger: [
        ["e", 0.233, 0.583, 0.053, 0.035],
        ["e", 0.753, 0.583, 0.053, 0.035],
      ],
      belly: [["e", 0.487, 0.49, 0.1, 0.045]],
      tshirt: [
        [
          "p",
          [
            0.333, 0.35, 0.427, 0.32, 0.56, 0.32, 0.65, 0.35, 0.633, 0.425, 0.593, 0.415, 0.593,
            0.535, 0.373, 0.535, 0.373, 0.415, 0.333, 0.425,
          ],
        ],
      ],
      shorts: [["p", [0.333, 0.515, 0.64, 0.515, 0.64, 0.69, 0.333, 0.69]]],
      leg: [
        ["e", 0.413, 0.77, 0.043, 0.095],
        ["e", 0.567, 0.77, 0.043, 0.095],
      ],
      knee: [
        ["e", 0.413, 0.75, 0.037, 0.025],
        ["e", 0.567, 0.75, 0.037, 0.025],
      ],
      foot: [
        ["e", 0.367, 0.92, 0.093, 0.04],
        ["e", 0.6, 0.92, 0.093, 0.04],
      ],
      shoes: [
        ["e", 0.367, 0.92, 0.093, 0.04],
        ["e", 0.6, 0.92, 0.093, 0.04],
      ],
      hat: [["e", 0.113, 0.5, 0.1, 0.075]],
      glasses: [["e", 0.887, 0.5, 0.1, 0.075]],
    },
    "pet-dog": {
      head: [["e", 0.383, 0.25, 0.283, 0.175]],
      ear: [
        ["e", 0.15, 0.237, 0.073, 0.105],
        ["e", 0.6, 0.28, 0.1, 0.13],
      ],
      eye: [
        ["e", 0.25, 0.188, 0.033, 0.033],
        ["e", 0.383, 0.22, 0.047, 0.035],
      ],
      nose: [["e", 0.217, 0.233, 0.047, 0.028]],
      mouth: [["e", 0.25, 0.338, 0.073, 0.037]],
      collar: [["p", [0.26, 0.405, 0.5, 0.375, 0.52, 0.43, 0.28, 0.465]]],
      fur: [["e", 0.56, 0.555, 0.317, 0.145]],
      tail: [["e", 0.833, 0.362, 0.12, 0.13]],
      leg: [
        ["e", 0.217, 0.68, 0.073, 0.095],
        ["e", 0.427, 0.705, 0.073, 0.095],
        ["e", 0.62, 0.68, 0.067, 0.08],
        ["e", 0.833, 0.67, 0.073, 0.1],
      ],
      paw: [
        ["e", 0.217, 0.775, 0.087, 0.045],
        ["e", 0.417, 0.787, 0.087, 0.045],
        ["e", 0.62, 0.75, 0.077, 0.037],
        ["e", 0.833, 0.775, 0.087, 0.045],
      ],
      bowl: [["e", 0.217, 0.875, 0.153, 0.06]],
      bone: [["e", 0.633, 0.87, 0.14, 0.04]],
    },
    "pet-cat": {
      head: [["e", 0.407, 0.275, 0.24, 0.175]],
      ear: [
        ["e", 0.267, 0.15, 0.073, 0.08],
        ["e", 0.55, 0.188, 0.087, 0.092],
      ],
      eye: [
        ["e", 0.21, 0.275, 0.03, 0.033],
        ["e", 0.34, 0.295, 0.043, 0.037],
      ],
      nose: [["e", 0.217, 0.307, 0.027, 0.018]],
      mouth: [["e", 0.24, 0.375, 0.05, 0.033]],
      collar: [["p", [0.24, 0.45, 0.493, 0.45, 0.493, 0.5, 0.253, 0.495]]],
      fur: [["e", 0.573, 0.63, 0.317, 0.15]],
      tail: [["e", 0.8, 0.412, 0.107, 0.17]],
      leg: [
        ["e", 0.267, 0.662, 0.06, 0.09],
        ["e", 0.417, 0.7, 0.067, 0.09],
        ["e", 0.583, 0.71, 0.06, 0.065],
        ["e", 0.75, 0.7, 0.073, 0.09],
      ],
      paw: [
        ["e", 0.26, 0.775, 0.07, 0.04],
        ["e", 0.417, 0.807, 0.07, 0.04],
        ["e", 0.593, 0.77, 0.063, 0.035],
        ["e", 0.75, 0.795, 0.07, 0.04],
      ],
      bowl: [["e", 0.183, 0.875, 0.14, 0.052]],
      ball: [["e", 0.81, 0.887, 0.097, 0.065]],
    },
    living: {
      wall: [["p", [0.027, 0.195, 0.973, 0.195, 0.973, 0.54, 0.027, 0.54], ["window", "door"]]],
      window: [["p", [0.147, 0.225, 0.42, 0.225, 0.42, 0.49, 0.147, 0.49]]],
      door: [["p", [0.747, 0.26, 0.967, 0.26, 0.967, 0.555, 0.747, 0.555]]],
      floor: [["p", [0.0, 0.54, 1.0, 0.54, 1.0, 1.0, 0.0, 1.0], ["table", "chair"]]],
      table: [["e", 0.55, 0.725, 0.12, 0.085]],
      chair: [["e", 0.333, 0.75, 0.087, 0.065]],
    },
    kitchen: {
      calendar: [["p", [0.74, 0.115, 0.873, 0.115, 0.873, 0.22, 0.74, 0.22]]],
      fridge: [["p", [0.007, 0.3, 0.167, 0.3, 0.167, 0.595, 0.007, 0.595]]],
      cupboard: [
        ["p", [0.733, 0.22, 0.987, 0.22, 0.987, 0.595, 0.733, 0.595]],
        ["p", [0.327, 0.48, 0.747, 0.48, 0.747, 0.59, 0.327, 0.59]],
      ],
      cup: [
        ["e", 0.207, 0.215, 0.037, 0.025],
        ["e", 0.283, 0.215, 0.037, 0.025],
      ],
      oven: [["p", [0.173, 0.425, 0.327, 0.425, 0.327, 0.59, 0.173, 0.59]]],
      sink: [["p", [0.453, 0.35, 0.633, 0.35, 0.633, 0.48, 0.453, 0.48]]],
      plate: [["e", 0.083, 0.2, 0.057, 0.043]],
    },
    bedroom: {
      book: [["e", 0.44, 0.525, 0.063, 0.028]],
      clock: [["e", 0.757, 0.188, 0.09, 0.068]],
      wardrobe: [["p", [0.593, 0.287, 0.967, 0.287, 0.967, 0.705, 0.593, 0.705]]],
      pillow: [["e", 0.227, 0.53, 0.103, 0.037]],
      bed: [["p", [0.033, 0.43, 0.393, 0.43, 0.393, 0.83, 0.033, 0.83]]],
      blanket: [["p", [0.04, 0.555, 0.4, 0.555, 0.4, 0.73, 0.04, 0.73]]],
    },
    bathroom: {
      shower: [["p", [0.073, 0.19, 0.273, 0.19, 0.273, 0.49, 0.073, 0.49]]],
      mirror: [["e", 0.6, 0.25, 0.103, 0.1]],
      towel: [["p", [0.293, 0.25, 0.427, 0.25, 0.427, 0.415, 0.293, 0.415]]],
      bath: [["p", [0.013, 0.525, 0.433, 0.525, 0.433, 0.765, 0.013, 0.765]]],
      soap: [["e", 0.733, 0.517, 0.047, 0.022]],
      toilet: [["p", [0.773, 0.455, 0.973, 0.455, 0.973, 0.765, 0.773, 0.765]]],
    },
  };
  const AKEY = {
    eyes: "eye",
    hands: "hand",
    fingers: "finger",
    legs: "leg",
    ears: "ear",
    paws: "paw",
    feet: "foot",
    "t-shirt": "tshirt",
  };
  const akey = (k) => AKEY[k] || k;
  const shPts = (s) => {
    const P = [];
    for (let i = 0; i < s[1].length; i += 2) P.push([s[1][i] * 300, s[1][i + 1] * 400]);
    return P;
  };
  const shEx = (s) => (s[0] === "e" ? s[5] : s[2]) || [];
  function inShape(s, x, y, t = 0) {
    if (s[0] === "e") {
      const cx = s[1] * 300,
        cy = s[2] * 400,
        rx = s[3] * 300 + t,
        ry = s[4] * 400 + t;
      return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    }
    const P = shPts(s);
    let ins = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i],
        [xj, yj] = P[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    if (ins || !t) return ins;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [ax, ay] = P[j],
        [bx, by] = P[i],
        dx = bx - ax,
        dy = by - ay,
        l = dx * dx + dy * dy || 1,
        u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
      if (Math.hypot(ax + u * dx - x, ay + u * dy - y) <= t) return true;
    }
    return false;
  }
  const shSize = (s) => {
    if (s[0] === "e") return Math.PI * s[3] * 300 * s[4] * 400;
    const P = shPts(s);
    let a = 0;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++)
      a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]);
    return Math.abs(a / 2);
  };
  // zásah do hledané části: true/false, null = obrázek ani část nemají oblasti (pak platí starý bod)
  function areaHit(img, k, x, y, t) {
    const A_ = AREAS[img],
      L_ = A_ && A_[akey(k)];
    if (!L_) return null;
    return L_.some(
      (s) =>
        inShape(s, x, y, t) &&
        !shEx(s).some((k2) => (A_[k2] || []).some((s2) => inShape(s2, x, y, 0))),
    );
  }
  // co je na místě klepnutí (nejmenší oblast, která bod obsahuje); keys = jen tyto části
  function areaAt(img, x, y, t, keys) {
    const A_ = AREAS[img];
    if (!A_) return null;
    let best = null,
      bs = 1e12;
    Object.entries(A_).forEach(([k, L_]) => {
      if (keys && !keys.includes(k)) return;
      L_.forEach((s, i) => {
        if (!inShape(s, x, y, t)) return;
        const z = shSize(s);
        if (z < bs) {
          bs = z;
          best = { k, s, i };
        }
      });
    });
    return best;
  }
  const shCenter = (s) => {
    if (s[0] === "e") return [s[1] * 300, s[2] * 400];
    const P = shPts(s);
    return [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
  };
  const shSVG = (s, cls) =>
    s[0] === "e"
      ? `<ellipse class="${cls}" cx="${s[1] * 300}" cy="${s[2] * 400}" rx="${s[3] * 300}" ry="${s[4] * 400}"/>`
      : `<polygon class="${cls}" points="${shPts(s)
          .map((p) => p.join(","))
          .join(" ")}"/>`;
  // zvýrazní všechny oblasti hledané části (po chybě) nebo všechny oblasti obrázku (dev přepínač)
  function areaMark(sv, img, k, cls = "aok") {
    sv.querySelectorAll(".amk").forEach((n) => n.remove());
    const A_ = AREAS[img],
      L_ = A_ && A_[akey(k)];
    if (!L_) return false;
    sv.insertAdjacentHTML(
      "beforeend",
      `<g class="amk">${L_.map((s) => shSVG(s, cls)).join("")}</g>`,
    );
    return true;
  }
  function areaDev(sv, img) {
    sv.querySelectorAll(".adev").forEach((n) => n.remove());
    const A_ = AREAS[img];
    if (!A_ || !(DEV() && A.S.devAreas)) return;
    sv.insertAdjacentHTML(
      "beforeend",
      `<g class="adev" pointer-events="none">${Object.entries(A_)
        .map(([k, L_]) =>
          L_.map((s) => {
            const [cx, cy] = shCenter(s);
            return (
              shSVG(s, "adv") +
              `<text x="${cx}" y="${cy}" font-size="9" text-anchor="middle" fill="#000">${k}</text>`
            );
          }).join(""),
        )
        .join("")}</g>`,
    );
  }
  const devAreaBtn = () =>
    DEV()
      ? `<button class="ib" id="adev" title="Zobrazit klikací oblasti (dev)">${A.S.devAreas ? "🟩" : "⬜"}</button>`
      : "";
  function devAreaWire(root, sv, img) {
    const b = root.querySelector("#adev");
    if (b)
      b.onclick = (e) => {
        e.stopPropagation();
        A.S.devAreas = !A.S.devAreas;
        b.textContent = A.S.devAreas ? "🟩" : "⬜";
        areaDev(sv, img);
      };
    areaDev(sv, img);
  }
  const svTol = (sv) => {
    const m = sv.getScreenCTM();
    return 9 / ((m && m.a) || 1);
  };
  const partsOf = (a) => a.map(([en, cs, es, x, y, r]) => ({ en, cs, es, x, y, r }));
  const meScene = (g, ward) =>
    `<image href="img/scenes/me-${g === "f" ? "girl" : "boy"}.webp?v=${SCENE_V}" width="300" height="400"/>${(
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
    if (lockCard("body")) return;
    const tg = withLabel(typeof T.targets === "function" ? T.targets(p.g) : T.targets);
    topicGame($("#game"), {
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

  // ── mazlíček ──
  const FURC = {
    brown: null,
    white: { fur: "#f2efe8", head: "#fffdf8", leg: "#e3ddd2", ear: "#d8cfc2", tail: "#e3ddd2" },
    black: { fur: "#3a3a3a", head: "#4a4a4a", leg: "#2a2a2a", ear: "#1a1a1a", tail: "#2a2a2a" },
  };
  const PAL2 = {
    ear: "#1a1a1a",
    eye: "#3b6fd8",
    paw: "#ffffff",
    tongue: "#e0614f",
    nose: "#e0614f",
    fur: "#b87a40",
    head: "#c98b4f",
    leg: "#a86f3a",
    tail: "#b87a40",
  };
  function petItem(id) {
    const k = C().pet && C().pet.kind;
    if (id === "collar")
      return {
        id,
        price: 40,
        cs: "obojek",
        cs4: "obojek",
        en: ["collar"],
        es: ["collar"],
        esA: "un",
        esD: "el",
      };
    return k === "cat"
      ? {
          id,
          price: 120,
          cs: "pelíšek",
          cs4: "pelíšek",
          en: ["cat bed", "pet bed", "bed"],
          es: ["cama para gatos", "cama"],
          esA: "una",
          esD: "la",
        }
      : {
          id,
          price: 120,
          cs: "psí bouda",
          cs4: "psí boudu",
          en: ["dog house", "kennel", "doghouse"],
          es: ["caseta", "caseta para perros"],
          esA: "una",
          esD: "la",
        };
  }
  function renderPetV() {
    const c = C(),
      own = c.own || (c.own = {}),
      p = c.pet,
      Lg = L();
    if (!p) {
      view = "map";
      return render();
    }
    const i = tCur("pet"),
      T = TOPIC.pet[i];
    body().innerHTML = `${topHead(p.name, "", (tDone("pet", 0) ? coinPill() : "") + `<button class="ib wide" data-act="feed">🦴</button>`)}${lvNav("pet")}<div id="game"></div><div class="cards" id="pinfo"></div>`;
    if (lockCard("pet")) return;
    const tg = withLabel(T.targets(p.kind));
    topicGame($("#game"), {
      key: tKey("pet", i),
      sents: T.sents,
      qa: T.qa,
      vb: [0, 0, 300, 400],
      targets: tg,
      svg: () => petScene(p.kind),
      tap: nounLevel(tg),
      parts: partsOf(PETP[p.kind === "cat" ? "cat" : "dog"]),
      areas: p.kind === "cat" ? "pet-cat" : "pet-dog",
      onDone: () =>
        topicDone(
          "pet",
          i,
          `${ui("level")} ${i + 1} ✓`,
          bi(
            [
              {
                en: `Now you can buy things for ${p.name}!`,
                es: `¡Ya puedes comprar cosas para ${p.name}!`,
                cs: `Teď můžeš kupovat věci pro ${p.name}!`,
              },
              {
                en: `Now you can choose ${p.name}'s color!`,
                es: `¡Ya puedes elegir el color de ${p.name}!`,
                cs: `Teď můžeš vybrat barvu srsti!`,
              },
              {
                en: `${p.name} loves the new ball!`,
                es: `¡A ${p.name} le encanta la pelota!`,
                cs: `${p.name} má radost z míče!`,
              },
              {
                en: "Great! More levels soon.",
                es: "¡Genial! Pronto más niveles.",
                cs: "Výborně! Další levely brzy.",
              },
            ][i] || { en: "Great job!", es: "¡Muy bien!", cs: "Výborně!" },
          ),
          `<img src="img/map/${p.kind === "cat" ? "cat" : "dog"}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
        ),
    });
    const items = ["collar", "home"].map(petItem),
      cards = [];
    if (tDone("pet", 0))
      cards.push(
        `<div class="ccard slim"><div><b>${bi({ en: `Things for ${p.name}`, es: `Cosas para ${p.name}`, cs: `Věci pro ${p.name}` })}</b><div class="pre strip">${items.map((f) => `<button class="pchip fbtn" ${own[f.id] ? "disabled" : `data-act="pbuy-${f.id}"`}><b>${esc(f[Lg][0])}</b><i>${own[f.id] ? "✓" : f.price + " 🪙"}</i></button>`).join("")}</div></div></div>`,
      );
    $("#pinfo").innerHTML = cards.join("");
  }

  // ── další místnosti domu (kreslené čelně jako obývák) ──
  const wallBase = (c1, c2) =>
    RDEFS +
    `<rect width="400" height="190" fill="${c1}"/><rect width="400" height="190" fill="url(#rShade)"/><rect width="400" height="300" fill="url(#rVig)"/><rect width="400" height="7" fill="rgba(255,255,255,.6)"/>`;
  const tileFloor = (a, b) =>
    `<rect y="190" width="400" height="110" fill="${a}"/>${Array.from({ length: 10 }, (_, i) => Array.from({ length: 4 }, (_, j) => ((i + j) % 2 ? `<rect x="${i * 40}" y="${190 + j * 28}" width="40" height="28" fill="${b}"/>` : "")).join("")).join("")}<rect y="190" width="400" height="110" fill="url(#rShade)" opacity=".4"/><rect y="186" width="400" height="5" fill="rgba(0,0,0,.08)"/>`;
  function kitchenSVG() {
    return (
      wallBase("#eaf3ea") +
      tileFloor("#e9e3d6", "#d6ccb8") +
      // fridge
      `<ellipse cx="55" cy="252" rx="40" ry="4" fill="rgba(0,0,0,.15)"/><rect x="20" y="58" width="72" height="192" rx="8" fill="#f4f7fb" stroke="#c9d3df" stroke-width="2"/><rect x="20" y="58" width="72" height="66" rx="8" fill="#ffffff" stroke="#c9d3df" stroke-width="2"/><rect x="80" y="78" width="5" height="30" rx="2" fill="#9aa8b8"/><rect x="80" y="138" width="5" height="40" rx="2" fill="#9aa8b8"/><rect x="24" y="62" width="10" height="180" fill="rgba(255,255,255,.7)"/>` +
      // cupboards above counter
      `<rect x="190" y="48" width="118" height="64" rx="4" fill="#d9b27c" stroke="#b88a52" stroke-width="2"/><line x1="249" y1="48" x2="249" y2="112" stroke="#b88a52" stroke-width="2"/><circle cx="242" cy="96" r="3" fill="#7a4e24"/><circle cx="256" cy="96" r="3" fill="#7a4e24"/><rect x="192" y="50" width="114" height="5" fill="rgba(255,255,255,.35)"/>` +
      // oven / cooker
      `<rect x="108" y="150" width="76" height="100" rx="4" fill="#e7e9ee" stroke="#b8bdc8" stroke-width="2"/><rect x="108" y="150" width="76" height="12" fill="#3a3d44"/><circle cx="128" cy="156" r="4" fill="#666"/><circle cx="164" cy="156" r="4" fill="#666"/><rect x="118" y="176" width="56" height="58" rx="4" fill="#2b2e35"/><rect x="122" y="180" width="48" height="20" rx="3" fill="rgba(255,190,90,.45)"/><rect x="124" y="168" width="44" height="4" rx="2" fill="#9aa0aa"/>` +
      // counter with sink
      `<rect x="186" y="160" width="200" height="90" fill="#c99a62"/><rect x="186" y="152" width="200" height="10" rx="2" fill="#f2efe8" stroke="#d2ccbf"/><rect x="214" y="153" width="64" height="9" rx="3" fill="#aab4c0"/><path d="M246 152 v-18 h14" stroke="#9aa8b8" stroke-width="4" fill="none" stroke-linecap="round"/><line x1="286" y1="168" x2="286" y2="246" stroke="#a87a44" stroke-width="2"/><circle cx="278" cy="205" r="3" fill="#6a4320"/><circle cx="294" cy="205" r="3" fill="#6a4320"/>` +
      // cup and plate
      `<ellipse cx="360" cy="152" rx="20" ry="4" fill="#fff" stroke="#c9c2b6"/><ellipse cx="360" cy="151" rx="12" ry="2" fill="#efe9de"/><path d="M318 134 h18 v14 a3 3 0 0 1 -3 3 h-12 a3 3 0 0 1 -3 -3z" fill="#e0614f"/><path d="M336 137 a5 5 0 0 1 0 9" stroke="#e0614f" stroke-width="2.5" fill="none"/><rect x="320" y="136" width="4" height="12" fill="rgba(255,255,255,.35)"/>`
    );
  }
  function bedroomSVG() {
    return (
      wallBase("#e7e2f4") +
      `<rect y="190" width="400" height="110" fill="url(#rFloor)"/>${[210, 232, 258, 284].map((y) => `<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="rgba(70,35,10,.2)" stroke-width="1.3"/>`).join("")}` +
      // shelf with books
      `<rect x="88" y="96" width="76" height="6" rx="2" fill="#a56d38"/><rect x="96" y="70" width="10" height="26" fill="#3b6fd8"/><rect x="107" y="74" width="9" height="22" fill="#e0614f"/><rect x="117" y="68" width="11" height="28" fill="#3fae5a"/><rect x="132" y="76" width="22" height="20" rx="2" fill="#ffd23f" transform="rotate(-12 143 86)"/>` +
      // clock
      `<circle cx="241" cy="68" r="17" fill="rgba(0,0,0,.12)"/><circle cx="240" cy="66" r="17" fill="#fff" stroke="#2a1d14" stroke-width="3"/><path d="M240 66 V54 M240 66 H249" stroke="#2a1d14" stroke-width="2.5" stroke-linecap="round"/>` +
      // wardrobe
      `<ellipse cx="342" cy="252" rx="46" ry="4" fill="rgba(0,0,0,.15)"/><rect x="300" y="46" width="84" height="204" rx="5" fill="#c98b4f" stroke="#9a6532" stroke-width="2"/><line x1="342" y1="50" x2="342" y2="246" stroke="#9a6532" stroke-width="2"/><rect x="334" y="140" width="4" height="20" rx="2" fill="#5a3a1a"/><rect x="346" y="140" width="4" height="20" rx="2" fill="#5a3a1a"/><rect x="304" y="50" width="8" height="194" fill="rgba(255,255,255,.18)"/>` +
      // bed
      `<ellipse cx="150" cy="256" rx="120" ry="6" fill="rgba(0,0,0,.15)"/><rect x="30" y="120" width="22" height="134" rx="6" fill="#8a5a2b"/><rect x="40" y="186" width="232" height="52" rx="8" fill="#f4efe6" stroke="#d8cdb8"/><rect x="262" y="176" width="14" height="78" rx="5" fill="#8a5a2b"/><rect x="44" y="238" width="10" height="16" fill="#6a4320"/><rect x="254" y="238" width="10" height="16" fill="#6a4320"/>` +
      // pillow + blanket
      `<rect x="58" y="164" width="62" height="30" rx="12" fill="#ffffff" stroke="#d8d0c2" stroke-width="2"/><path d="M64 170 q26 -6 50 0" stroke="rgba(0,0,0,.08)" stroke-width="3" fill="none"/><path d="M118 180 h154 v52 q-77 14 -154 0z" fill="#e0614f"/><path d="M118 180 h154 v8 h-154z" fill="#f08a76"/><path d="M140 200 h100 M150 216 h90" stroke="rgba(255,255,255,.25)" stroke-width="3"/>`
    );
  }
  function bathroomSVG() {
    return (
      wallBase("#e3f1f6") +
      `${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 40}" y1="110" x2="${i * 40}" y2="190" stroke="rgba(0,80,110,.08)"/>`).join("")}<line x1="0" y1="110" x2="400" y2="110" stroke="rgba(0,80,110,.1)"/><line x1="0" y1="150" x2="400" y2="150" stroke="rgba(0,80,110,.08)"/>` +
      tileFloor("#dfe9ee", "#c9d8df") +
      // shower
      `<path d="M44 0 V70 h14" stroke="#9aa8b8" stroke-width="5" fill="none"/><path d="M38 70 h32 l-6 12 h-20z" fill="#b8c4d0"/>${[44, 52, 60].map((x) => `<line x1="${x}" y1="88" x2="${x - 4}" y2="150" stroke="#8fd3f4" stroke-width="2" stroke-dasharray="5 7"/>`).join("")}` +
      // bath
      `<ellipse cx="96" cy="254" rx="84" ry="5" fill="rgba(0,0,0,.15)"/><path d="M14 196 h164 v22 a32 32 0 0 1 -32 32 h-100 a32 32 0 0 1 -32 -32z" fill="#ffffff" stroke="#c9d3df" stroke-width="2"/><rect x="10" y="190" width="172" height="10" rx="5" fill="#f4f7fb" stroke="#c9d3df"/><path d="M24 206 h120" stroke="rgba(143,211,244,.7)" stroke-width="6" stroke-linecap="round"/>` +
      // mirror + sink + soap
      `<rect x="198" y="44" width="66" height="80" rx="30" fill="#cfe9f5" stroke="#9aa8b8" stroke-width="3"/><path d="M212 60 l18 -10 M212 74 l30 -18" stroke="#fff" stroke-width="3" opacity=".8"/><rect x="200" y="150" width="62" height="16" rx="6" fill="#fff" stroke="#c9d3df" stroke-width="2"/><rect x="224" y="166" width="14" height="80" fill="#f4f7fb" stroke="#c9d3df"/><path d="M231 150 v-10 h8" stroke="#9aa8b8" stroke-width="3" fill="none"/><rect x="246" y="142" width="14" height="8" rx="3" fill="#ff9ab8"/>` +
      // towel
      `<rect x="276" y="76" width="44" height="4" rx="2" fill="#9aa8b8"/><path d="M282 80 h32 v58 h-32z" fill="#3fae5a"/><path d="M282 124 h32" stroke="#fff" stroke-width="3"/>` +
      // toilet
      `<ellipse cx="335" cy="252" rx="34" ry="4" fill="rgba(0,0,0,.15)"/><rect x="340" y="138" width="40" height="56" rx="6" fill="#fff" stroke="#c9d3df" stroke-width="2"/><path d="M302 196 h64 v10 a32 30 0 0 1 -26 30 l4 14 h-20 l4 -14 a32 30 0 0 1 -26 -30z" fill="#fff" stroke="#c9d3df" stroke-width="2"/><ellipse cx="334" cy="196" rx="34" ry="6" fill="#f4f7fb" stroke="#c9d3df" stroke-width="2"/>`
    );
  }
  // ── zoo ──
  const ZP = [
    [80, 100],
    [200, 92],
    [320, 100],
    [80, 200],
    [200, 200],
    [320, 200],
  ];
  const ZP2 = [
    [64, 46],
    [200, 46],
    [336, 46],
    [64, 166],
    [200, 166],
    [336, 166],
  ];
  const ZQ = (x, y, k, cs, en, es, emo, n = 1) => ({
    ...T3(k, cs, en, es, x, y + 22, x, y + 56),
    emo,
    n,
  });
  const ZN = (i, k, cs, en, es, emo, n, sg) => ({
    ...T3(k, cs, en, es, ZP2[i][0], ZP2[i][1] + 22, ZP2[i][0], ZP2[i][1] + 56),
    emo,
    n,
    sg,
  });
  const ZT = (i, k, cs, en, es, emo, n = 1) => ({
    ...T3(k, cs, en, es, ZP[i][0], ZP[i][1] + 22, ZP[i][0], ZP[i][1] + 54),
    emo,
    n,
  });
  const ZBG = {
    forest: ["#d6efc8", "#7fb35a"],
    stall: ["#fff3d6", "#e9c98f"],
    field: ["#cfeaf7", "#b5d67a"],
    barn: ["#d6ecf7", "#a9d17a"],
    garden: ["#d9f0ff", "#9ccf6c"],
    farm: ["#c9e9a8", "#9fd17d"],
    safari: ["#f6e3a1", "#e2c46a"],
    water: ["#bfe3f7", "#6fb6e6"],
    insects: ["#d9f2c4", "#a6d690"],
    reptiles: ["#efe2c6", "#cdb68a"],
    birds: ["#dcefff", "#bfe3a5"],
  };
  TOPIC.zoo = [
    {
      t: { en: "Forest", es: "Bosque", cs: "Les" },
      bg: "forest",
      targets: [
        ZT(0, "fox", "liška", "fox", "el zorro", "🦊"),
        ZT(1, "bear", "medvěd", "bear", "el oso", "🐻"),
        ZT(2, "deer", "jelen", "deer", "el ciervo", "🦌"),
        ZT(3, "wolf", "vlk", "wolf", "el lobo", "🐺"),
        ZT(4, "squirrel", "veverka", "squirrel", "la ardilla", "🐿️"),
        ZT(5, "hedgehog", "ježek", "hedgehog", "el erizo", "🦔"),
      ],
      sents: [
        SX(
          "z1_0",
          0,
          "Je to liška.",
          E("It is a fox."),
          ["Es un zorro."],
          ["It is a _.", ["fox"]],
          ["Es un _.", ["zorro"]],
        ),
        SX(
          "z1_1",
          1,
          "Je to medvěd?",
          E("Is it a bear?", "Is this a bear?"),
          ["¿Es un oso?"],
          ["Is it a _?", ["bear"]],
          ["¿Es un _?", ["oso"]],
        ),
        SX(
          "z1_2",
          2,
          "Ano, to je jelen.",
          E("Yes, it is a deer.", "Yes, it is the deer."),
          ["Sí, es un ciervo.", "Sí, es el ciervo."],
          ["Yes, it is a _.", ["deer"]],
          ["Sí, es un _.", ["ciervo"]],
          { en: "Deer má stejný tvar i v množném čísle: one deer, two deer." },
        ),
        SX(
          "z1_3",
          3,
          "Je to vlk.",
          E("It is a wolf."),
          ["Es un lobo."],
          ["It is a _.", ["wolf"]],
          ["Es un _.", ["lobo"]],
        ),
        SX(
          "z1_4",
          4,
          "Ne, to není liška, je to veverka.",
          E("No, it is not a fox, it is a squirrel."),
          ["No, no es un zorro, es una ardilla."],
          ["No, it is not a fox, it is a _.", ["squirrel"]],
          ["No, no es un zorro, es una _.", ["ardilla"]],
        ),
        SX(
          "z1_5",
          5,
          "To je ježek.",
          E("It is a hedgehog.", "This is a hedgehog."),
          ["Es un erizo.", "Esto es un erizo."],
          ["It is a _.", ["hedgehog"]],
          ["Es un _.", ["erizo"]],
        ),
      ],
    },
    {
      t: { en: "Safari", es: "Safari", cs: "Safari" },
      bg: "safari",
      targets: [
        ZT(0, "lion", "lev", "lion", "el león", "🦁"),
        ZT(1, "elephant", "slon", "elephant", "el elefante", "🐘"),
        ZT(2, "giraffe", "žirafa", "giraffe", "la jirafa", "🦒"),
        ZT(3, "zebra", "zebra", "zebra", "la cebra", "🦓"),
        ZT(4, "monkey", "opice", "monkey", "el mono", "🐒"),
        ZT(5, "hippo", "hroch", "hippo", "el hipopótamo", "🦛"),
      ],
      sents: [
        SX(
          "z2_0",
          0,
          "Kde je lev?",
          E("Where is the lion?", "Where's the lion?"),
          ["¿Dónde está el león?"],
          ["Where is the _?", ["lion"]],
          ["¿Dónde está el _?", ["león"]],
          { en: "Kde je…? = Where is…?", es: "Kde je…? = ¿Dónde está…?" },
        ),
        SX(
          "z2_1",
          1,
          "Slon je tady.",
          E("The elephant is here."),
          ["El elefante está aquí."],
          ["The _ is here.", ["elephant"]],
          ["El _ está aquí.", ["elefante"]],
          { en: "Před samohláskou: an elephant." },
        ),
        SX(
          "z2_2",
          2,
          "Žirafa je tam.",
          E("The giraffe is there."),
          ["La jirafa está allí.", "La jirafa está ahí."],
          ["The _ is there.", ["giraffe"]],
          ["La _ está allí.", ["jirafa"]],
        ),
        SX(
          "z2_3",
          3,
          "Co je to? Je to zebra.",
          E("What is it? It is a zebra.", "What is this? It is a zebra."),
          ["¿Qué es? Es una cebra.", "¿Qué es esto? Es una cebra."],
          ["What is it? It is a _.", ["zebra"]],
          ["¿Qué es? Es una _.", ["cebra"]],
        ),
        SX(
          "z2_4",
          4,
          "Kde je opice? Je tady.",
          E("Where is the monkey? It is here."),
          ["¿Dónde está el mono? Está aquí."],
          ["Where is the _? It is here.", ["monkey"]],
          ["¿Dónde está el _? Está aquí.", ["mono"]],
        ),
        SX(
          "z2_5",
          5,
          "Je to hroch?",
          E("Is it a hippo?", "Is this a hippo?"),
          ["¿Es un hipopótamo?"],
          ["Is it a _?", ["hippo"]],
          ["¿Es un _?", ["hipopótamo"]],
        ),
      ],
    },
    {
      t: { en: "Numbers", es: "Números", cs: "Čísla" },
      bg: "water",
      targets: [
        ZN(0, "whale", "jedna velryba", "one whale", "una ballena", "🐋", 1, {
          en: "whale",
          es: "ballena",
          cs: "velryba",
          csP: "velryby",
        }),
        ZN(1, "dolphin", "dva delfíni", "two dolphins", "dos delfines", "🐬", 2, {
          en: "dolphin",
          es: "delfín",
          cs: "delfín",
          csP: "delfíni",
        }),
        ZN(2, "shark", "tři žraloci", "three sharks", "tres tiburones", "🦈", 3, {
          en: "shark",
          es: "tiburón",
          cs: "žralok",
          csP: "žraloci",
        }),
        ZN(3, "crab", "čtyři krabi", "four crabs", "cuatro cangrejos", "🦀", 4, {
          en: "crab",
          es: "cangrejo",
          cs: "krab",
          csP: "krabi",
        }),
        ZN(4, "fish", "pět ryb", "five fish", "cinco peces", "🐟", 5, {
          en: "fish",
          es: "pez",
          cs: "ryba",
          csP: "ryby",
        }),
        ZN(5, "octopus", "šest chobotnic", "six octopuses", "seis pulpos", "🐙", 6, {
          en: "octopus",
          es: "pulpo",
          cs: "chobotnice",
          csP: "chobotnice",
        }),
      ],
      sents: [
        SX(
          "z3_0",
          1,
          "Devět delfínů je tam.",
          E("Nine dolphins are there."),
          ["Nueve delfines están allí.", "Nueve delfines están ahí."],
          ["_ dolphins are there.", ["nine"]],
          ["_ delfines están allí.", ["nueve"]],
          {
            en: "9 = nine. Víc kusů: + s.",
            es: "9 = nueve. Po souhlásce + es: delfín → delfines.",
          },
        ),
        SX(
          "z3_1",
          2,
          "Sedm žraloků je tady.",
          E("Seven sharks are here."),
          ["Siete tiburones están aquí."],
          ["_ sharks are here.", ["seven"]],
          ["_ tiburones están aquí.", ["siete"]],
          { en: "7 = seven.", es: "7 = siete." },
        ),
        SX(
          "z3_2",
          1,
          "Nejsou to žraloci, jsou to delfíni.",
          E("They are not sharks, they are dolphins."),
          ["No son tiburones, son delfines."],
          ["They are not sharks, they are _.", ["dolphins"]],
          ["No son tiburones, son _.", ["delfines"]],
          { en: "Dolphin → dolphins.", es: "Delfín → delfines (v množném čísle bez čárky)." },
        ),
        SX(
          "z3_3",
          3,
          "Osm krabů je tam.",
          E("Eight crabs are there."),
          ["Ocho cangrejos están allí.", "Ocho cangrejos están ahí."],
          ["_ crabs are there.", ["eight"]],
          ["_ cangrejos están allí.", ["ocho"]],
          { en: "8 = eight.", es: "8 = ocho." },
        ),
        SX(
          "z3_4",
          0,
          "Je to velryba? Ano.",
          E("Is it a whale? Yes, it is.", "Is it a whale? Yes."),
          ["¿Es una ballena? Sí.", "¿Es una ballena? Sí, es una ballena."],
          ["Is it a _? Yes, it is.", ["whale"]],
          ["¿Es una _? Sí.", ["ballena"]],
        ),
        SX(
          "z3_5",
          5,
          "Deset chobotnic je tady.",
          E("Ten octopuses are here."),
          ["Diez pulpos están aquí."],
          ["_ octopuses are here.", ["ten"]],
          ["_ pulpos están aquí.", ["diez"]],
          { en: "10 = ten.", es: "10 = diez." },
        ),
      ],
    },
    {
      t: { en: "Small animals", es: "Animales pequeños", cs: "Malá zvířata" },
      bg: "insects",
      targets: [
        ZT(0, "bee", "včela", "bee", "la abeja", "🐝", 2),
        ZT(1, "ant", "mravenec", "ant", "la hormiga", "🐜", 3),
        ZT(2, "spider", "pavouk", "spider", "la araña", "🕷️"),
        ZT(3, "butterfly", "motýl", "butterfly", "la mariposa", "🦋"),
        ZT(4, "ladybird", "beruška", "ladybird", "la mariquita", "🐞", 4),
        ZT(5, "fly", "moucha", "fly", "la mosca", "🪰"),
      ],
      sents: [
        SX(
          "z4_0",
          0,
          "Máš včelu?",
          E("Do you have a bee?", "Have you got a bee?"),
          ["¿Tienes una abeja?"],
          ["Do you have a _?", ["bee"]],
          ["¿Tienes una _?", ["abeja"]],
        ),
        SX(
          "z4_1",
          1,
          "Mám tři mravence.",
          E("I have three ants."),
          ["Tengo tres hormigas."],
          ["I have three _.", ["ants"]],
          ["Tengo tres _.", ["hormigas"]],
        ),
        SX(
          "z4_2",
          2,
          "Můj bratr má pavouka.",
          E("My brother has a spider."),
          ["Mi hermano tiene una araña."],
          ["My brother has a _.", ["spider"]],
          ["Mi hermano tiene una _.", ["araña"]],
          { en: "He / she → has." },
        ),
        SX(
          "z4_3",
          3,
          "Moje sestra má motýla.",
          E("My sister has a butterfly.", "My sister has got a butterfly."),
          ["Mi hermana tiene una mariposa."],
          ["My sister has a _.", ["butterfly"]],
          ["Mi hermana tiene una _.", ["mariposa"]],
        ),
        SX(
          "z4_4",
          4,
          "Beruška je červená.",
          E("The ladybird is red.", "The ladybug is red."),
          ["La mariquita es roja."],
          ["The _ is red.", ["ladybird", "ladybug"]],
          ["La _ es roja.", ["mariquita"]],
          { en: "Ladybird = Británie, ladybug = USA." },
        ),
        SX(
          "z4_5",
          5,
          "Mám pět much.",
          E("I have five flies.", "I have got five flies."),
          ["Tengo cinco moscas."],
          ["I have five _.", ["flies"]],
          ["Tengo cinco _.", ["moscas"]],
          { en: "Fly → flies (y se mění na ies)." },
        ),
      ],
    },
    {
      t: { en: "Reptiles and frogs", es: "Reptiles y ranas", cs: "Plazi a žáby" },
      bg: "reptiles",
      targets: [
        ZT(0, "snake", "had", "snake", "la serpiente", "🐍"),
        ZT(1, "crocodile", "krokodýl", "crocodile", "el cocodrilo", "🐊"),
        ZT(2, "lizard", "ještěrka", "lizard", "el lagarto", "🦎"),
        ZT(3, "tortoise", "želva", "tortoise", "la tortuga", "🐢"),
        ZT(4, "frog", "žába", "frog", "la rana", "🐸"),
        ZT(5, "dinosaur", "dinosaurus", "dinosaur", "el dinosaurio", "🦖"),
      ],
      sents: [
        SX(
          "z5_0",
          0,
          "Had je vedle krokodýla.",
          E("The snake is next to the crocodile."),
          ["La serpiente está al lado del cocodrilo."],
          ["The _ is next to the crocodile.", ["snake"]],
          ["La _ está al lado del cocodrilo.", ["serpiente"]],
          { es: "de + el = del." },
        ),
        SX(
          "z5_1",
          1,
          "Je tam krokodýl.",
          E("There is a crocodile.", "There's a crocodile."),
          ["Hay un cocodrilo."],
          ["There is a _.", ["crocodile"]],
          ["Hay un _.", ["cocodrilo"]],
        ),
        SX(
          "z5_2",
          2,
          "Ještěrka je na želvě.",
          E("The lizard is on the tortoise."),
          ["El lagarto está sobre la tortuga.", "El lagarto está en la tortuga."],
          ["The _ is on the tortoise.", ["lizard"]],
          ["El _ está sobre la tortuga.", ["lagarto"]],
        ),
        SX(
          "z5_3",
          3,
          "Želva je za žábou.",
          E("The tortoise is behind the frog."),
          ["La tortuga está detrás de la rana."],
          ["The _ is behind the frog.", ["tortoise"]],
          ["La _ está detrás de la rana.", ["tortuga"]],
        ),
        SX(
          "z5_4",
          4,
          "Jsou tam dvě žáby.",
          E("There are two frogs."),
          ["Hay dos ranas."],
          ["There are two _.", ["frogs"]],
          ["Hay dos _.", ["ranas"]],
          { en: "Víc věcí: there are." },
        ),
        SX(
          "z5_5",
          5,
          "Kde je dinosaurus? Je za domem.",
          E("Where is the dinosaur? It is behind the house."),
          ["¿Dónde está el dinosaurio? Está detrás de la casa."],
          ["Where is the _? It is behind the house.", ["dinosaur"]],
          ["¿Dónde está el _? Está detrás de la casa.", ["dinosaurio"]],
        ),
      ],
    },
    {
      t: { en: "Birds", es: "Aves", cs: "Ptáci" },
      bg: "birds",
      targets: [
        ZT(0, "bird", "pták", "bird", "el pájaro", "🐦"),
        ZT(1, "penguin", "tučňák", "penguin", "el pingüino", "🐧"),
        ZT(2, "duck", "kachna", "duck", "el pato", "🦆"),
        ZT(3, "parrot", "papoušek", "parrot", "el loro", "🦜"),
        ZT(4, "owl", "sova", "owl", "el búho", "🦉"),
        ZT(5, "eagle", "orel", "eagle", "el águila", "🦅"),
      ],
      sents: [
        SX(
          "z6_0",
          0,
          "Pták je malý.",
          E("The bird is small.", "The bird is little."),
          ["El pájaro es pequeño."],
          ["The _ is small.", ["bird"]],
          ["El _ es pequeño.", ["pájaro"]],
        ),
        SX(
          "z6_1",
          1,
          "Tučňák je velmi šťastný.",
          E("The penguin is very happy."),
          ["El pingüino está muy contento.", "El pingüino está muy feliz."],
          ["The _ is very happy.", ["penguin"]],
          ["El _ está muy contento.", ["pingüino"]],
          { es: "Nálada se říká s estar: está contento." },
        ),
        SX(
          "z6_2",
          2,
          "Je to hezká kachna.",
          E("It is a beautiful duck.", "It is a pretty duck.", "It is a nice duck."),
          ["Es un pato bonito."],
          ["It is a beautiful _.", ["duck"]],
          ["Es un _ bonito.", ["pato"]],
        ),
        SX(
          "z6_3",
          3,
          "Papoušek je starý.",
          E("The parrot is old."),
          ["El loro es viejo."],
          ["The _ is old.", ["parrot"]],
          ["El _ es viejo.", ["loro"]],
        ),
        SX(
          "z6_4",
          4,
          "Je sova velká?",
          E("Is the owl big?"),
          ["¿Es grande el búho?", "¿El búho es grande?"],
          ["Is the _ big?", ["owl"]],
          ["¿Es grande el _?", ["búho"]],
        ),
        SX(
          "z6_5",
          5,
          "Orel je velký pták.",
          E("The eagle is a big bird.", "An eagle is a big bird."),
          ["El águila es un pájaro grande.", "El águila es un ave grande."],
          ["The _ is a big bird.", ["eagle"]],
          ["El _ es un pájaro grande.", ["águila"]],
          { es: "Águila má člen el, i když je ženského rodu." },
        ),
      ],
    },
  ];
  // ── kvízové levely (otázky v cizím jazyce) ──
  const Q = (id, ti, q, a) => ({ id, ti, q, a });
  const QZ = { en: "Quiz", es: "Preguntas", cs: "Kvíz" };
  const WHAT = { en: "What is this?", es: "¿Qué es esto?", cs: "Co je to?" };
  const itIs = (w, e) => [
    `It is ${an(w)}.`,
    `It's ${an(w)}.`,
    `${an(w)[0].toUpperCase() + an(w).slice(1)}.`,
    `${w[0].toUpperCase() + w.slice(1)}.`,
    `This is ${an(w)}.`,
    `That is ${an(w)}.`,
    `It's my ${w}.`,
    `It is my ${w}.`,
    `My ${w}.`,
  ];
  const esIt = (art, w) => [
    `Es ${art} ${w}.`,
    `${art[0].toUpperCase() + art.slice(1)} ${w}.`,
    `${w[0].toUpperCase() + w.slice(1)}.`,
    `Esto es ${art} ${w}.`,
    `Es mi ${w}.`,
    `Mi ${w}.`,
  ];
  const an = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  const N = (en, es) => ({
    en: [en[0].toUpperCase() + en.slice(1) + ".", `There are ${en}.`, en, en + "."],
    es: [es[0].toUpperCase() + es.slice(1) + ".", `Hay ${es}.`, es],
  });
  TOPIC.living.push({
    t: QZ,
    qa: [
      Q("h5_0", 0, WHAT, { en: itIs("chair"), es: esIt("una", "silla") }),
      Q(
        "h5_1",
        1,
        {
          en: "What color is the door?",
          es: "¿De qué color es la puerta?",
          cs: "Jakou barvu mají dveře?",
        },
        {
          en: ["Green.", "It is green.", "It's green.", "The door is green."],
          es: ["Verde.", "Es verde.", "La puerta es verde."],
        },
      ),
      Q(
        "h5_2",
        2,
        { en: "Where is the chair?", es: "¿Dónde está la silla?", cs: "Kde je židle?" },
        {
          en: [
            "Next to the table.",
            "It is next to the table.",
            "It's next to the table.",
            "The chair is next to the table.",
          ],
          es: [
            "Al lado de la mesa.",
            "Está al lado de la mesa.",
            "La silla está al lado de la mesa.",
          ],
        },
      ),
      Q(
        "h5_3",
        3,
        { en: "Is there a window?", es: "¿Hay una ventana?", cs: "Je tu okno?" },
        {
          en: ["Yes, there is.", "Yes.", "Yes, there is a window.", "Yes, there's a window."],
          es: ["Sí.", "Sí, hay una ventana.", "Sí, hay."],
        },
      ),
      Q(
        "h5_4",
        null,
        { en: "Do you have a table?", es: "¿Tienes una mesa?", cs: "Máš stůl?" },
        {
          en: ["Yes, I do.", "Yes.", "Yes, I have a table.", "Yes, I have."],
          es: ["Sí.", "Sí, tengo una mesa.", "Sí, tengo."],
        },
      ),
      Q(
        "h5_5",
        null,
        { en: "Is it your house?", es: "¿Es tu casa?", cs: "Je to tvůj dům?" },
        {
          en: ["Yes, it is.", "Yes.", "Yes, it is my house.", "Yes, it's my house."],
          es: ["Sí.", "Sí, es mi casa."],
        },
      ),
    ],
    targets: [
      T3("chair", "židle", "chair", "la silla", 288, 222, 335, 276),
      T3("door", "dveře", "door", "la puerta", 350, 130, 350, 22),
      T3("table", "stůl", "table", "la mesa", 215, 204, 200, 276),
      T3("window", "okno", "window", "la ventana", 70, 90, 70, 22),
    ],
  });
  // Z-84 čísla, hodiny a kalendář: nové levely domu se vkládají podle kapitol; staré levely si nechávají svůj klíč (uložený postup)
  {
    const L0 = TOPIC.living;
    L0.forEach((T, i) => {
      T.key = i ? "living" + (i + 1) : "living";
      T.oi = i;
    });
    const NW = [
      {
        key: "livnum1",
        num: 1,
        t: { en: "Numbers 1–10", es: "Números 1–10", cs: "Čísla 1–10" },
        hdr: { en: "Numbers", es: "Números", cs: "Čísla" },
        scene: () => numScene(NUM1),
        targets: NUM1.map((n, i) =>
          T3(NUMS.en[i], NUMS.cs[i], NUMS.en[i], NUMS.es[i], 62, NUMY(10)[i], 205, NUMY(10)[i]),
        ),
        sents: [
          SX(
            "n1_0",
            0,
            "Je to jedna.",
            E("It is one."),
            ["Es uno."],
            ["It is _.", ["one"]],
            ["Es _.", ["uno"]],
          ),
          SX(
            "n1_1",
            2,
            "Je to tři? Ano.",
            E("Is it three? Yes, it is.", "Is it three? Yes."),
            ["¿Es tres? Sí.", "¿Es el tres? Sí."],
            ["Is it _? Yes, it is.", ["three"]],
            ["¿Es _? Sí.", ["tres"]],
          ),
          SX(
            "n1_2",
            4,
            "To není čtyři, je to pět.",
            E("It is not four, it is five."),
            ["No es cuatro, es cinco."],
            ["It is not four, it is _.", ["five"]],
            ["No es cuatro, es _.", ["cinco"]],
          ),
          SX(
            "n1_3",
            6,
            "Je to sedm.",
            E("It is seven."),
            ["Es siete."],
            ["It is _.", ["seven"]],
            ["Es _.", ["siete"]],
          ),
          SX(
            "n1_4",
            9,
            "Ano, je to deset.",
            E("Yes, it is ten."),
            ["Sí, es diez."],
            ["Yes, it is _.", ["ten"]],
            ["Sí, es _.", ["diez"]],
          ),
          SX(
            "n1_5",
            1,
            "Je to dvě?",
            E("Is it two?"),
            ["¿Es dos?"],
            ["Is it _?", ["two"]],
            ["¿Es _?", ["dos"]],
            { en: "Číslo napíšeš slovem: 2 = two.", es: "Číslo napíšeš slovem: 2 = dos." },
          ),
        ],
      },
      {
        key: "livnum2",
        num: 1,
        t: { en: "Numbers to 100", es: "Números hasta 100", cs: "Čísla do 100" },
        hdr: { en: "Numbers", es: "Números", cs: "Čísla" },
        scene: () => numScene(NUM2),
        targets: [
          ["eleven", "once", "jedenáct"],
          ["twelve", "doce", "dvanáct"],
          ["fifteen", "quince", "patnáct"],
          ["twenty", "veinte", "dvacet"],
          ["thirty", "treinta", "třicet"],
          ["fifty", "cincuenta", "padesát"],
          ["eighty", "ochenta", "osmdesát"],
          ["a hundred", "cien", "sto"],
        ].map((r, i) =>
          T3(r[0].replace("a ", ""), r[2], r[0], r[1], 62, NUMY(8)[i], 205, NUMY(8)[i]),
        ),
        sents: [
          SX(
            "n2_0",
            0,
            "Je to jedenáct.",
            E("It is eleven."),
            ["Es once."],
            ["It is _.", ["eleven"]],
            ["Es _.", ["once"]],
          ),
          SX(
            "n2_1",
            4,
            "Je to dvacet? Ne, je to třicet.",
            E("Is it twenty? No, it is thirty."),
            ["¿Es veinte? No, es treinta."],
            ["Is it twenty? No, it is _.", ["thirty"]],
            ["¿Es veinte? No, es _.", ["treinta"]],
          ),
          SX(
            "n2_2",
            2,
            "Je to patnáct.",
            E("It is fifteen."),
            ["Es quince."],
            ["It is _.", ["fifteen"]],
            ["Es _.", ["quince"]],
            {
              en: "13–19 končí na -teen: fifteen.",
              es: "11–15 mají vlastní slova: once, doce, trece, catorce, quince.",
            },
          ),
          SX(
            "n2_3",
            7,
            "Je to sto.",
            E("It is a hundred.", "It is one hundred."),
            ["Es cien."],
            ["It is a _.", ["hundred"]],
            ["Es _.", ["cien"]],
          ),
          SX(
            "n2_4",
            6,
            "Není to padesát, je to osmdesát.",
            E("It is not fifty, it is eighty."),
            ["No es cincuenta, es ochenta."],
            ["It is not fifty, it is _.", ["eighty"]],
            ["No es cincuenta, es _.", ["ochenta"]],
            { en: "Desítky končí na -ty: twenty, thirty, eighty." },
          ),
          SX(
            "n2_5",
            1,
            "Je to dvanáct? Ano.",
            E("Is it twelve? Yes, it is.", "Is it twelve? Yes."),
            ["¿Es doce? Sí."],
            ["Is it _? Yes, it is.", ["twelve"]],
            ["¿Es _? Sí.", ["doce"]],
          ),
        ],
      },
      {
        key: "livdays",
        num: 1,
        t: { en: "Days of the week", es: "Días de la semana", cs: "Dny v týdnu" },
        hdr: { en: "Calendar", es: "Calendario", cs: "Kalendář v kuchyni" },
        scene: weekScene,
        targets: [
          ["Monday", "el lunes", "pondělí"],
          ["Tuesday", "el martes", "úterý"],
          ["Wednesday", "el miércoles", "středa"],
          ["Thursday", "el jueves", "čtvrtek"],
          ["Friday", "el viernes", "pátek"],
          ["Saturday", "el sábado", "sobota"],
          ["Sunday", "el domingo", "neděle"],
        ]
          .map((r, i) => T3(r[0].toLowerCase(), r[2], r[0], r[1], 110, DAYY[i], 238, DAYY[i]))
          .concat([
            T3("week", "týden", "week", "la semana", 102, 49, 238, 49),
            T3("today", "dnes", "today", "hoy", 88, 343, 88, 385),
            T3("tomorrow", "zítra", "tomorrow", "mañana", 212, 343, 212, 385),
          ]),
        sents: [
          SX(
            "d_0",
            0,
            "Dnes je pondělí.",
            E("Today is Monday.", "It is Monday today."),
            ["Hoy es lunes."],
            ["Today is _.", ["Monday"]],
            ["Hoy es _.", ["lunes"]],
            {
              en: "Dny se píšou s velkým písmenem: Monday.",
              es: "Dny se píšou s malým písmenem: lunes.",
            },
          ),
          SX(
            "d_1",
            1,
            "Zítra je úterý.",
            E("Tomorrow is Tuesday."),
            ["Mañana es martes."],
            ["Tomorrow is _.", ["Tuesday"]],
            ["Mañana es _.", ["martes"]],
          ),
          SX(
            "d_2",
            4,
            "Je pátek? Ano.",
            E("Is it Friday? Yes, it is.", "Is it Friday? Yes."),
            ["¿Es viernes? Sí."],
            ["Is it _? Yes, it is.", ["Friday"]],
            ["¿Es _? Sí.", ["viernes"]],
          ),
          SX(
            "d_3",
            6,
            "Je neděle.",
            E("It is Sunday."),
            ["Es domingo."],
            ["It is _.", ["Sunday"]],
            ["Es _.", ["domingo"]],
          ),
          SX(
            "d_4",
            5,
            "Dnes není sobota.",
            E("Today is not Saturday.", "It is not Saturday today."),
            ["Hoy no es sábado."],
            ["Today is not _.", ["Saturday"]],
            ["Hoy no es _.", ["sábado"]],
          ),
          SX(
            "d_5",
            3,
            "Zítra je čtvrtek.",
            E("Tomorrow is Thursday."),
            ["Mañana es jueves."],
            ["Tomorrow is _.", ["Thursday"]],
            ["Mañana es _.", ["jueves"]],
          ),
        ],
      },
      {
        key: "livclock",
        num: 1,
        t: { en: "What time is it?", es: "¿Qué hora es?", cs: "Kolik je hodin?" },
        hdr: { en: "Clock", es: "Reloj", cs: "Hodiny v ložnici" },
        scene: clockScene,
        targets: CLK.map(([h, m], i) =>
          T3(
            timeEN(h, m),
            timeCS(h, m),
            timeEN(h, m),
            timeES(h, m),
            CLKP[i][0],
            CLKP[i][1],
            CLKP[i][0],
            CLKP[i][1] + 56,
          ),
        ),
        sents: [
          SX(
            "c_0",
            1,
            "Kolik je hodin? Jsou tři hodiny.",
            E("What time is it? It is three o'clock.", "What time is it? It's three o'clock."),
            ["¿Qué hora es? Son las tres."],
            ["What time is it? It is _.", ["three o'clock"]],
            ["¿Qué hora es? Son _.", ["las tres"]],
            { en: "Celá hodina: … o'clock.", es: "Hodiny: son las …, jen u jedné es la una." },
          ),
          SX(
            "c_1",
            2,
            "Je půl čtvrté.",
            E("It is half past three.", "It's half past three."),
            ["Son las tres y media."],
            ["It is _.", ["half past three"]],
            ["Son _.", ["las tres y media"]],
            {
              en: "Půl čtvrté = half past three (půl po třetí).",
              es: "Půl čtvrté = las tres y media (tři a půl).",
            },
          ),
          SX(
            "c_2",
            0,
            "Je jedna hodina.",
            E("It is one o'clock.", "It's one o'clock."),
            ["Es la una."],
            ["It is _.", ["one o'clock"]],
            ["Es _.", ["la una"]],
          ),
          SX(
            "c_3",
            3,
            "Je sedm hodin? Ano.",
            E("Is it seven o'clock? Yes, it is."),
            ["¿Son las siete? Sí."],
            ["Is it _? Yes, it is.", ["seven o'clock"]],
            ["¿Son _? Sí.", ["las siete"]],
          ),
          SX(
            "c_4",
            4,
            "Je půl osmé.",
            E("It is half past seven.", "It's half past seven."),
            ["Son las siete y media."],
            ["It is _.", ["half past seven"]],
            ["Son _.", ["las siete y media"]],
          ),
          SX(
            "c_5",
            5,
            "Není jedna, je dvanáct hodin.",
            E("It is not one o'clock, it is twelve o'clock."),
            ["No es la una, son las doce."],
            ["It is not one o'clock, it is _.", ["twelve o'clock"]],
            ["No es la una, son _.", ["las doce"]],
          ),
        ],
      },
      {
        key: "livyear",
        num: 1,
        t: { en: "Months and seasons", es: "Meses y estaciones", cs: "Měsíce a roční období" },
        hdr: { en: "Calendar", es: "Calendario", cs: "Kalendář" },
        scene: yearScene,
        targets: [
          T3("spring", "jaro", "spring", "la primavera", 38, 80, 105, 80),
          T3("summer", "léto", "summer", "el verano", 183, 80, 250, 80),
          T3("autumn", "podzim", "autumn", "el otoño", 38, 245, 105, 245),
          T3("winter", "zima", "winter", "el invierno", 183, 245, 250, 245),
          T3("april", "duben", "April", "abril", ...mCell(0, 1), mCell(0, 1)[0], 192),
          T3("july", "červenec", "July", "julio", ...mCell(1, 1), mCell(1, 1)[0], 192),
          T3("october", "říjen", "October", "octubre", ...mCell(2, 1), mCell(2, 1)[0], 378),
          T3("january", "leden", "January", "enero", ...mCell(3, 1), mCell(3, 1)[0], 378),
          T3("year", "rok", "year", "el año", 150, 200, 150, 22),
        ],
        sents: [
          SX(
            "y_0",
            1,
            "Je léto.",
            E("It is summer."),
            ["Es verano."],
            ["It is _.", ["summer"]],
            ["Es _.", ["verano"]],
          ),
          SX(
            "y_1",
            7,
            "Je leden. Je zima.",
            E("It is January. It is winter."),
            ["Es enero. Es invierno."],
            ["It is _. It is winter.", ["January"]],
            ["Es _. Es invierno.", ["enero"]],
            {
              en: "Měsíce se píšou s velkým písmenem: January.",
              es: "Měsíce se píšou s malým písmenem: enero.",
            },
          ),
          SX(
            "y_2",
            4,
            "Je duben? Ano, je jaro.",
            E("Is it April? Yes, it is spring."),
            ["¿Es abril? Sí, es primavera."],
            ["Is it _? Yes, it is spring.", ["April"]],
            ["¿Es _? Sí, es primavera.", ["abril"]],
          ),
          SX(
            "y_3",
            6,
            "Není červenec, je říjen.",
            E("It is not July, it is October."),
            ["No es julio, es octubre."],
            ["It is not July, it is _.", ["October"]],
            ["No es julio, es _.", ["octubre"]],
          ),
          SX(
            "y_4",
            2,
            "Je podzim.",
            E("It is autumn.", "It is fall."),
            ["Es otoño."],
            ["It is _.", ["autumn", "fall"]],
            ["Es _.", ["otoño"]],
          ),
          SX(
            "y_5",
            8,
            "Je to nový rok.",
            E("It is a new year."),
            ["Es un año nuevo."],
            ["It is a new _.", ["year"]],
            ["Es un _ nuevo.", ["año"]],
          ),
        ],
      },
    ];
    TOPIC.living = [L0[0], NW[0], L0[1], L0[2], NW[1], L0[3], L0[4], NW[2], NW[3], NW[4]];
    TGATE.living = [1, 1, 2, 3, 3, 4, 6, 7, 8, 9];
  }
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
        1,
        {
          en: "What color is the collar?",
          es: "¿De qué color es el collar?",
          cs: "Jakou barvu má obojek?",
        },
        {
          en: (c) =>
            c.pet === "cat"
              ? ["Pink.", "It is pink.", "It's pink.", "The collar is pink."]
              : ["Red.", "It is red.", "It's red.", "The collar is red."],
          es: (c) =>
            c.pet === "cat"
              ? ["Rosa.", "Es rosa.", "El collar es rosa."]
              : ["Rojo.", "Es rojo.", "El collar es rojo."],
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
  TOPIC.zoo.push({
    t: QZ,
    bg: "forest",
    targets: [
      ZT(0, "lion", "lev", "lion", "el león", "🦁"),
      ZT(1, "giraffe", "žirafa", "giraffe", "la jirafa", "🦒"),
      ZT(2, "penguin", "tučňák", "penguin", "el pingüino", "🐧"),
      ZT(3, "bee", "včela", "bee", "la abeja", "🐝", 2),
      ZT(4, "crab", "krab", "crab", "el cangrejo", "🦀"),
      ZT(5, "snake", "had", "snake", "la serpiente", "🐍"),
    ],
    qa: [
      Q("z7_0", 0, WHAT, { en: itIs("lion"), es: esIt("un", "león") }),
      Q(
        "z7_1",
        1,
        { en: "Is the giraffe tall?", es: "¿Es alta la jirafa?", cs: "Je žirafa vysoká?" },
        {
          en: [
            "Yes, it is.",
            "Yes.",
            "Yes, it's tall.",
            "Yes, it is tall.",
            "Yes, the giraffe is tall.",
          ],
          es: ["Sí.", "Sí, es alta.", "Sí, la jirafa es alta."],
        },
      ),
      Q(
        "z7_2",
        2,
        { en: "Is it a penguin?", es: "¿Es un pingüino?", cs: "Je to tučňák?" },
        {
          en: ["Yes, it is.", "Yes.", "Yes, it is a penguin.", "Yes, it's a penguin."],
          es: ["Sí.", "Sí, es un pingüino."],
        },
      ),
      Q(
        "z7_3",
        3,
        { en: "How many bees are there?", es: "¿Cuántas abejas hay?", cs: "Kolik je tu včel?" },
        {
          en: ["Two.", "There are two bees.", "Two bees.", "2"],
          es: ["Dos.", "Hay dos abejas.", "Dos abejas.", "2"],
        },
      ),
      Q(
        "z7_4",
        4,
        {
          en: "What color is the crab?",
          es: "¿De qué color es el cangrejo?",
          cs: "Jakou barvu má krab?",
        },
        {
          en: ["Red.", "It is red.", "It's red.", "The crab is red."],
          es: ["Rojo.", "Es rojo.", "El cangrejo es rojo."],
        },
      ),
      Q(
        "z7_5",
        5,
        { en: "Is the snake small?", es: "¿Es pequeña la serpiente?", cs: "Je had malý?" },
        {
          en: [
            "No, it isn't.",
            "No.",
            "No, it is not.",
            "No, it's not.",
            "No, it is long.",
            "No, it's long.",
            "No, the snake is long.",
          ],
          es: ["No.", "No, no es pequeña.", "No, es larga."],
        },
      ),
      Q(
        "z7_6",
        null,
        { en: "Is there a lion?", es: "¿Hay un león?", cs: "Je tu lev?" },
        {
          en: ["Yes, there is.", "Yes.", "Yes, there is a lion.", "Yes, there's a lion."],
          es: ["Sí.", "Sí, hay un león.", "Sí, hay."],
        },
      ),
      Q(
        "z7_7",
        null,
        { en: "Do you have a snake?", es: "¿Tienes una serpiente?", cs: "Máš hada?" },
        {
          en: [
            "No, I don't.",
            "No.",
            "No, I do not.",
            "No, I don't have a snake.",
            "Yes, I do.",
            "Yes.",
            "Yes, I have a snake.",
          ],
          es: [
            "No.",
            "No, no tengo.",
            "No, no tengo una serpiente.",
            "Sí.",
            "Sí, tengo una serpiente.",
          ],
        },
      ),
    ],
  });
  // ── trh: levely (Z-11) ──
  TOPIC.market = [
    {
      t: { en: "Fruit", es: "Fruta", cs: "Ovoce" },
      bg: "stall",
      targets: [
        ZT(0, "apple", "jablko", "apple", "la manzana", "🍎"),
        ZT(1, "banana", "banán", "banana", "el plátano|la banana", "🍌"),
        ZT(2, "orange", "pomeranč", "orange", "la naranja", "🍊"),
        ZT(3, "lemon", "citron", "lemon", "el limón", "🍋"),
        ZT(4, "pear", "hruška", "pear", "la pera", "🍐"),
        ZT(5, "melon", "meloun", "melon", "el melón", "🍈"),
      ],
      sents: [
        SX(
          "m1_0",
          1,
          "Co je to? Je to banán.",
          E("What is it? It is a banana.", "What is this? It is a banana."),
          ["¿Qué es? Es un plátano.", "¿Qué es esto? Es un plátano.", "¿Qué es? Es una banana."],
          ["What is it? It is a _.", ["banana"]],
          ["¿Qué es? Es un _.", ["plátano"]],
        ),
        SX(
          "m1_1",
          0,
          "To je jablko.",
          E("It is an apple.", "This is an apple."),
          ["Es una manzana.", "Esto es una manzana."],
          ["It is an _.", ["apple"]],
          ["Es una _.", ["manzana"]],
          { en: "Před samohláskou an: an apple, an orange." },
        ),
        SX(
          "m1_2",
          3,
          "Kde je citron?",
          E("Where is the lemon?"),
          ["¿Dónde está el limón?"],
          ["Where is the _?", ["lemon"]],
          ["¿Dónde está el _?", ["limón"]],
        ),
        SX(
          "m1_3",
          2,
          "Pomeranč je tady.",
          E("The orange is here."),
          ["La naranja está aquí."],
          ["The _ is here.", ["orange"]],
          ["La _ está aquí.", ["naranja"]],
        ),
        SX(
          "m1_4",
          5,
          "Meloun je tam.",
          E("The melon is there."),
          ["El melón está allí.", "El melón está ahí."],
          ["The _ is there.", ["melon"]],
          ["El _ está allí.", ["melón"]],
        ),
        SX(
          "m1_5",
          4,
          "Je to hruška?",
          E("Is it a pear?", "Is this a pear?"),
          ["¿Es una pera?"],
          ["Is it a _?", ["pear"]],
          ["¿Es una _?", ["pera"]],
        ),
      ],
    },
    {
      t: { en: "Colors", es: "Colores", cs: "Barvy" },
      bg: "stall",
      targets: [
        ZQ(52, 46, "red", "červená", "red", "rojo|roja", "🍎"),
        ZQ(148, 46, "yellow", "žlutá", "yellow", "amarillo|amarilla", "🍌"),
        ZQ(252, 46, "green", "zelená", "green", "verde", "🍏"),
        ZQ(348, 46, "blue", "modrá", "blue", "azul", "🫐", 3),
        ZQ(96, 166, "black", "černá", "black", "negro|negra", "🫒", 3),
        ZQ(200, 166, "white", "bílá", "white", "blanco|blanca", "🥥"),
        ZQ(304, 166, "brown", "hnědá", "brown", "marrón|café", "🌰", 3),
      ],
      sents: [
        SX(
          "m2_0",
          0,
          "Jablko je červené.",
          E("The apple is red."),
          ["La manzana es roja."],
          ["The apple is _.", ["red"]],
          ["La manzana es _.", ["roja"]],
          { es: "Barva se mění podle rodu: el … rojo, la … roja." },
        ),
        SX(
          "m2_1",
          1,
          "Banány jsou žluté.",
          E("The bananas are yellow."),
          ["Los plátanos son amarillos.", "Las bananas son amarillas."],
          ["The bananas are _.", ["yellow"]],
          ["Los plátanos son _.", ["amarillos"]],
          {
            en: "Barva se v množném čísle nemění: yellow bananas.",
            es: "V množném čísle i barva: amarillos.",
          },
        ),
        SX(
          "m2_2",
          2,
          "Nejsou červená, jsou zelená.",
          E("They are not red, they are green."),
          ["No son rojas, son verdes."],
          ["They are not red, they are _.", ["green"]],
          ["No son rojas, son _.", ["verdes"]],
        ),
        SX(
          "m2_3",
          3,
          "Je to modré? Ano.",
          E("Is it blue? Yes, it is.", "Is it blue? Yes."),
          ["¿Es azul? Sí."],
          ["Is it _? Yes, it is.", ["blue"]],
          ["¿Es _? Sí.", ["azul"]],
        ),
        SX(
          "m2_4",
          4,
          "Není to černé.",
          E("It is not black."),
          ["No es negro."],
          ["It is not _.", ["black"]],
          ["No es _.", ["negro"]],
        ),
        SX(
          "m2_5",
          5,
          "Je to bílé.",
          E("It is white."),
          ["Es blanco."],
          ["It is _.", ["white"]],
          ["Es _.", ["blanco"]],
        ),
      ],
    },
    {
      t: { en: "Prices", es: "Precios", cs: "Ceny" },
      bg: "stall",
      targets: [
        ZT(0, "euro", "eura", "euros", "los euros", "💶", 2),
        ZT(1, "money", "peníze", "money", "el dinero", "💰"),
        ZT(2, "bag", "taška", "bag", "la bolsa", "🛍️"),
        ZT(3, "kilo", "kilo", "kilo", "el kilo", "⚖️"),
        ZT(4, "wallet", "peněženka", "wallet", "la cartera", "👛"),
        ZT(5, "coin", "mince", "coins", "las monedas", "🪙", 3),
      ],
      sents: [
        SX(
          "m3_0",
          0,
          "Kolik to stojí? Dvě eura.",
          E("How much is it? It is two euros."),
          ["¿Cuánto cuesta? Cuesta dos euros.", "¿Cuánto es? Son dos euros."],
          ["How much is it? It is two _.", ["euros"]],
          ["¿Cuánto cuesta? Cuesta dos _.", ["euros"]],
          {
            en: "How much is it? = kolik to stojí? Odpověď: It is two euros.",
            es: "¿Cuánto cuesta? = kolik to stojí? Odpověď: Cuesta dos euros.",
          },
        ),
        SX(
          "m3_1",
          1,
          "Máš peníze?",
          E("Do you have money?", "Have you got money?", "Do you have any money?"),
          ["¿Tienes dinero?"],
          ["Do you have _?", ["money"]],
          ["¿Tienes _?", ["dinero"]],
        ),
        SX(
          "m3_2",
          2,
          "Moje taška je červená.",
          E("My bag is red."),
          ["Mi bolsa es roja."],
          ["My _ is red.", ["bag"]],
          ["Mi _ es roja.", ["bolsa"]],
        ),
        SX(
          "m3_3",
          3,
          "Je to jedno kilo.",
          E("It is one kilo.", "It is a kilo."),
          ["Es un kilo."],
          ["It is one _.", ["kilo"]],
          ["Es un _.", ["kilo"]],
        ),
        SX(
          "m3_4",
          4,
          "Tvoje peněženka je tady.",
          E("Your wallet is here."),
          ["Tu cartera está aquí."],
          ["Your _ is here.", ["wallet"]],
          ["Tu _ está aquí.", ["cartera"]],
        ),
        SX(
          "m3_5",
          5,
          "Mám tři mince.",
          E("I have three coins."),
          ["Tengo tres monedas."],
          ["I have three _.", ["coins"]],
          ["Tengo tres _.", ["monedas"]],
        ),
      ],
    },
  ];
  TGATE.market = [2, 3, 4];
  // ── farma: levely (Z-07) – plodiny a zvířata = nová slova; gramatika podle kapitoly ──
  TOPIC.farm = [
    {
      t: { en: "Field", es: "Campo", cs: "Pole" },
      bg: "field",
      targets: [
        ZT(0, "apple", "jablka", "apples", "las manzanas", "🍎", 3),
        ZT(1, "carrot", "mrkve", "carrots", "las zanahorias", "🥕", 3),
        ZT(2, "potato", "brambory", "potatoes", "las patatas", "🥔", 3),
        ZT(3, "tomato", "rajčata", "tomatoes", "los tomates", "🍅", 3),
        ZT(4, "onion", "cibule", "onions", "las cebollas", "🧅", 2),
        ZT(5, "corn", "kukuřice", "corn", "el maíz", "🌽", 2),
      ],
      sents: [
        SX(
          "f1_0",
          0,
          "To jsou jablka.",
          E("They are apples.", "These are apples."),
          ["Son manzanas.", "Estas son manzanas."],
          ["They are _.", ["apples"]],
          ["Son _.", ["manzanas"]],
        ),
        SX(
          "f1_1",
          1,
          "Mrkve jsou tady.",
          E("The carrots are here."),
          ["Las zanahorias están aquí."],
          ["The _ are here.", ["carrots"]],
          ["Las _ están aquí.", ["zanahorias"]],
        ),
        SX(
          "f1_2",
          2,
          "Nejsou to rajčata, jsou to brambory.",
          E("They are not tomatoes, they are potatoes."),
          ["No son tomates, son patatas.", "No son tomates, son papas."],
          ["They are not tomatoes, they are _.", ["potatoes"]],
          ["No son tomates, son _.", ["patatas", "papas"]],
          { en: "Potato → potatoes, tomato → tomatoes (+ es)." },
        ),
        SX(
          "f1_3",
          3,
          "Rajčata jsou tam.",
          E("The tomatoes are there."),
          ["Los tomates están allí.", "Los tomates están ahí."],
          ["The _ are there.", ["tomatoes"]],
          ["Los _ están allí.", ["tomates"]],
        ),
        SX(
          "f1_4",
          4,
          "Je to cibule? Ano.",
          E("Is it an onion? Yes, it is.", "Is it an onion? Yes."),
          ["¿Es una cebolla? Sí."],
          ["Is it an _? Yes, it is.", ["onion"]],
          ["¿Es una _? Sí.", ["cebolla"]],
          { en: "Před samohláskou: an onion." },
        ),
        SX(
          "f1_5",
          5,
          "Kukuřice není tady.",
          E("The corn is not here."),
          ["El maíz no está aquí."],
          ["The _ is not here.", ["corn"]],
          ["El _ no está aquí.", ["maíz"]],
        ),
      ],
    },
    {
      t: { en: "Animals", es: "Animales", cs: "Zvířata" },
      bg: "barn",
      targets: [
        ZT(0, "hen", "slepice", "hen|chicken", "la gallina", "🐔"),
        ZT(1, "egg", "vejce", "eggs", "los huevos", "🥚", 3),
        ZT(2, "cow", "kráva", "cow", "la vaca", "🐄"),
        ZT(3, "milk", "mléko", "milk", "la leche", "🥛"),
        ZT(4, "pig", "prase", "pig", "el cerdo", "🐖"),
        ZT(5, "sheep", "ovce", "sheep", "la oveja", "🐑"),
      ],
      sents: [
        SX(
          "f2_0",
          0,
          "Mám slepici.",
          E("I have a hen.", "I have a chicken."),
          ["Tengo una gallina."],
          ["I have a _.", ["hen", "chicken"]],
          ["Tengo una _.", ["gallina"]],
        ),
        SX(
          "f2_1",
          1,
          "Slepice má tři vejce.",
          E("The hen has three eggs."),
          ["La gallina tiene tres huevos."],
          ["The hen has three _.", ["eggs"]],
          ["La gallina tiene tres _.", ["huevos"]],
          { en: "He / she / it → has." },
        ),
        SX(
          "f2_2",
          2,
          "Máš krávu?",
          E("Do you have a cow?", "Have you got a cow?"),
          ["¿Tienes una vaca?"],
          ["Do you have a _?", ["cow"]],
          ["¿Tienes una _?", ["vaca"]],
        ),
        SX(
          "f2_3",
          3,
          "To je moje mléko.",
          E("It is my milk.", "This is my milk."),
          ["Es mi leche.", "Esta es mi leche."],
          ["It is my _.", ["milk"]],
          ["Es mi _.", ["leche"]],
        ),
        SX(
          "f2_4",
          4,
          "Můj bratr má prase.",
          E("My brother has a pig."),
          ["Mi hermano tiene un cerdo."],
          ["My brother has a _.", ["pig"]],
          ["Mi hermano tiene un _.", ["cerdo"]],
        ),
        SX(
          "f2_5",
          5,
          "Máme dvě ovce.",
          E("We have two sheep."),
          ["Tenemos dos ovejas."],
          ["We have two _.", ["sheep"]],
          ["Tenemos dos _.", ["ovejas"]],
          { en: "Sheep má v množném čísle taky sheep." },
        ),
      ],
    },
    {
      t: { en: "Garden", es: "Huerto", cs: "Zahrada" },
      bg: "garden",
      targets: [
        ZT(0, "strawberry", "jahody", "strawberries", "las fresas", "🍓", 3),
        ZT(1, "pumpkin", "dýně", "pumpkin", "la calabaza", "🎃"),
        ZT(2, "grapes", "hrozny", "grapes", "las uvas", "🍇", 2),
        ZT(3, "bean", "fazole", "beans", "las judías|los frijoles", "🫘", 3),
        ZT(4, "cabbage", "zelí", "cabbage", "la col", "🥬"),
        ZT(5, "basket", "košík", "basket", "la cesta", "🧺"),
      ],
      sents: [
        SX(
          "f3_0",
          5,
          "Jahody jsou v košíku.",
          E("The strawberries are in the basket."),
          ["Las fresas están en la cesta."],
          ["The strawberries are in the _.", ["basket"]],
          ["Las fresas están en la _.", ["cesta"]],
        ),
        SX(
          "f3_1",
          1,
          "Je tam dýně.",
          E("There is a pumpkin.", "There's a pumpkin."),
          ["Hay una calabaza."],
          ["There is a _.", ["pumpkin"]],
          ["Hay una _.", ["calabaza"]],
        ),
        SX(
          "f3_2",
          2,
          "Hrozny jsou vedle košíku.",
          E("The grapes are next to the basket."),
          ["Las uvas están al lado de la cesta."],
          ["The _ are next to the basket.", ["grapes"]],
          ["Las _ están al lado de la cesta.", ["uvas"]],
        ),
        SX(
          "f3_3",
          3,
          "Jsou tam fazole.",
          E("There are beans.", "There are some beans."),
          ["Hay judías.", "Hay frijoles."],
          ["There are _.", ["beans"]],
          ["Hay _.", ["judías", "frijoles"]],
        ),
        SX(
          "f3_4",
          4,
          "Zelí je pod stolem.",
          E("The cabbage is under the table."),
          ["La col está debajo de la mesa."],
          ["The _ is under the table.", ["cabbage"]],
          ["La _ está debajo de la mesa.", ["col"]],
        ),
        SX(
          "f3_5",
          0,
          "Kde jsou jahody?",
          E("Where are the strawberries?"),
          ["¿Dónde están las fresas?"],
          ["Where are the _?", ["strawberries"]],
          ["¿Dónde están las _?", ["fresas"]],
        ),
      ],
    },
  ];
  TGATE.farm = [3, 4, 5];
  function zooSVG(i, k = "zoo") {
    const T = TOPIC[k][i],
      b = ZBG[T.bg];
    const deco = {
      forest: [30, 110, 290, 370]
        .map(
          (x) =>
            `<g transform="translate(${x},140)"><rect x="-4" y="0" width="8" height="22" fill="#7a5530"/><circle cy="-10" r="20" fill="#3f8f3a"/></g>`,
        )
        .join(""),
      stall: `<rect x="0" y="0" width="400" height="34" fill="#e0614f"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<path d="M${k * 40} 34 q20 22 40 0" fill="${k % 2 ? "#fff" : "#e0614f"}"/>`).join("")}<rect x="0" y="230" width="400" height="70" fill="#b8864a" opacity=".45"/>`,
      field:
        [60, 120, 180, 240, 300, 360]
          .map(
            (x) =>
              `<path d="M${x - 40} 300 L${x} 160" stroke="#a0703f" stroke-width="10" opacity=".35"/>`,
          )
          .join("") + `<circle cx="360" cy="40" r="20" fill="#ffd23f"/>`,
      barn: `<g transform="translate(330,120)"><path d="M-40 40 V0 L0 -30 L40 0 V40Z" fill="#c0392b"/><rect x="-14" y="10" width="28" height="30" fill="#f4efe6"/></g><path d="M0 170 h400" stroke="#c49a70" stroke-width="4"/>`,
      garden: [50, 130, 210, 290, 370]
        .map((x) => `<ellipse cx="${x}" cy="285" rx="26" ry="8" fill="#7a5530" opacity=".35"/>`)
        .join(""),
      farm: `<path d="M0 160 h400" stroke="#c49a70" stroke-width="4"/>${[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x) => `<rect x="${x - 3}" y="146" width="6" height="22" fill="#c49a70"/>`).join("")}`,
      safari: `<circle cx="360" cy="40" r="22" fill="#ffd23f"/><path d="M20 150 q20 -30 40 0" fill="#7fae5a"/>`,
      water: [30, 120, 220, 330]
        .map(
          (x) =>
            `<path d="M${x} 150 q15 -8 30 0 t30 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`,
        )
        .join(""),
      insects: [40, 140, 250, 360]
        .map(
          (x) =>
            `<g transform="translate(${x},280)"><circle r="7" fill="#ffd23f"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${10 * Math.cos((a * Math.PI) / 180)}" cy="${10 * Math.sin((a * Math.PI) / 180)}" rx="5" ry="3" transform="rotate(${a} ${10 * Math.cos((a * Math.PI) / 180)} ${10 * Math.sin((a * Math.PI) / 180)})" fill="#fff"/>`).join("")}</g>`,
        )
        .join(""),
      reptiles: `<ellipse cx="60" cy="280" rx="40" ry="12" fill="#b8a073"/><ellipse cx="330" cy="285" rx="50" ry="10" fill="#b8a073"/>`,
      birds: `<ellipse cx="80" cy="40" rx="34" ry="12" fill="#fff"/><ellipse cx="310" cy="56" rx="40" ry="13" fill="#fff"/>`,
    }[T.bg];
    return (
      `<rect width="400" height="300" fill="${b[0]}"/><rect y="150" width="400" height="150" fill="${b[1]}" opacity=".55"/>${deco}` +
      T.targets
        .map((t) => {
          const n = t.n || 1,
            offs =
              n === 1
                ? [[0, 0]]
                : n === 2
                  ? [
                      [-16, 0],
                      [16, 4],
                    ]
                  : n === 3
                    ? [
                        [-20, 4],
                        [0, -6],
                        [20, 4],
                      ]
                    : n === 4
                      ? [
                          [-18, -10],
                          [14, -10],
                          [-14, 10],
                          [18, 10],
                        ]
                      : n === 5
                        ? [
                            [-24, -10],
                            [0, -12],
                            [24, -10],
                            [-12, 10],
                            [12, 10],
                          ]
                        : [
                            [-26, -10],
                            [0, -10],
                            [26, -10],
                            [-26, 10],
                            [0, 10],
                            [26, 10],
                          ];
          const col = colorOf(t.cs);
          if (col)
            return `<circle cx="${t.ax}" cy="${t.ay - 22}" r="26" fill="${COLOR_HEX[col]}" stroke="${col === "white" ? "#9a8f80" : "#fff"}" stroke-width="3"/>`;
          const src = cardSrc((t.sg && t.sg.en) || t.k) || cardSrc(emoCard(t.emo)),
            s = n === 1 ? 62 : n > 4 ? 26 : n > 2 ? 30 : 36;
          if (src)
            return offs
              .map(([dx, dy]) => {
                const x = t.ax + dx * (s / 26),
                  y = t.ay - 22 + dy * (s / 22);
                return `<g><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#FFF8EC" stroke="rgba(0,0,0,.12)"/><image href="${src}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" style="clip-path:inset(0 round ${s * 0.2}px)"/></g>`;
              })
              .join("");
          return offs
            .map(
              ([dx, dy]) =>
                `<text x="${t.ax + dx}" y="${t.ay - 22 + dy}" font-size="${n === 1 ? 46 : n > 4 ? 22 : 28}" text-anchor="middle" dominant-baseline="central">${t.emo}</text>`,
            )
            .join("");
        })
        .join("")
    );
  }
  // ══ ZOO jako scéna (Z-22) a informační karty zvířat (Z-23) ══
  ECO.ZOO = {
    SIZE: {
      S: { price: 30, vis: 1, food: 1 },
      M: { price: 60, vis: 2, food: 2 },
      L: { price: 120, vis: 4, food: 4 },
    },
    TICKET: 1,
    CARE: 1,
    HUNGRY: 0.5,
    CARD_BONUS: 0.1,
    ENCL_NEED: [2, 1, 2, 6, 2, 5, 5, 6],
    ROW_CH: [1, 3, 4, 5, 6, 8, 10],
  };
  const ENCL = [
    { cs: "savana", en: "savanna", es: "sabana" },
    { cs: "les s jeskyní", en: "forest", es: "bosque" },
    { cs: "džungle", en: "jungle", es: "selva" },
    { cs: "bazén s ledem", en: "ice pool", es: "piscina" },
    { cs: "louka s jezírkem", en: "meadow", es: "pradera" },
    { cs: "rybník", en: "pond", es: "estanque" },
    { cs: "poušť", en: "desert", es: "desierto" },
    { cs: "voliéra", en: "aviary", es: "aviario" },
  ];
  // [id,vel,emoji,en,en mn.,es,es mn.,es rod,cs,cs rod,výběh,barva,nohy,kde,vlastnost,jí,spí,umí,neumí]
  const ZA_T = [
    [
      "lion",
      "L",
      "🦁",
      "lion",
      "lions",
      "león",
      "leones",
      "m",
      "lev",
      "m",
      0,
      "yellow",
      4,
      "grass",
      "big",
      "meat",
      "day",
      "run",
      "fly",
    ],
    [
      "giraffe",
      "L",
      "🦒",
      "giraffe",
      "giraffes",
      "jirafa",
      "jirafas",
      "f",
      "žirafa",
      "f",
      0,
      "yellow",
      4,
      "grass",
      "tall",
      "leaves",
      "night",
      "run",
      "swim",
    ],
    [
      "zebra",
      "M",
      "🦓",
      "zebra",
      "zebras",
      "cebra",
      "cebras",
      "f",
      "zebra",
      "f",
      0,
      "bw",
      4,
      "grass",
      "fast",
      "grass",
      "night",
      "run",
      "fly",
    ],
    [
      "bear",
      "L",
      "🐻",
      "bear",
      "bears",
      "oso",
      "osos",
      "m",
      "medvěd",
      "m",
      1,
      "brown",
      4,
      "forest",
      "big",
      "fruit",
      "night",
      "climb",
      "fly",
    ],
    [
      "wolf",
      "M",
      "🐺",
      "wolf",
      "wolves",
      "lobo",
      "lobos",
      "m",
      "vlk",
      "m",
      1,
      "grey",
      4,
      "forest",
      "fast",
      "meat",
      "night",
      "run",
      "fly",
    ],
    [
      "fox",
      "S",
      "🦊",
      "fox",
      "foxes",
      "zorro",
      "zorros",
      "m",
      "liška",
      "f",
      1,
      "orange",
      4,
      "forest",
      "small",
      "meat",
      "day",
      "run",
      "fly",
    ],
    [
      "deer",
      "M",
      "🦌",
      "deer",
      "deer",
      "ciervo",
      "ciervos",
      "m",
      "jelen",
      "m",
      1,
      "brown",
      4,
      "forest",
      "fast",
      "grass",
      "night",
      "run",
      "climb",
    ],
    [
      "monkey",
      "M",
      "🐒",
      "monkey",
      "monkeys",
      "mono",
      "monos",
      "m",
      "opice",
      "f",
      2,
      "brown",
      4,
      "tree",
      "small",
      "fruit",
      "night",
      "climb",
      "fly",
    ],
    [
      "gorilla",
      "L",
      "🦍",
      "gorilla",
      "gorillas",
      "gorila",
      "gorilas",
      "m",
      "gorila",
      "f",
      2,
      "black",
      4,
      "grass",
      "big",
      "leaves",
      "night",
      "climb",
      "fly",
    ],
    [
      "tiger",
      "L",
      "🐅",
      "tiger",
      "tigers",
      "tigre",
      "tigres",
      "m",
      "tygr",
      "m",
      2,
      "orange",
      4,
      "forest",
      "big",
      "meat",
      "day",
      "swim",
      "fly",
    ],
    [
      "penguin",
      "S",
      "🐧",
      "penguin",
      "penguins",
      "pingüino",
      "pingüinos",
      "m",
      "tučňák",
      "m",
      3,
      "bw",
      "wings",
      "water",
      "small",
      "fish",
      "night",
      "swim",
      "fly",
    ],
    [
      "seal",
      "M",
      "🦭",
      "seal",
      "seals",
      "foca",
      "focas",
      "f",
      "tuleň",
      "m",
      3,
      "grey",
      0,
      "water",
      "fast",
      "fish",
      "night",
      "swim",
      "run",
    ],
    [
      "polarbear",
      "L",
      "🐻‍❄️",
      "polar bear",
      "polar bears",
      "oso polar",
      "osos polares",
      "m",
      "lední medvěd",
      "m",
      3,
      "white",
      4,
      "water",
      "big",
      "fish",
      "night",
      "swim",
      "fly",
    ],
    [
      "elephant",
      "L",
      "🐘",
      "elephant",
      "elephants",
      "elefante",
      "elefantes",
      "m",
      "slon",
      "m",
      4,
      "grey",
      4,
      "grass",
      "big",
      "grass",
      "night",
      "swim",
      "fly",
    ],
    [
      "rhino",
      "L",
      "🦏",
      "rhino",
      "rhinos",
      "rinoceronte",
      "rinocerontes",
      "m",
      "nosorožec",
      "m",
      4,
      "grey",
      4,
      "grass",
      "big",
      "grass",
      "night",
      "run",
      "fly",
    ],
    [
      "kangaroo",
      "M",
      "🦘",
      "kangaroo",
      "kangaroos",
      "canguro",
      "canguros",
      "m",
      "klokan",
      "m",
      4,
      "brown",
      2,
      "grass",
      "fast",
      "grass",
      "night",
      "jump",
      "fly",
    ],
    [
      "hippo",
      "L",
      "🦛",
      "hippo",
      "hippos",
      "hipopótamo",
      "hipopótamos",
      "m",
      "hroch",
      "m",
      5,
      "grey",
      4,
      "water",
      "big",
      "grass",
      "day",
      "swim",
      "fly",
    ],
    [
      "crocodile",
      "L",
      "🐊",
      "crocodile",
      "crocodiles",
      "cocodrilo",
      "cocodrilos",
      "m",
      "krokodýl",
      "m",
      5,
      "green",
      4,
      "water",
      "long",
      "meat",
      "night",
      "swim",
      "fly",
    ],
    [
      "flamingo",
      "M",
      "🦩",
      "flamingo",
      "flamingos",
      "flamenco",
      "flamencos",
      "m",
      "plameňák",
      "m",
      5,
      "pink",
      2,
      "water",
      "tall",
      "small",
      "night",
      "fly",
      "climb",
    ],
    [
      "camel",
      "M",
      "🐫",
      "camel",
      "camels",
      "camello",
      "camellos",
      "m",
      "velbloud",
      "m",
      6,
      "brown",
      4,
      "sand",
      "tall",
      "grass",
      "night",
      "run",
      "fly",
    ],
    [
      "snake",
      "S",
      "🐍",
      "snake",
      "snakes",
      "serpiente",
      "serpientes",
      "f",
      "had",
      "m",
      6,
      "green",
      0,
      "sand",
      "long",
      "meat",
      "day",
      "swim",
      "run",
    ],
    [
      "tortoise",
      "S",
      "🐢",
      "tortoise",
      "tortoises",
      "tortuga",
      "tortugas",
      "f",
      "želva",
      "f",
      6,
      "brown",
      4,
      "sand",
      "slow",
      "grass",
      "night",
      "walk",
      "run",
    ],
    [
      "parrot",
      "S",
      "🦜",
      "parrot",
      "parrots",
      "loro",
      "loros",
      "m",
      "papoušek",
      "m",
      7,
      "red",
      "wings",
      "tree",
      "small",
      "fruit",
      "night",
      "fly",
      "swim",
    ],
    [
      "owl",
      "S",
      "🦉",
      "owl",
      "owls",
      "búho",
      "búhos",
      "m",
      "sova",
      "f",
      7,
      "brown",
      "wings",
      "tree",
      "small",
      "meat",
      "day",
      "fly",
      "swim",
    ],
    [
      "eagle",
      "M",
      "🦅",
      "eagle",
      "eagles",
      "águila",
      "águilas",
      "f",
      "orel",
      "m",
      7,
      "brown",
      "wings",
      "tree",
      "big",
      "meat",
      "night",
      "fly",
      "swim",
    ],
  ];
  const ZA = ZA_T.map((r) => ({
    id: r[0],
    sz: r[1],
    e: r[2],
    en1: r[3],
    en: r[4],
    es1: r[5],
    es: r[6],
    esg: r[7],
    cs: r[8],
    csg: r[9],
    encl: r[10],
    col: r[11],
    legs: r[12],
    hab: r[13],
    adj: r[14],
    eat: r[15],
    sleep: r[16],
    can: r[17],
    cant: r[18],
  }));
  const ZW = {
    // slova karet: en, es [m,f], cs [m,f]
    col: {
      yellow: ["yellow", ["amarillo", "amarilla"], ["žlutý", "žlutá"]],
      bw: ["black and white", ["blanco y negro", "blanca y negra"], ["černobílý", "černobílá"]],
      brown: ["brown", ["marrón", "marrón"], ["hnědý", "hnědá"]],
      grey: ["grey", ["gris", "gris"], ["šedý", "šedá"]],
      orange: ["orange", ["naranja", "naranja"], ["oranžový", "oranžová"]],
      black: ["black", ["negro", "negra"], ["černý", "černá"]],
      white: ["white", ["blanco", "blanca"], ["bílý", "bílá"]],
      green: ["green", ["verde", "verde"], ["zelený", "zelená"]],
      pink: ["pink", ["rosa", "rosa"], ["růžový", "růžová"]],
      red: ["red", ["rojo", "roja"], ["červený", "červená"]],
    },
    hab: {
      farm: ["on the farm", "en la granja", "na farmě", "farm", "granja"],
      grass: ["on the grass", "en la hierba", "na trávě", "grass", "hierba"],
      forest: ["in the forest", "en el bosque", "v lese", "forest", "bosque"],
      tree: ["in the tree", "en el árbol", "na stromě", "tree", "árbol"],
      water: ["in the water", "en el agua", "ve vodě", "water", "agua"],
      sand: ["on the sand", "en la arena", "na písku", "sand", "arena"],
    },
    adj: {
      big: [
        "very big",
        ["muy grande", "muy grande"],
        ["velmi velký", "velmi velká"],
        "big",
        "grande",
      ],
      small: ["small", ["pequeño", "pequeña"], ["malý", "malá"], "small", "pequeño|pequeña"],
      tall: [
        "very tall",
        ["muy alto", "muy alta"],
        ["velmi vysoký", "velmi vysoká"],
        "tall",
        "alto|alta",
      ],
      long: [
        "very long",
        ["muy largo", "muy larga"],
        ["velmi dlouhý", "velmi dlouhá"],
        "long",
        "largo|larga",
      ],
      fast: [
        "very fast",
        ["muy rápido", "muy rápida"],
        ["velmi rychlý", "velmi rychlá"],
        "fast",
        "rápido|rápida",
      ],
      slow: [
        "very slow",
        ["muy lento", "muy lenta"],
        ["velmi pomalý", "velmi pomalá"],
        "slow",
        "lento|lenta",
      ],
    },
    eat: {
      small: [
        "small animals",
        "animales pequeños",
        "malá zvířata",
        "carnivore",
        "carnívoro",
        "masožravec",
      ],
      corn: ["corn", "maíz", "kukuřici", "omnivore", "omnívoro", "všežravec"],
      leaves: ["leaves", "hojas", "listy", "herbivore", "herbívoro", "býložravec"],
      meat: ["meat", "carne", "maso", "carnivore", "carnívoro", "masožravec"],
      grass: ["grass", "hierba", "trávu", "herbivore", "herbívoro", "býložravec"],
      fish: ["fish", "peces", "ryby", "carnivore", "carnívoro", "masožravec"],
      fruit: ["fruit", "fruta", "ovoce", "omnivore", "omnívoro", "všežravec"],
    },
    verb: {
      run: ["run", "correr", "běhat"],
      swim: ["swim", "nadar", "plavat"],
      fly: ["fly", "volar", "létat"],
      climb: ["climb", "trepar", "šplhat"],
      jump: ["jump", "saltar", "skákat"],
      walk: ["walk", "caminar", "chodit"],
    },
  };
  // řádky karty: {en, es, cs, blank: {en,es}} podle kapitoly ECO.ZOO.ROW_CH
  // Z-66 řádky karty jmenují zvíře („The bear is brown.“), takže se mezi zvířaty neopakují; farma má vlastní fakt (mléko, vlna, vejce)
  function cardRows(a) {
    const g = a.esg === "f" ? 1 : 0,
      cg = a.csg === "f" ? 1 : 0,
      W = ZW,
      col = W.col[a.col],
      hab = W.hab[a.hab],
      adj = W.adj[a.adj],
      eat = W.eat[a.eat],
      can = W.verb[a.can],
      cant = W.verb[a.cant];
    const art = a.id === "eagle" ? "un" : g ? "una" : "un",
      an = /^[aeiou]/.test(a.en1) ? "an" : "a",
      adjEs = adj[1][g].replace(/^muy /, ""),
      adjCs = adj[2][cg].replace(/^velmi /, ""),
      colEs = col[1][g],
      colCs = col[2][cg];
    const S = {
      en: `The ${a.en1}`,
      es: `${a.id === "eagle" ? "El" : g ? "La" : "El"} ${a.es1}`,
      cs: a.cs.charAt(0).toUpperCase() + a.cs.slice(1),
    };
    const legs =
      a.legs === "wings"
        ? ["has two wings.", "tiene dos alas.", "má dvě křídla.", "wings", "alas", "křídla"]
        : a.legs === 0
          ? ["has no legs.", "no tiene patas.", "nemá nohy.", "legs", "patas", "nohy"]
          : a.legs === 2
            ? ["has two legs.", "tiene dos patas.", "má dvě nohy.", "two", "dos", "dvě"]
            : [
                "has four legs.",
                "tiene cuatro patas.",
                "má čtyři nohy.",
                "four",
                "cuatro",
                "čtyři",
              ];
    const sl =
      a.sleep === "day"
        ? ["in the day", "de día", "ve dne"]
        : ["at night", "por la noche", "v noci"];
    const habRow = a.fact
      ? a.fact.full
        ? { ...a.fact.full, b: a.fact.b, kw: [a.fact.b.en] }
        : {
            en: `${S.en} ${a.fact.en}`,
            es: `${S.es} ${a.fact.es}`,
            cs: `${S.cs} ${a.fact.cs}`,
            b: a.fact.b,
            kw: [a.fact.b.en],
          }
      : {
          en: `${S.en} is ${hab[0]}.`,
          es: `${S.es} está ${hab[1]}.`,
          cs: `${S.cs} je ${hab[2]}.`,
          b: { en: hab[3], es: hab[4], cs: hab[2].split(" ").pop() },
          kw: [hab[3]],
        };
    return [
      {
        en: `It is ${an} ${a.en1}.`,
        es: `Es ${art} ${a.es1}.`,
        cs: `Je to ${a.cs}.`,
        b: { en: a.en1, es: a.es1, cs: a.cs },
        kw: [an],
      },
      {
        en: `${S.en} is ${col[0]}.`,
        es: `${S.es} es ${colEs}.`,
        cs: `${S.cs} je ${colCs}.`,
        b: { en: col[0], es: colEs, cs: colCs },
        kw: [col[0]],
      },
      {
        en: `${S.en} ${legs[0]}`,
        es: `${S.es} ${legs[1]}`,
        cs: `${S.cs} ${legs[2]}`,
        b: { en: legs[3], es: legs[4], cs: legs[5] },
        kw: [legs[3]],
      },
      habRow,
      {
        en: `${S.en} is ${adj[0]}.`,
        es: `${S.es} es ${adj[1][g]}.`,
        cs: `${S.cs} je ${adj[2][cg]}.`,
        b: { en: adj[3], es: adjEs, cs: adjCs },
        kw: [adj[3]],
      },
      {
        en: `${S.en} eats ${eat[0]}. It sleeps ${sl[0]}.`,
        es: `${S.es} come ${eat[1]}. Duerme ${sl[1]}.`,
        cs: `${S.cs} jí ${eat[2]}. Spí ${sl[2]}.`,
        b: { en: eat[0], es: eat[1], cs: eat[2] },
        kw: [eat[0], eat[3]],
        tag: { en: eat[3], es: eat[4], cs: eat[5] },
      },
      {
        en: `${S.en} can ${can[0]}. It can't ${cant[0]}.`,
        es: `${S.es} puede ${can[1]}. No puede ${cant[1]}.`,
        cs: `${S.cs} umí ${can[2]}. Neumí ${cant[2]}.`,
        b: { en: can[0], es: can[1], cs: can[2] },
        kw: [can[0], cant[0]],
      },
    ];
  }
  function zoo2() {
    const c = C(),
      z = c.zoo2 || (c.zoo2 = { own: {}, cards: {}, seen: {}, t: Date.now(), cv: 3 });
    if (!z.cv) {
      Object.keys(z.cards).forEach((k) => {
        const r = z.cards[k];
        if (r.length) r.splice(1, 0, 0);
      });
      if (z.own.tortoise) {
        z.own.turtle = 1;
        delete z.own.tortoise;
      }
      z.cv = 2;
      save();
    }
    if (z.cv < 3) {
      [z.own, z.cards, z.seen].forEach((o) => {
        if (o && o.turtle != null) {
          o.tortoise = o.turtle;
          delete o.turtle;
        }
      });
      z.cv = 3;
      save();
    }
    return z;
  }
  const zooDone = () => TOPIC.zoo.filter((_, i) => tDone("zoo", i)).length;
  const enclOpen = (i) => zooDone() >= ECO.ZOO.ENCL_NEED[i];
  const rowsOpen = () => ECO.ZOO.ROW_CH.filter((ch) => (C().ch || 0) >= ch).length;
  const owned = () => ZA.filter((a) => zoo2().own[a.id]);
  // Z-47 karty mají i zvířata na farmě (stejné řádky jako zoo)
  const FACT = {
    cow: {
      en: "has milk.",
      es: "tiene leche.",
      cs: "má mléko.",
      b: { en: "milk", es: "leche", cs: "mléko" },
    },
    sheep: {
      en: "has wool.",
      es: "tiene lana.",
      cs: "má vlnu.",
      b: { en: "wool", es: "lana", cs: "vlnu" },
    },
    hen: {
      en: "has eggs.",
      es: "tiene huevos.",
      cs: "má vejce.",
      b: { en: "eggs", es: "huevos", cs: "vejce" },
    },
  };
  const FA = [
    [
      "cow",
      "M",
      "🐄",
      "cow",
      "cows",
      "vaca",
      "vacas",
      "f",
      "kráva",
      "f",
      -1,
      "bw",
      4,
      "farm",
      "big",
      "grass",
      "night",
      "walk",
      "fly",
    ],
    [
      "sheep",
      "M",
      "🐑",
      "sheep",
      "sheep",
      "oveja",
      "ovejas",
      "f",
      "ovce",
      "f",
      -1,
      "white",
      4,
      "farm",
      "small",
      "grass",
      "night",
      "run",
      "climb",
    ],
    [
      "hen",
      "S",
      "🐔",
      "hen",
      "hens",
      "gallina",
      "gallinas",
      "f",
      "slepice",
      "f",
      -1,
      "brown",
      2,
      "farm",
      "small",
      "corn",
      "night",
      "run",
      "swim",
    ],
  ].map((r) => ({
    id: r[0],
    sz: r[1],
    e: r[2],
    en1: r[3],
    en: r[4],
    es1: r[5],
    es: r[6],
    esg: r[7],
    cs: r[8],
    csg: r[9],
    encl: r[10],
    col: r[11],
    legs: r[12],
    hab: r[13],
    adj: r[14],
    eat: r[15],
    sleep: r[16],
    can: r[17],
    cant: r[18],
    farm: 1,
    fact: FACT[r[0]],
  }));
  const animRec = (id) => ZA.find((x) => x.id === id) || FA.find((x) => x.id === id);
  const cardStore = (a) => {
    if (a.farm) {
      const f = farm2();
      return f.cards || (f.cards = {});
    }
    return zoo2().cards;
  };
  const cardDone = (a) => {
    const r = cardStore(a)[a.id] || [];
    return r.filter(Boolean).length >= ECO.ZOO.ROW_CH.length;
  };
  const rowsToFill = (a) => {
    const r = cardStore(a)[a.id] || [],
      n = rowsOpen();
    let k = 0;
    for (let i = 0; i < n; i++) if (!r[i]) k++;
    return k;
  };
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const blankIn = (txt, w) =>
    esc(txt).replace(
      new RegExp("(^|[^\\p{L}])(" + reEsc(esc(w)) + ")(?![\\p{L}])", "u"),
      "$1<u>_____</u>",
    );
  const markIn = (txt, w) =>
    esc(txt).replace(
      new RegExp("(^|[^\\p{L}])(" + reEsc(esc(w)) + ")(?![\\p{L}])", "u"),
      "$1<mark>$2</mark>",
    );
  function knownAnimal(a) {
    if (zoo2().seen[a.id]) return true;
    return TOPIC.zoo.some(
      (T, i) =>
        tDone("zoo", i) && (T.targets || []).some((t) => String(t.en).split("|")[0] === a.en1),
    );
  }
  function zooHungry() {
    return slots().farm != null && (eco().food.covA == null ? 1 : eco().food.covA) < 0.999;
  }
  function zooVisitorsH() {
    const hun = zooHungry(),
      b = zoo2().bought || {},
      now = Date.now();
    return owned().reduce(
      (s, a) =>
        s +
        ECO.ZOO.SIZE[a.sz].vis *
          (hun && now - (b[a.id] || 0) > ECO.DAY ? ECO.ZOO.HUNGRY : 1) *
          (cardDone(a) ? 1 + ECO.ZOO.CARD_BONUS : 1),
      0,
    );
  }
  const zooFood4h = () => owned().reduce((s, a) => s + ECO.ZOO.SIZE[a.sz].food, 0);
  const ZPOS = {
    land: {
      img: "img/zoo.webp",
      w: 1344,
      h: 760,
      ew: 250,
      eh: 140,
      e: [
        [245, 180],
        [525, 180],
        [815, 180],
        [1105, 180],
        [215, 380],
        [535, 380],
        [830, 380],
        [1130, 380],
      ],
    },
    port: {
      img: "img/zoo-vyska.webp",
      w: 760,
      h: 1344,
      ew: 300,
      eh: 170,
      e: [
        [210, 220],
        [550, 220],
        [210, 420],
        [550, 420],
        [210, 640],
        [550, 640],
        [210, 840],
        [550, 840],
      ],
    },
  };
  function zooScene() {
    const P_ = ZPOS[farmOri()],
      Lg = L(),
      fs = Math.round(P_.eh * 0.15);
    const g = P_.e
      .map(([x, y], i) => {
        const w = P_.ew,
          h = P_.eh,
          an = ZA.filter((a) => a.encl === i),
          own = an.filter((a) => zoo2().own[a.id]);
        let inner = "";
        if (!enclOpen(i))
          inner = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="rgba(60,60,60,.45)"/><text y="6" font-size="${fs}" text-anchor="middle" fill="#fff" font-weight="800">🔒 ${ECO.ZOO.ENCL_NEED[i]}. level zoo</text>`;
        else {
          const pen = own.some((a) => rowsToFill(a)),
            board = own.some(cardDone);
          inner =
            own
              .map((a, k) => {
                const s = fs * (a.sz === "L" ? 2.3 : a.sz === "M" ? 1.8 : 1.4) * 1.7;
                return cpicS(
                  a.en1,
                  a.e,
                  ((k - (own.length - 1) / 2) * w) / (own.length + 0.6),
                  -h * 0.05 - s * 0.35,
                  s,
                );
              })
              .join("") +
            `<g transform="translate(0,${h / 2 - fs * 0.6})"><rect x="${-w * 0.44}" y="-${fs * 1.05}" width="${w * 0.88}" height="${fs * 1.4}" rx="${fs * 0.6}" fill="${pen ? "#ffd23f" : "rgba(255,255,255,.92)"}"/><text y="-${fs * 0.08}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">${own.length ? `${own.length}/${an.length} ${pen ? "· ✏️ nový řádek" : ""}` : `＋ ${Lg === "es" ? "Comprar animal" : "Buy an animal"} · kup zvíře`}</text></g>${board ? `<text x="${w / 2 - fs}" y="${-h / 2 + fs * 1.2}" font-size="${fs * 1.2}">📋</text>` : ""}${pen ? `<g class="pulseb" transform="translate(${-w / 2 + fs * 1.2},${-h / 2 + fs * 1.3})"><circle r="${fs * 0.95}" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="${fs * 0.38}" font-size="${fs * 1.05}" text-anchor="middle">✏️</text></g>` : ""}`;
        }
        return `<g class="tap" data-encl="${i}" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/>${inner}</g>`;
      })
      .join("");
    return `<div class="farmscene"><svg viewBox="0 0 ${P_.w} ${P_.h}" class="fsvg"><image href="${P_.img}?v=11300800" width="${P_.w}" height="${P_.h}"/>${g}</svg></div>`;
  }
  function enclTap(i) {
    const Lg = L(),
      c = C();
    {
      const own = owned().filter((a) => a.encl === i);
      if (own.length && enclOpen(i)) {
        SND.animal(pick(own).id);
        wiggle(document.querySelector(`[data-encl="${i}"]`));
      }
    }
    if (!enclOpen(i))
      return A.toast(`🔒 Výběh ${ENCL[i].cs} se otevře s ${ECO.ZOO.ENCL_NEED[i]}. levelem zoo.`);
    const an = ZA.filter((a) => a.encl === i);
    openModal(
      `<h2>${cpic(an[0].en1, an[0].e, "hico")} ${esc(ENCL[i][Lg] || ENCL[i].en)} <small>${esc(ENCL[i].cs)}</small></h2>${an
        .map((a) => {
          const o = zoo2().own[a.id],
            S = ECO.ZOO.SIZE[a.sz],
            tf = o ? rowsToFill(a) : 0;
          return `<div class="ccard ordc">${cpic(a.en1, a.e, "oimg")}<div><b>${o || knownAnimal(a) ? esc(a[Lg + "1"]) : "?"}</b><span>${esc(a.cs)} · ${{ S: "malé", M: "střední", L: "velké" }[a.sz]}</span><small>${o ? `👥 +${S.vis}/h · jí ${S.food} porce za 4 h${cardDone(a) ? " · 📋 karta hotová (+10 %)" : ""}` : `cena ${S.price} 🪙 · návštěvníci +${S.vis}/h · jí ${S.food} porce za 4 h`}</small></div>${o ? `<button class="btn sm${tf ? "" : " ghost"}" data-card="${a.id}">${tf ? "✏️ Karta" : "📋 Karta"}</button>` : `<button class="btn sm" data-buy="${a.id}">${a.sz === "S" && (zoo2().free || 0) > 0 ? "🎁 Zdarma" : `Koupit ${S.price} 🪙`}</button>`}</div>`;
        })
        .join("")}<button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) => {
        b.querySelectorAll("[data-buy]").forEach(
          (x) => (x.onclick = () => buyAnimal(x.dataset.buy)),
        );
        b.querySelectorAll("[data-card]").forEach(
          (x) => (x.onclick = () => showCard(x.dataset.card)),
        );
      },
    );
  }
  function buyAnimal(id) {
    const c = C(),
      a = ZA.find((x) => x.id === id),
      S = ECO.ZOO.SIZE[a.sz],
      Lg = L(),
      z = zoo2(),
      free = a.sz === "S" && (z.free || 0) > 0,
      price = free ? 0 : S.price;
    if (c.coins < price) return A.toast(`Potřebuješ ${S.price} 🪙 (máš ${c.coins}).`);
    const r = cardRows(a)[0];
    const ask = () =>
      askWord({
        title: `${cpic(a.en1, a.e, "hico")} ${Lg === "es" ? "Comprar" : "Buy"}`,
        top: `<p class="small">Napiš název zvířete ${Lg === "es" ? "španělsky" : "anglicky"}.</p>`,
        cs: a.cs,
        answers: [a[Lg + "1"], a[Lg]],
        onOk: () => {
          SND.animal(a.id);
          c.coins -= price;
          if (free) z.free--;
          z.own[id] = 1;
          z.seen[id] = 1;
          (z.bought || (z.bought = {}))[id] = Date.now();
          save();
          closeModal();
          render();
          party(
            bi({ en: "NEW ANIMAL", es: "NUEVO ANIMAL", cs: "NOVÉ ZVÍŘE" }),
            cardSrc(a.en1)
              ? `<img src="${cardSrc(a.en1)}" alt="" style="width:clamp(90px,26vw,130px);height:clamp(90px,26vw,130px);border-radius:20px;object-fit:cover;background:#FFF8EC">`
              : a.e,
            `${a[Lg + "1"]} · ${a.cs}`,
            A.CRIT[2],
            2200,
          ).then?.(() => {});
        },
      });
    if (z.seen[id]) return ask();
    openModal(
      `<h2>✨ ${bi({ en: "New animal", es: "Animal nuevo", cs: "Nové zvíře" })}</h2><div class="wcard">${cpic(a.en1, a.e, "we")}<div><b>${esc(a[Lg + "1"])}</b> · <b>${esc(a[Lg])}</b><small>${esc(a.cs)} (jedno · víc)</small><i>${esc(r[Lg])} – ${esc(r.cs)}</i></div></div><button class="btn wide" id="nb">Dál – napiš ho</button>`,
      (b) =>
        (b.querySelector("#nb").onclick = () => {
          z.seen[id] = 1;
          save();
          ask();
        }),
    );
  }
  // Z-47 karta: velký obrázek, název, popis = doplněné věty v jednom odstavci, zamčené řádky se neukazují
  function showCard(id) {
    const a = animRec(id),
      Lg = L(),
      rows = cardRows(a),
      f = cardStore(a)[id] || (cardStore(a)[id] = []),
      n = rowsOpen();
    const done = rows.map((r, i) => (i < n && f[i] ? r : null)).filter(Boolean),
      next = rows.findIndex((r, i) => i < n && !f[i]),
      tag = n >= 6 && f[5] ? rows[5].tag : null;
    openModal(
      `<div class="zcard2">${cpic(a.en1, a.e, "zbig")}<div class="zname"><b>${esc(a[Lg + "1"])}</b><small>${esc(a.cs)}${tag ? ` · <span class="ztag">${esc(tag[Lg])} · ${esc(tag.cs)}</span>` : ""}</small>${cardDone(a) ? `<span class="zbd">📋</span>` : ""}</div>
 ${done.length ? `<p class="zdesc">${done.map((r) => esc(r[Lg])).join(" ")}</p><p class="zdesc cs">${done.map((r) => esc(r.cs)).join(" ")}</p>` : `<p class="small">Karta je zatím prázdná – doplň první větu.</p>`}
 ${next >= 0 ? `<button class="btn wide gbtn" data-fill="${next}">${uic("edit")} Doplnit novou větu</button>` : cardDone(a) ? `<p class="small">📋 Karta je hotová${a.farm ? "" : " – +10 % návštěvníků tohoto zvířete"}.</p>` : `<p class="small">Další věta přibude po další kapitole v hlavní budově.</p>`}
 <button class="btn ghost wide" data-close>Zavřít</button></div>`,
      (b) => {
        b.querySelectorAll("[data-fill]").forEach(
          (x) => (x.onclick = () => fillRow(id, +x.dataset.fill)),
        );
        const im = b.querySelector(".zbig");
        if (im)
          im.onclick = () => {
            SND.animal(a.id);
            im.classList.remove("wig");
            void im.offsetWidth;
            im.classList.add("wig");
          };
      },
    );
  }
  function fillRow(id, i) {
    const a = animRec(id),
      Lg = L(),
      r = cardRows(a)[i],
      store = cardStore(a),
      ans = [r.b[Lg]];
    const done = () => {
      (store[id] || (store[id] = []))[i] = 1;
      earn(2, a.farm ? "farm" : "zoo");
      dailyMark("card");
      if (cardDone(a)) {
        addStar(a.farm ? "farm" : "zoo", 1);
        A.toast(`📋 Karta ${a.en1} je hotová${a.farm ? "!" : ": +10 % návštěvníků!"}`);
      }
      save();
      showCard(id);
      render();
    };
    const firstRow = !(store[id] || []).some(Boolean);
    if (firstRow) {
      const pool = [...new Set([...ZA, ...FA].map((x) => cardRows(x)[i].b[Lg]))].filter(
          (w) => w !== ans[0],
        ),
        opts = shuffle([ans[0], ...shuffle(pool).slice(0, 2)]);
      return openModal(
        `<h2>${cpic(a.en1, a.e, "hico")} ${uic("edit")} Doplň chybějící slovo</h2><p class="zq"><b>${blankIn(r[Lg], ans[0])}</b></p><p class="small">${markIn(r.cs, r.b.cs)}</p><div class="sowlist">${opts.map((o) => `<button class="sowb" data-o="${esc(o)}"><b>${esc(o)}</b></button>`).join("")}</div>`,
        (b) => {
          let miss = false;
          b.querySelectorAll("[data-o]").forEach(
            (x) =>
              (x.onclick = () => {
                if (x.dataset.o === ans[0]) {
                  A.say && A.say(r[Lg]);
                  SR.res(r.b.cs, ans, !miss);
                  done();
                } else {
                  miss = true;
                  x.classList.add("bad");
                  A.toast("Zkus to znovu");
                }
              }),
          );
        },
      );
    }
    askWord({
      title: `${cpic(a.en1, a.e, "hico")} ${uic("edit")} Doplň chybějící slovo`,
      top: `<p class="zq"><b>${blankIn(r[Lg], ans[0])}</b></p><p class="small">${markIn(r.cs, r.b.cs)}</p>`,
      cs: r.b.cs,
      answers: ans,
      onOk: done,
    });
  }
  function renderZoo() {
    const c = C(),
      Lg = L(),
      i = tCur("zoo"),
      T = TOPIC.zoo[i];
    const fo = [0, 1, 2, 3, 4, 5, 6, 7].filter(enclOpen),
      fa =
        fo.length && !owned().length
          ? ZA.find((x) => x.encl === fo[0] && x.sz === "S") || ZA.find((x) => x.encl === fo[0])
          : null;
    body().innerHTML = `${bhead("zoo", "Zoo", "")}${fa ? `<div class="buildhint">${cpic(fa.en1, fa.e, "e")}<div><b>Kup první zvíře – ${esc(fa.cs)} (${esc(fa[L() + "1"])}) za ${ECO.ZOO.SIZE[fa.sz].price} 🪙</b>Klepni na výběh ${esc(ENCL[fa.encl].cs)}. Zvířata přivádějí návštěvníky a ti platí vstupné.</div></div>` : ""}${zooScene().replace('<div class="farmscene">', `<div class="farmscene bscene ${farmOri()}" style="--ar:${ZPOS[farmOri()].w / ZPOS[farmOri()].h}">` + slab("zoo", "zoo", zooHungry() ? "⚠️ zvířata mají hlad" : `🐾 ${owned().length} · ${Math.floor(zooVisitorsH())} návštěvníků/h`))}${learnFS("zoo", "Zoo")}`;
    document.body.classList.toggle("lfs", LFS === "zoo");
    body()
      .querySelectorAll("[data-encl]")
      .forEach((g) => (g.onclick = () => enclTap(+g.dataset.encl)));
    if (lockCard("zoo")) return;
    topicGame($("#game"), {
      key: tKey("zoo", i),
      sents: T.sents,
      qa: T.qa,
      vb: [0, 0, 400, 300],
      targets: withLabel(T.targets),
      svg: () => zooSVG(i),
      onDone: () =>
        topicDone(
          "zoo",
          i,
          `${ui("level")} ${i + 1} ✓`,
          bi({
            en: "A new enclosure may be open!",
            es: "¡Quizá se abre un nuevo recinto!",
            cs: "Možná se otevřel nový výběh!",
          }),
          `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="55" font-size="70" text-anchor="middle" dominant-baseline="central">${T.targets[0].emo}</text></svg>`,
        ),
    });
  }

  // ── nákup jako rozhovor ──
  const STAGES = [
    "výběr ze 3 s překladem",
    "výběr ze 4",
    "doplň slovo",
    "napiš s nápovědou",
    "napiš sám",
  ];
  function converse(item, onBought, practice) {
    const c = C(),
      Lg = L();
    if (!c.b.shop)
      return info(
        bi({ en: "You need a shop", es: "Necesitas una tienda", cs: "Potřebuješ obchod" }),
        bi({
          en: "Build a shop first (level 6).",
          es: "Primero construye una tienda (nivel 6).",
          cs: "Nejdřív postav obchod (level 6).",
        }),
      );
    if (!practice && c.coins < item.price)
      return info(
        bi({ en: "Not enough coins", es: "No tienes suficientes monedas", cs: "Málo mincí" }),
        `${item.price} 🪙 · ${bi({ en: `You have ${c.coins}.`, es: `Tienes ${c.coins}.`, cs: `Máš ${c.coins}. Procvičuj lekce a štítky, vyděláš si.` })}`,
      );
    const stage = Math.min(c.buys || 0, 4),
      nm = item[Lg],
      NAMES = nm.map((x) => noAcc(norm(x).t));
    const full =
      Lg === "en" ? `${/^[aeiou]/i.test(nm[0]) ? "an" : "a"} ${nm[0]}` : `${item.esA} ${nm[0]}`;
    const re = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      NM = `(${NAMES.map(re).join("|")})`;
    const n = (s) => noAcc(norm(s).t);
    const T1 =
      Lg === "en"
        ? new RegExp(
            `^((hello|hi|good morning|good afternoon|good evening) )?(i want to buy|i would like to buy|id like to buy|i want|i would like|id like|can i have|can i buy|i need)( (a|an|the|some))? ${NM}( please)?$`,
          )
        : new RegExp(
            `^((hola|buenos dias|buenas tardes|buenas) )?(quiero comprar|quisiera comprar|me gustaria comprar|quiero|quisiera|me gustaria|necesito)( (un|una|el|la))? ${NM}( por favor)?$`,
          );
    const T2 =
      Lg === "en"
        ? /^(here you are|here you go|here it is|thank you|thanks)( (thank you|thanks|here you are|here you go))?$/
        : /^(aqui tiene|aqui tienes|aqui esta|gracias)( (gracias|aqui tiene|aqui tienes))?$/;
    const T3r = Lg === "en" ? /(goodbye|bye|see you)/ : /(adios|hasta luego|hasta pronto|chao)/;
    const SK =
      Lg === "en"
        ? [
            ["Hello! Can I help you?", "Dobrý den! Můžu vám pomoct?"],
            [
              `Here you are. It is ${item.price} coins.`,
              `Tady máte. Stojí to ${item.price} mincí.`,
            ],
            ["Thank you! Goodbye!", "Děkuji! Na shledanou!"],
          ]
        : [
            ["¡Hola! ¿En qué puedo ayudarle?", "Dobrý den! Můžu vám pomoct?"],
            [`Aquí tiene. Son ${item.price} monedas.`, `Tady máte. Stojí to ${item.price} mincí.`],
            ["¡Gracias! ¡Adiós!", "Děkuji! Na shledanou!"],
          ];
    const U =
      Lg === "en"
        ? [
            {
              t: `Hello! I want to buy ${full}.`,
              cs: `Dobrý den! Chci koupit ${item.cs4}.`,
              pre: `Hello! I want to buy ${full.split(" ")[0]} `,
              post: ".",
              blank: (x) => NAMES.includes(n(x).replace(/^(a|an|the) /, "")),
              test: (x) => T1.test(n(x)),
              d: [
                [`Goodbye! I want to sell ${full}.`, `Na shledanou! Chci prodat ${item.cs4}.`],
                [`Hello! I am ${full}.`, `Ahoj! Já jsem ${item.cs}.`],
                [`Where is the ${nm[0]}?`, `Kde je ${item.cs}?`],
              ],
            },
            {
              t: "Here you are.",
              cs: "Tady máte (podávám peníze).",
              pre: "Here you ",
              post: ".",
              blank: (x) => ["are", "go"].includes(n(x)),
              test: (x) => T2.test(n(x)),
              d: [
                ["I am hungry.", "Mám hlad."],
                ["Where is the shop?", "Kde je obchod?"],
                ["How old are you?", "Kolik ti je let?"],
              ],
            },
            {
              t: "Goodbye!",
              cs: "Na shledanou!",
              pre: "",
              post: "!",
              blank: (x) => ["goodbye", "bye"].includes(n(x)),
              test: (x) => T3r.test(n(x)),
              d: [
                ["Hello!", "Ahoj!"],
                ["How much is it?", "Kolik to stojí?"],
                ["I want a dog.", "Chci psa."],
              ],
            },
          ]
        : [
            {
              t: `¡Hola! Quiero comprar ${full}.`,
              cs: `Dobrý den! Chci koupit ${item.cs4}.`,
              pre: `¡Hola! Quiero comprar ${item.esA} `,
              post: ".",
              blank: (x) => NAMES.includes(n(x).replace(/^(un|una|el|la) /, "")),
              test: (x) => T1.test(n(x)),
              d: [
                [`¡Adiós! Quiero vender ${full}.`, `Na shledanou! Chci prodat ${item.cs4}.`],
                [`¡Hola! Soy ${full}.`, `Ahoj! Já jsem ${item.cs}.`],
                [`¿Dónde está ${item.esD} ${nm[0]}?`, `Kde je ${item.cs}?`],
              ],
            },
            {
              t: "Aquí tiene.",
              cs: "Tady máte (podávám peníze).",
              pre: "Aquí ",
              post: ".",
              blank: (x) => ["tiene", "tienes"].includes(n(x)),
              test: (x) => T2.test(n(x)),
              d: [
                ["Tengo hambre.", "Mám hlad."],
                ["¿Dónde está la tienda?", "Kde je obchod?"],
                ["¿Cuántos años tienes?", "Kolik ti je let?"],
              ],
            },
            {
              t: "¡Adiós!",
              cs: "Na shledanou!",
              pre: "¡",
              post: "!",
              blank: (x) => ["adios", "hasta luego"].includes(n(x)),
              test: (x) => T3r.test(n(x)),
              d: [
                ["¡Hola!", "Ahoj!"],
                ["¿Cuánto cuesta?", "Kolik to stojí?"],
                ["Quiero un perro.", "Chci psa."],
              ],
            },
          ];
    let step = 0,
      tries = 0;
    const log = [];
    const skB = (k) =>
      `<div class="cb k"><span>${esc(SK[k][0])}</span>${stage <= 1 ? `<small>${esc(SK[k][1])}</small>` : ""}</div>`;
    log.push(skB(0));
    function draw() {
      const u = U[step];
      let inp = "";
      if (stage <= 1) {
        const opts = shuffle(
          [[u.t, u.cs, 1]].concat(shuffle(u.d.slice()).slice(0, stage === 0 ? 2 : 3)),
        );
        inp = `<div class="opts">${opts.map((o) => `<button class="opt" data-ok="${o[2] || 0}">${esc(o[0])}${stage === 0 ? `<small>${esc(o[1])}</small>` : ""}</button>`).join("")}</div>`;
      } else if (stage === 2)
        inp = `<div class="fill">${esc(u.pre)}<input class="bl ain" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${Lg}">${esc(u.post)}</div><button class="btn wide" id="cOk">${ui("ok")}</button>`;
      else
        inp = `${
          stage === 3
            ? `<p class="small">Nápověda: <b>${esc(
                u.t
                  .split(" ")
                  .map((w) => w.replace(/^([¡¿]?.).*?([.!?]?)$/, "$1…$2"))
                  .join(" "),
              )}</b> · ${esc(u.cs)}</p>`
            : `<p class="small" id="cHint">💡 <a href="#" id="cShow">Ukázat, co mám říct česky</a></p>`
        }<textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea><button class="btn wide" id="cOk">${ui("ok")}</button>`;
      openModal(
        `<div class="shopk"><div class="sk">${A.CRIT[1]}</div><div class="skh"><b>${bi({ en: "Shopping", es: "De compras", cs: "Nákup" })}</b><span class="small">Nákup č. ${(c.buys || 0) + 1} · ${STAGES[stage]} · ${esc(nm[0])} ${item.price} 🪙 · máš ${c.coins} 🪙</span></div></div>
   <div class="chat">${log.join("")}</div><p class="amsg"></p>${inp}<button class="btn ghost wide" data-close style="margin-top:8px">${ui("close")}</button>`,
        (b) => {
          const msg = b.querySelector(".amsg");
          const good = (text) => {
            log.push(`<div class="cb u">${esc(text)}</div>`);
            step++;
            tries = 0;
            if (step < 3) {
              log.push(skB(step));
              A.say(SK[step][0]);
              draw();
            } else finish();
          };
          const bad = (el) => {
            tries++;
            if (el) {
              el.classList.remove("shake");
              void el.offsetWidth;
              (el.classList.add("shake"), SND.play("wrong"));
            }
            msg.innerHTML = tries >= 2 ? `Správně: <b>${esc(u.t)}</b>` : "Zkus to znovu.";
          };
          b.querySelectorAll(".opt").forEach(
            (o) =>
              (o.onclick = () => {
                if (o.dataset.ok === "1") good(u.t);
                else {
                  o.classList.add("wrong");
                  bad();
                }
              }),
          );
          const ok = b.querySelector("#cOk"),
            ta = b.querySelector(".ain");
          if (ok) {
            const go = () => {
              const v = ta.value;
              if (!v.trim()) return;
              if (stage === 2 ? u.blank(v) : u.test(v))
                good(stage === 2 ? u.pre + v.trim() + u.post : v.trim());
              else bad(ta);
            };
            ok.onclick = go;
            ta.addEventListener("keydown", (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                go();
              }
            });
            setTimeout(() => ta.focus(), 50);
          }
          const sh = b.querySelector("#cShow");
          if (sh)
            sh.onclick = (e) => {
              e.preventDefault();
              b.querySelector("#cHint").textContent = "💡 " + u.cs;
            };
          const ch = b.querySelector(".chat");
          ch.scrollTop = ch.scrollHeight;
        },
      );
    }
    function finish() {
      if (practice) {
        log.push(skB(2));
        save();
        openModal(
          `<div class="chat">${log.join("")}</div><h2>${bi({ en: "Well done!", es: "¡Muy bien!", cs: "Výborně!" })}</h2><p>Rozhovor zvládnutý. Teď už můžeš v obchodě opravdu nakupovat.</p><button class="btn wide" data-close>${ui("close")}</button>`,
        );
        return onBought();
      }
      c.coins -= item.price;
      c.buys = (c.buys || 0) + 1;
      c.own = c.own || {};
      onBought();
      save();
      log.push(skB(2));
      openModal(
        `<div class="chat">${log.join("")}</div><h2>${bi({ en: "You bought it!", es: "¡Lo has comprado!", cs: "Koupeno!" })}</h2><p>${esc(nm[0])} · −${item.price} 🪙</p><p class="small">Další nákup bude těžší: ${STAGES[Math.min(c.buys, 4)]}.</p><button class="btn wide" data-close>${ui("close")}</button>`,
      );
      render();
    }
    A.say(SK[0][0]);
    draw();
  }

  // data pro automatické testy (tests/)
  // ══ Z-45 Množné číslo: dvojice jednotné ↔ množné, které level používá (ukáže se v kroku Uč se) ══
  const EN_IRR = {
      man: "men",
      woman: "women",
      child: "children",
      foot: "feet",
      tooth: "teeth",
      mouse: "mice",
      person: "people",
      goose: "geese",
    },
    EN_SAME = new Set(["fish", "sheep", "deer"]),
    EN_VES = new Set([
      "leaf",
      "wolf",
      "knife",
      "shelf",
      "half",
      "wife",
      "life",
      "calf",
      "loaf",
      "scarf",
      "thief",
      "elf",
    ]),
    EN_OES = new Set(["potato", "tomato", "hero", "mango"]),
    PL_STOP = new Set([
      "i",
      "it",
      "is",
      "this",
      "that",
      "he",
      "she",
      "we",
      "you",
      "they",
      "here",
      "there",
      "not",
      "and",
      "who",
      "what",
      "where",
      "when",
      "how",
      "why",
      "yes",
      "no",
      "has",
      "was",
      "his",
      "its",
      "us",
      "bus",
      "glasses",
      "trousers",
      "jeans",
      "shorts",
      "clothes",
      "pants",
      "pantalones",
      "gafas",
    ]);
  const enPl = (n) =>
    EN_IRR[n] ||
    (EN_SAME.has(n)
      ? n
      : EN_VES.has(n)
        ? n.replace(/fe?$/, "ves")
        : /(s|x|z|ch|sh)$/.test(n) || EN_OES.has(n)
          ? n + "es"
          : /[^aeiou]y$/.test(n)
            ? n.slice(0, -1) + "ies"
            : n + "s");
  const esPl = (n) =>
    /z$/.test(n)
      ? n.slice(0, -1) + "ces"
      : /[aeiouáéó]$/.test(n)
        ? n + "s"
        : n.replace(
            /[áéíóú](?=[^aeiouáéíóú]*$)/,
            (ch) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" })[ch],
          ) + "es";
  // české množné číslo (1. pád) pro slova, která budovy používají v množném čísle
  const CSPL = {
    polštář: "polštáře",
    tlapka: "tlapky",
    mince: "mince",
    euro: "eura",
    rajče: "rajčata",
    moucha: "mouchy",
    mravenec: "mravenci",
    včela: "včely",
    pavouk: "pavouci",
    motýl: "motýli",
    beruška: "berušky",
    velryba: "velryby",
    delfín: "delfíni",
    žralok: "žraloci",
    krab: "krabi",
    ryba: "ryby",
    chobotnice: "chobotnice",
    ovce: "ovce",
    kráva: "krávy",
    slepice: "slepice",
    vejce: "vejce",
    prase: "prasata",
    kůň: "koně",
    kočka: "kočky",
    pes: "psi",
    lev: "lvi",
    opice: "opice",
    slon: "sloni",
    žirafa: "žirafy",
    zebra: "zebry",
    hroch: "hroši",
    medvěd: "medvědi",
    vlk: "vlci",
    liška: "lišky",
    jelen: "jeleni",
    pták: "ptáci",
    tučňák: "tučňáci",
    papoušek: "papoušci",
    sova: "sovy",
    orel: "orli",
    had: "hadi",
    želva: "želvy",
    žába: "žáby",
    krokodýl: "krokodýli",
    ještěrka: "ještěrky",
    banán: "banány",
    jablko: "jablka",
    hruška: "hrušky",
    pomeranč: "pomeranče",
    citron: "citrony",
    oko: "oči",
    ucho: "uši",
    ruka: "ruce",
    noha: "nohy",
    bota: "boty",
    kniha: "knihy",
    židle: "židle",
    stůl: "stoly",
    dům: "domy",
    auto: "auta",
    dítě: "děti",
    muž: "muži",
    žena: "ženy",
    kamarád: "kamarádi",
  };
  let PLX = null;
  function plMap(Lg) {
    PLX = PLX || {};
    if (PLX[Lg]) return PLX[Lg];
    const m = {},
      strip = (s) =>
        String(s || "")
          .split("|")[0]
          .trim()
          .toLowerCase()
          .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
    const put = (pl, sg, cs, csP, ex) => {
      pl = strip(pl);
      sg = strip(sg);
      if (!pl || !sg || /\s/.test(sg) || PL_STOP.has(sg) || PL_STOP.has(pl) || sg.length < 3)
        return;
      if (pl === sg && !EN_SAME.has(sg)) return;
      if (!m[pl] || ex) m[pl] = { sg, pl, cs, csP: csP || CSPL[cs] || "" };
    };
    ZA.forEach((a) => put(Lg === "es" ? a.es : a.en, Lg === "es" ? a.es1 : a.en1, a.cs, "", 1));
    CROPS.forEach((c) => {
      if (c[Lg] !== c[Lg + "1"]) put(c[Lg], c[Lg + "1"], c.cs1, c.cs, 1);
    });
    const CSSG = Object.fromEntries(Object.entries(CSPL).map(([s, p]) => [p, s]));
    Object.assign(CSSG, {
      uši: "ucho",
      tlapky: "tlapka",
      eura: "euro",
      oči: "oko",
      nohy: "noha",
      ruce: "ruka",
    });
    const unPl = (w, f) =>
      [w.slice(0, -1), w.slice(0, -2), w.slice(0, -3) + "y", w.slice(0, -3) + "z"].find(
        (c) => c && f(c) === w,
      );
    Object.values(TOPIC).forEach((arr) =>
      (arr || []).forEach((T) => {
        const tg = topicTargets(T);
        tg.forEach((t) => {
          if (t.sg) {
            put(String(t[Lg]).split(" ").slice(1).join(" "), t.sg[Lg], t.sg.cs, t.sg.csP, 1);
            return;
          }
          const raw = String(t[Lg] || "")
              .split("|")[0]
              .trim(),
            w = strip(raw);
          if (!w || /\s/.test(w)) return;
          const f = Lg === "es" ? esPl : enPl,
            plural =
              Lg === "es"
                ? /^(los|las) /i.test(raw)
                : (t.k && f(t.k) === w && t.k !== w) ||
                  (/s$/.test(w) && !!unPl(w, f) && /s$/.test(t.k || ""));
          if (plural) {
            const sg = Lg === "en" && t.k && f(t.k) === w ? t.k : unPl(w, f);
            if (sg) put(w, sg, CSSG[t.cs] || "", t.cs);
            return;
          }
          if (Lg === "es" && !/^(el|la|un|una) /i.test(raw)) return;
          put(f(w), w, t.cs);
        });
      }),
    );
    return (PLX[Lg] = m);
  }
  const PNUM =
    /^(two|three|four|five|six|seven|eight|nine|ten|many|some|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|muchos|muchas)$/;
  const topicTargets = (T) => {
    let tg = T.targets;
    if (typeof tg === "function") tg = tg("dog");
    if (typeof tg === "function") tg = tg({ g: "m", pet: "dog" });
    return Array.isArray(tg) ? tg : [];
  };
  function levelPlurals(T, Lg = L()) {
    const m = plMap(Lg),
      out = new Map(),
      c = { g: "m", pet: "dog" },
      v = (x) => (typeof x === "function" ? x(c) : x);
    const texts = [];
    (T.sents || []).forEach((s) => {
      const a = v(s[Lg]);
      texts.push(Array.isArray(a) ? a[0] : a);
      const g = v(s.g && s.g[Lg]);
      if (g) texts.push(String(g[0]).replace("_", (g[1] || [])[0] || ""));
    });
    topicTargets(T).forEach((t) => texts.push(String(t[Lg] || "").split("|")[0]));
    texts.forEach((tx_) => {
      const w =
        String(tx_ || "")
          .toLowerCase()
          .match(/[a-záéíóúñü]+/g) || [];
      w.forEach((x, i) => {
        const e = m[x];
        if (!e) return;
        if (
          e.pl === e.sg &&
          !(
            PNUM.test(w[i - 1] || "") ||
            PNUM.test(w[i - 2] || "") ||
            (w.includes("are") && i === w.length - 1)
          )
        )
          return;
        if (/^(it|he|she)$/.test(w[i - 1] || "")) return;
        out.set(e.pl, e);
      });
    });
    return [...out.values()];
  }
  // ══ Z-53–Z-59 MINIHRY: 🎮 Hry v každé budově; 1–2 min, 1–3 ⭐ a rekord, bez mincí, úkol dne, chytré opakování ══
  const GB = {
    zoo: { cs: "Zoo", en: "Zoo", e: "🦁", t: "zoo" },
    farm: { cs: "Farma", en: "Farm", e: "🚜", t: "farm" },
    market: { cs: "Trh", en: "Market", e: "🧺", t: "market" },
    house: { cs: "Dům", en: "House", e: "🏠", t: "living" },
    shop: { cs: "Obchod", en: "Shop", e: "🛍️" },
    me: { cs: "Postava", en: "Me", e: "🙂", t: "body" },
    pet: { cs: "Mazlíček", en: "Pet", e: "🐾", t: "pet" },
  };
  const FRUIT = new Set([
      "apple",
      "banana",
      "pear",
      "orange",
      "lemon",
      "strawberry",
      "grapes",
      "pineapple",
      "melon",
      "cherry",
      "plum",
    ]),
    VEG = new Set([
      "potato",
      "carrot",
      "tomato",
      "cabbage",
      "onion",
      "pumpkin",
      "corn",
      "beans",
      "pepper",
      "cucumber",
    ]);
  const GAMES = [
    { id: "pexeso", e: "🃏", cs: "Pexeso", en: "Memory", need: 6, pic: 1 },
    { id: "listen", e: "👂", cs: "Poslouchej a ukaž", en: "Listen and point", need: 4, pic: 1 },
    { id: "spell", e: "🔤", cs: "Poskládej slovo", en: "Spell it", need: 3 },
    { id: "find", e: "🔍", cs: "Najdi", en: "Find it", need: 3, only: ["house", "me", "pet"] },
    {
      id: "catch",
      e: "🧺",
      cs: "Chytej do košíku",
      en: "Catch",
      need: 4,
      pic: 1,
      only: ["market", "farm"],
    },
    { id: "sort", e: "🗂️", cs: "Kam to patří?", en: "Where does it go?", need: 6, pic: 1 },
    { id: "clock", e: "🕒", cs: "Nastav hodiny", en: "Set the clock", need: 1, only: ["house"] },
  ];
  let GM = null;
  const gDev = () => !!(GM && GM.dev);
  // slova, která hráč v budově už potkal (v dev režimu všechna)
  function gWords(bid, dev) {
    const Lg = L(),
      c = C(),
      out = [],
      seen = new Set(),
      p = P();
    const add = (t, grp, extra = {}) => {
      const a = String(t[Lg] || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!a.length || !t.cs) return;
      const k = SR.key(a[0]);
      if (seen.has(k)) return;
      seen.add(k);
      const en = (t.sg && t.sg.en) || String(t.en || "").split("|")[0] || t.k || "";
      out.push({
        cs: t.cs,
        a,
        label: a[0],
        en,
        es: t.es,
        emo: t.emo,
        k: t.k || en,
        grp,
        pic: picFor({ cs: t.cs, en, es: t.es, emo: t.emo }),
        ...extra,
      });
    };
    const met = (tk, i) => dev || tDone(tk, i) || !!(c.qs || {})[tKey(tk, i)];
    const tgOf = (tk, T) => {
      let tg = T.targets;
      if (typeof tg === "function")
        tg = tg(tk === "pet" ? (c.pet && c.pet.kind) || "dog" : p.g || "m");
      return Array.isArray(tg) ? tg : [];
    };
    const B = GB[bid];
    if (B && B.t)
      (TOPIC[B.t] || []).forEach((T, i) => {
        if (T.t === QZ || !met(B.t, i)) return;
        tgOf(B.t, T).forEach((t) => {
          let grp = T.t;
          const key = String(t.k || t.en || "").toLowerCase();
          if (bid === "market" || bid === "farm") {
            if (FRUIT.has(key)) grp = { en: "fruit", es: "fruta", cs: "ovoce" };
            else if (VEG.has(key)) grp = { en: "vegetables", es: "verduras", cs: "zelenina" };
          }
          add(t, grp, {
            lvl: i,
            ax: t.ax,
            ay: t.ay,
            room:
              bid === "house" && !T.num
                ? T.room
                  ? { Kitchen: 1, Bedroom: 2, Bathroom: 3 }[T.room.en] || 0
                  : 0
                : null,
          });
        });
      });
    if (bid === "farm" && (dev || slots().farm != null))
      FA.forEach((a) =>
        add(
          { cs: a.cs, en: a.en1, es: (a.esg === "f" ? "la " : "el ") + a.es1, k: a.en1, emo: a.e },
          { en: "animals", es: "animales", cs: "zvířata" },
        ),
      );
    if (bid === "shop") {
      SHOPB[0].w.forEach((w) => {
        if (!(dev || shopLv() >= 1 || shopOpen(0))) return;
        add(
          {
            cs: w.cs,
            en: w.en.join("|"),
            es: w.es.join("|"),
            k: w.en[0].toLowerCase(),
            emo: w.pic,
          },
          /jacket|dress/i.test(w.en[0])
            ? { en: "clothes", es: "ropa", cs: "oblečení" }
            : { en: "furniture", es: "muebles", cs: "nábytek" },
        );
      });
      if (dev || tDone("body", 2))
        tgOf("body", TOPIC.body[2]).forEach((t) =>
          add(t, { en: "clothes", es: "ropa", cs: "oblečení" }),
        );
    }
    return out;
  }
  const lockOf = (tk, i) => {
    try {
      return !!(TGATE[tk] && C().ch < (TGATE[tk][i] || 0));
    } catch (e) {
      return false;
    }
  };
  const gPic = (w) => w.pic;
  const spellable = (w) => {
    const s = String(w.label)
      .toLowerCase()
      .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
    return /^[a-záéíóúñü]+$/.test(s) && s.length >= 2 && s.length <= 8 ? s : null;
  };
  function gAvail(bid, dev) {
    const ws = gWords(bid, dev),
      pics = ws.filter(gPic);
    return GAMES.filter((g) => !g.only || g.only.includes(bid)).map((g) => {
      let n = g.pic ? pics.length : ws.length;
      if (g.id === "spell") n = ws.filter(spellable).length;
      if (g.id === "clock")
        n =
          dev ||
          tDone(
            "living",
            TOPIC.living.findIndex((T) => T.key === "livclock"),
          )
            ? 5
            : 0;
      if (g.id === "find")
        n =
          bid === "house"
            ? ws.filter((w) => w.room != null && w.ax != null).length
            : ws.filter((w) => w.ax != null && /^(el|la|los|las) /i.test(String(w.es || "")))
                .length;
      if (g.id === "sort") {
        const gr = {};
        pics
          .filter((w) => !w.pic.color)
          .forEach((w) => {
            const k = JSON.stringify(w.grp);
            gr[k] = (gr[k] || 0) + 1;
          });
        n = Object.values(gr).filter((x) => x >= 3).length >= 2 ? pics.length : 0;
      }
      return { ...g, n, ok: n >= g.need };
    });
  }
  function gamesMenu(bid, dev = false) {
    const list = gAvail(bid, dev),
      rec = A.S.gRec || {};
    openModal(
      `<h2>🎮 ${bi({ en: "Games", es: "Juegos", cs: "Hry" })} <small>${esc(GB[bid].e + " " + GB[bid].cs)}</small></h2><p class="small">Krátké hry se slovy, která už z této budovy znáš. Nedávají mince, ale počítají se do úkolu dne a do opakování.</p>
 <div class="glist">${list
   .map((g) => {
     const r = rec[g.id + ":" + bid];
     return `<button class="gitem" data-g="${g.id}" ${g.ok ? "" : "disabled"}><span class="ge">${g.e}</span><span><b>${esc(g.en)}</b><small>${esc(g.cs)}${g.ok ? "" : ` · potřebuješ víc naučených slov (${g.n}/${g.need})`}</small></span>${r ? `<span class="gr">${"⭐".repeat(r.s || 0)}</span>` : ""}</button>`;
   })
   .join("")}</div>
 <button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) =>
        b.querySelectorAll("[data-g]").forEach(
          (x) =>
            (x.onclick = () => {
              closeModal();
              gStart(x.dataset.g, bid, dev);
            }),
        ),
    );
  }
  function devGamesMenu() {
    openModal(
      `<h2>🎮 Všechny minihry <small>dev</small></h2><p class="small">Slova ze všech témat, i neprobraná. Výsledky se nepočítají do úkolů dne ani do opakování.</p>
 ${Object.keys(GB)
   .map(
     (bid) =>
       `<h3 style="margin:10px 0 4px">${GB[bid].e} ${esc(GB[bid].cs)}</h3><div class="glist">${gAvail(
         bid,
         true,
       )
         .map(
           (g) =>
             `<button class="gitem" data-g="${g.id}" data-b="${bid}" ${g.ok ? "" : "disabled"}><span class="ge">${g.e}</span><span><b>${esc(g.en)}</b><small>${esc(g.cs)} · ${g.n} slov</small></span></button>`,
         )
         .join("")}</div>`,
   )
   .join("")}
 <button class="btn ghost wide" data-close>Zavřít</button>`,
      (b) =>
        b.querySelectorAll("[data-g]").forEach(
          (x) =>
            (x.onclick = () => {
              closeModal();
              gStart(x.dataset.g, x.dataset.b, true);
            }),
        ),
    );
  }
  function gStart(id, bid, dev, wsX, onEnd) {
    const ws = wsX || gWords(bid, dev);
    GM = { id, bid, dev, t0: Date.now(), err: 0, ok: 0, onEnd };
    if (id === "pexeso") {
      const pool = ws
        .filter(gPic)
        .map((w) => ({ cs: w.cs, a: w.a, pic: { ...w.pic, en: w.pic.key } }));
      return pexStart(pool, { bid, dev });
    }
    const pick = (n, arr) => (dev ? shuffle(arr.slice()).slice(0, n) : pickWords(n, arr));
    if (id === "listen") {
      const pics = ws.filter(gPic);
      GM.items = pick(8, pics).map((w) => ({
        w,
        opts: shuffle([
          w,
          ...shuffle(pics.filter((x) => x !== w && x.pic.key !== w.pic.key)).slice(0, 3),
        ]),
      }));
    }
    if (id === "spell")
      GM.items = pick(6, ws.filter(spellable)).map((w) => ({ w, s: spellable(w) }));
    if (id === "find") {
      const f =
        bid === "house"
          ? ws.filter((w) => w.room != null && w.ax != null)
          : ws.filter((w) => w.ax != null && /^(el|la|los|las) /i.test(String(w.es || "")));
      GM.items = pick(6, f).map((w) => ({ w }));
    }
    if (id === "clock")
      GM.items = shuffle(
        [...Array(12)].flatMap((_, h) => [
          [h + 1, 0],
          [h + 1, 30],
        ]),
      ).slice(0, 5);
    if (id === "catch") {
      GM.pool = ws.filter(gPic);
      GM.score = 0;
      GM.end = Date.now() + (wsX ? 30000 : 60000);
    }
    if (id === "sort") {
      const pics = ws.filter((w) => gPic(w) && !w.pic.color),
        gr = {};
      pics.forEach((w) => {
        const k = JSON.stringify(w.grp);
        (gr[k] = gr[k] || []).push(w);
      });
      const gs = shuffle(Object.values(gr).filter((x) => x.length >= 3)).slice(0, 2);
      GM.groups = gs.map((x) => x[0].grp);
      GM.items = shuffle(gs.flatMap((x, gi) => pick(5, x).map((w) => ({ w, g: gi })))).slice(0, 10);
    }
    GM.k = 0;
    view = "game";
    render();
  }
  // Z-67 radost: jiskřičky z prvku, zvuk správné odpovědi
  function sparkle(el) {
    if (!el) return;
    const r = el.getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    for (let k = 0; k < 10; k++) {
      const s = document.createElement("i");
      s.className = "spark";
      const a = (k / 10) * Math.PI * 2,
        d = 40 + Math.random() * 40;
      s.style.cssText = `left:${cx}px;top:${cy}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;background:${["#F2D675", "#F59E0B", "#4cc26a", "#fff"][k % 4]}`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 750);
    }
  }
  const gRes = (w, ok, el) => {
    if (ok) {
      SND.play("match");
      if (el) sparkle(el);
    }
    if (!gDev()) SR.res(w.cs, w.a, ok, w.emo);
  };
  function gEnd(stars, detail, score) {
    if (GM && GM.onEnd) {
      const cb = GM.onEnd;
      GM = null;
      SND.play("win");
      return cb(stars);
    }
    const g = GAMES.find((x) => x.id === GM.id),
      key = GM.id + ":" + GM.bid,
      secs = Math.round((Date.now() - GM.t0) / 1000),
      rec = A.S.gRec || (A.S.gRec = {}),
      old = rec[key];
    let best = false;
    if (!GM.dev) {
      if (
        !old ||
        stars > old.s ||
        (stars === old.s && (score != null ? score > (old.sc || 0) : secs < (old.t || 1e9)))
      ) {
        rec[key] = { s: stars, t: secs, sc: score };
        best = !!old || true;
      }
      dailyMark("pexeso");
      save();
    }
    const bid = GM.bid,
      id = GM.id,
      dev = GM.dev;
    GM = null;
    view =
      bid === "me"
        ? "me"
        : bid === "pet"
          ? "petv"
          : bid === "house"
            ? "house"
            : bid === "shop"
              ? "shopb"
              : bid;
    render();
    SND.play("win");
    const conf = Array.from({ length: 36 }, (_, k) => {
      const a = Math.random() * Math.PI * 2,
        d = 90 + Math.random() * 150;
      return `<i class="cf" style="--x:${(Math.cos(a) * d) | 0}px;--y:${(Math.sin(a) * d - 40) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg;background:${["#F2D675", "#F59E0B", "#4cc26a", "#2E6B4F", "#ff5c8a"][k % 5]};animation-delay:${(Math.random() * 0.2).toFixed(2)}s"></i>`;
    }).join("");
    openModal(
      `<div class="gend"><div class="gconf">${conf}</div><div class="gstars">${[0, 1, 2].map((k) => `<span class="gst${k < stars ? " on" : ""}" style="animation-delay:${0.15 + k * 0.25}s">${k < stars ? "⭐" : "☆"}</span>`).join("")}</div><h2>${esc(g.e + " " + g.en)}</h2><p>${detail} · ${secs} s</p>${best && old ? `<p><b>🏆 Nový rekord!</b></p>` : ""}${dev ? `<p class="small">Dev režim: nepočítá se.</p>` : ""}
 <div class="row2"><button class="btn ghost" data-close>Zpět</button><button class="btn" id="gagain">🔁 Znovu</button></div></div>`,
      (b) =>
        (b.querySelector("#gagain").onclick = () => {
          closeModal();
          gStart(id, bid, dev);
        }),
    );
  }
  // Z-84 minihra Nastav hodiny: tahem nastav velkou a malou ručičku podle zadání
  function clockGame(head) {
    const it = GM.items[GM.k];
    if (!it)
      return gEnd(GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1, `${GM.items.length} časů, ${GM.err} chyb`);
    const Lg = L(),
      [th, tm] = it;
    const txt =
      Lg === "es" ? `${th === 1 ? "Es" : "Son"} ${timeES(th, tm)}.` : `It's ${timeEN(th, tm)}.`;
    let h = 12,
      m = 0,
      miss = false;
    const draw = () => {
      const sv = body().querySelector("#cset");
      sv.innerHTML = clockFace(150, 150, 120, h, m, { still: true, sec: false });
    };
    body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b><span class="hl">${esc(txt)}</span></b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div>
 <p class="small" style="text-align:center">Táhni velkou ručičku (minuty) a malou ručičku (hodiny). Pak potvrď.</p><svg id="cset" viewBox="0 0 300 300" style="width:min(86vw,360px);display:block;margin:0 auto;touch-action:none"></svg>
 <div style="max-width:420px;margin:10px auto 0"><button class="btn wide" id="cok">${bi({ en: "Done", es: "Listo", cs: "Hotovo" })}</button></div><p class="amsg" style="text-align:center"></p>`;
    const say = () => A.say && A.say(txt);
    say();
    body().querySelector("#gs").onclick = say;
    draw();
    const sv = body().querySelector("#cset");
    let drag = null;
    const ang = (e) => {
      const r = sv.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * 300 - 150,
        y = ((e.clientY - r.top) / r.height) * 300 - 150;
      return { a: ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360, d: Math.hypot(x, y) };
    };
    sv.addEventListener("pointerdown", (e) => {
      const p = ang(e),
        ma = m * 6,
        ha = (h % 12) * 30 + m / 2,
        dm = Math.min(Math.abs(p.a - ma), 360 - Math.abs(p.a - ma)),
        dh = Math.min(Math.abs(p.a - ha), 360 - Math.abs(p.a - ha));
      drag = p.d > 78 && dm <= dh + 25 ? "m" : dh < dm ? "h" : p.d > 78 ? "m" : "h";
      sv.setPointerCapture(e.pointerId);
      move(e);
    });
    const move = (e) => {
      if (!drag) return;
      const p = ang(e);
      if (drag === "m") {
        m = Math.round(p.a / 180) % 2 ? 30 : 0;
      } else {
        h = Math.round(((p.a - (m ? 15 : 0) + 360) % 360) / 30) % 12 || 12;
      }
      draw();
    };
    sv.addEventListener("pointermove", move);
    sv.addEventListener("pointerup", () => {
      drag = null;
    });
    body().querySelector("#cok").onclick = () => {
      const ok = h === th && m === tm,
        msg = body().querySelector(".amsg");
      if (ok) {
        SND.play("match");
        sparkle(sv);
        okFlash();
        setTimeout(() => {
          GM.k++;
          renderGame();
        }, 900);
      } else {
        SND.play("wrong");
        if (!miss) {
          GM.err++;
          miss = true;
        }
        msg.innerHTML = `Ještě ne. ${tm ? "Velká ručička na 6 = půl." : "Velká ručička na 12 = celá hodina."} Malá ručička ukazuje hodinu.`;
        sv.classList.remove("shake");
        void sv.getBoundingClientRect();
        sv.classList.add("shake");
      }
    };
  }
  function renderGame() {
    if (!GM) {
      view = "map";
      return renderMap();
    }
    const g = GAMES.find((x) => x.id === GM.id),
      Lg = L();
    const head = topHead(
      `${g.e} ${g.en}`,
      `${g.cs} · ${(GB[GM.bid] || { cs: "Startovní slova" }).cs}${GM.dev && GM.bid !== "starter" ? " · dev" : ""}`,
    );
    const sayW = (w) => A.say && A.say(w.label);
    if (GM.id === "listen") {
      const it = GM.items[GM.k];
      if (!it)
        return gEnd(
          GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1,
          `${GM.items.length - Math.min(GM.items.length, GM.err)}/${GM.items.length} napoprvé`,
        );
      let miss = false;
      body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b>${esc(it.w.label)}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div><div class="g4">${it.opts.map((w, i) => `<button class="gopt" data-i="${i}">${picHTML(w.pic, "gimg")}</button>`).join("")}</div><p class="small" style="text-align:center">Poslechni si slovo a klepni na správný obrázek.</p>`;
      sayW(it.w);
      body().querySelector("#gs").onclick = () => sayW(it.w);
      body()
        .querySelectorAll("[data-i]")
        .forEach(
          (b) =>
            (b.onclick = () => {
              const w = it.opts[+b.dataset.i];
              if (w === it.w) {
                b.classList.add("ok");
                gRes(it.w, !miss, b);
                setTimeout(() => {
                  GM.k++;
                  renderGame();
                }, 600);
              } else {
                if (!miss) {
                  GM.err++;
                  miss = true;
                }
                b.classList.remove("no");
                void b.offsetWidth;
                b.classList.add("no");
                A.toast(`To je ${w.label} (${w.cs})`);
              }
            }),
        );
      return;
    }
    if (GM.id === "clock") return clockGame(head);
    if (GM.id === "spell") {
      const it = GM.items[GM.k];
      if (!it)
        return gEnd(
          GM.err <= 2 ? 3 : GM.err <= 6 ? 2 : 1,
          `${GM.items.length} slov, ${GM.err} chyb`,
        );
      const s = [...it.s],
        tiles = shuffle(s.map((ch, i) => ({ ch, i })));
      let pos = 0,
        miss = false;
      body().innerHTML = `${head}<div class="gsp"><div class="gspp">${picHTML(it.w.pic, "gimg") || `<span class="cemo gimg">❔</span>`}</div><div><b class="gcs">${esc(it.w.cs)}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div></div><div class="slots">${s.map((_, i) => `<span class="slot" data-s="${i}"></span>`).join("")}</div><div class="tiles">${tiles.map((t, i) => `<button class="tile" data-t="${i}">${esc(t.ch)}</button>`).join("")}</div><p class="small" style="text-align:center">Klepni na písmena ve správném pořadí. Špatné písmeno se vrátí.</p>`;
      body()
        .querySelectorAll("[data-t]")
        .forEach(
          (b) =>
            (b.onclick = () => {
              const t = tiles[+b.dataset.t];
              if (t.ch === s[pos]) {
                body().querySelector(`[data-s="${pos}"]`).textContent = t.ch;
                b.disabled = true;
                b.classList.add("used");
                pos++;
                if (pos === s.length) {
                  A.say && A.say(it.w.label);
                  gRes(it.w, !miss);
                  body().querySelector(".slots").classList.add("ok");
                  sparkle(body().querySelector(".slots"));
                  setTimeout(() => {
                    GM.k++;
                    renderGame();
                  }, 800);
                }
              } else {
                GM.err++;
                miss = true;
                b.classList.remove("no");
                void b.offsetWidth;
                b.classList.add("no");
              }
            }),
        );
      return;
    }
    if (GM.id === "find") {
      const it = GM.items[GM.k];
      if (!it)
        return gEnd(
          GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1,
          `${GM.items.length} věcí, ${GM.err} omylů`,
        );
      const w = it.w;
      let miss = false;
      const sc =
        GM.bid === "house"
          ? w.room === 0
            ? roomSVG(C().own || {}, false, C().paint, 0)
            : sceneImg(["living", "kitchen", "bedroom", "bathroom"][w.room] || "living")
          : GM.bid === "me"
            ? meScene(P().g, w.lvl === 2 ? TOPIC.body[2].wardrobe : null)
            : petScene((C().pet && C().pet.kind) || "dog");
      const q =
        Lg === "es"
          ? `¡Busca ${esc(String(w.es || w.label).split("|")[0])}!`
          : `Find the ${esc(w.label)}!`;
      body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b>${q}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span>${devAreaBtn()}</div><div class="scene" style="aspect-ratio:3/4;max-width:min(640px,calc((100vh - 170px)*.75))"><svg viewBox="0 0 300 400">${sc}</svg></div><p class="small" style="text-align:center">${esc(w.cs)} – klepni na to v obrázku.</p>`;
      const say = () =>
        A.say && A.say(Lg === "es" ? String(w.es || w.label).split("|")[0] : `Find the ${w.label}`);
      say();
      body().querySelector("#gs").onclick = say;
      const img =
        GM.bid === "house"
          ? ["living", "kitchen", "bedroom", "bathroom"][w.room] || "living"
          : GM.bid === "me"
            ? P().g === "f"
              ? "me-girl"
              : "me-boy"
            : (C().pet && C().pet.kind) === "cat"
              ? "pet-cat"
              : "pet-dog";
      const sv = body().querySelector(".scene svg");
      devAreaWire(body(), sv, img);
      sv.onclick = (e) => {
        const pt = sv.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const p = pt.matrixTransform(sv.getScreenCTM().inverse());
        const mark = (ok, x, y) =>
          sv.insertAdjacentHTML(
            "beforeend",
            `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${ok ? "#2f9e6a" : "#e0614f"}" stroke-width="5"/>`,
          );
        let hit = areaHit(img, w.k, p.x, p.y, svTol(sv));
        if (hit == null) hit = Math.hypot(p.x - w.ax, p.y - w.ay) <= 36;
        if (hit) {
          sv.querySelectorAll(".amk").forEach((n) => n.remove());
          mark(true, p.x, p.y);
          A.say && A.say(w.label);
          gRes(w, !miss);
          sv.onclick = null;
          setTimeout(() => {
            GM.k++;
            renderGame();
          }, 700);
        } else {
          mark(false, p.x, p.y);
          SND.play("wrong");
          if (!miss) {
            GM.err++;
            miss = true;
          }
          const sh = areaMark(sv, img, w.k);
          A.toast(sh ? "Tady to není – správná místa svítí zeleně." : "Tady to není");
          setTimeout(
            () => sv.querySelectorAll("circle[stroke='#e0614f']").forEach((n) => n.remove()),
            600,
          );
        }
      };
      return;
    }
    if (GM.id === "sort") {
      const it = GM.items[GM.k];
      if (!it)
        return gEnd(
          GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1,
          `${GM.items.length} obrázků, ${GM.err} omylů`,
        );
      let miss = false;
      body().innerHTML = `${head}<div class="gq"><b>${bi({ en: "Where does it go?", es: "¿Dónde va?", cs: "Kam to patří?" })}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div>
  <div class="sortc" id="scard">${picHTML(it.w.pic, "gimg")}<b>${esc(it.w.label)}</b><small>${esc(it.w.cs)}</small></div>
  <div class="bins">${GM.groups.map((g, i) => `<button class="bin" data-b="${i}"><b>${esc(g[Lg] || g.en)}</b><small>${esc(g.cs)}</small></button>`).join("")}</div><p class="small" style="text-align:center">Klepni na správnou skupinu (nebo obrázek přetáhni).</p>`;
      A.say && A.say(it.w.label);
      const choose = (i) => {
        const b = body().querySelector(`[data-b="${i}"]`);
        if (i === it.g) {
          b.classList.add("ok");
          gRes(it.w, !miss, b);
          setTimeout(() => {
            GM.k++;
            renderGame();
          }, 450);
        } else {
          if (!miss) {
            GM.err++;
            miss = true;
          }
          b.classList.remove("no");
          void b.offsetWidth;
          b.classList.add("no");
        }
      };
      body()
        .querySelectorAll("[data-b]")
        .forEach((b) => (b.onclick = () => choose(+b.dataset.b)));
      const card = body().querySelector("#scard");
      card.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const g = card.cloneNode(true);
        g.classList.add("drag");
        document.body.appendChild(g);
        const mv = (ev) => {
          g.style.left = ev.clientX + "px";
          g.style.top = ev.clientY + "px";
        };
        mv(e);
        const up = (ev) => {
          document.removeEventListener("pointermove", mv);
          document.removeEventListener("pointerup", up);
          g.remove();
          const el = document.elementFromPoint(ev.clientX, ev.clientY),
            b = el && el.closest("[data-b]");
          if (b) choose(+b.dataset.b);
        };
        document.addEventListener("pointermove", mv);
        document.addEventListener("pointerup", up);
      });
      return;
    }
    if (GM.id === "catch") return catchGame(head);
  }
  // chytej do košíku: padají 3–4 obrázky, košík se ovládá tahem prstu nebo šipkami, 60 s
  function catchGame(head) {
    const G = GM,
      pool = G.pool;
    let target = pickWords(1, pool)[0] || pool[0],
      items = [],
      last = 0,
      raf = 0,
      bx = 0.5,
      shake = 0;
    body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b id="cw">${esc(target.label)}</b><small id="ccs">${esc(target.cs)}</small><span class="wk"><span id="csc">0</span> · <span id="ctm">60</span> s</span></div><div class="carea" id="carea"><div class="basket" id="bsk">🧺</div></div><p class="small" style="text-align:center">Chytej jen to, co je napsané nahoře. Košík posouvej prstem nebo šipkami.</p>`;
    const area = body().querySelector("#carea"),
      bsk = body().querySelector("#bsk"),
      say = () => A.say && A.say(target.label);
    say();
    body().querySelector("#gs").onclick = say;
    const setT = () => {
      target =
        (G.dev
          ? pool[Math.floor(Math.random() * pool.length)]
          : pickWords(3, pool)[Math.floor(Math.random() * 3)]) || pool[0];
      body().querySelector("#cw").textContent = target.label;
      body().querySelector("#ccs").textContent = target.cs;
      say();
    };
    const mvX = (x) => {
      const r = area.getBoundingClientRect();
      bx = Math.max(0.08, Math.min(0.92, (x - r.left) / r.width));
    };
    area.addEventListener("pointerdown", (e) => mvX(e.clientX));
    area.addEventListener("pointermove", (e) => {
      if (e.buttons || e.pointerType !== "mouse") mvX(e.clientX);
    });
    const key = (e) => {
      if (e.key === "ArrowLeft") bx = Math.max(0.08, bx - 0.08);
      if (e.key === "ArrowRight") bx = Math.min(0.92, bx + 0.08);
    };
    document.addEventListener("keydown", key);
    const spawn = () => {
      const live = items.filter((i) => !i.done);
      if (live.length >= 4) return;
      const w =
        Math.random() < 0.45 || !live.some((i) => i.w === target)
          ? target
          : pool[Math.floor(Math.random() * pool.length)];
      const el = document.createElement("div");
      el.className = "fall";
      el.innerHTML = picHTML(w.pic, "gimg");
      area.appendChild(el);
      items.push({ w, el, x: 0.1 + Math.random() * 0.8, y: -70, v: 55 + Math.random() * 25 });
    };
    let t0 = performance.now();
    const tick = (now) => {
      if (GM !== G || !document.body.contains(area)) {
        document.removeEventListener("keydown", key);
        return;
      }
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      const H = area.clientHeight,
        W = area.clientWidth;
      if (now - last > 1300) {
        spawn();
        last = now;
      }
      items.forEach((i) => {
        if (i.done) return;
        i.y += i.v * dt;
        i.el.style.transform = `translate(${i.x * W - 32}px,${i.y}px)`;
        if (i.y > H - 110 && i.y < H - 50 && Math.abs(i.x - bx) * W < 56) {
          i.done = 1;
          i.el.remove();
          if (i.w === target) {
            G.score++;
            gRes(i.w, true, bsk);
            body().querySelector("#csc").textContent = G.score;
            setT();
          } else {
            shake = now;
            bsk.classList.remove("no");
            void bsk.offsetWidth;
            bsk.classList.add("no");
          }
        } else if (i.y > H) {
          i.done = 1;
          i.el.remove();
        }
      });
      bsk.style.left = bx * 100 + "%";
      const left = Math.max(0, Math.ceil((G.end - Date.now()) / 1000));
      body().querySelector("#ctm").textContent = left;
      if (left <= 0) {
        document.removeEventListener("keydown", key);
        return gEnd(G.score >= 8 ? 3 : G.score >= 5 ? 2 : 1, `chyceno ${G.score}`, G.score);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  window.CityDebug = {
    TS: () => TS && { ans: TS.qs[TS.i] && tx(TS.qs[TS.i].it, L()) },
    amb: () => ambSpawn(),
    CHW,
    chWords: (ch) => chWords(ch),
    STARTER: () => STARTER,
    gram: () =>
      LV.filter((l) => l.tip).map((l) => {
        const g = gData(l);
        if (!g) return { k: gKey(l), missing: 1 };
        const ex = gExamples(l, g),
          terms = g.hl,
          reT = (t) =>
            new RegExp(`(?<![\\p{L}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u");
        return {
          k: gKey(l),
          ex: ex.length,
          choose: ex.filter((x) => terms.some((t) => reT(t).test(x.t))).length,
        };
      }),
    go: (v) => {
      view = v;
      render();
    },
    emoCard,
    cardSrc,
    gWords,
    gAvail,
    gStart,
    gm: () => GM,
    FA,
    levelPlurals,
    px: () => PX,
    SR,
    pexPool,
    daily: () => daily(),
    ZA,
    cardRows,
    LV,
    CHS,
    TOPIC,
    SHOPB,
    TGATE,
    SGATE,
    CHEND,
    state: () => C(),
    todo: () => bTodo(),
    pick: () => {
      const p = pendingPick();
      return p ? p.id : null;
    },
    test: () => testPending(),
    pending: () => pending(),
    view: () => view,
  };
  // štítky (.frame) u okraje scény posune dovnitř, aby nepřetékaly vodorovně (telefon na výšku)
  {
    let q = 0;
    const clamp = () => {
      q = 0;
      document.querySelectorAll("#cityBody .scene").forEach((sc) => {
        const P = sc.getBoundingClientRect();
        sc.querySelectorAll(".frame").forEach((f) => {
          f.style.marginLeft = "";
          const r = f.getBoundingClientRect();
          if (r.right > P.right - 2) f.style.marginLeft = P.right - 2 - r.right + "px";
          else if (r.left < P.left + 2) f.style.marginLeft = P.left + 2 - r.left + "px";
        });
      });
    };
    const mo = new MutationObserver(() => {
      if (!q) q = requestAnimationFrame(clamp);
    });
    addEventListener("load", () => {
      const cb = document.getElementById("cityBody");
      if (cb) mo.observe(cb, { childList: true, subtree: true });
    });
    addEventListener("resize", () => {
      if (!q) q = requestAnimationFrame(clamp);
    });
  }
  window.City = {
    switchLang: (l) => switchLang(l),
    render: () => {
      if (view === "lesson" && LS && LS.lang !== L()) {
        clearTimeout(nextT);
        view = "map";
        LS = null;
      }
      render();
    },
  };
})();
