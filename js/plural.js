// Množné číslo (Z-45): anglické a španělské tvary, české tvary, dvojice jednotné ↔ množné pro level.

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
// Z-123 číslovky a barvy nejsou podstatná jména: do „Jeden → víc“ nepatří (tres ≠ tre+s, naranja = barva)
const PL_NOUN_NO = () =>
  PLNN ||
  (PLNN = new Set(
    [
      ...Object.values(NUMW).flat(),
      ...[
        "seven",
        "eight",
        "nine",
        "ten",
        "siete",
        "ocho",
        "nueve",
        "diez",
        "many",
        "muchos",
        "muchas",
      ],
      ...Object.values(WD)
        .filter((w) => /á$|ý$/.test(w[0]) || /^(jeden|dva|tři|čtyři|pět)$/.test(w[0]))
        .flatMap((w) => [w[1], w[2]]),
      "negra",
      "blanca",
      "roja",
      "amarilla",
      "morada",
      "yellow",
      "amarillo",
      "purple",
      "morado",
      "grey",
      "gray",
      "gris",
    ]
      .filter(Boolean)
      .flatMap((w) => [w, enPl(w), esPl(w)]),
  ));
let PLNN = null;
// Z-123 rámeček „Jeden → víc“ až po levelu, kde se množné číslo učí (kap. 3 „Jeden a víc“)
const plTaught = () => {
  const i = LV.findIndex((l) => l.t.en === "One and many");
  return i >= 0 && C().lv > i + 1;
};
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
    if (!pl || !sg || /\s/.test(sg) || PL_STOP.has(sg) || PL_STOP.has(pl) || sg.length < 3) return;
    if (PL_NOUN_NO().has(sg) || PL_NOUN_NO().has(pl)) return;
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
      if (!e || PL_NOUN_NO().has(x)) return;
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
