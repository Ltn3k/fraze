// Zoo: kresba výběhů, zvířata, karty zvířat (řádky karty), stav zoo.

// Z-202: krok Uč se u slov ve skupině ukazuje 1 kus (základní tvar) – topicGame to zapne jen při kreslení scény
let ZSV_ONE = false;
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
        const n = (ZSV_ONE && t.one ? 1 : t.n) || 1,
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
        const src = cardSrc((t.sg && t.sg.en) || t.k) || (t.wo ? null : cardSrc(emoCard(t.emo))),
          s = n === 1 ? 62 : n > 4 ? 26 : n > 2 ? 30 : 36;
        // Z-186 g, h: bez kartičky a s matoucím emoji → české slovo na štítku
        if (!src && t.wo) {
          const w = Math.max(56, String(t.cs).length * 8 + 16);
          return `<g><rect x="${t.ax - w / 2}" y="${t.ay - 42}" width="${w}" height="40" rx="10" class="wotile" stroke="rgba(0,0,0,.18)"/><text class="wotxt" x="${t.ax}" y="${t.ay - 22}" font-size="15" font-weight="800" text-anchor="middle" dominant-baseline="central">${esc(t.cs.split(" (")[0])}</text></g>`;
        }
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
  ROW_CH: [1, 3, 5, 6, 7, 9, 11], // Z-158 kap. 4+ posunuté o jednu
};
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
          : ["has four legs.", "tiene cuatro patas.", "má čtyři nohy.", "four", "cuatro", "čtyři"];
  const sl =
    a.sleep === "day" ? ["in the day", "de día", "ve dne"] : ["at night", "por la noche", "v noci"];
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
    z = c.zoo2 || (c.zoo2 = { own: {}, cards: {}, seen: {}, t: CLOCK.now(), cv: 3 });
  for (const k of ["own", "cards", "seen"]) if (!isObj(z[k])) z[k] = {};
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
const owned = () => ZA.filter((a) => zoo2().own[a.id] && zArrived(a.id)); // Z-132 objednané zvíře přijede zítra
const onWay = () => ZA.filter((a) => zoo2().own[a.id] && !zArrived(a.id));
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
// 13. 12. (Jakub): zvířata v zoo mají hlad jen do ranního krmení (🍖 opakování slov), jídlo z farmy nepotřebují
function zooHungry() {
  return owned().length > 0 && typeof bfDone === "function" && !bfDone("zoo");
}
function zooVisitorsH() {
  const hun = zooHungry(),
    b = zoo2().bought || {},
    now = CLOCK.now();
  return (
    owned().reduce(
      (s, a) =>
        s +
        ECO.ZOO.SIZE[a.sz].vis *
          (hun && now - (b[a.id] || 0) > ECO.DAY ? ECO.ZOO.HUNGRY : 1) *
          (cardDone(a) ? 1 + ECO.ZOO.CARD_BONUS : 1) *
          ((zoo2().baby || {}).id === a.id && zoo2().baby.d === CLOCK.today() ? 1.5 : 1), // Z-197 b mládě
      0,
    ) * upgZooMult()
  ); // Z-182 b větší výběhy, kavárna u zoo
}
const zooFood4h = () => owned().reduce((s, a) => s + ECO.ZOO.SIZE[a.sz].food, 0);
