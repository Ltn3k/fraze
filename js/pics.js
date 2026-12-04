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
        tg.forEach((t) => put(t.cs, t.en, t.emo));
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
  if (col) return { color: COLOR_HEX[col], key: col };
  let en = String(w.en || w.k || "")
    .split("|")[0]
    .toLowerCase()
    .trim()
    .replace(/^(the|a|an) /, "");
  if (!en) {
    const m = enOf(w.cs);
    en = m ? m.en.toLowerCase() : "";
  }
  if (!en || ABSTRACT.test(en) || (NUMWORD.test(en) && !/^one /.test(en))) return null;
  en = en.replace(/^one /, "");
  const src = cardSrc(en);
  if (src) return { src, key: en };
  // emoji jen u konkrétních věcí ze zoo, farmy a témat budov (zvíře, plodina, předmět), nikdy u slov z gramatiky
  // (to → 📦, my → 👥, kdy → 🕐 matou). Jinak bez obrázku = jen slovo. (5. 12., Jakub)
  return CONCRETE().has(en) && !TIMEWORD.test(en) && (w.emo || w.e) ? { e: w.emo || w.e, key: en } : null;
}
// dny, měsíce, roční období a časy: emoji (🗓️ 🕐 🌸) jsou nejednoznačné → jen slovo
const TIMEWORD =
  /o'clock|half past|quarter|^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|autumn|fall|winter)$/;
let CONC = null;
function CONCRETE() {
  if (CONC) return CONC;
  CONC = new Set();
  const put = (x) => x && CONC.add(String(x).split("|")[0].toLowerCase().replace(/^(the|a|an) /, "").trim());
  ZA.forEach((a) => put(a.en1));
  CROPS.forEach((c) => (put(c.en1), put(c.en)));
  Object.entries(ECO.FARM.ANIM).forEach(([k, a]) => (put(k), put(a.p && a.p.en)));
  Object.values(TOPIC).forEach((arr) =>
    (arr || []).forEach((T) => (typeof T.targets === "function" ? [] : T.targets || []).forEach((t) => put(t.en))),
  );
  [...CONC].forEach((k) => ABSTRACT.test(k) && CONC.delete(k));
  return CONC;
}
const swatch = (hex, cls = "") => `<span class="cswatch ${cls}" style="--c:${hex}"></span>`;
const picHTML = (pc, cls = "") =>
  !pc
    ? ""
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
