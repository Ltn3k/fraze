// Obsah hry: startovní slova (Z-85), čísla a pomocná slova kapitol hlavní budovy.
// Jen data.

// ── Z-85 ⭐ Startovní slova: povědomí bez zkoušení (kartičky, poznej, pexeso), chyba jen ukáže správnou odpověď ──
const NUMS = {
  en: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  es: ["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"],
  cs: ["jedna", "dvě", "tři", "čtyři", "pět", "šest", "sedm", "osm", "devět", "deset"],
};

// Z-115 jen slova, která potřebuje kapitola 1, a malá skupina „Ve hře“. Barvy se učí na trhu, čísla v domě (Z-84).
// Z-120 španělská podstatná jména rovnou se členem el / la (ukazuje rod), bez výkladu.
// Z-114 lidé a rodina ve dvou různých skupinách (obrázky se nesmí plést).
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
    id: "lid",
    t: "Lidé",
    e: "🧑",
    w: [
      ["man", "el hombre", "muž", "man"],
      ["woman", "la mujer", "žena", "woman"],
      ["boy", "el niño", "kluk", "boy"],
      ["girl", "la niña", "holka", "girl"],
    ],
  },
  {
    id: "fam",
    // Z-114 jen rodina (obrázky ukazují vztah), nikdy spolu s lidmi
    t: "Rodina",
    e: "👪",
    w: [
      ["mum", "la mamá", "máma", "mum"],
      ["dad", "el papá", "táta", "dad"],
      ["baby", "el bebé", "miminko", "baby"],
      // Z-122 víc slov, ať má pexeso dost dvojic
      ["brother", "el hermano", "bratr", "brother"],
      ["sister", "la hermana", "sestra", "sister"],
      ["grandma", "la abuela", "babička", "grandmother"],
      ["grandpa", "el abuelo", "děda", "grandfather"],
    ],
  },
  {
    id: "ani",
    t: "Doma a zvířata",
    e: "🏠",
    w: [
      ["house", "la casa", "dům", "house"],
      ["dog", "el perro", "pes", "dog"],
      ["cat", "el gato", "kočka", "cat"],
    ],
  },
  // Z-92 slova, která hráč vidí v prostředí hry (ikony z img/ui a mapy); Z-115 jen tahle
  {
    id: "game",
    t: "Ve hře",
    e: "🏘️",
    w: [
      ["coin", "la moneda", "mince", "ui:coin"],
      ["star", "la estrella", "hvězda", "ui:star"],
      ["level", "el nivel", "level (úroveň)", "level"],
      ["chapter", "el capítulo", "kapitola", ""],
      ["chest", "el cofre", "truhla", "chest"],
      ["task", "la tarea", "úkol", "task"],
    ],
  },
];

// pomocná slova, která se dřív objevila jen v tipu gramatiky (pro en a es zvlášť)
const CHW = {
  // Z-158 klíč = kapitola v novém pořadí (kap. 1 Já a ty, 2 Ne a jeden/víc, 3 Otázky, 4 Kdo co kde, 5+ dřív 4+)
  1: [
    ["am", "soy", "(já) jsem"],
    ["are", "eres", "(ty) jsi"],
    ["friends", "amigos", "kamarádi"],
    ["is", "es", "(on, ona) je"], // 7. 12. (Jakub): min. 4 slova
  ],
  2: [["not", "no", "ne (zápor: není, nejsem)"]], // Z-163 c
  4: [
    ["at home", "en casa", "doma"],
    ["at", "en", "v, na"],
    ["here", "aquí", "tady"],
    ["there", "allí", "tam"],
  ],
  5: [
    ["have", "tengo", "mám"],
    ["has", "tiene", "má"],
    ["many", "muchos", "mnoho"],
    ["do", null, "(do v otázce: Do you have…? = máš…?)"],
    ["you have", "tienes", "(ty) máš"], // 7. 12. min. 4 slova (i španělsky)
  ],
  6: [["there is", "hay", "je tam"]],
  7: [
    ["color", "color", "barva"],
    ["very", "muy", "velmi"],
    ["like", null, "jaký (What is he like? = jaký je?)"],
    ["what color", "qué color", "jaká barva"], // 7. 12. min. 4 slova
    ["beautiful", "bonito", "hezký"],
  ],
  8: [
    ["much", "cuánto", "kolik (cena)"],
    ["want", "quiero", "chci"],
  ],
  9: [["every day", "todos los días", "každý den"]],
  10: [
    ["left", "izquierda", "vlevo"],
    ["right", "derecha", "vpravo"],
  ],
  11: [["can", "puedo", "můžu, umím"]],
};
