// Z-177 rotace souvisejících slov při krmení a sklizni (banky v content/feedpools.js).
// Slovo přijde jen tehdy, když ho hráč už zná kdekoli ve hře (hotový level budovy, bonus / zásobník, sklizená plodina,
// vlastní zvíře v zoo, nebo je v chytrém opakování) a má kartičku. Přednost: slova k zopakování (due), pak méně viděná;
// stejné slovo nejvýš 1× za jedno krmení a ne dva dny po sobě, pokud je z čeho vybírat.

// index slov celé hry: klíč kartičky → { k, cs, a: odpovědi v aktuálním jazyce, e: emoji, w: kde se učí }
const FPX = {};
function fpIndex() {
  const Lg = L();
  if (FPX[Lg]) return FPX[Lg];
  const X = {},
    low = (s) =>
      String(s || "")
        .split("|")[0]
        .toLowerCase()
        .trim();
  const add = (k, cs, ans, e, w) => {
    k = low(k);
    if (!k || !cs || !ans) return;
    const o =
      X[k] ||
      (X[k] = {
        k,
        cs,
        a: String(ans)
          .split("|")
          .map((x) => x.trim())
          .filter(Boolean),
        e: e || "",
        w: [],
      });
    if (!o.e && e) o.e = e;
    o.w.push(w);
  };
  Object.entries(TOPIC).forEach(([b, Ls]) =>
    Ls.forEach((T, i) => {
      if (T.qa) return;
      const tg =
        typeof T.targets === "function"
          ? T.targets(b === "pet" ? (C().pet ? C().pet.kind : "dog") : (P() && P().g) || "m")
          : T.targets || [];
      tg.forEach((t) => {
        const w = { b, i };
        // 21. 12.: skupina (n > 1) jako základní tvar – karta ukazuje jeden kus
        const g = t.n > 1 && t.one && t.one[Lg],
          cs = g ? t.one.cs : t.cs,
          ans = g ? t.one[Lg] : t[Lg];
        add(t.pk || t.k || t.en, cs, ans, tEmo(t), w);
        if (low(t.en) !== low(t.pk || t.k)) add(t.en, cs, ans, tEmo(t), w);
      });
    }),
  );
  const row = (r, w) => add(r[0], r[2], Lg === "es" ? r[1] : r[0], r[3], w);
  (typeof STARTER !== "undefined" ? STARTER : []).forEach((S) =>
    S.w.forEach((r) => row(r, { st: S.id })),
  );
  BONUSW.forEach((P) => P.w.forEach((r) => row(r, { bonus: P.id })));
  CROPS.forEach((cr) => {
    const ans = [cr[Lg + "1"], cr[Lg]].filter(Boolean).join("|");
    add(cr.id, cr.cs1 || cr.cs, ans, cr.e, { crop: cr.id });
    add(cr.en, cr.cs1 || cr.cs, ans, cr.e, { crop: cr.id }); // 21. 12.: základní tvar první
  });
  ZA.forEach((a) => add(a.en1, a.cs, a[Lg + "1"], a.e, { za: a.id }));
  Object.values(ECO.FARM.ANIM).forEach((A_) =>
    add(A_.p.en, A_.p.cs, A_.p[Lg], A_.p.e, { prod: 1 }),
  );
  return (FPX[Lg] = X);
}
// zná hráč slovo? (místo, kde se učí, je hotové, nebo je slovo v chytrém opakování)
function fpKnown(o) {
  if (!o) return false;
  const c = C(),
    db = SR.db();
  if (o.a.some((x) => db[SR.key(x)])) return true;
  return o.w.some((w) =>
    w.b != null
      ? tDone(w.b, w.i)
      : w.bonus
        ? !!bonusDone()[w.bonus]
        : w.crop
          ? !!(farm2().seen || {})[w.crop]
          : w.za
            ? !!zoo2().own[w.za]
            : w.st
              ? !!(c.st && c.st[w.st])
              : false,
  );
}
// slova z bank (klíče), která smí přijít: známá a s kartičkou
function fpWords(keys) {
  const X = fpIndex(),
    out = [],
    seen = new Set();
  keys.forEach((k) => {
    const o = X[String(k).toLowerCase()];
    if (!o || seen.has(o.k) || !cardSrc(o.k) || !fpKnown(o)) return;
    seen.add(o.k);
    out.push(o);
  });
  return out;
}
// slova včerejšího krmení (ne dva dny po sobě)
function fpDay() {
  const c = C(),
    t = CLOCK.today();
  if (!c.fpDay || c.fpDay.d !== t) {
    c.fpPrev = c.fpDay && c.fpDay.d < t ? c.fpDay.k : c.fpPrev || [];
    c.fpDay = { d: t, k: [] };
  }
  return c.fpDay;
}
// 21. 12. (Jakub): slovo učené ve skupině (ZT n > 1, např. las cebollas / cibule) se mimo level ptá v ZÁKLADNÍM
// tvaru – obrázek ukazuje jeden kus a české „cibule“ množné číslo neprozradí. Mapa: klíč množné odpovědi → jednotné.
const GRPX = {};
function grpIndex() {
  const Lg = L();
  if (GRPX[Lg]) return GRPX[Lg];
  const X = {};
  Object.entries(TOPIC).forEach(([b, Ls]) =>
    Ls.forEach((T) => {
      let tg = [];
      try {
        tg =
          typeof T.targets === "function"
            ? T.targets(b === "pet" ? (C().pet ? C().pet.kind : "dog") : (P() && P().g) || "m")
            : T.targets || [];
      } catch (e) {}
      tg.forEach((t) => {
        const o1 = t.n > 1 && (t.one || t.sg); // Z-205 h: i čísla se zvířaty (ZN: five fish → fish / ryba)
        if (!o1 || !o1[Lg]) return;
        const one = {
          cs: o1.cs,
          a: String(o1[Lg])
            .split("|")
            .map((x) => x.trim())
            .filter(Boolean),
          k: o1.en || t.k,
          csP: t.cs,
        };
        String(t[Lg] || "")
          .split("|")
          .forEach((p) => p.trim() && (X[SR.key(p.trim())] = one));
      });
    }),
  );
  return (GRPX[Lg] = X);
}
// položka s odpovědí v množném čísle skupiny → základní tvar (cs, odpovědi, obrázek jednoho kusu)
function sgItem(w) {
  if (!w || !w.a || w.s) return w;
  const o = grpIndex()[SR.key((Array.isArray(w.a) ? w.a : [w.a])[0] || "")];
  return o ? { ...w, cs: o.cs, a: o.a.slice(), k: o.k, label: o.a[0] } : w;
}
// opakování bez obrázku: když je české slovo stejné v jednotném i množném čísle (cibule, mrkev…), uznat obojí
function sgAlso(cs, answers) {
  const o = grpIndex()[SR.key((answers || [])[0] || "")];
  return o && String(o.cs).toLowerCase() === String(cs || "").toLowerCase()
    ? answers.concat(o.a)
    : answers;
}
// 21. 12. (Jakub): ranní krmení (mazlíček + zoo + farma) – slovo nebo věta se za ráno nemá opakovat
// (aspoň 80 % položek originálních). Klíč = SR.key první odpovědi, platí do konce dne.
function mUsed() {
  const c = C(),
    t = CLOCK.today();
  if (!c.mu || c.mu.d !== t) c.mu = { d: t, k: [] };
  return c.mu;
}
const mKey = (a) => SR.key((Array.isArray(a) ? a : [a])[0] || "");
const mHas = (a) => mUsed().k.includes(mKey(a));
function mMark(items) {
  const m = mUsed();
  (items || []).forEach((w) => {
    const k = w && w.a ? mKey(w.a) : "";
    if (k && !m.k.includes(k)) m.k.push(k);
  });
}
// vyber jedno slovo z bank: due → méně viděná → náhoda; bez slov z `used` (toto krmení) a pokud jde, bez včerejších
function fpPick(keys, used = new Set(), must) {
  const fd = fpDay(), // napřed: při novém dni posune včerejší slova do fpPrev
    db = SR.db(),
    prev = new Set(C().fpPrev || []);
  const ws = fpWords(keys).filter(
    (o) => !used.has(o.k) && !used.has("~" + confWord({ en: o.k })) && (o.k === must || !mHas(o.a)),
  );
  if (!ws.length) return null;
  const sr = (o) => db[SR.key(o.a[0])],
    score = (o) => {
      const it = sr(o);
      return (
        (must && o.k === must ? -100 : 0) +
        (prev.has(o.k) ? 50 : 0) +
        (it && SR.isDue(it) ? 0 : 10) +
        Math.min(9, it ? it.n || 0 : 0) +
        Math.random() * 4
      );
    };
  const o = ws.sort((a, b) => score(a) - score(b))[0];
  used.add(o.k);
  // Z-114 jednoznačný obrázek: z dvojice zaměnitelných slov jen jedno za kolo
  if (confGroup({ en: o.k }) >= 0) used.add("~" + confWord({ en: o.k }));
  if (!fd.k.includes(o.k)) fd.k.push(o.k);
  return { cs: o.cs, a: o.a, k: o.k, e: o.e };
}
// banky pro zvíře farmy / plodinu / zvíře zoo
const fpFarmKeys = (id) => [...(FEEDPOOL[id] || [id]), ...FEEDPOOL.farmAll, ...FEEDPOOL.animalBody];
const fpCropKeys = (id) => [...(FEEDPOOL[id] || [id]), ...FEEDPOOL.fieldAll];
const fpZooGroup = (id) => FP_ZOO.find((g) => FEEDPOOL[g].includes(id)) || null;
const fpZooKeys = (id) => {
  const a = ZA.find((x) => x.id === id),
    g = fpZooGroup(a ? a.en1 : id);
  return [a ? a.en1 : id, ...(g ? FEEDPOOL[g] : []), ...FEEDPOOL.zooAll, ...FEEDPOOL.animalBody];
};
// n otázek: každá z banky náhodného zdroje (zdroje = klíče zvířat / plodin), `must` = slovo, které nesmí chybět
function fpQuestions(srcs, keysOf, n, used = new Set(), must) {
  const out = [];
  if (must) {
    const m = fpPick([must], used, must);
    if (m) out.push(m);
  }
  for (let tries = 0; out.length < n && tries < n * 4 && srcs.length; tries++) {
    const s = srcs[Math.floor(Math.random() * srcs.length)],
      q = fpPick(keysOf(s), used);
    if (q) out.push(q);
  }
  save();
  return shuffle(out);
}
// zvířata farmy, která hráč zná (klíče bank)
const fpFarmSrc = () => FP_FARM.filter((k) => fpKnown(fpIndex()[k]));
