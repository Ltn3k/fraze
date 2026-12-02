// Rozhraní pro testy (window.CityDebug) a pro index.html (window.City).

window.CityDebug = {
  TS: () => TS && { ans: TS.qs[TS.i] && tx(TS.qs[TS.i].it, L()) },
  amb: () => ambSpawn(),
  CHW,
  chWords: (ch) => chWords(ch),
  STARTER: () => STARTER,
  gram: () =>
    LV.filter((l) => l.tip).map((l) => {
      const g = gData(l);
      if (!g) return { k: gKey(l), missing: 1 };
      const ex = gExamples(l, g),
        terms = g.hl,
        reT = (t) =>
          new RegExp(`(?<![\\p{L}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u");
      return {
        k: gKey(l),
        ex: ex.length,
        choose: ex.filter((x) => terms.some((t) => reT(t).test(x.t))).length,
      };
    }),
  go: (v) => {
    view = v;
    render();
  },
  emoCard,
  cardSrc,
  gWords,
  gAvail,
  gStart,
  gm: () => GM,
  FA,
  levelPlurals,
  px: () => PX,
  SR,
  pexPool,
  daily: () => daily(),
  ZA,
  cardRows,
  LV,
  CHS,
  TOPIC,
  SHOPB,
  TGATE,
  SGATE,
  CHEND,
  state: () => C(),
  todo: () => bTodo(),
  pick: () => {
    const p = pendingPick();
    return p ? p.id : null;
  },
  test: () => testPending(),
  pending: () => pending(),
  view: () => view,
};
// štítky (.frame) u okraje scény posune dovnitř, aby nepřetékaly vodorovně (telefon na výšku)
{
  let q = 0;
  const clamp = () => {
    q = 0;
    document.querySelectorAll("#cityBody .scene").forEach((sc) => {
      const P = sc.getBoundingClientRect();
      sc.querySelectorAll(".frame").forEach((f) => {
        f.style.marginLeft = "";
        const r = f.getBoundingClientRect();
        if (r.right > P.right - 2) f.style.marginLeft = P.right - 2 - r.right + "px";
        else if (r.left < P.left + 2) f.style.marginLeft = P.left + 2 - r.left + "px";
      });
    });
  };
  const mo = new MutationObserver(() => {
    if (!q) q = requestAnimationFrame(clamp);
  });
  addEventListener("load", () => {
    const cb = document.getElementById("cityBody");
    if (cb) mo.observe(cb, { childList: true, subtree: true });
  });
  addEventListener("resize", () => {
    if (!q) q = requestAnimationFrame(clamp);
  });
}
window.City = {
  switchLang: (l) => switchLang(l),
  render: () => {
    if (view === "lesson" && LS && LS.lang !== L()) {
      clearTimeout(nextT);
      view = "map";
      LS = null;
    }
    render();
  },
};
