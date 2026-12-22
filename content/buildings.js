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
  { id: "station", en: "Station", es: "Estación", lv: 10 }, // 15. 12. (Jakub): místo zastávky nádraží – doprava a cestování; Z-193 po kap. 10
  { id: "cafe", en: "Café", es: "Café", lv: 10 },
  { id: "zoo", en: "Zoo", es: "Zoo", lv: 3 },
  { id: "school", en: "School", es: "Escuela", lv: 12 },
  { id: "doctor", en: "Doctor", es: "Médico", lv: 13 },
];

const SGATE = [6, 7, 8, 8]; // Z-158 kap. 4+ posunuté o jednu

const BNAME = {
  market: { en: "Market", es: "Mercado", cs: "Trh", e: "🧺", go: "market" },
  farm: { en: "Farm", es: "Granja", cs: "Farma", e: "🚜", go: "farm" },
  living: { en: "House", es: "Casa", cs: "Dům", e: "🏠", go: "house" },
  body: { en: "Me", es: "Yo", cs: "Já", e: "🙂", go: "me" },
  zoo: { en: "Zoo", es: "Zoo", cs: "Zoo", e: "🦁", go: "zoo" },
  pet: { en: "Pet", es: "Mascota", cs: "Mazlíček", e: "🐶", go: "pet" },
  shop: { en: "Shop", es: "Tienda", cs: "Obchod", e: "🏪", go: "shop" },
  cafe: { en: "Café", es: "Café", cs: "Kavárna", e: "☕", go: "cafe" }, // Z-190
  station: { en: "Station", es: "Estación", cs: "Nádraží", e: "🚉", go: "station" }, // Z-193
};

const NUMW = {
  en: ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  es: ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"],
};

// Z-203 f: pan Green (farmář) a paní Smithová (prodavačka) mají vlastní roli – mezi náhodnými zákazníky nejsou
const PEOPLE = ["Mrs Brown", "Anna", "Tom", "Leo"];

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
  // Z-166 nábytek obýváku po místech a stylech (content/rooms.js) + podlaha; staré FURN zůstává jen kvůli slovíčkům
  { id: "furn", en: "Furniture", es: "Muebles", cs: "Nábytek" },
  { id: "floor", en: "Floor", es: "Suelo", cs: "Podlaha" },
  { id: "paint", en: "Wall paint", es: "Pintura", cs: "Barva na zeď" },
  { id: "clothes", en: "Clothes", es: "Ropa", cs: "Oblečení" }, // Z-165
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
      ["šaty (jedny)", "dress", "el vestido", "👗"],
    ],
  },
  {
    t: { en: "What is it like?", es: "¿Cómo es?", cs: "Jaké to je?" },
    xp: "adj", // Z-153 před levelem velký výklad „Velký, malý: popis“ (content/explain.js)
    tip: {
      en: "Vlastnost stojí před věcí: a big sofa, a new lamp. Nebo po slovese být: The sofa is big. Very = velmi: very nice. U víc věcí se vlastnost nemění: big shoes.",
      es: "Vlastnost stojí za věcí a mění se podle rodu: un sofá grande, una lámpara nueva, los zapatos nuevos. Muy = velmi: muy bonito.",
    },
    w: [
      ["Pohovka je velká.", "The sofa is big.", "El sofá es grande.", "🛋️"],
      ["Je to nová lampa.", "It is a new lamp.", "Es una lámpara nueva.", "💡"],
      [
        "Šaty jsou velmi malé.",
        "The dress is very small.|The dresses are very small.",
        "El vestido es muy pequeño.|Los vestidos son muy pequeños.",
        "👗",
      ], // 13. 12. šaty = jedny i víc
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
        "¡Hola! ¿En qué puedo ayudarle?|¡Hola! ¿Puedo ayudarle?|¡Buenos días! ¿En qué puedo ayudarle?|¡Buenos días! ¿Puedo ayudarle?",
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
  // Z-145 nové: pás 9 snímků (n9 = šířka snímku v px při výšce 192)
  { id: "bird", en: "bird", es: "pájaro", cs: "pták", d: [5, 7], fly: 1, n9: 179, top: 1 },
  { id: "squirrel", en: "squirrel", es: "ardilla", cs: "veverka", d: [2.2, 3], n9: 183, sq: 1 },
];

const UNLOCK = {
  // Z-161 mazlíček je od dne 1 (Z-160), po kap. 1 se staví zoo, po kap. 2 trh
  1: {
    en: "Your reward: a zoo!",
    es: "Tu premio: ¡un zoo!",
    cs: "Odměna: zoo – postav ji na mapě!",
  },
  2: {
    en: "The market is open!",
    es: "¡El mercado abre!",
    cs: "Otevírá se trh! Přetáhni ho na mapu.",
  },
  3: {
    en: "The market needs goods – build a farm!",
    es: "El mercado necesita productos: ¡construye una granja!",
    cs: "Trh potřebuje zboží – postav farmu!",
  },
  5: {
    en: "New levels in your buildings!",
    es: "¡Nuevos niveles en tus edificios!",
    cs: "V budovách přibyly nové levely!",
  },
  6: {
    en: "The shop is open! Clothes and furniture.",
    es: "¡La tienda abre! Ropa y muebles.",
    cs: "Otevírá se obchod! Oblečení a nábytek.",
  },
  11: { en: "You finished A1!", es: "¡Terminaste el A1!", cs: "Dokončil(a) jsi úroveň A1!" },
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
  [/^The (\w+) is /, "The $1's "], // Z-205 g: The giraffe's tall.
];

const E = (...a) =>
  a.flatMap((s) => [s, ...XC.filter(([r]) => r.test(s)).map(([r, b]) => s.replace(r, b))]);

// Z-205 g: „To je / Je to …“ = It is / This is / That is … a Es / Esto es / Este es / Esta es … (rod podle členu)
function DEM(cs, v, Lg) {
  if (typeof v === "function") return (c) => DEM(typeof cs === "function" ? cs(c) : cs, v(c), Lg);
  if (
    !Array.isArray(v) ||
    !/^(to je|je to|tohle je|to jsou|jsou to|to není|není to)\b/i.test(String(cs || ""))
  )
    return v;
  const add = [];
  v.forEach((a) => {
    let m;
    if (Lg === "en") {
      if ((m = a.match(/^(It is|It's) ((?:not )?(?:a|an|the|my|your|his|her|our|their) .*)$/)))
        add.push(`This is ${m[2]}`, `That is ${m[2]}`, `That's ${m[2]}`);
      else if ((m = a.match(/^Is it ((?:a|an|the|my|your) .*)$/)))
        add.push(`Is this ${m[1]}`, `Is that ${m[1]}`);
      else if ((m = a.match(/^They are ((?:not )?.*)$/)) && /^(to jsou|jsou to)/i.test(cs))
        add.push(`These are ${m[1]}`, `Those are ${m[1]}`);
    } else if ((m = a.match(/^(¿?)Es ((?:un|una|el|la|mi|tu|su) .*)$/))) {
      add.push(`${m[1]}Esto es ${m[2]}`);
      add.push(`${m[1]}${/^(una|la) /.test(m[2]) ? "Esta" : "Este"} es ${m[2]}`);
    } else if ((m = a.match(/^Son ((?:unos|unas|los|las|mis|tus) .*)$/)))
      add.push(`${/^(unas|las) /.test(m[1]) ? "Estas" : "Estos"} son ${m[1]}`);
  });
  return add.length ? [...v, ...add.filter((x) => !v.includes(x))] : v;
}
const SX = (id, ti, cs, en, es, gen, ges, n) => ({
  id,
  ti,
  cs,
  en: DEM(cs, en, "en"),
  es: DEM(cs, es, "es"),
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
  yellow: ["žlutá", "yellow", "amarillo"], // 9. 12. hračky v pokoji mazlíčka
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

const TW = (k, ax, ay, lx, ly, ar) => ({
  ...T3(k, WD[k][0], WD[k][1], WD[k][2], ax, ay, lx, ly),
  ...(ar ? { ar } : {}),
}); // ar = klikací oblast (část těla), kde je barva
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

// Z-202: základní (jednotný) tvar slov, která level učí ve skupině (n > 1, štítek v množném čísle) –
// krok Uč se ukáže 1 kus a tento tvar, mezikrok „Jeden → víc“ z něj tvoří množné číslo
const ONE = {
  apple: { cs: "jablko", en: "apple", es: "la manzana" },
  carrot: { cs: "mrkev", en: "carrot", es: "la zanahoria" },
  potato: { cs: "brambora", en: "potato", es: "la patata|la papa" },
  tomato: { cs: "rajče", en: "tomato", es: "el tomate" },
  onion: { cs: "cibule", en: "onion", es: "la cebolla" },
  corn: { cs: "kukuřice", en: "corn", es: "el maíz" }, // nepočitatelné – v mezikroku se vynechá
  egg: { cs: "vejce", en: "egg", es: "el huevo" },
  strawberry: { cs: "jahoda", en: "strawberry", es: "la fresa" },
  grapes: { cs: "hrozen", en: "grape", es: "la uva" },
  bean: { cs: "fazole", en: "bean", es: "la judía|el frijol" },
  hen: { cs: "slepice", en: "hen", es: "la gallina" },
  coin: { cs: "mince", en: "coin", es: "la moneda" },
};
const ZT = (i, k, cs, en, es, emo, n = 1) => ({
  ...(typeof WORD_ONLY !== "undefined" && WORD_ONLY.has(k) ? { wo: 1 } : {}), // Z-193 i u ZT
  ...T3(k, cs, en, es, ZP[i][0], ZP[i][1] + 22, ZP[i][0], ZP[i][1] + 54),
  emo,
  n,
  ...(n > 1 && ONE[k] ? { one: ONE[k] } : {}),
});

// Z-178 cíl na pozici z 6 (3 × 2, prostřední štítek níž) pro levely trhu s delšími slovy
// Z-186 g, h: slova, kde náhradní emoji mate (klec = past, lavička = poleno, sloveso = věc…) – dokud není kartička,
// ve scéně se ukáže české slovo na štítku místo obrázku (seznam pro kartičky ve STAV)
const WORD_ONLY = new Set([
  "delicious", // Z-190 kavárna: abstraktní slova, kartička nebude
  "to", // Z-193 nádraží: abstraktní slova a slova, kde emoji mate
  "next",
  "late",
  "free",
  "help",
  "take",
  "price",
  "one-way",
  "return",
  "departure",
  "arrival",
  "ticket-office",
  "sit",
  "weekend",
  "sow",
  "watering",
  "plant",
  "pick",
  "harvest",
  "feed",
  "milking",
  "collect",
  "cage",
  "bench",
  "path",
  "nuts",
  "fresh",
  "ripe",
  "cheap",
]);
const tEmo = (t) => (t && t.wo ? undefined : t && t.emo); // emoji jen u slov, kde nemate
const ZT6 = (i, k, cs, en, es, emo, n = 1) => ({
  ...(WORD_ONLY.has(k) ? { wo: 1 } : {}),
  ...T3(k, cs, en, es, ZP6[i][0], ZP6[i][1] + 22, ZP6[i][0], ZP6[i][1] + ZP6[i][2]),
  emo,
  n,
  ...(n > 1 && ONE[k] ? { one: ONE[k] } : {}),
});
// Z-177 cíl na pozici z 8 (4 × 2) pro levely s 8 slovy
const ZT8 = (i, k, cs, en, es, emo, n = 1) => ({
  ...(WORD_ONLY.has(k) ? { wo: 1 } : {}),
  ...T3(k, cs, en, es, ZP8[i][0], ZP8[i][1] + 22, ZP8[i][0], ZP8[i][1] + ZP8[i][2]),
  emo,
  n,
  ...(n > 1 && ONE[k] ? { one: ONE[k] } : {}),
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

// Z-134 d: levely jednotlivých budov jsou v content/buildings/<budova>.js, zoo v content/zoo/, farma v content/farm.js
const TOPIC = {
  living: [],
  body: [],
  pet: [],
  zoo: [], // levely zoo doplní content/zoo/levels.js
};

// která kapitola hlavní budovy musí být hotová, aby šel level budovy otevřít
const TGATE = {
  living: [1, 2, 3, 5, 7],
  body: [0.75, 2.5, 3.75, 6, 7], // Z-185 e: L2 Oblečení až po kap. 3 L2 („Is it a …?“) // Z-174 e: L2 „Jak vypadám“ 3.5 → 2.25 (rovnoměrnější dny) // Z-160 L1 den 2 (po kap. 1 L3 – věty „It is…“ potřebují být)
  pet: [1, 1.75, 5, 6, 7], // Z-160 L1 den 3 (po testu kap. 1, stejný den); Z-161 L2 den 6
  zoo: [0.75, 2.5, 4, 5, 6, 7, 8, 10], // Z-206 zoo L1 po kap. 1 L3 (den 3); Z-177 L8 V zoo po kapitole 10; Z-174 e: L2 Safari 3.75 → 2.5 (tělo 2.25 pořád před safari); // Z-161 zoo po testu kap. 1 (postaví se den 3, L1 den 4); 9. 12. (Jakub) Safari až po těle L2 („Jak vypadám“, 3.5) – nejdřív lidské tělo, pak další zvířata
}; // brány: kapitoly hlavní budovy, zlomek = levely rozjeté kapitoly (1.5 = kap. 1 + 2 levely kap. 2)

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

// Z-200 věta bez kartičky v Doplň (kartička by ukazovala něco jiného: sloveso milk × láhev mléka…)
const NP = (s) => ({ ...s, np: 1 });
// Z-205 c: ruční počet kusů na kartičce v Doplň (deset prstů = dvě ruce)
const CN = (n, s) => ({ ...s, cn: n });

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
