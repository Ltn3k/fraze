// Klikací oblasti na obrázcích (Z-70): tvary, zásah, zvýraznění.

const akey = (k) => AKEY[k] || k;
const shPts = (s) => {
  const P = [];
  for (let i = 0; i < s[1].length; i += 2) P.push([s[1][i] * 300, s[1][i + 1] * 400]);
  return P;
};
const shEx = (s) => (s[0] === "e" ? s[5] : s[2]) || [];
function inShape(s, x, y, t = 0) {
  if (s[0] === "e") {
    const cx = s[1] * 300,
      cy = s[2] * 400,
      rx = s[3] * 300 + t,
      ry = s[4] * 400 + t;
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  }
  const P = shPts(s);
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i],
      [xj, yj] = P[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  if (ins || !t) return ins;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j],
      [bx, by] = P[i],
      dx = bx - ax,
      dy = by - ay,
      l = dx * dx + dy * dy || 1,
      u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
    if (Math.hypot(ax + u * dx - x, ay + u * dy - y) <= t) return true;
  }
  return false;
}
const shSize = (s) => {
  if (s[0] === "e") return Math.PI * s[3] * 300 * s[4] * 400;
  const P = shPts(s);
  let a = 0;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]);
  return Math.abs(a / 2);
};
// zásah do hledané části: true/false, null = obrázek ani část nemají oblasti (pak platí starý bod)
function areaHit(img, k, x, y, t) {
  const A_ = AREAS[img],
    L_ = A_ && A_[akey(k)];
  if (!L_) return null;
  return L_.some(
    (s) =>
      inShape(s, x, y, t) &&
      !shEx(s).some((k2) => (A_[k2] || []).some((s2) => inShape(s2, x, y, 0))),
  );
}
// co je na místě klepnutí (nejmenší oblast, která bod obsahuje); keys = jen tyto části
function areaAt(img, x, y, t, keys) {
  const A_ = AREAS[img];
  if (!A_) return null;
  let best = null,
    bs = 1e12;
  Object.entries(A_).forEach(([k, L_]) => {
    if (keys && !keys.includes(k)) return;
    L_.forEach((s, i) => {
      if (!inShape(s, x, y, t)) return;
      const z = shSize(s);
      if (z < bs) {
        bs = z;
        best = { k, s, i };
      }
    });
  });
  return best;
}
const shCenter = (s) => {
  if (s[0] === "e") return [s[1] * 300, s[2] * 400];
  const P = shPts(s);
  return [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
};
const shSVG = (s, cls) =>
  s[0] === "e"
    ? `<ellipse class="${cls}" cx="${s[1] * 300}" cy="${s[2] * 400}" rx="${s[3] * 300}" ry="${s[4] * 400}"/>`
    : `<polygon class="${cls}" points="${shPts(s)
        .map((p) => p.join(","))
        .join(" ")}"/>`;
// zvýrazní všechny oblasti hledané části (po chybě) nebo všechny oblasti obrázku (dev přepínač)
function areaMark(sv, img, k, cls = "aok") {
  sv.querySelectorAll(".amk").forEach((n) => n.remove());
  const A_ = AREAS[img],
    L_ = A_ && A_[akey(k)];
  if (!L_) return false;
  sv.insertAdjacentHTML("beforeend", `<g class="amk">${L_.map((s) => shSVG(s, cls)).join("")}</g>`);
  return true;
}
const svTol = (sv) => {
  const m = sv.getScreenCTM();
  return 9 / ((m && m.a) || 1);
};
