// Levely hlavní budovy a obchodu z osnovy (curriculum.js, content/): seznam LV, kapitoly CHS, položky podle id (BYID).

OLD.forEach((lv, i) => {
  lv.w.forEach((it) => {
    it.lv = 999;
  });
  lv.s.forEach((it, k) => {
    it.lv = 999;
    it.id = `l${i + 1}s${k}`;
  });
});
// ── hlavní budova: kapitoly A1 z curriculum.js ──
// Z-205 h: na konci věty se nestahuje („Yes, I am.“ – ne „Yes, I'm.“)
const CON = [
  [/\bI am\b(?![.!?])/g, "I'm"],
  [/\bYou are\b(?![.!?])/g, "You're"],
  [/\byou are\b(?![.!?])/g, "you're"],
  [/\bHe is\b(?![.!?])/g, "He's"],
  [/\bShe is\b(?![.!?])/g, "She's"],
  [/\bIt is\b(?![.!?])/g, "It's"],
  [/\bit is\b(?![.!?])/g, "it's"],
  [/\bWe are\b(?![.!?])/g, "We're"],
  [/\bThere is\b(?![.!?])/g, "There's"],
  [/\bthere is\b(?![.!?])/g, "there's"],
  [/\bWhat is\b/g, "What's"],
  [/\bWhere is\b/g, "Where's"],
  [/\bWho is\b/g, "Who's"],
  [/\bis not\b/g, "isn't"],
  [/\bdo not\b/g, "don't"],
  [/\bdoes not\b/g, "doesn't"],
  [/\bcannot\b/g, "can't"],
];
const UNCON = [
  [/\bdon't\b/g, "do not"],
  [/\bcan't\b/g, "cannot"],
  [/\bisn't\b/g, "is not"],
];
const expEN = (list) => [
  ...new Set(
    list.flatMap((x) => [
      x,
      CON.reduce((a, [r, b]) => a.replace(r, b), x),
      UNCON.reduce((a, [r, b]) => a.replace(r, b), x),
    ]),
  ),
];
const LV = [],
  CHS = window.A1.map((ch, ci) => ({ t: { en: ch.t[0], es: ch.t[1], cs: ch.t[2] }, n: ci + 1 }));
window.A1.forEach((ch, ci) =>
  ch.lv.forEach((l, li) => {
    const n = LV.length + 1,
      isS = !!l.tip && l.id !== "art",
      ty = l.id === "art" ? "p" : isS ? "s" : "w";
    LV.push({
      t: { en: l.t[0], es: l.t[1], cs: l.t[2] },
      ch: ci + 1,
      li: li + 1,
      tip: l.tip,
      story: li === 0 ? { en: ch.story[0], es: ch.story[1], cs: ch.story[2] } : null,
      w: l.it.map((r, k) => ({
        t: ty,
        id: `a${ci + 1}_${l.id || li + 1}_${k}`,
        cs: r[0],
        en: expEN(r[1].split("|")),
        es: r[2].split("|"),
        pic: r[3] || "",
        lv: n,
        n: r[4] || null,
      })),
      s: [],
    });
  }),
);
// Z-158 věty se jménem hráče („My name is {name}.“): šablona se doplní aktuálním jménem při každém překreslení
const NAMED = LV.flatMap((l) => l.w).filter((it) =>
  /\{name\}/.test(it.cs + it.en.join() + it.es.join()),
);
NAMED.forEach((it) => (it._t = { cs: it.cs, en: it.en.slice(), es: it.es.slice() }));
function lvNames() {
  let n = "";
  try {
    n = (P() && P().name) || "";
  } catch (e) {}
  n = String(n).trim() || "Anna";
  const f = (s) => s.replace(/\{name\}/g, n);
  NAMED.forEach((it) => {
    it.cs = f(it._t.cs);
    it.en = it._t.en.map(f);
    it.es = it._t.es.map(f);
  });
}
lvNames();
const ALL = LV.flatMap((l) => l.w),
  BYID = Object.fromEntries(ALL.concat(OLD.flatMap((l) => l.w.concat(l.s))).map((i) => [i.id, i]));
const NCH = CHS.length,
  CHEND = [];
LV.forEach((l, i) => {
  CHEND[l.ch - 1] = i + 1;
});
const chSize = (ch) => LV.filter((l) => l.ch === ch).length;
// kapitola, jejíž test čeká (všechny 4 levely hotové, test ještě ne)
const testPending = () => {
  const c = C(),
    done = Math.min(c.lv - 1, LV.length),
    k = CHEND.filter((e) => e <= done).length;
  return k > (c.ch || 0) ? (c.ch || 0) + 1 : 0;
};
SHOPB.forEach((l, i) => {
  if (!l.w) return;
  const isS = !!l.tip;
  l.w = l.w.map((r, k) => ({
    t: isS ? "s" : "w",
    id: `sh${i + 1}_${k}`,
    cs: r[0],
    en: expEN(r[1].split("|")),
    es: r[2].split("|"),
    pic: r[3],
    lv: "sh" + (i + 1),
  }));
});
SHOPB.forEach((l) =>
  (l.w || []).forEach((i) => {
    BYID[i.id] = i;
  }),
);
