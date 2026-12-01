// Obsah hry: startovní slova (Z-85), čísla a pomocná slova kapitol hlavní budovy.
// Jen data.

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
