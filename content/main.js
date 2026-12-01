// Obsah hry: starší levely hlavní budovy (OLD, slova a věty mimo osnovu A1).
// Jen data; W a T jsou zkratky pro zápis položky.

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
      T("Kde je mapa?", ["Where is the map?", "Where's the map?"], ["¿Dónde está el mapa?"], "🗺️"),
      T("Jdi zpátky.", ["Go back."], ["Vuelve.", "Vuelve atrás.", "Ve atrás.", "Regresa."], "↩️", {
        es: "Volver / regresar = vrátit se.",
      }),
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
