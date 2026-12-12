// Z-166 upravitelný pokoj (obývák): prázdná místnost + výřezy nábytku ve 3 stylech, které jdou libovolně míchat.
// Výřezy img/room/<pokoj>/<styl>/<místo>.webp, pozice [x, y, šířka, výška] ve scéně 300 × 400 (z pos.json, levý horní roh).
// Uloženo v C().room.<pokoj> = { místo: styl, floor: "oak" }, koupené styly v C().room.own["pokoj.místo.styl"].
// (Název ROOMKIT, protože ROOMS = seznam místností domu v content/buildings.js.) Další místnosti: doplnit sem.
const ROOMKIT = {
  living: {
    empty: "img/room/living/empty.webp",
    dir: "img/room/living",
    // pořadí kreslení (vzadu → vpředu)
    slots: ["curtains", "picture", "plant", "lamp", "sofa", "rug", "dining", "tv"],
    styles: ["s1", "s2", "s3"],
    sname: { s1: "Klasické dřevo", s2: "Moderní", s3: "Pohádkový" },
    slotcs: {
      curtains: "záclony",
      picture: "obraz",
      plant: "kytka",
      lamp: "lampa",
      sofa: "pohovka",
      rug: "koberec",
      dining: "stůl a židle",
      tv: "televize",
    },
    // 8. 12. (beta): nadpisy v obchodě i anglicky / španělsky
    slotfg: {
      curtains: ["curtains", "las cortinas"],
      picture: ["picture", "el cuadro"],
      plant: ["plant", "la planta"],
      lamp: ["lamp", "la lámpara"],
      sofa: ["sofa", "el sofá"],
      rug: ["rug", "la alfombra"],
      dining: ["table and chairs", "la mesa y las sillas"],
      tv: ["TV", "la televisión"],
    },
    price: {
      curtains: 40,
      picture: 30,
      plant: 30,
      lamp: 40,
      sofa: 80,
      rug: 40,
      dining: 60,
      tv: 80,
    },
    pos: {
      s1: {
        curtains: [26.0, 94.3, 94.6, 86.4],
        sofa: [92.5, 166.5, 110.6, 64.7],
        plant: [1.9, 158.6, 40.1, 70.7],
        lamp: [189.2, 131.2, 35.3, 98.1],
        picture: [134.3, 111.3, 43.7, 41.3],
        rug: [82.9, 231.2, 130.7, 54.7],
        dining: [11.7, 280.2, 126.3, 82.4],
        tv: [207.5, 256.7, 82.4, 101.3],
      },
      s2: {
        curtains: [26.0, 93.2, 94.6, 93.9],
        sofa: [103.9, 170.1, 100.6, 59.2],
        plant: [3.4, 142.6, 29.1, 84.6],
        lamp: [193.9, 134.7, 32.0, 91.2],
        picture: [141.9, 116.8, 37.3, 35.8],
        rug: [88.9, 230.0, 123.0, 48.7],
        dining: [12.7, 283.0, 125.2, 68.5],
        tv: [194.9, 264.4, 97.7, 84.3],
      },
      s3: {
        curtains: [23.4, 91.7, 102.5, 90.8],
        sofa: [91.9, 168.6, 103.4, 64.0],
        plant: [10.3, 182.0, 40.1, 50.6],
        lamp: [195.2, 132.3, 31.3, 98.9],
        picture: [129.5, 100.6, 44.4, 56.4],
        rug: [88.2, 237.9, 119.0, 49.4],
        dining: [16.0, 294.7, 132.6, 64.5],
        tv: [200.2, 262.0, 86.5, 93.9],
      },
    },
    // [cs, cs 4. pád, en, es, esA, esD, enA („some“ u množného čísla)]
    names: {
      curtains: {
        s1: [
          "krémové záclony",
          "krémové záclony",
          "cream curtains",
          "cortinas crema",
          "unas",
          "las",
          "some",
        ],
        s2: [
          "modré záclony",
          "modré záclony",
          "blue curtains",
          "cortinas azules",
          "unas",
          "las",
          "some",
        ],
        s3: [
          "růžové záclony",
          "růžové záclony",
          "pink curtains",
          "cortinas rosas",
          "unas",
          "las",
          "some",
        ],
      },
      picture: {
        s1: [
          "obraz krajiny",
          "obraz krajiny",
          "landscape picture",
          "cuadro de paisaje",
          "un",
          "el",
          "",
        ],
        s2: ["moderní obraz", "moderní obraz", "modern picture", "cuadro moderno", "un", "el", ""],
        s3: [
          "obraz se zámkem",
          "obraz se zámkem",
          "castle picture",
          "cuadro de un castillo",
          "un",
          "el",
          "",
        ],
      },
      plant: {
        s1: [
          "kytka v květináči",
          "kytku v květináči",
          "green plant",
          "planta verde",
          "una",
          "la",
          "",
        ],
        s2: ["vysoká kytka", "vysokou kytku", "tall plant", "planta alta", "una", "la", ""],
        s3: [
          "růžové květiny",
          "růžové květiny",
          "pink flowers",
          "flores rosas",
          "unas",
          "las",
          "some",
        ],
      },
      lamp: {
        s1: [
          "dřevěná lampa",
          "dřevěnou lampu",
          "wooden lamp",
          "lámpara de madera",
          "una",
          "la",
          "",
        ],
        s2: ["bílá lampa", "bílou lampu", "white lamp", "lámpara blanca", "una", "la", ""],
        s3: ["fialová lampa", "fialovou lampu", "purple lamp", "lámpara morada", "una", "la", ""],
      },
      sofa: {
        s1: ["žlutá pohovka", "žlutou pohovku", "yellow sofa", "sofá amarillo", "un", "el", ""],
        s2: ["šedá pohovka", "šedou pohovku", "gray sofa", "sofá gris", "un", "el", ""],
        s3: ["zelená pohovka", "zelenou pohovku", "green sofa", "sofá verde", "un", "el", ""],
      },
      rug: {
        s1: ["kulatý koberec", "kulatý koberec", "round rug", "alfombra redonda", "una", "la", ""],
        s2: ["šedý koberec", "šedý koberec", "gray rug", "alfombra gris", "una", "la", ""],
        s3: ["růžový koberec", "růžový koberec", "pink rug", "alfombra rosa", "una", "la", ""],
      },
      dining: {
        s1: [
          "dřevěný stůl a židle",
          "dřevěný stůl a židle",
          "wooden table and chairs",
          "mesa y sillas de madera",
          "una",
          "la",
          "",
        ],
        s2: [
          "bílý stůl a židle",
          "bílý stůl a židle",
          "white table and chairs",
          "mesa y sillas blancas",
          "una",
          "la",
          "",
        ],
        s3: [
          "růžový stůl a židle",
          "růžový stůl a židle",
          "pink table and chairs",
          "mesa y sillas rosas",
          "una",
          "la",
          "",
        ],
      },
      tv: {
        s1: ["stará televize", "starou televizi", "old TV", "televisión vieja", "una", "la", "an"],
        s2: ["černá televize", "černou televizi", "black TV", "televisión negra", "una", "la", ""],
        s3: [
          "fialová televize",
          "fialovou televizi",
          "purple TV",
          "televisión morada",
          "una",
          "la",
          "",
        ],
      },
    },
    // podlaha: polygon podlahy z empty.webp (pod soklem zadní a bočních stěn)
    floorPoly: "0,236 10,224 290,224 300,236 300,400 0,400",
  },
};
// Z-166 e barvy podlahy (tónování polygonu podlahy, bez obrázků)
const FLOORS = [
  { id: "oak", cs: "dub (výchozí)", en: "oak floor", es: "suelo de roble", fill: null },
  {
    id: "walnut",
    cs: "tmavé dřevo",
    en: "dark wood floor",
    es: "suelo de madera oscura",
    fill: "#5a3418",
    blend: "multiply",
    op: 0.55,
  },
  {
    id: "grey",
    cs: "šedé dřevo",
    en: "gray wood floor",
    es: "suelo de madera gris",
    fill: "#8a8a8a",
    blend: "color",
    op: 0.85,
  },
  {
    id: "white",
    cs: "bělené dřevo",
    en: "white wood floor",
    es: "suelo de madera blanca",
    fill: "#fff7ec",
    blend: "screen",
    op: 0.55,
  },
];
const FLOOR_PRICE = 65; // Z-175 e (dřív 40, poměr 5 : 3)
// zboží pro rozhovor v obchodě (converse): místo + styl
function roomItem(room, slot, st) {
  const R = ROOMKIT[room],
    [cs, cs4, en, es, esA, esD, enA] = R.names[slot][st];
  const alt = {
    curtains: ["curtains", "cortinas"],
    picture: ["picture", "cuadro"],
    plant: ["plant", "planta"],
    lamp: ["lamp", "lámpara"],
    sofa: ["sofa", "sofá"],
    rug: ["rug", "alfombra"],
    dining: ["table and chairs", "mesa y sillas"],
    tv: ["TV", "televisión"],
  }[slot];
  return {
    id: `${room}.${slot}.${st}`,
    room,
    slot,
    st,
    price: R.price[slot],
    cs,
    cs4,
    en: [en, alt[0]],
    es: [es, alt[1]],
    esA,
    esD,
    enA,
  };
}
function floorItem(f) {
  return {
    id: `floor.${f.id}`,
    price: FLOOR_PRICE,
    cs: f.cs,
    cs4: f.cs,
    en: [f.en, "floor"],
    es: [f.es, "suelo"],
    esA: "un",
    esD: "el",
    enA: "",
  };
}
