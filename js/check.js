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
