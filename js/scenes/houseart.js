// Kresby domu: čísla, hodiny, kalendář (Z-84), místnosti, nábytek, scény levelů.

// ── Z-84 čísla, hodiny a kalendář (dům) – kreslené v SVG ve stylu hry (zlatý rám, zelená, krémová) ──
const ZG = {
  g1: "#1F4D3A",
  g2: "#2E6B4F",
  gold: "#C9A227",
  gold2: "#F2D675",
  cream: "#FFF8EC",
  ink: "#1F2937",
};
const svFrame = (title) =>
  `<rect x="4" y="4" width="292" height="392" rx="22" fill="${ZG.cream}" stroke="${ZG.gold}" stroke-width="6"/><rect x="10" y="10" width="280" height="380" rx="17" fill="none" stroke="${ZG.gold2}" stroke-width="2"/>${title ? `<rect x="70" y="0" width="160" height="26" rx="13" fill="${ZG.g1}" stroke="${ZG.gold}" stroke-width="2"/><text x="150" y="18" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${title}</text>` : ""}`;
// čísla: dlaždice s číslicí vlevo, štítek vpravo
function numScene(nums) {
  const ys = NUMY(nums.length);
  return (
    svFrame(nums.length > 8 ? "1 – 10" : "11 – 100") +
    nums
      .map(
        (n, i) =>
          `<g><rect x="22" y="${ys[i] - 15}" width="80" height="30" rx="9" fill="#fff" stroke="${ZG.gold}" stroke-width="2"/><text x="62" y="${ys[i] + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${ZG.g1}">${n}</text></g>`,
      )
      .join("")
  );
}
// kalendář na týden (kuchyň): řádky Po–Ne, nahoře týden, dole dnes / zítra
function weekScene() {
  return (
    svFrame("📅") +
    `<rect x="22" y="36" width="160" height="26" rx="8" fill="${ZG.g2}"/><text x="102" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">1 2 3 4 5 6 7</text>` +
    DAYCS.map(
      (d, i) =>
        `<rect x="22" y="${DAYY[i] - 14}" width="160" height="28" rx="7" fill="${i > 4 ? "#fdf1c7" : "#fff"}" stroke="${ZG.gold}" stroke-width="1.5"/><text x="40" y="${DAYY[i] + 6}" font-size="15" font-weight="800" fill="${ZG.g1}">${d}</text><circle cx="150" cy="${DAYY[i]}" r="9" fill="${i === 2 ? "#F59E0B" : "#e9dfc8"}"/>`,
    ).join("") +
    `<g><rect x="40" y="318" width="96" height="50" rx="12" fill="#fff" stroke="#F59E0B" stroke-width="3"/><circle cx="88" cy="343" r="13" fill="#F59E0B"/></g><g><rect x="164" y="318" width="96" height="50" rx="12" fill="#fff" stroke="${ZG.g2}" stroke-width="3"/><text x="212" y="352" text-anchor="middle" font-size="24" font-weight="800" fill="${ZG.g2}">+1</text></g>`
  );
}
// hodiny: analogové se hýbou do správné polohy, sekundová ručička běží; digitální displej
function clockFace(cx, cy, r, h, m, opt = {}) {
  const ha = (h % 12) * 30 + m / 2,
    ma = m * 6;
  const tick = [...Array(12)]
    .map((_, i) => {
      const a = (i * Math.PI) / 6,
        x1 = cx + Math.sin(a) * r * 0.82,
        y1 = cy - Math.cos(a) * r * 0.82,
        x2 = cx + Math.sin(a) * r * 0.94,
        y2 = cy - Math.cos(a) * r * 0.94;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ZG.g1}" stroke-width="${i % 3 ? 1.5 : 3}"/>`;
    })
    .join("");
  const nums =
    r >= 60
      ? [12, 3, 6, 9]
          .map((n, i) => {
            const a = (i * Math.PI) / 2;
            return `<text x="${cx + Math.sin(a) * r * 0.66}" y="${cy - Math.cos(a) * r * 0.66 + 6}" text-anchor="middle" font-size="${r * 0.26}" font-weight="800" fill="${ZG.g1}">${n}</text>`;
          })
          .join("")
      : "";
  const anim = (to, dur) =>
    opt.still
      ? ""
      : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${to} ${cx} ${cy}" dur="${dur}s" fill="freeze" calcMode="spline" keySplines=".2 .7 .3 1" keyTimes="0;1"/>`;
  return `<g class="clk"><circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="${ZG.gold}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${ZG.gold2}" stroke-width="2"/>${tick}${nums}
 <g class="hh" transform="rotate(${ha} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.5}" stroke="${ZG.g1}" stroke-width="${Math.max(4, r * 0.09)}" stroke-linecap="round"/>${anim(ha, 1.4)}</g>
 <g class="mh" transform="rotate(${ma} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.78}" stroke="${ZG.g2}" stroke-width="${Math.max(3, r * 0.06)}" stroke-linecap="round"/>${anim(ma, 1.4)}</g>
 ${opt.sec === false ? "" : `<g><line x1="${cx}" y1="${cy + r * 0.12}" x2="${cx}" y2="${cy - r * 0.82}" stroke="#e0614f" stroke-width="1.4"/>${opt.still ? "" : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="60s" repeatCount="indefinite"/>`}</g>`}<circle cx="${cx}" cy="${cy}" r="${Math.max(3, r * 0.07)}" fill="${ZG.gold}"/></g>`;
}
const digital = (cx, cy, h, m) =>
  `<g><rect x="${cx - 46}" y="${cy - 24}" width="92" height="48" rx="10" fill="${ZG.g1}" stroke="${ZG.gold}" stroke-width="4"/><text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="28" font-weight="800" font-family="ui-monospace,monospace" fill="${ZG.gold2}">${h}:${String(m).padStart(2, "0")}</text></g>`;
function clockScene() {
  return (
    svFrame("🕒") +
    CLK.map(([h, m, dg], i) =>
      dg ? digital(CLKP[i][0], CLKP[i][1], h, m) : clockFace(CLKP[i][0], CLKP[i][1], 40, h, m),
    ).join("")
  );
}
// rok: čtyři roční období, v každém tři měsíce (čísla), uprostřed rok
function yearScene() {
  return (
    svFrame("") +
    SEAS.map(
      ([e, x, y, bg, ms]) =>
        `<rect x="${x}" y="${y}" width="135" height="155" rx="14" fill="${bg}" stroke="${ZG.gold}" stroke-width="2"/><text x="${x + 28}" y="${y + 40}" text-anchor="middle" font-size="30">${e}</text>${ms.map((m, j) => `<rect x="${x + 12 + j * 40}" y="${y + 98}" width="34" height="34" rx="8" fill="#fff" stroke="${ZG.g2}" stroke-width="1.5"/><text x="${x + 29 + j * 40}" y="${y + 121}" text-anchor="middle" font-size="16" font-weight="800" fill="${ZG.g1}">${m}</text>`).join("")}`,
    ).join("") +
    `<circle cx="150" cy="200" r="24" fill="${ZG.g1}" stroke="${ZG.gold}" stroke-width="4"/><text x="150" y="206" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">1–12</text>`
  );
}
// kalendář ve kuchyni (na stěně nad skříní) – přidá se ke scéně kuchyně
const KITCAL = `<g class="kcal"><rect x="222" y="46" width="40" height="42" rx="4" fill="#fff" stroke="${ZG.gold}" stroke-width="2"/><rect x="222" y="46" width="40" height="11" rx="3" fill="#e0614f"/><circle cx="231" cy="46" r="2" fill="#555"/><circle cx="253" cy="46" r="2" fill="#555"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${226 + c * 9}" y="${61 + r * 6.4}" width="6" height="4" rx="1" fill="${r === 1 && c === 2 ? "#F59E0B" : "#d9cfb5"}"/>`).join("")).join("")}</g>`;
const RDEFS = `<defs>
<linearGradient id="rShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>
<linearGradient id="rVig" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
<linearGradient id="rFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98652"/><stop offset="1" stop-color="#9c5f33"/></linearGradient><linearGradient id="rCurt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6e9cf"/><stop offset=".5" stop-color="#fff8e8"/><stop offset="1" stop-color="#e9d6b0"/></linearGradient><linearGradient id="rOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6fb"/><stop offset=".55" stop-color="#dff3ff"/><stop offset=".56" stop-color="#7cc45a"/><stop offset="1" stop-color="#4f9a3a"/></linearGradient>
<linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4f0"/><stop offset="1" stop-color="#d4efff"/></linearGradient>
<linearGradient id="rDoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3fae5a"/><stop offset="1" stop-color="#2c8a45"/></linearGradient>
<linearGradient id="rTable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4e2e"/><stop offset="1" stop-color="#4a2c18"/></linearGradient>
<linearGradient id="rRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ef7a62"/><stop offset="1" stop-color="#c2412f"/></linearGradient>
<linearGradient id="rSofa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d97e6"/><stop offset="1" stop-color="#2f5cc4"/></linearGradient>
<linearGradient id="rGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#c99a2a"/></linearGradient>
<linearGradient id="rPot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e08a55"/><stop offset="1" stop-color="#b65a2e"/></linearGradient>
<radialGradient id="rGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
<radialGradient id="rBall" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#ff9a85"/><stop offset="1" stop-color="#c2412f"/></radialGradient>
<linearGradient id="rScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f86ea"/><stop offset="1" stop-color="#1d3f8f"/></linearGradient>
</defs>`;
const sh = (x, y, rx, ry = 4, o = 0.18) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(60,30,10,${o})"/>`;
const leaf = (x, y, a, l = 16, c = "#3fae5a") =>
  `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0 0 Q${l * 0.35} ${-l * 0.45} 0 ${-l} Q${-l * 0.35} ${-l * 0.45} 0 0Z" fill="${c}"/><path d="M0 0V${-l * 0.85}" stroke="rgba(255,255,255,.35)" stroke-width=".8"/></g>`;
const FART = {
  rug: `<ellipse cx="215" cy="248" rx="86" ry="15" fill="rgba(60,30,10,.12)"/><ellipse cx="215" cy="246" rx="84" ry="13" fill="#c13b79"/><ellipse cx="215" cy="246" rx="70" ry="10" fill="none" stroke="#f7d3e4" stroke-width="2" stroke-dasharray="6 4"/><ellipse cx="215" cy="246" rx="52" ry="7" fill="#e86f9a"/><ellipse cx="200" cy="243" rx="30" ry="3" fill="rgba(255,255,255,.25)"/>`,
  sofa:
    sh(85, 243, 74, 5) +
    `<rect x="22" y="182" width="126" height="40" rx="12" fill="url(#rSofa)"/><rect x="30" y="186" width="54" height="26" rx="8" fill="#5a86de"/><rect x="88" y="186" width="54" height="26" rx="8" fill="#5a86de"/><path d="M34 190h46M92 190h46" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/><rect x="16" y="208" width="138" height="28" rx="10" fill="url(#rSofa)"/><rect x="12" y="196" width="18" height="40" rx="8" fill="#3566d6"/><rect x="140" y="196" width="18" height="40" rx="8" fill="#3566d6"/><path d="M16 200h10M144 200h10" stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-linecap="round"/><rect x="40" y="194" width="20" height="16" rx="5" fill="#ffd23f" transform="rotate(-10 50 202)"/><rect x="24" y="235" width="7" height="8" rx="1" fill="#5a3a1a"/><rect x="139" y="235" width="7" height="8" rx="1" fill="#5a3a1a"/>`,
  tv: `<rect x="150" y="95" width="64" height="40" rx="4" fill="rgba(0,0,0,.18)"/><rect x="148" y="92" width="64" height="40" rx="4" fill="#1d1f24"/><rect x="152" y="96" width="56" height="32" rx="1.5" fill="url(#rScreen)"/><path d="M160 124 l10 -10 l8 6 l12 -12 l16 16z" fill="#86a8ff"/><circle cx="196" cy="104" r="4" fill="#ffd23f"/><path d="M152 96 L176 96 L152 118Z" fill="rgba(255,255,255,.18)"/><circle cx="208" cy="130" r="1" fill="#46c27d"/>`,
  picture: `<rect x="252" y="81" width="44" height="34" fill="rgba(0,0,0,.18)"/><rect x="250" y="78" width="44" height="34" fill="url(#rGold)"/><rect x="254" y="82" width="36" height="26" fill="#bfe3ee"/><path d="M254 108 l12 -12 l8 8 l6 -5 l10 9z" fill="#4c9a5a"/><circle cx="282" cy="90" r="4" fill="#ffd23f"/><path d="M250 78h44l-4 4h-36z" fill="rgba(255,255,255,.4)"/>`,
  lamp:
    `<circle cx="164" cy="140" r="34" fill="url(#rGlow)"/>` +
    sh(164, 243, 14, 3.5, 0.25) +
    `<rect x="162" y="150" width="4" height="90" fill="#4a4a52"/><rect x="162" y="150" width="1.4" height="90" fill="rgba(255,255,255,.35)"/><path d="M151 150 h26 l-6 -22 h-14z" fill="#ffd23f"/><path d="M157 128 h4 l-4 22 h-6z" fill="rgba(255,255,255,.45)"/><ellipse cx="164" cy="241" rx="10" ry="3" fill="#4a4a52"/>`,
  plant:
    `<path d="M206 186 h20 l-2 14 h-16z" fill="url(#rPot)"/><rect x="204" y="183" width="24" height="5" rx="1.5" fill="#c96a3a"/>` +
    leaf(216, 184, -35, 18) +
    leaf(216, 184, 30, 17, "#4fbf68") +
    leaf(216, 184, -5, 22, "#2f8a47") +
    leaf(216, 184, 60, 13) +
    leaf(216, 184, -65, 13, "#4fbf68"),
};
function chairArt(x) {
  return (
    sh(x + 16, 252, 20, 3.5, 0.22) +
    `<path d="M${x + 2} 196 q0 -16 14 -16 q14 0 14 16 v28 h-28z" fill="url(#rRed)"/><path d="M${x + 6} 194 q1 -9 10 -10" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="${x - 3}" y="214" width="38" height="14" rx="6" fill="#e0614f"/><rect x="${x - 3}" y="214" width="38" height="4" rx="2" fill="rgba(255,255,255,.35)"/><rect x="${x - 5}" y="206" width="8" height="24" rx="4" fill="#c94a37"/><rect x="${x + 29}" y="206" width="8" height="24" rx="4" fill="#c94a37"/><path d="M${x + 1} 228 l-2 24 M${x + 31} 228 l2 24" stroke="#6a3a1e" stroke-width="3.5" stroke-linecap="round"/>`
  );
}
// Z-49 místnosti jako malované obrázky (img/scenes, 4:3 = 400×300); obývák je prázdný a koupený nábytek se do něj vykreslí na pevná místa
const SCENE_V = window.VER;
// Z-103 obrázky scén levelů domu (v content/buildings.js je jen klíč)
const SCENES = {
  kitchen: () => sceneImg("kitchen"),
  bedroom: () => sceneImg("bedroom"),
  bathroom: () => sceneImg("bathroom"),
  num1: () => numScene(NUM1),
  num2: () => numScene(NUM2),
  clock: () => clockScene(),
  week: () => weekScene(),
  year: () => yearScene(),
};
const sceneImg = (n) =>
  `<image href="img/scenes/${n}.webp?v=${SCENE_V}" width="300" height="400"/>` +
  (n === "kitchen" ? KITCAL : "");
const sticker = (en, emo, x, y, s) => {
  const src = cardSrc(en);
  return src
    ? `<g><rect x="${x - s / 2 + 2}" y="${y - s / 2 + 3}" width="${s}" height="${s}" rx="${s * 0.2}" fill="rgba(60,30,10,.22)"/><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#FFF8EC"/><image href="${src}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" style="clip-path:inset(0 round ${s * 0.2}px)"/></g>`
    : `<text x="${x}" y="${y + s * 0.32}" font-size="${s * 0.9}" text-anchor="middle">${emo}</text>`;
};
// Z-144 zeď podle img/scenes/living.webp: zadní stěna mezi lištou u stropu a soklem + dvě boční stěny
const LIV_WALL = [
  "8,79 292,79 292,209 8,209",
  "0,64 8,79 8,209 0,219",
  "292,79 300,64 300,219 292,209",
];
// Z-166 obývák = prázdná místnost (img/room/living/empty.webp) + výřezy nábytku podle C().room.living.
// own a ghost zůstávají kvůli starým voláním; li === 0 (level Věci) potřebuje stůl a židle – když chybí,
// ukáže se jen pro lekci ve stylu s1 (průsvitně).
const roomSel = (room = "living") => {
  const c = C();
  c.room = c.room || {};
  return c.room[room] || (c.room[room] = {});
};
const roomOwn = () => {
  const c = C();
  c.room = c.room || {};
  return c.room.own || (c.room.own = {});
};
const roomPos = (room, slot, st) => ROOMKIT[room].pos[st][slot];
// kotva slova ve scéně podle kusu na místě (Z-166 c): table = střed výřezu dining, chair = levá čtvrtina
function roomAnchor(word, room = "living") {
  const sel = roomSel(room),
    st = sel.dining || "s1",
    [x, y, w, h] = roomPos(room, "dining", st);
  if (word === "table") return [x + w * 0.5, y + h * 0.42];
  if (word === "chair") return [x + w * 0.16, y + h * 0.55];
  return null;
}
function roomScene(room, opt = {}) {
  const R = ROOMKIT[room],
    sel = opt.sel || roomSel(room),
    need = opt.need || [],
    o = [`<image href="${R.empty}?v=${SCENE_V}" width="300" height="400"/>`];
  if (opt.wall && opt.wall !== "#f6efe3")
    o.push(
      `<g style="mix-blend-mode:multiply" opacity=".45">${LIV_WALL.map((p) => `<polygon points="${p}" fill="${opt.wall}"/>`).join("")}</g>`,
    );
  const fl = FLOORS.find((f) => f.id === (opt.floor || sel.floor));
  if (fl && fl.fill)
    o.push(
      `<polygon points="${R.floorPoly}" fill="${fl.fill}" opacity="${fl.op}" style="mix-blend-mode:${fl.blend}"/>`,
    );
  R.slots.forEach((slot) => {
    const st = sel[slot] || (need.includes(slot) ? "s1" : null);
    if (!st) {
      if (opt.tap) {
        const [x, y, w, h] = roomPos(room, slot, "s1");
        o.push(
          `<g class="tap rempty" data-act="rslot-${room}-${slot}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="8" fill="rgba(255,255,255,.35)" stroke="#2f9e6a" stroke-width="2" stroke-dasharray="5 4"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#2f9e6a">+</text></g>`,
        );
      }
      return;
    }
    const [x, y, w, h] = roomPos(room, slot, st),
      img = `<image class="rfurn${sel[slot] ? "" : " rghost"}" href="${R.dir}/${st}/${slot}.webp?v=${SCENE_V}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    o.push(opt.tap ? `<g class="tap" data-act="rslot-${room}-${slot}">${img}</g>` : img);
  });
  return o.join("");
}
function roomSVG(own, ghost, wall, li = 0) {
  return roomScene("living", { wall, need: li === 0 ? ["dining"] : [] });
}
// ── další místnosti domu (kreslené čelně jako obývák) ──
const wallBase = (c1, c2) =>
  RDEFS +
  `<rect width="400" height="190" fill="${c1}"/><rect width="400" height="190" fill="url(#rShade)"/><rect width="400" height="300" fill="url(#rVig)"/><rect width="400" height="7" fill="rgba(255,255,255,.6)"/>`;
const tileFloor = (a, b) =>
  `<rect y="190" width="400" height="110" fill="${a}"/>${Array.from({ length: 10 }, (_, i) => Array.from({ length: 4 }, (_, j) => ((i + j) % 2 ? `<rect x="${i * 40}" y="${190 + j * 28}" width="40" height="28" fill="${b}"/>` : "")).join("")).join("")}<rect y="190" width="400" height="110" fill="url(#rShade)" opacity=".4"/><rect y="186" width="400" height="5" fill="rgba(0,0,0,.08)"/>`;
function kitchenSVG() {
  return (
    wallBase("#eaf3ea") +
    tileFloor("#e9e3d6", "#d6ccb8") +
    // fridge
    `<ellipse cx="55" cy="252" rx="40" ry="4" fill="rgba(0,0,0,.15)"/><rect x="20" y="58" width="72" height="192" rx="8" fill="#f4f7fb" stroke="#c9d3df" stroke-width="2"/><rect x="20" y="58" width="72" height="66" rx="8" fill="#ffffff" stroke="#c9d3df" stroke-width="2"/><rect x="80" y="78" width="5" height="30" rx="2" fill="#9aa8b8"/><rect x="80" y="138" width="5" height="40" rx="2" fill="#9aa8b8"/><rect x="24" y="62" width="10" height="180" fill="rgba(255,255,255,.7)"/>` +
    // cupboards above counter
    `<rect x="190" y="48" width="118" height="64" rx="4" fill="#d9b27c" stroke="#b88a52" stroke-width="2"/><line x1="249" y1="48" x2="249" y2="112" stroke="#b88a52" stroke-width="2"/><circle cx="242" cy="96" r="3" fill="#7a4e24"/><circle cx="256" cy="96" r="3" fill="#7a4e24"/><rect x="192" y="50" width="114" height="5" fill="rgba(255,255,255,.35)"/>` +
    // oven / cooker
    `<rect x="108" y="150" width="76" height="100" rx="4" fill="#e7e9ee" stroke="#b8bdc8" stroke-width="2"/><rect x="108" y="150" width="76" height="12" fill="#3a3d44"/><circle cx="128" cy="156" r="4" fill="#666"/><circle cx="164" cy="156" r="4" fill="#666"/><rect x="118" y="176" width="56" height="58" rx="4" fill="#2b2e35"/><rect x="122" y="180" width="48" height="20" rx="3" fill="rgba(255,190,90,.45)"/><rect x="124" y="168" width="44" height="4" rx="2" fill="#9aa0aa"/>` +
    // counter with sink
    `<rect x="186" y="160" width="200" height="90" fill="#c99a62"/><rect x="186" y="152" width="200" height="10" rx="2" fill="#f2efe8" stroke="#d2ccbf"/><rect x="214" y="153" width="64" height="9" rx="3" fill="#aab4c0"/><path d="M246 152 v-18 h14" stroke="#9aa8b8" stroke-width="4" fill="none" stroke-linecap="round"/><line x1="286" y1="168" x2="286" y2="246" stroke="#a87a44" stroke-width="2"/><circle cx="278" cy="205" r="3" fill="#6a4320"/><circle cx="294" cy="205" r="3" fill="#6a4320"/>` +
    // cup and plate
    `<ellipse cx="360" cy="152" rx="20" ry="4" fill="#fff" stroke="#c9c2b6"/><ellipse cx="360" cy="151" rx="12" ry="2" fill="#efe9de"/><path d="M318 134 h18 v14 a3 3 0 0 1 -3 3 h-12 a3 3 0 0 1 -3 -3z" fill="#e0614f"/><path d="M336 137 a5 5 0 0 1 0 9" stroke="#e0614f" stroke-width="2.5" fill="none"/><rect x="320" y="136" width="4" height="12" fill="rgba(255,255,255,.35)"/>`
  );
}
function bedroomSVG() {
  return (
    wallBase("#e7e2f4") +
    `<rect y="190" width="400" height="110" fill="url(#rFloor)"/>${[210, 232, 258, 284].map((y) => `<line x1="0" y1="${y}" x2="400" y2="${y}" stroke="rgba(70,35,10,.2)" stroke-width="1.3"/>`).join("")}` +
    // shelf with books
    `<rect x="88" y="96" width="76" height="6" rx="2" fill="#a56d38"/><rect x="96" y="70" width="10" height="26" fill="#3b6fd8"/><rect x="107" y="74" width="9" height="22" fill="#e0614f"/><rect x="117" y="68" width="11" height="28" fill="#3fae5a"/><rect x="132" y="76" width="22" height="20" rx="2" fill="#ffd23f" transform="rotate(-12 143 86)"/>` +
    // clock
    `<circle cx="241" cy="68" r="17" fill="rgba(0,0,0,.12)"/><circle cx="240" cy="66" r="17" fill="#fff" stroke="#2a1d14" stroke-width="3"/><path d="M240 66 V54 M240 66 H249" stroke="#2a1d14" stroke-width="2.5" stroke-linecap="round"/>` +
    // wardrobe
    `<ellipse cx="342" cy="252" rx="46" ry="4" fill="rgba(0,0,0,.15)"/><rect x="300" y="46" width="84" height="204" rx="5" fill="#c98b4f" stroke="#9a6532" stroke-width="2"/><line x1="342" y1="50" x2="342" y2="246" stroke="#9a6532" stroke-width="2"/><rect x="334" y="140" width="4" height="20" rx="2" fill="#5a3a1a"/><rect x="346" y="140" width="4" height="20" rx="2" fill="#5a3a1a"/><rect x="304" y="50" width="8" height="194" fill="rgba(255,255,255,.18)"/>` +
    // bed
    `<ellipse cx="150" cy="256" rx="120" ry="6" fill="rgba(0,0,0,.15)"/><rect x="30" y="120" width="22" height="134" rx="6" fill="#8a5a2b"/><rect x="40" y="186" width="232" height="52" rx="8" fill="#f4efe6" stroke="#d8cdb8"/><rect x="262" y="176" width="14" height="78" rx="5" fill="#8a5a2b"/><rect x="44" y="238" width="10" height="16" fill="#6a4320"/><rect x="254" y="238" width="10" height="16" fill="#6a4320"/>` +
    // pillow + blanket
    `<rect x="58" y="164" width="62" height="30" rx="12" fill="#ffffff" stroke="#d8d0c2" stroke-width="2"/><path d="M64 170 q26 -6 50 0" stroke="rgba(0,0,0,.08)" stroke-width="3" fill="none"/><path d="M118 180 h154 v52 q-77 14 -154 0z" fill="#e0614f"/><path d="M118 180 h154 v8 h-154z" fill="#f08a76"/><path d="M140 200 h100 M150 216 h90" stroke="rgba(255,255,255,.25)" stroke-width="3"/>`
  );
}
function bathroomSVG() {
  return (
    wallBase("#e3f1f6") +
    `${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 40}" y1="110" x2="${i * 40}" y2="190" stroke="rgba(0,80,110,.08)"/>`).join("")}<line x1="0" y1="110" x2="400" y2="110" stroke="rgba(0,80,110,.1)"/><line x1="0" y1="150" x2="400" y2="150" stroke="rgba(0,80,110,.08)"/>` +
    tileFloor("#dfe9ee", "#c9d8df") +
    // shower
    `<path d="M44 0 V70 h14" stroke="#9aa8b8" stroke-width="5" fill="none"/><path d="M38 70 h32 l-6 12 h-20z" fill="#b8c4d0"/>${[44, 52, 60].map((x) => `<line x1="${x}" y1="88" x2="${x - 4}" y2="150" stroke="#8fd3f4" stroke-width="2" stroke-dasharray="5 7"/>`).join("")}` +
    // bath
    `<ellipse cx="96" cy="254" rx="84" ry="5" fill="rgba(0,0,0,.15)"/><path d="M14 196 h164 v22 a32 32 0 0 1 -32 32 h-100 a32 32 0 0 1 -32 -32z" fill="#ffffff" stroke="#c9d3df" stroke-width="2"/><rect x="10" y="190" width="172" height="10" rx="5" fill="#f4f7fb" stroke="#c9d3df"/><path d="M24 206 h120" stroke="rgba(143,211,244,.7)" stroke-width="6" stroke-linecap="round"/>` +
    // mirror + sink + soap
    `<rect x="198" y="44" width="66" height="80" rx="30" fill="#cfe9f5" stroke="#9aa8b8" stroke-width="3"/><path d="M212 60 l18 -10 M212 74 l30 -18" stroke="#fff" stroke-width="3" opacity=".8"/><rect x="200" y="150" width="62" height="16" rx="6" fill="#fff" stroke="#c9d3df" stroke-width="2"/><rect x="224" y="166" width="14" height="80" fill="#f4f7fb" stroke="#c9d3df"/><path d="M231 150 v-10 h8" stroke="#9aa8b8" stroke-width="3" fill="none"/><rect x="246" y="142" width="14" height="8" rx="3" fill="#ff9ab8"/>` +
    // towel
    `<rect x="276" y="76" width="44" height="4" rx="2" fill="#9aa8b8"/><path d="M282 80 h32 v58 h-32z" fill="#3fae5a"/><path d="M282 124 h32" stroke="#fff" stroke-width="3"/>` +
    // toilet
    `<ellipse cx="335" cy="252" rx="34" ry="4" fill="rgba(0,0,0,.15)"/><rect x="340" y="138" width="40" height="56" rx="6" fill="#fff" stroke="#c9d3df" stroke-width="2"/><path d="M302 196 h64 v10 a32 30 0 0 1 -26 30 l4 14 h-20 l4 -14 a32 30 0 0 1 -26 -30z" fill="#fff" stroke="#c9d3df" stroke-width="2"/><ellipse cx="334" cy="196" rx="34" ry="6" fill="#f4f7fb" stroke="#c9d3df" stroke-width="2"/>`
  );
}
