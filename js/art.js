// Kresby ve hře (SVG): postava, mazlíček, budovy na mapě, stromy, dekorace; obrázky z img/map.

// Z-49 malované obrázky na mapě (img/map, průhledné, 512×512): w = šířka v jednotkách mapy, kotva = střed spodního okraje
const MAPV = window.VER,
  MAPIMG = new Set(["zoo", "market", "farm", "shop", "cafe", "school", "doctor"]);
// 6. 12. noční verze budov (img/map/noc/<id>.webp) – rozsvícená okna
const NIGHTB = new Set(["zoo", "market", "farm", "shop", "cafe", "school", "doctor"]);
const mimg = (n, w, dy = 0) =>
  `<image href="img/map/${typeof NIGHT === "function" && NIGHT() && NIGHTB.has(n) ? "noc/" : ""}${n}.webp?v=${MAPV}" x="${-w / 2}" y="${-w * 0.78 + dy}" width="${w}" height="${w}"/>`;
// HTML obrázek kartičky, nebo emoji, když obrázek není
const cpic = (en, emo, cls = "") => {
  const s = cardSrc(en);
  return s
    ? `<img class="cimg ${cls}" src="${s}" alt="${esc(String(en).split("|")[0])}" loading="lazy" decoding="async">`
    : `<span class="cemo ${cls}">${emo || "❓"}</span>`;
};
// SVG obrázek se středem v (x,y) a velikostí s, nebo emoji
const cpicS = (en, emo, x, y, s) => {
  const src = cardSrc(en);
  return src
    ? `<g><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.18}" fill="#FFF8EC"/><image href="${src}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" clip-path="inset(0 round ${s * 0.18}px)" preserveAspectRatio="xMidYMid slice"/></g>`
    : `<text x="${x}" y="${y + s * 0.35}" font-size="${s * 0.9}" text-anchor="middle">${emo}</text>`;
};
// ── grafika ──
function AV(g, look) {
  look = look || P().look || {};
  const shirt = look.shirt || (g === "f" ? "#e86f9a" : "#4a7bd6"),
    hair = look.hair || "#6b4226",
    skin = "#f3c9a0";
  return `<ellipse cx="50" cy="132" rx="26" ry="6" fill="rgba(0,0,0,.15)"/><rect x="39" y="98" width="9" height="32" rx="4" fill="${look.trousers || "#3b3f58"}"/><rect x="52" y="98" width="9" height="32" rx="4" fill="${look.trousers || "#3b3f58"}"/>${look.shoes ? `<ellipse cx="42" cy="130" rx="8" ry="4.5" fill="${look.shoes}" stroke="#bbb"/><ellipse cx="58" cy="130" rx="8" ry="4.5" fill="${look.shoes}" stroke="#bbb"/>` : ""}<path d="M34 70 L20 92" stroke="${skin}" stroke-width="8" stroke-linecap="round"/><path d="M66 70 L80 92" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>${g === "f" ? `<path d="M36 62 h28 l10 44 h-48z" fill="${shirt}"/><path d="M25 46 Q22 14 50 15 Q78 14 75 46 L76 74 Q66 66 68 46 Q62 30 50 30 Q38 30 32 46 Q34 66 24 74Z" fill="${hair}"/>` : `<rect x="31" y="62" width="38" height="42" rx="12" fill="${shirt}"/>`}<circle cx="50" cy="42" r="22" fill="${skin}"/>${g === "f" ? `<path d="M28 40 Q30 18 50 18 Q70 18 72 40 Q60 30 50 30 Q40 30 28 40Z" fill="${hair}"/>` : `<path d="M27 40 Q28 16 50 17 Q73 16 73 40 Q66 27 50 29 Q35 27 27 40Z" fill="${hair}"/>`}<circle cx="42" cy="44" r="${look.eye ? 3.6 : 2.8}" fill="${look.eye || "#2a1d14"}"/><circle cx="58" cy="44" r="${look.eye ? 3.6 : 2.8}" fill="${look.eye || "#2a1d14"}"/>${look.nose ? `<ellipse cx="50" cy="49" rx="${look.nose === "big" ? 5.5 : 3}" ry="${look.nose === "big" ? 4.5 : 2.5}" fill="#e3a07a"/>` : ""}${look.lips === "small" ? `<path d="M46 54 Q50 58 54 54 Z" fill="#e0614f"/>` : look.lips ? `<path d="M42 51 Q50 61 58 51 Z" fill="${look.lips}"/>` : `<path d="M43 52 Q50 58 57 52" stroke="#2a1d14" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}${look.glasses ? `<circle cx="42" cy="44" r="7" fill="rgba(255,255,255,.25)" stroke="#2a1d14" stroke-width="2"/><circle cx="58" cy="44" r="7" fill="rgba(255,255,255,.25)" stroke="#2a1d14" stroke-width="2"/><path d="M49 44 h2 M35 43 l-6 -2 M65 43 l6 -2" stroke="#2a1d14" stroke-width="2"/>` : ""}${look.hat ? `<path d="M27 32 Q28 10 50 10 Q72 10 73 32 Z" fill="${look.hat}"/><path d="M68 30 h18 a3.5 3.5 0 0 1 0 7 h-18z" fill="${look.hat}"/>` : ""}<circle cx="36" cy="51" r="4" fill="#f77" opacity=".35"/><circle cx="64" cy="51" r="4" fill="#f77" opacity=".35"/>`;
}
function PETSVG(k, collar, pal, ex) {
  const X = ex
    ? `<circle cx="-5" cy="84" r="6" fill="#e0614f"/><path d="M78 82 h24 a12 7 0 0 1 -24 0z" fill="#3b6fd8"/><ellipse cx="90" cy="82" rx="12" ry="2.5" fill="#8a5a2b"/>` +
      (k === "dog"
        ? `<g transform="translate(6,52) rotate(-20)"><rect x="-8" y="-2" width="16" height="4" rx="2" fill="#fff" stroke="#bbb"/><circle cx="-8" cy="-2" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="-8" cy="2" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="8" cy="-2" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="8" cy="2" r="2.6" fill="#fff" stroke="#bbb"/></g>`
        : `<g transform="translate(8,66)"><ellipse rx="7" ry="3.5" fill="#7fa7c9"/><path d="M6 0 l6 -4 v8z" fill="#7fa7c9"/><circle cx="-4" cy="-1" r="1" fill="#222"/></g>`)
    : "";
  const P0 =
    k === "dog"
      ? {
          fur: "#c98b4f",
          head: "#d9a066",
          leg: "#b87a40",
          ear: "#8a5a2b",
          tail: "#c98b4f",
          eye: null,
          nose: "#2a1d14",
        }
      : {
          fur: "#f0a050",
          head: "#f0a050",
          leg: "#e98a3a",
          ear: null,
          tail: "#e98a3a",
          eye: null,
          nose: "#e0607a",
        };
  const q = Object.assign({}, P0, pal || {});
  const col = collar
    ? k === "dog"
      ? `<path d="M28 52 q9 7 18 -1" stroke="#e0614f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="37" cy="57" r="3.2" fill="#ffd23f"/>`
      : `<path d="M17 50 q11 7 22 0" stroke="#3566d6" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="55" r="3" fill="#ffd23f"/>`
    : "";
  if (k === "dog")
    return (
      `<ellipse cx="42" cy="76" rx="26" ry="5" fill="rgba(0,0,0,.15)"/><path d="M66 52 q14 -8 10 -22" stroke="${q.tail}" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="30" y="58" width="8" height="18" rx="4" fill="${q.leg}"/><rect x="54" y="58" width="8" height="18" rx="4" fill="${q.leg}"/>${q.paw ? `<ellipse cx="34" cy="76" rx="6" ry="3.5" fill="${q.paw}" stroke="#ccc"/><ellipse cx="58" cy="76" rx="6" ry="3.5" fill="${q.paw}" stroke="#ccc"/>` : ""}<ellipse cx="48" cy="56" rx="24" ry="15" fill="${q.fur}"/><circle cx="26" cy="38" r="17" fill="${q.head}"/><ellipse cx="12" cy="40" rx="6" ry="12" fill="${q.ear}"/><ellipse cx="40" cy="38" rx="6" ry="12" fill="${q.ear}"/>${q.eye ? `<circle cx="21" cy="36" r="3.4" fill="${q.eye}"/><circle cx="31" cy="36" r="3.4" fill="${q.eye}"/>` : `<circle cx="21" cy="36" r="2.6" fill="#2a1d14"/><circle cx="31" cy="36" r="2.6" fill="#2a1d14"/>`}<ellipse cx="26" cy="45" rx="4.5" ry="3.2" fill="${q.nose}"/>${q.tongue ? `<ellipse cx="26" cy="54" rx="3.5" ry="4.5" fill="${q.tongue}"/>` : ""}<path d="M22 50 q4 4 8 0" stroke="#2a1d14" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      col +
      X
    );
  return (
    `<ellipse cx="42" cy="76" rx="24" ry="5" fill="rgba(0,0,0,.15)"/><path d="M64 66 Q84 60 74 38" stroke="${q.tail}" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="46" cy="60" rx="22" ry="16" fill="${q.fur}"/><path d="M12 30 L16 8 L30 22Z M44 30 L40 8 L26 22Z" fill="${q.head}"/>${q.ear ? `<path d="M15 24 L17 13 L24 21Z M41 24 L39 13 L32 21Z" fill="${q.ear}"/>` : ""}<circle cx="28" cy="36" r="17" fill="${q.head}"/>${q.eye ? `<circle cx="21" cy="33" r="3.4" fill="${q.eye}"/><circle cx="35" cy="33" r="3.4" fill="${q.eye}"/>` : `<path d="M17 33 q4 -4 8 0 M31 33 q4 -4 8 0" stroke="#2a1d14" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}<path d="M25 41 h6 l-3 3z" fill="${q.nose}"/><path d="M8 40 H20 M8 46 L20 44 M36 40 H48 M36 44 L48 46" stroke="#2a1d14" stroke-width="1.3" opacity=".6"/><ellipse cx="36" cy="74" rx="7" ry="4" fill="${q.paw || q.leg}" ${q.paw ? 'stroke="#ccc"' : ""}/><ellipse cx="56" cy="74" rx="7" ry="4" fill="${q.paw || q.leg}" ${q.paw ? 'stroke="#ccc"' : ""}/>` +
    col +
    X
  );
}
// ── grafika: sdílené přechody ──
const DEFS = `<defs><radialGradient id="gpad"><stop offset="0" stop-color="#95b43a"/><stop offset=".75" stop-color="#90b23a"/><stop offset="1" stop-color="#8db03b" stop-opacity="0"/></radialGradient><filter id="gblur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="gblur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e8d6b2"/></linearGradient>
<linearGradient id="gSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dcc69c"/><stop offset="1" stop-color="#bfa173"/></linearGradient>
<linearGradient id="gRoof" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c24a2c"/><stop offset=".7" stop-color="#e5734a"/><stop offset="1" stop-color="#f39a6c"/></linearGradient>
<linearGradient id="gRoofS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4442a"/><stop offset="1" stop-color="#8a321e"/></linearGradient>
<linearGradient id="gRoofG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#23805a"/><stop offset=".7" stop-color="#36a273"/><stop offset="1" stop-color="#5cc493"/></linearGradient>
<linearGradient id="gRoofGS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f7450"/><stop offset="1" stop-color="#155a3c"/></linearGradient>
<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f6ff"/><stop offset=".55" stop-color="#8fcbf0"/><stop offset="1" stop-color="#5aa3d6"/></linearGradient>
<linearGradient id="gWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a2b"/><stop offset=".5" stop-color="#a56d38"/><stop offset="1" stop-color="#7a4e24"/></linearGradient>
<radialGradient id="gBadge" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8fd0ff"/><stop offset=".55" stop-color="#2f7be0"/><stop offset="1" stop-color="#1b4fa6"/></radialGradient>
<radialGradient id="gBadgeG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c9f59a"/><stop offset=".55" stop-color="#5cb83a"/><stop offset="1" stop-color="#3a8a22"/></radialGradient>
<radialGradient id="gBadgeL" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f2f2f2"/><stop offset=".6" stop-color="#a9aeb6"/><stop offset="1" stop-color="#7c818a"/></radialGradient>
<radialGradient id="gGrass" cx=".5" cy=".48" r=".62"><stop offset="0" stop-color="#bfe394"/><stop offset=".7" stop-color="#9ccf6c"/><stop offset="1" stop-color="#7fb655"/></radialGradient>
<linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead2"/><stop offset="1" stop-color="#cdb48a"/></linearGradient>
<linearGradient id="gWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a6e0fa"/><stop offset="1" stop-color="#3f97d1"/></linearGradient>
<radialGradient id="gTree" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#a6dc72"/><stop offset=".6" stop-color="#4f9a3a"/><stop offset="1" stop-color="#2f6e2a"/></radialGradient>
<radialGradient id="gDirt" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ecd9a8"/><stop offset="1" stop-color="#d4b97c"/></radialGradient>
<linearGradient id="gField" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d77a"/><stop offset="1" stop-color="#d9b44a"/></linearGradient>
</defs>`;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (a) => a.map((p) => p.map((v) => Math.round(v * 10) / 10).join(",")).join(" ");
function win(x, y, w = 11, h = 12) {
  return `<rect x="${x - 1.5}" y="${y - 1.5}" width="${w + 3}" height="${h + 3}" rx="1.5" fill="#fff" stroke="#b79a6c" stroke-width=".8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#gGlass)"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fff" stroke-width="1.4"/><path d="M${x + 1.5} ${y + h - 2}l${w * 0.45} ${-h * 0.7}" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/><rect x="${x - 3}" y="${y + h + 1.5}" width="${w + 6}" height="2.6" rx="1" fill="#d8c29a"/><rect x="${x - 3}" y="${y + h + 3.6}" width="${w + 6}" height="1.4" fill="rgba(0,0,0,.15)"/>`;
}
function door(x, w = 13, h = 19, c = "url(#gWood)") {
  return `<path d="M${x - w / 2 - 2} 0v${-h + w / 2}a${w / 2 + 2} ${w / 2 + 2} 0 0 1 ${w + 4} 0v${h - w / 2}z" fill="#c9ae7f"/><path d="M${x - w / 2} 0v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${c}"/><path d="M${x} 0v${-h + 1}" stroke="rgba(0,0,0,.2)" stroke-width="1"/><circle cx="${x + w / 2 - 3}" cy="${-h * 0.45}" r="1.3" fill="#ffd23f"/>`;
}
// budova v pohledu 3/4: počátek = střed přední hrany u země
function bld({
  w = 60,
  h = 32,
  dx = 16,
  dy = 11,
  rh = 18,
  wall = "url(#gWall)",
  side = "url(#gSide)",
  roof = "url(#gRoof)",
  roofS = "url(#gRoofS)",
  front = "",
  onRoof = "",
}) {
  const W = w / 2,
    R = -h - dy / 2 - rh,
    A = [-W - 3, -h + 2],
    B = [W + 3, -h + 2],
    C2 = [W + dx / 2, R],
    D = [-W + dx / 2, R];
  const tiles = [0.25, 0.5, 0.75]
    .map((t) => {
      const p = lerp(A, D, t),
        q = lerp(B, C2, t);
      return `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="rgba(0,0,0,.13)" stroke-width="1.2"/>`;
    })
    .join("");
  return (
    `<ellipse cx="${dx / 2 - 4}" cy="1" rx="${W + dx / 2 + 9}" ry="${dy / 2 + 4}" fill="rgba(40,60,20,.22)"/>` +
    `<polygon points="${pts([
      [W, 0],
      [W + dx, -dy],
      [W + dx, -h - dy],
      [W, -h],
    ])}" fill="${side}"/>` +
    `<rect x="${-W}" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${-W}" y="-3" width="${w}" height="3" fill="rgba(0,0,0,.1)"/>` +
    `<polygon points="${pts([B, [W + dx + 3, -h - dy + 2], C2])}" fill="${roofS}"/>` +
    `<polygon points="${pts([A, B, C2, D])}" fill="${roof}"/>${tiles}<path d="M${D[0]} ${D[1]}L${C2[0]} ${C2[1]}" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round"/><path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>` +
    onRoof +
    front
  );
}
const HOUSE = bld({
  w: 64,
  h: 34,
  onRoof: `<polygon points="18,-58 25,-58 25,-46 18,-50" fill="#a8432c"/><rect x="16" y="-61" width="11" height="4" rx="1" fill="#8a321e"/>`,
  front:
    door(0) +
    win(-26, -25) +
    win(15, -25) +
    `<g><circle cx="-24" cy="-3" r="5" fill="#4f9a3a"/><circle cx="-19" cy="-2" r="4" fill="#5fb045"/><circle cx="-23" cy="-5" r="1.4" fill="#ff7a9a"/><circle cx="-18" cy="-4" r="1.4" fill="#ffd23f"/></g><g><circle cx="22" cy="-3" r="5" fill="#4f9a3a"/><circle cx="27" cy="-2" r="4" fill="#5fb045"/><circle cx="23" cy="-5" r="1.4" fill="#ff7a9a"/></g>`,
});
const SHOP = (lbl) =>
  bld({
    w: 60,
    h: 32,
    roof: "url(#gRoofG)",
    roofS: "url(#gRoofGS)",
    front:
      `${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${-32 + k * 10.67} -27 h10.67 v7 a5.33 4 0 0 1 -10.67 0z" fill="${k % 2 ? "#fff" : "#2f9e6a"}"/>`).join("")}<rect x="-32" y="-28" width="64" height="2" fill="#1f7450"/>` +
      door(0, 12, 17, "#3b6fd8") +
      `<rect x="-26" y="-15" width="16" height="12" fill="url(#gGlass)" stroke="#fff" stroke-width="1.5"/><rect x="10" y="-15" width="16" height="12" fill="url(#gGlass)" stroke="#fff" stroke-width="1.5"/><circle cx="-22" cy="-6" r="2" fill="#e0614f"/><circle cx="-16" cy="-6" r="2" fill="#ffd23f"/><circle cx="18" cy="-7" r="2.5" fill="#f3c06a"/>`,
    onRoof: `<g transform="translate(8,-50)"><rect x="-22" y="-8" width="44" height="14" rx="3" fill="#1f7450" stroke="#fff" stroke-width="1.5"/><text y="2.5" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${lbl}</text></g>`,
  });
const VB_H = "-46 -66 104 76",
  VB_S = "-46 -62 104 72";
function badge(t, kind = "", r = 11) {
  const g = kind === "g" ? "gBadgeG" : kind === "l" ? "gBadgeL" : "gBadge";
  return `<g><circle r="${r + 1}" cy="1.5" fill="rgba(0,0,0,.25)"/><circle r="${r}" fill="url(#${g})" stroke="#fff" stroke-width="2.2"/><ellipse cy="${-r * 0.45}" rx="${r * 0.6}" ry="${r * 0.3}" fill="rgba(255,255,255,.45)"/>${t === "lock" ? `<g transform="scale(.62) translate(0,1)"><path d="M-6 -2 v-5 a6 6 0 0 1 12 0 v5" stroke="#fff" stroke-width="3" fill="none"/><rect x="-9" y="-3" width="18" height="13" rx="3" fill="#fff"/></g>` : `<text y="4.5" text-anchor="middle" font-size="${String(t).length > 1 ? 11 : 13}" font-weight="800" fill="#fff" style="paint-order:stroke" stroke="rgba(0,0,0,.25)" stroke-width="1.5">${t}</text>`}</g>`;
}
function banner(t, y = 12) {
  const w = Math.max(40, t.length * 6.4 + 14);
  return `<g transform="translate(0,${y})"><rect x="${-w / 2}" y="-7" width="${w}" height="15" rx="7.5" fill="rgba(0,0,0,.18)" transform="translate(0,1.5)"/><rect x="${-w / 2}" y="-7" width="${w}" height="15" rx="7.5" fill="#fff8e6" stroke="#c9a46a" stroke-width="1.2"/><text y="3.8" text-anchor="middle" font-size="10" font-weight="700" fill="#6b4a1e">${esc(t)}</text></g>`;
}
function tree(x, y, s = 1, k = 0) {
  return k % 3 === 2
    ? `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="3" cy="1" rx="7" ry="3" fill="rgba(40,60,20,.25)"/><ellipse cy="-14" rx="5.5" ry="15" fill="#2f6e2a"/><ellipse cx="-1.5" cy="-17" rx="3" ry="11" fill="#4f9a3a"/></g>`
    : `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="4" cy="1" rx="12" ry="4" fill="rgba(40,60,20,.25)"/><rect x="-1.5" y="-8" width="3" height="9" fill="#7a4e24"/><circle cy="-15" r="11" fill="url(#gTree)"/><circle cx="-4" cy="-19" r="4" fill="rgba(255,255,255,.18)"/></g>`;
}
function rnd(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
const shopLbl = () => (L() === "es" ? "TIENDA" : "SHOP");
// 6. 12. (Jakub): u abstraktních slov (ona, velký, jít…) jen emoji, jejichž obrázek je jednoznačný – ne slon pro „velký“
const EMO_SAFE = new Set("👩 👨 👦 👧 🏫 🏪 🛣️ 🏘️ 🚉 🌳 🏥 🚌 🚗 🎵 🎬 🎉 🏊 🎤 🍳 😴 🌙 🥤 🚶 📕".split(" "));
function pic(p, en, cs) {
  if (typeof p === "function") p = p(ctx());
  // Z-156 víc kusů („cat*3“): obrázek kartičky 2–3× vedle sebe – množné číslo je vidět
  const mm = typeof p === "string" && p.match(/^(.+)\*([2-4])$/);
  if (mm)
    return `<span class="pmany n${mm[2]}">${pic(mm[1], cardSrc(mm[1]) ? mm[1] : "", "").repeat(+mm[2])}</span>`;
  {
    const col = colorOf(cs);
    if (col && cardSrc("color-" + col)) return `<img class="cimg pimg" src="${cardSrc("color-" + col)}" alt="" loading="lazy" decoding="async">`;
    if (col) return swatch(COLOR_HEX[col], "pimg");
    const abs = ABSTRACT.test(String(en || "").toLowerCase());
    // 6. 12. (Jakub): emoji zadané autorem (👩, 🐘 …) dostane kartičku z galerie i u abstraktních slov (ona, velký)
    const src =
      (abs ? null : cardSrc(en)) ||
        (typeof p === "string" && !/^[\x00-\x7f]*$/.test(p) && (!abs || EMO_SAFE.has(p)) ? cardSrc(emoCard(p)) : null) ||
        (typeof p === "string" && /^[a-z][a-z-]*$/.test(p) ? cardSrc(p) : null); // 8. 12.: klíč kartičky zadaný autorem („egg“, „house“)
    if (src) return `<img class="cimg pimg" src="${src}" alt="" loading="lazy" decoding="async">`;
  }
  // 6. 12. (Jakub): muž / žena z galerie vygenerovaných kartiček, ne kreslená postavička
  if ((p === "m" || p === "f") && cardSrc(p === "m" ? "man" : "woman"))
    return `<img class="cimg pimg" src="${cardSrc(p === "m" ? "man" : "woman")}" alt="" loading="lazy" decoding="async">`;
  if (p === "m" || p === "f") return `<svg viewBox="0 0 100 140">${AV(p, {})}</svg>`;
  if (p === "house" || p === "shop")
    return `<img class="pimg mapi" src="img/map/${p}.webp?v=${MAPV}" alt="">`;
  if (p === "behind")
    return `<svg viewBox="0 0 100 100"><g transform="translate(22,-12) scale(.8)" opacity=".9">${`<g fill="#3b6fd8"><circle cx="50" cy="30" r="10" fill="#f3c9a0"/><rect x="40" y="42" width="20" height="30" rx="7"/><rect x="42" y="70" width="6" height="22" rx="3" fill="#3b3f58"/><rect x="52" y="70" width="6" height="22" rx="3" fill="#3b3f58"/></g>`}</g>${`<rect x="22" y="48" width="56" height="44" rx="4" fill="#d9a066" stroke="#a56d38" stroke-width="3"/><path d="M22 48 L50 26 L78 48Z" fill="#e0614f"/>`}</svg>`;
  if (p === "front")
    return `<svg viewBox="0 0 100 100">${`<rect x="22" y="48" width="56" height="44" rx="4" fill="#d9a066" stroke="#a56d38" stroke-width="3"/><path d="M22 48 L50 26 L78 48Z" fill="#e0614f"/>`}<g transform="translate(-6,8)">${`<g fill="#3b6fd8"><circle cx="50" cy="30" r="10" fill="#f3c9a0"/><rect x="40" y="42" width="20" height="30" rx="7"/><rect x="42" y="70" width="6" height="22" rx="3" fill="#3b3f58"/><rect x="52" y="70" width="6" height="22" rx="3" fill="#3b3f58"/></g>`}</g></svg>`;
  if (p === "dog" || p === "cat") return `<svg viewBox="0 0 90 84">${PETSVG(p)}</svg>`;
  return `<span class="emo">${p}</span>`;
}
function zooArt() {
  const f = [];
  for (let a = 0; a < 360; a += 20) {
    const r = (a * Math.PI) / 180;
    f.push([Math.cos(r) * 36, Math.sin(r) * 16 - 8]);
  }
  return (
    `<ellipse cx="0" cy="-6" rx="42" ry="20" fill="rgba(40,60,20,.2)"/><ellipse cx="0" cy="-8" rx="38" ry="17" fill="#b5dd84"/><ellipse cx="-14" cy="-12" rx="12" ry="5" fill="url(#gWater)"/>` +
    f
      .filter((p) => p[1] < -8)
      .map((p) => `<rect x="${p[0] - 1.2}" y="${p[1] - 8}" width="2.4" height="9" fill="#8a5a2b"/>`)
      .join("") +
    tree(16, -14, 0.55, 0) +
    tree(26, -6, 0.5, 2) +
    `<text x="-14" y="-4" font-size="15" text-anchor="middle">🦒</text><text x="6" y="2" font-size="14" text-anchor="middle">🐘</text><text x="-24" y="4" font-size="11" text-anchor="middle">🦓</text>` +
    f
      .filter((p) => p[1] >= -8)
      .map((p) => `<rect x="${p[0] - 1.2}" y="${p[1] - 8}" width="2.4" height="9" fill="#a56d38"/>`)
      .join("") +
    `<path d="M${f
      .filter((p) => p[1] >= -8)
      .map((p) => `${p[0]} ${p[1] - 5}`)
      .join("L")}" stroke="#a56d38" stroke-width="1.5" fill="none"/>` +
    `<g transform="translate(0,8)"><rect x="-16" y="-20" width="4" height="20" fill="#8a5a2b"/><rect x="12" y="-20" width="4" height="20" fill="#8a5a2b"/><path d="M-18 -18 q18 -14 36 0 v5 q-18 -12 -36 0z" fill="#ffd23f" stroke="#c99a2a" stroke-width="1"/><text y="-17" text-anchor="middle" font-size="8" font-weight="800" fill="#7a4b24">ZOO</text></g>`
  );
}
function siteArt() {
  return (
    `<polygon points="-34,2 0,-14 38,2 4,18" fill="rgba(40,60,20,.18)" transform="translate(0,2)"/><polygon points="-34,0 0,-16 38,0 4,16" fill="url(#gDirt)" stroke="#c9a46a" stroke-width="1.2"/>` +
    [
      [-26, -2],
      [-12, -9],
      [2, -15],
      [18, -8],
      [32, -1],
      [20, 6],
      [4, 13],
      [-12, 7],
    ]
      .map(([x, y]) => `<rect x="${x - 1.2}" y="${y - 9}" width="2.4" height="10" fill="#a56d38"/>`)
      .join("") +
    `<path d="M-26 -8L-12 -15L2 -21L18 -14L32 -7" stroke="#a56d38" stroke-width="1.5" fill="none"/><rect x="-6" y="-4" width="20" height="4" fill="#c98b4f" transform="rotate(-8)"/><rect x="-4" y="1" width="18" height="4" fill="#b87a40" transform="rotate(6)"/>`
  );
}
function pad() {
  return `<g pointer-events="none"><ellipse cx="0" cy="2" rx="40" ry="28" fill="url(#gpad)" filter="url(#gblur)"/>${[
    [-22, -6],
    [18, 14],
    [26, -8],
    [-14, 16],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y}l1.5-4 1.5 4m1-1 1.5-3 1 3" stroke="#6f9a2c" stroke-width="1" fill="none"/>`,
    )
    .join("")}</g>`;
}
function lotArt() {
  return `<polygon points="-34,0 0,-16 38,0 4,16" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.55)" stroke-width="1.5" stroke-dasharray="3 3"/><g opacity=".28" transform="translate(-4,6) scale(.7)">${bld({ w: 50, h: 28, wall: "#fff", side: "#e8f2dc", roof: "#fff", roofS: "#e8f2dc" })}</g>`;
}
