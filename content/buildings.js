// Obsah hry: budovy – levely domu, postavy, mazlíčka a trhu (TOPIC), kdy se otevírají (TGATE),
// obchod (SHOPB, CATS, FURN, PAINT, oblečení), trh (ovoce, lidé), parcely na mapě (PLOTS), odměny kapitol (UNLOCK),
// zvířátka na louce (AMB). Jen data: malé funkce (T3, SX, E…) jsou zkratky pro zápis záznamu, funkce v levelech
// jen vybírají variantu věty podle hráče (kluk/holka, pes/kočka). Obrázek scény je klíč (scene: "kitchen"), kreslí ho city.js.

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

const SGATE = [5, 6, 7, 7];

const BNAME = {
  market: { en: "Market", es: "Mercado", cs: "Trh", e: "🧺", go: "market" },
  farm: { en: "Farm", es: "Granja", cs: "Farma", e: "🚜", go: "farm" },
  living: { en: "House", es: "Casa", cs: "Dům", e: "🏠", go: "house" },
  body: { en: "Me", es: "Yo", cs: "Já", e: "🙂", go: "me" },
  zoo: { en: "Zoo", es: "Zoo", cs: "Zoo", e: "🦁", go: "zoo" },
  pet: { en: "Pet", es: "Mascota", cs: "Mazlíček", e: "🐶", go: "pet" },
  shop: { en: "Shop", es: "Tienda", cs: "Obchod", e: "🏪", go: "shop" },
};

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

const AMB = [
  { id: "deer", en: "deer", es: "ciervo", cs: "jelen", d: [5, 7] },
  { id: "rabbit", en: "rabbit", es: "conejo", cs: "zajíc", d: [4, 6] },
  { id: "butterfly", en: "butterfly", es: "mariposa", cs: "motýl", d: [6, 8], fly: 1 },
];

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
// zkratky pro zápis cíle na obrázku zoo / mazlíčka (pozice ze ZP, ZP2 v hotspots.js)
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

const NUM1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  NUM2 = [11, 12, 15, 20, 30, 50, 80, 100];

const NT = (n, i, ys, en, es, cs) => T3(en, cs, en, es, 62, ys[i], 205, ys[i]);
// hodiny v domě: [hodina, minuta, digitální]
const CLK = [
  [1, 0, 0],
  [3, 0, 0],
  [3, 30, 0],
  [7, 0, 1],
  [7, 30, 1],
  [12, 0, 0],
];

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
      scene: "kitchen",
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
      scene: "bedroom",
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
      scene: "bathroom",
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
          (c) => (c.pet === "cat" ? ["La _ es rosa.", ["pelota"]] : ["El _ es blanco.", ["hueso"]]),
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
  ],
  zoo: [], // levely zoo doplní content/zoo.js
};

// která kapitola hlavní budovy musí být hotová, aby šel level budovy otevřít
const TGATE = {
  living: [1, 2, 3, 4, 6],
  body: [1, 4, 4, 5, 6],
  pet: [1, 2, 4, 5, 6],
  zoo: [2, 2, 3, 4, 5, 6, 7],
}; // Z-90 mazlíček po kap. 1, zoo po kap. 2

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

const PAINT = [
  ["#f6efe3", "white"],
  ["#d6e6fb", "blue"],
  ["#dff2e3", "green"],
  ["#f8dcd6", "red"],
];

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
      scene: "num1",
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
      scene: "num2",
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
      scene: "week",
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
      scene: "clock",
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
      scene: "year",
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

