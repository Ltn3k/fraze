// Kontrola odpovědí: velká/malá písmena, diakritika, stažené tvary, varianty.

// ── kontrola ──
function check(raw, answers, strip, needQ) {
  const n = (s) => {
    let t = norm(s).t;
    if (strip) t = t.replace(ART[L()], "");
    return t;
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
