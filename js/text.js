// Úprava textu (společné pro trenér v index.html i hru v js/): escapování HTML, bez diakritiky,
// normalizace odpovědi pro kontrolu (velká písmena, stažené tvary, interpunkce). Načítá se před skriptem v index.html.

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const noAcc = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
// Z-63 stažené tvary = plné tvary (they're = they are, aren't = are not, he's not = he isn't = he is not)
const UNCONTRACT = [
  [/\b(\w+)'s got\b/g, "$1 has got"],
  [/\bwon't\b/g, "will not"],
  [/\bcan't\b/g, "cannot"],
  [/\bcan not\b/g, "cannot"],
  [/\b(\w+)n't\b/g, "$1 not"],
  [/\bi'm\b/g, "i am"],
  [/\b(you|we|they)'re\b/g, "$1 are"],
  [/\b(he|she|it|that|there|what|where|who|here|how)'s\b/g, "$1 is"],
  [/\b(i|you|we|they)'ve\b/g, "$1 have"],
  [/\b(i|you|he|she|we|they)'d like\b/g, "$1 would like"],
  [/\b(i|you|he|she|it|we|they)'ll\b/g, "$1 will"],
];
function norm(s) {
  s = (s || "").normalize("NFC").trim();
  {
    let l = s.toLowerCase().replace(/[’‘`´]/g, "'");
    if (/'/.test(l)) {
      UNCONTRACT.forEach(([r, b]) => {
        l = l.replace(r, b);
      });
      s = l;
    }
  }
  const q = /[?？]/.test(s);
  const t = s
    .toLowerCase()
    .replace(/['’‘`´"“”„«»\-‐–—]/g, "")
    .replace(/[?？¿¡.,!;:…]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\bcan not\b/g, "cannot") // 13. 12.: „can not“ i bez apostrofu v odpovědi
    .replace(/\bgrey\b/g, "gray") // 8. 12.: americký pravopis, britské grey se uznává
    .trim();
  return { t, q };
}
