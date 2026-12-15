// Obrázky slov: slovo → img/cards (cardSrc), emoji → slovo, jednoznačný obrázek (picFor), barvy.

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
    EMOC = Object.assign({}, EMOJI_CARD);
    ZA.forEach((a) => {
      EMOC[a.e] = EMOC[a.e] || a.en1;
    });
    CROPS.forEach((c) => {
      EMOC[c.e] = EMOC[c.e] || c.en1;
    });
  }
  return EMOC[e] || null;
};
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
        tg.forEach((t) => put(t.cs, t.en, tEmo(t)));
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
const colorOf = (cs) => {
  const s = String(cs || "")
    .toLowerCase()
    .trim();
  if (/\s/.test(s)) return null;
  const m = CS_COLOR.find(([r]) => r.test(s));
  return m ? m[1] : null;
};
// slovo {cs,en,emo,k} → {color}|{src}|{e}|null
function picFor(w) {
  if (!w) return null;
  const col = colorOf(w.cs);
  // 7. 12. (Jakub): barvy jako namalovaná skvrna barvy (img/cards/color-<barva>.webp), jinak puntík
  if (col)
    return cardSrc("color-" + col)
      ? { src: cardSrc("color-" + col), key: col }
      : { color: COLOR_HEX[col], key: col };
  let en = String(w.en || w.k || "")
    .split("|")[0]
    .toLowerCase()
    .trim()
    .replace(/^(the|a|an) /, "");
  if (!en) {
    const m = enOf(w.cs);
    en = m ? m.en.toLowerCase() : "";
  }
  // 7. 12. (Jakub): čísla jako kartička s číslicí, časy jako ciferník – vykresleno v kódu, vždy přesné
  const ck = clockOf(en);
  if (ck) return { clock: ck, key: en };
  if (NUMV[en] != null) return { num: NUMV[en], key: en };
  if (!en || ABSTRACT.test(en) || (NUMWORD.test(en) && !/^one /.test(en))) return null;
  en = en.replace(/^one /, "");
  const src = cardSrc(en);
  if (src) return { src, key: en };
  // emoji jen u konkrétních věcí ze zoo, farmy a témat budov (zvíře, plodina, předmět), nikdy u slov z gramatiky
  // (to → 📦, my → 👥, kdy → 🕐 matou). Jinak bez obrázku = jen slovo. (5. 12., Jakub)
  return CONCRETE().has(en) && !TIMEWORD.test(en) && (w.emo || w.e)
    ? { e: w.emo || w.e, key: en }
    : null;
}
// dny, měsíce, roční období a časy: emoji (🗓️ 🕐 🌸) jsou nejednoznačné → jen slovo
const TIMEWORD =
  /o'clock|half past|quarter|^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|autumn|fall|winter)$/;
let CONC = null;
function CONCRETE() {
  if (CONC) return CONC;
  CONC = new Set();
  const put = (x) =>
    x &&
    CONC.add(
      String(x)
        .split("|")[0]
        .toLowerCase()
        .replace(/^(the|a|an) /, "")
        .trim(),
    );
  ZA.forEach((a) => put(a.en1));
  CROPS.forEach((c) => (put(c.en1), put(c.en)));
  Object.entries(ECO.FARM.ANIM).forEach(([k, a]) => (put(k), put(a.p && a.p.en)));
  Object.values(TOPIC).forEach((arr) =>
    (arr || []).forEach((T) =>
      (typeof T.targets === "function" ? [] : T.targets || []).forEach((t) => put(t.en)),
    ),
  );
  [...CONC].forEach((k) => ABSTRACT.test(k) && CONC.delete(k));
  return CONC;
}
const NUMV = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  "a hundred": 100,
  "one hundred": 100,
};
function clockOf(en) {
  const m = String(en).match(/^(\w+) o'clock$/) || String(en).match(/^half past (\w+)$/);
  if (!m || NUMV[m[1]] == null || NUMV[m[1]] > 12) return null;
  return [NUMV[m[1]], /^half/.test(en) ? 30 : 0];
}
const clockSVG = ([h, m]) => {
  const a = ((h % 12) + m / 60) * 30 * (Math.PI / 180),
    b = m * 6 * (Math.PI / 180),
    tk = [...Array(12)]
      .map((_, i) => {
        const t = (i * 30 * Math.PI) / 180;
        return `<line x1="${50 + 36 * Math.sin(t)}" y1="${50 - 36 * Math.cos(t)}" x2="${50 + 41 * Math.sin(t)}" y2="${50 - 41 * Math.cos(t)}" class="ckt" stroke-width="${i % 3 ? 2 : 4}" stroke-linecap="round"/>`;
      })
      .join("");
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="ckf" stroke-width="5"/>${tk}<line x1="50" y1="50" x2="${50 + 22 * Math.sin(a)}" y2="${50 - 22 * Math.cos(a)}" class="ckh" stroke-width="6" stroke-linecap="round"/><line x1="50" y1="50" x2="${50 + 33 * Math.sin(b)}" y2="${50 - 33 * Math.cos(b)}" class="ckm" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" class="ckc"/></svg>`;
};
// 7. 12. (Jakub): pár zvířat s jemnou animací (mrknutí, ocas) – img/anim/<en>.webp, jen na velkých kartičkách
// 12. 12. (Jakub): animace i pro všechna zvířata zoo a farmy (img/anim/<card>.webp, 8 snímků)
const ANIM = new Set(
  "dog cat fox bear lion elephant monkey giraffe zebra wolf deer gorilla tiger penguin seal polar-bear rhino kangaroo hippo crocodile flamingo camel snake tortoise parrot owl eagle cow sheep hen".split(
    " ",
  ),
);
const animize = (html) =>
  String(html || "").replace(/img\/cards\/([a-z-]+)\.webp/g, (m, k) =>
    ANIM.has(k) ? `img/anim/${k}.webp` : m,
  );
const swatch = (hex, cls = "") => `<span class="cswatch ${cls}" style="--c:${hex}"></span>`;
const picHTML = (pc, cls = "") =>
  !pc
    ? ""
    : pc.num != null
      ? `<span class="cnum ${cls}"><b>${pc.num}</b></span>`
      : pc.clock
        ? `<span class="cclock ${cls}">${clockSVG(pc.clock)}</span>`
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

// ── Z-114 zaměnitelné obrázky (CONFUSE v content/images.js) ──
// klíč slova: obrázek, jinak anglické slovo bez členu, přes CALIAS (mum → mother)
function confWord(x) {
  if (x == null) return "";
  if (typeof x === "object")
    x =
      (x.pic && x.pic.key) ||
      (Array.isArray(x.w) ? x.w[0] : x.w) ||
      (Array.isArray(x.a) ? x.a[0] : x.a) ||
      (Array.isArray(x.en) ? x.en[0] : x.en) ||
      x.k ||
      x.key ||
      "";
  if (Array.isArray(x)) x = x[0];
  let k = String(x)
    .split("|")[0]
    .toLowerCase()
    .replace(/[.!?]/g, "")
    .replace(/^(the|a|an|my|your) /, "")
    .trim();
  return CALIAS[k] || k;
}
let CONFG = null;
function confGroup(x) {
  if (!CONFG) {
    CONFG = {};
    CONFUSE.forEach((g, i) =>
      g.forEach((w) => {
        CONFG[w] = i;
        CONFG[CALIAS[w] || w] = i;
      }),
    );
  }
  const g = CONFG[confWord(x)];
  return g === undefined ? -1 : g;
}
// dvě různá slova, která se dají splést podle obrázku
const confuses = (a, b) => {
  const g = confGroup(a);
  return g >= 0 && g === confGroup(b) && confWord(a) !== confWord(b);
};
// nechá z každé skupiny jen první slovo (pořadí zůstává)
function noConf(list) {
  const seen = {};
  return list.filter((x) => {
    const g = confGroup(x),
      w = confWord(x);
    if (g < 0) return true;
    if (seen[g] !== undefined && seen[g] !== w) return false;
    seen[g] = w;
    return true;
  });
}
// Z-114 b: lekce s rodinou nebere k opakování lidi a naopak
const PEOPLE_SET = new Set(PEOPLE_WORDS),
  FAMILY_SET = new Set(FAMILY_WORDS.map((w) => CALIAS[w] || w));
function peopleFamilyApart(list) {
  const kind = (x) => {
    const w = confWord(x);
    return PEOPLE_SET.has(w) ? "p" : FAMILY_SET.has(w) ? "f" : "";
  };
  let first = "";
  return list.filter((x) => {
    const k = kind(x);
    if (!k) return true;
    if (!first) first = k;
    return k === first;
  });
}
