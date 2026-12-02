// Slova kapitoly (Z-86): před prvním levelem kapitoly slova, která kapitola použije.

// ── Z-86 Slova kapitoly: před 1. levelem kapitoly slova, která kapitola ve větách použije ──
function chWords(ch) {
  const Lg = L(),
    lvs = LV.filter((l) => l.ch === ch),
    sents = lvs
      .filter((l) => l.w[0].t === "s")
      .flatMap((l) => l.w)
      .map((it) => String(tx(it, Lg)[0]).toLowerCase())
      .join(" "),
    words = lvs
      .filter((l) => l.w[0].t === "w")
      .flatMap((l) => l.w)
      .filter((it) => {
        const f = String(tx(it, Lg)[0])
          .toLowerCase()
          .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
        return sents.includes(f);
      })
      .map(dItemLV);
  const fw = (CHW[ch] || [])
    .filter((r) => Lg !== "es" || r[1])
    .map((r, i) => ({
      id: `chw${ch}_${i}`,
      w: [Lg === "es" ? r[1] : r[0]],
      cs: r[2],
      say: Lg === "es" ? r[1] : r[0],
      pic: "",
    }));
  const base = (x) =>
    String(x.w[0])
      .toLowerCase()
      .replace(/^(the|a|an|el|la|los|las|un|una) /, "");
  const all = fw.concat(words).filter((x, i, a) => a.findIndex((y) => base(y) === base(x)) === i);
  const extra = lvs
    .filter((l) => l.w[0].t === "w")
    .flatMap((l) => l.w)
    .map(dItemLV)
    .filter((x) => !all.some((y) => base(y) === base(x)));
  return all.concat(extra).slice(0, Math.max(8, Math.min(12, all.length)));
}
const chFirst = (ch) => LV.findIndex((l) => l.ch === ch) + 1;
function needChWords() {
  const c = C();
  if (c.lv > LV.length) return 0;
  const ch = LV[c.lv - 1].ch;
  if (c.lv !== chFirst(ch) || c.part !== "w") return 0;
  c.cw = c.cw || {};
  return c.cw[ch] ? 0 : ch;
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
  const head = `<div class="thead"><button class="ib" id="chBack" aria-label="Mapa">←</button><div class="tt"><b>${bi({ en: `Chapter ${ch}: words`, es: `Capítulo ${ch}: palabras`, cs: `Kapitola ${ch}: slova` })}</b><small>Slova kapitoly · ${items.length} slov, která uslyšíš ve větách</small></div></div>`;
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
  drillCards(root, head + bar(0), items, () =>
    drillRecog(
      root,
      head + bar(1),
      items,
      [],
      () =>
        drillMatch(root, head + bar(2), items, () =>
          drillTwoSide(root, head + bar(3), items, () =>
            drillWrite(root, head + bar(4), items, fin),
          ),
        ),
      { modes: ["a", "b"] },
    ),
  );
}
