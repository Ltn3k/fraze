// Z-165 obchod: věci pro mazlíčka (polička „Pro mazlíčka 🐾“) a oblečení (polička „Oblečení“).
// Věci pro mazlíčka: kartička img/cards/<id>.webp v obchodě, po koupi výřez img/petfurn/<id>.webp ve scéně
// mazlíčka na pevném místě (x, y, šířka v souřadnicích scény 300 × 400). Obojek = jiná varianta celé scény
// (img/scenes/pet-dog-blue / pet-cat-green, stejný obrys, hotspoty beze změny). Bouda (home) = jen pes, na mapě.
// Položka: [id, pro koho ("dog" / "cat" / ""), cena, česky, česky 4. pád, en[], es[], esA, esD, místo ve scéně]
const PETSHOP = [
  [
    "dog-bed",
    "dog",
    60,
    "pelíšek",
    "pelíšek",
    ["dog bed", "bed"],
    ["cama para perros", "cama"],
    "una",
    "la",
    [-8, 196, 78],
  ],
  [
    "cat-bed",
    "cat",
    60,
    "košík na spaní",
    "košík na spaní",
    ["cat bed", "bed", "basket"],
    ["cama para gatos", "cama"],
    "una",
    "la",
    [-8, 196, 78],
  ],
  [
    "scratching-post",
    "cat",
    50,
    "škrabadlo",
    "škrabadlo",
    ["scratching post"],
    ["rascador"],
    "un",
    "el",
    [238, 222, 64],
  ],
  [
    "toy-mouse",
    "cat",
    15,
    "myška na hraní",
    "myšku na hraní",
    ["toy mouse", "mouse"],
    ["ratón de juguete", "ratón"],
    "un",
    "el",
    [250, 340, 46],
  ],
  [
    "rope-toy",
    "dog",
    15,
    "přetahovadlo",
    "přetahovadlo",
    ["rope toy", "toy"],
    ["cuerda de juguete", "juguete"],
    "una",
    "la",
    [236, 336, 58],
  ],
  [
    "leash",
    "dog",
    25,
    "vodítko",
    "vodítko",
    ["leash", "lead"],
    ["correa"],
    "una",
    "la",
    [252, 6, 44],
  ],
  [
    "pet-food",
    "",
    20,
    "krmivo",
    "krmivo",
    ["pet food", "food"],
    ["comida para mascotas", "comida"],
    "una",
    "la",
    [0, 276, 40],
  ],
  [
    "home",
    "dog",
    120,
    "psí bouda",
    "psí boudu",
    ["dog house", "kennel", "doghouse"],
    ["caseta", "caseta para perros"],
    "una",
    "la",
    null,
  ],
].map(([id, kind, price, cs, cs4, en, es, esA, esD, at]) => ({
  id,
  kind,
  price,
  cs,
  cs4,
  en,
  es,
  esA,
  esD,
  at,
}));
// Z-167 c obojky: každá barva = položka s kartičkou img/cards/collar-<druh>-<barva>.webp; po koupi se scéna
// vymění za img/scenes/pet-<druh>-<barva>.webp (výchozí červený / růžový = pet-<druh>.webp). C().pet.col = nasazená.
const COLLAR = {
  dog: { def: ["červený obojek", "red collar", "collar rojo"], cols: ["blue", "green", "yellow"] },
  cat: { def: ["růžový obojek", "pink collar", "collar rosa"], cols: ["green", "blue", "purple"] },
};
const COLW = {
  blue: ["modrý obojek", "modrý obojek", "blue collar", "collar azul"],
  green: ["zelený obojek", "zelený obojek", "green collar", "collar verde"],
  yellow: ["žlutý obojek", "žlutý obojek", "yellow collar", "collar amarillo"],
  purple: ["fialový obojek", "fialový obojek", "purple collar", "collar morado"],
  // kočka: zelená varianta je tyrkysová se zvonečkem
  "cat-green": ["tyrkysový obojek", "tyrkysový obojek", "turquoise collar", "collar turquesa"],
};
["cat", "dog"].forEach((k) =>
  COLLAR[k].cols
    .slice()
    .reverse()
    .forEach((col) => {
      const [cs, cs4, en, es] = COLW[`${k}-${col}`] || COLW[col];
      PETSHOP.unshift({
        id: `collar-${col}`,
        kind: k,
        price: 40,
        cs,
        cs4,
        en: [en, "collar"],
        es: [es, "collar"],
        esA: "un",
        esD: "el",
        at: null,
        card: `collar-${k}-${col}`,
        col,
      });
    }),
);
const petShop = (kind) => PETSHOP.filter((x) => !x.kind || x.kind === kind);

// Z-165 c: oblečení – v obchodě jako zboží, po koupi v šatníku (Z-137). Na postavu a na mapu zatím jen
// „Zimní oblečení“ (celá sada snímků, P().outfit; OUTFITS v js/ambient.js), ostatní se oblékne, až budou snímky.
// [id kartičky, cena, česky, 4. pád, en[], es[], esA, esD]
const SHOPCLO = [
  [
    "winter",
    80,
    "zimní oblečení",
    "zimní oblečení",
    ["winter outfit", "winter clothes"],
    ["traje de invierno", "ropa de invierno"],
    "un",
    "el",
  ],
  [
    "sunhat",
    25,
    "slaměný klobouk",
    "slaměný klobouk",
    ["sun hat", "straw hat", "hat"],
    ["sombrero de paja", "sombrero"],
    "un",
    "el",
  ],
  [
    "beanie",
    20,
    "čepice",
    "čepici",
    ["beanie", "winter hat", "hat"],
    ["gorro de invierno", "gorro"],
    "un",
    "el",
  ],
  [
    "cap-red",
    20,
    "červená kšiltovka",
    "červenou kšiltovku",
    ["red cap", "cap"],
    ["gorra roja", "gorra"],
    "una",
    "la",
  ],
  ["cap", 20, "kšiltovka", "kšiltovku", ["cap"], ["gorra"], "una", "la"],
  ["hat", 20, "klobouk", "klobouk", ["hat"], ["sombrero"], "un", "el"], // Z-167 e hat = klobouk, beanie = čepice
  [
    "tshirt-stripes",
    25,
    "pruhované tričko",
    "pruhované tričko",
    ["striped T-shirt", "T-shirt"],
    ["camiseta de rayas", "camiseta"],
    "una",
    "la",
  ],
  ["t-shirt", 20, "tričko", "tričko", ["T-shirt", "tshirt"], ["camiseta"], "una", "la"],
  ["shirt", 30, "košile", "košili", ["shirt"], ["camisa"], "una", "la"],
  [
    "jeans",
    35,
    "džíny",
    "džíny",
    ["pair of jeans", "jeans"],
    ["vaqueros", "jeans", "pantalones vaqueros"],
    "unos",
    "los",
  ],
  [
    "shorts",
    25,
    "kraťasy",
    "kraťasy",
    ["pair of shorts", "shorts"],
    ["pantalones cortos"],
    "unos",
    "los",
  ],
  ["skirt", 30, "sukně", "sukni", ["skirt"], ["falda"], "una", "la"],
  ["dress", 40, "šaty (jedny)", "jedny šaty", ["dress"], ["vestido"], "un", "el"],
  ["jacket", 45, "bunda", "bundu", ["jacket"], ["chaqueta"], "una", "la"],
  ["coat", 50, "kabát", "kabát", ["coat"], ["abrigo"], "un", "el"],
  ["shoes", 35, "boty", "boty", ["pair of shoes", "shoes"], ["zapatos"], "unos", "los"],
  ["glasses", 30, "brýle", "brýle", ["pair of glasses", "glasses"], ["gafas"], "unas", "las"],
].map(([id, price, cs, cs4, en, es, esA, esD]) => ({ id, price, cs, cs4, en, es, esA, esD }));
// zimní oblečení jen tam, kde je sada snímků (dnes kluk)
// Z-167 b: zatím se prodává jen zimní oblečení (ostatní data zůstávají, koupené je dál v šatníku)
const clothesFor = (g) =>
  SHOPCLO.filter(
    (x) =>
      x.id === "winter" &&
      typeof OUTFITS !== "undefined" &&
      (OUTFITS[g === "f" ? "girl" : "boy"] || []).includes("winter"),
  );
