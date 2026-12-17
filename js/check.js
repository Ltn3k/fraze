// Kontrola odpovědí: velká/malá písmena, diakritika, stažené tvary, varianty.

// 17. 12. (Jakub): rovnocenná slova – máma = mum / mom / mother, táta = dad / father, babička = grandma / grandmother…
// a americký / britský pravopis. Převádí se odpověď hráče i očekávaná odpověď na jeden tvar, takže platí všude.
const SYNW = {
  en: [
    [/\b(mom|mother|mommy|mummy)(s?)\b/g, "mum$2"],
    [/\b(father|daddy)(s?)\b/g, "dad$2"],
    [/\b(grandmother|granny|grandmom|grandmum)(s?)\b/g, "grandma$2"],
    [/\b(grandfather|granddad|grandad)(s?)\b/g, "grandpa$2"],
    [/\bcolor(s?)\b/g, "colour$1"],
    [/\bgray\b/g, "grey"],
    [/\bfavorite\b/g, "favourite"],
  ],
  es: [
    // 17. 12. (Jakub): banán = el plátano (Španělsko) i la banana (Lat. Amerika) – rod se mění se členem
    [/\bla banana\b/g, "el plátano"],
    [/\buna banana\b/g, "un plátano"],
    [/\blas bananas\b/g, "los plátanos"],
    [/\bunas bananas\b/g, "unos plátanos"],
    [/\bbanana(s?)\b/g, "plátano$1"],
    [/\bplatano(s?)\b/g, "plátano$1"],
    [/\bmadre(s?)\b/g, "mamá$1"],
    [/\bmama(s?)\b/g, "mamá$1"],
    [/\bpadre(s?)\b/g, "papá$1"],
    [/\bpapa(s?)\b/g, "papá$1"],
  ],
};
const synw = (t) => (SYNW[L()] || []).reduce((x, [r, b]) => x.replace(r, b), t);

// ── kontrola ──
function check(raw, answers, strip, needQ) {
  const n = (s) => {
    let t = norm(s).t;
    if (strip) t = t.replace(ART[L()], "");
    return synw(t);
  };
  const i = n(raw);
  if (!i) return { s: "empty" };
  // 17. 12. (Jakub): stažený tvar na konci věty je gramaticky špatně („Yes, I'm.“, „Yes, it's.“) – neuznat,
  // i když po rozepsání vyjde stejně jako „Yes, I am.“
  if (L() === "en" && /\b(i'm|i’m|it's|it’s|he's|he’s|she's|she’s|we're|we’re|you're|you’re|they're|they’re)\s*[.!?]*\s*$/i.test(String(raw).trim()))
    return { s: "bad" };
  let best = null;
  const iq = norm(raw).q;
  for (const a of answers) {
    const t = n(a),
      nq = needQ && norm(a).q && !iq;
    if (i === t) {
      if (nq) {
        best = best || { s: "noq", a };
        continue;
      }
      return { s: "ok", a };
    }
    if (noAcc(i) === noAcc(t)) {
      if (nq) {
        best = best || { s: "noq", a };
        continue;
      }
      best = { s: "accent", a };
    }
  }
  return best || { s: "bad" };
}
const revHTML = (arr) =>
  arr
    .slice(0, 3)
    .map((v) => `<span>${esc(v)}</span>`)
    .join("");

// 5. 12. (Jakub): správná odpověď se potvrdí sama hned při psaní – bez OK nebo Enteru, všude ve hře.
// isOk(text) → true, když je odpověď přesně správně; go() = totéž, co by udělalo tlačítko OK.
// (Chyba diakritiky se dál potvrzuje tlačítkem, ať hráč stihne dopsat čárku.)
function autoOk(inp, isOk, go) {
  let fired = false;
  inp.addEventListener("input", () => {
    if (fired || inp.readOnly) return;
    if (inp.tagName === "TEXTAREA") inp.value = inp.value.replace(/\s*\n\s*/g, " ");
    if (!isOk(inp.value)) return;
    fired = true;
    go();
  });
}
