// Slova kapitoly (Z-86): před prvním levelem kapitoly slova, která kapitola použije.

// ── Z-86 Slova kapitoly: před 1. levelem kapitoly slova, která kapitola ve větách použije ──
// 5. 12. (Jakub): slova, která učí slovní level kapitoly, už tady nejsou – jinak by se stejná slova učila
// dvakrát po sobě (Slova kapitoly → level 1 „Lidé a věci“). Zůstávají pomocná slova (CHW) a slova,
// která věta kapitoly použije dřív, než je naučí její slovní level.
function chWords(ch) {
  const Lg = L(),
    lvs = LV.filter((l) => l.ch === ch),
    low = (it) => String(tx(it, Lg)[0]).toLowerCase(),
    bare = (s) => s.replace(/^(the|a|an|el|la|los|las|un|una) /, ""),
    early = [];
  lvs.forEach((l, i) => {
    if (l.w[0].t !== "w") return;
    const before = lvs
      .slice(0, i)
      .filter((x) => x.w[0].t === "s")
      .flatMap((x) => x.w)
      .map(low)
      .join(" ");
    if (before) early.push(...l.w.filter((it) => before.includes(bare(low(it)))));
  });
  const fw = (CHW[ch] || [])
    .filter((r) => Lg !== "es" || r[1])
    .map((r, i) => ({
      id: `chw${ch}_${i}`,
      w: [Lg === "es" ? r[1] : r[0]],
      cs: r[2],
      say: Lg === "es" ? r[1] : r[0],
      pic: "",
    }));
  const base = (x) => bare(String(x.w[0]).toLowerCase());
  return fw
    .concat(early.map(dItemLV))
    .filter((x, i, a) => a.findIndex((y) => base(y) === base(x)) === i)
    .slice(0, 12);
}
const chFirst = (ch) => LV.findIndex((l) => l.ch === ch) + 1;
// Z-163 c: kapitola s 1–2 pomocnými slovy (kap. 2 jen „not“) – žádný pětikrokový drill: jen kartička
// a slovo se přimíchá do první lekce kapitoly (jako položka lekce, ne povinná)
const CHW_FEW = 2;
const chwFew = (ch) => {
  const n = chWords(ch).length;
  return n > 0 && n <= CHW_FEW;
};
function chwLessonItems() {
  const c = C(),
    l = LV[c.lv - 1];
  if (!l || c.lv !== chFirst(l.ch) || !chwFew(l.ch)) return [];
  return (CHW[l.ch] || [])
    .filter((r) => L() !== "es" || r[1])
    .map((r, i) => ({
      t: "w",
      id: `chw${l.ch}_${i}`,
      cs: r[2],
      en: [r[0]],
      es: r[1] ? [r[1]] : [],
      pic: "",
      lv: c.lv,
    }));
}
function needChWords() {
  const c = C();
  if (c.lv > LV.length) return 0;
  const ch = LV[c.lv - 1].ch;
  if (c.lv !== chFirst(ch) || c.part !== "w") return 0;
  c.cw = c.cw || {};
  return c.cw[ch] || !chWords(ch).length ? 0 : ch;
}
function chWordsRun(ch) {
  const c = C(),
    items = chWords(ch),
    Lg = L(),
    S5 = [
      ["🃏", "Kartičky"],
      ["👂", "Poznej"],
      ["🔀", "Spoj"],
      ["↔️", "Doplň"],
      ["✏️", "Napiš"],
    ];
  view = "chw";
  const bar = (k) =>
    `<div class="stepbar"><div class="segs">${S5.map((_, i) => `<i class="${i < k ? "ok" : i === k ? "on" : ""}"></i>`).join("")}</div><span><b>${k + 1}/5</b> ${S5[k][0]} ${S5[k][1]}</span></div>`;
  const head = `<div class="thead">${backBtn('id="chBack"', "Mapa")}<div class="tt"><b>${bi({ en: `Chapter ${ch}: words`, es: `Capítulo ${ch}: palabras`, cs: `Kapitola ${ch}: slova` })}</b><small>Slova kapitoly · ${items.length} ${items.length === 1 ? "slovo, které uslyšíš" : items.length < 5 ? "slova, která uslyšíš" : "slov, která uslyšíš"} ve větách</small></div></div>`;
  const root = body();
  root._bind = () => {
    const b = root.querySelector("#chBack");
    if (b)
      b.onclick = () => {
        view = "map";
        render();
      };
  };
  const fin = () => {
    c.cw = c.cw || {};
    c.cw[ch] = 1;
    items.forEach((it) => SR.res(it.cs, it.w, true));
    save();
    view = "map";
    render();
    A.toast("Slova kapitoly ✓ – teď první level!");
    setTimeout(() => startLesson(false), 400);
  };
  // málo slov (1–2 pomocná) → do Poznej a Spoj se přimíchají 2 známá slova z dřívějška, ať je z čeho vybírat
  const older = dOlderLV(chFirst(ch));
  // 5. 12. (Jakub): rozpracovaný krok se ukládá (c.cwStep[ch]), po návratu z mapy se pokračuje od něj
  if (items.length <= CHW_FEW) {
    // Z-163 c: jen kartička, slovo pak potkáš v první lekci kapitoly
    return drillCards(
      root,
      head.replace(
        /<small>Slova kapitoly[^<]*<\/small>/,
        "<small>Nové slovo – potkáš ho hned v 1. lekci</small>",
      ),
      items,
      fin,
    );
  }
  const steps = [
    (nx) => drillCards(root, head + bar(0), items, nx),
    (nx) => drillRecog(root, head + bar(1), items, older, nx, { modes: ["a", "b"] }),
    (nx) => drillMatch(root, head + bar(2), items.length < 3 ? items.concat(older) : items, nx),
    (nx) => drillTwoSide(root, head + bar(3), items, nx),
    (nx) => drillWrite(root, head + bar(4), items, nx),
  ];
  const go = (i) => {
    if (i >= steps.length) {
      if (c.cwStep) delete c.cwStep[ch];
      return fin();
    }
    const cs = c.cwStep || (c.cwStep = {});
    if (cs[ch] !== i) {
      cs[ch] = i;
      save();
    }
    steps[i](() => go(i + 1));
  };
  go(Math.min(+(c.cwStep || {})[ch] || 0, steps.length - 1));
}
