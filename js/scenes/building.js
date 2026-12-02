// Obrazovka budovy (Z-73): levely budovy, zámky, hlavička, navigace mezi levely.

const tKey = (k, i) => {
  const T = TOPIC[k] && TOPIC[k][i];
  return (T && T.key) || (i ? `${k}${i + 1}` : k);
};
const tDone = (k, i) => !!(C().quiz || {})[tKey(k, i)];
const tOpen = (k, i) =>
  tDone(k, i) || (TGATE[k][i] || 1) <= (C().ch || 0) || (k === "body" && i === 0 && C().onb === 2);
function tLim(k) {
  const first = TOPIC[k].findIndex((_, i) => !tDone(k, i));
  let lim = first < 0 ? TOPIC[k].length - 1 : first;
  while (lim > 0 && !tOpen(k, lim)) lim--;
  return lim;
}
function lockCard(k) {
  const i = tCur(k);
  if (tOpen(k, i)) return false;
  $("#game").innerHTML =
    `<div class="ccard lockc big"><div><b>🔒 ${bi({ en: "Not yet", es: "Todavía no", cs: "Zatím zamčeno" })}</b><span>${unlockTxt(TGATE[k][i])} v hlavní budově. Tam se naučíš gramatiku, kterou tu budeš potřebovat.</span></div><button class="btn" data-go="tomap">← ${bi({ en: "Map", es: "Mapa", cs: "Mapa" })}</button></div>`;
  return true;
}
function tCur(k) {
  const c = C();
  c.tsel = c.tsel || {};
  const lim = tLim(k);
  let s = c.tsel[k];
  if (s == null || s > lim) s = lim;
  return s;
}
function tChips(k) {
  const cur = tCur(k),
    first = TOPIC[k].findIndex((_, i) => !tDone(k, i)),
    Lg = L();
  return `<div class="chips tchips">${TOPIC[k]
    .map((t, i) => {
      const open = first < 0 || i <= first;
      return `<button class="chip${i === cur ? " on" : ""}" ${open ? `data-act="tsel-${k}-${i}"` : "disabled"}>${tDone(k, i) ? "✓" : open ? "" : "🔒"} ${i + 1}. ${esc(t.t[Lg])}</button>`;
    })
    .join("")}</div>`;
}
const coinPill = () => `<span class="coin">🪙 ${C().coins}</span>`;
const VIEW_GB = {
  zoo: "zoo",
  farm: "farm",
  market: "market",
  house: "house",
  shopb: "shop",
  me: "me",
  petv: "pet",
};
function topHead(title, cs, extra = "", sub = "", cls = "") {
  const gb = VIEW_GB[view];
  return `<div class="thead${cls}"><button class="ib ico" data-go="tomap" aria-label="Mapa">${uic("back", "hbk")}</button><div class="tt"><b>${esc(title)}</b>${cs ? `<small>${esc(cs)}</small>` : ""}${sub}</div>${extra}${gb && view !== "game" ? `<button class="ib wide gbtn" data-act="games-${gb}" aria-label="Hry">${uic("games")} <span>Hry</span></button>` : ""}${helpBtn}</div>`;
}
// ── Z-73 obrazovka budovy: nízká lišta, stavový štítek u hlavní stavby ve scéně, učení přes celou obrazovku ──
let LFS = null;
const starIc = (n) =>
  `<span class="bst" aria-label="${n} z 5 hvězd">${[0, 1, 2, 3, 4].map((i) => uic(i < n ? "star" : "star-empty", "sti")).join("")}</span>`;
function bhead(id, title, cs) {
  const rd = (eco().revDay || {})[id] === new Date().toDateString(),
    e = ecoTick(),
    v = Math.floor((e.bank || {})[id] || 0),
    op = ECO.BASE[id] && orderPool(id).length;
  const chips =
    `<span class="bchip" title="Obyvatelé města">${uic("people")}${population()}</span>${id === "farm" ? `<span class="bchip" title="Jídlo na skladě (porce)">🍽️${Math.floor(eco().food.stock)}</span>` : ""}` +
    `<button class="bchip rv${rd ? " dim" : ""}" data-act="review-${id}" aria-label="Opakovat slova" title="${rd ? "Opakovat slova (dnes už bez odměny)" : "Opakovat slova: +1 ⭐ jednou denně"}">${uic("repeat")}${rd ? "" : "<small>+1⭐</small>"}</button>` +
    (op
      ? `<button class="bchip" data-act="orders-${id}" aria-label="Zakázky"><i class="odot"></i>${ordersFor(id).length}</button>`
      : "") +
    (v
      ? `<button class="bchip cn" data-act="collect-${id}" aria-label="Vybrat mince">${uic("coin")}${v}</button>`
      : "");
  return topHead(title, "", chips, starIc(stars(id)), " bh");
}
// pozice štítku (0–1) zvlášť pro široký obrázek a obrázek na výšku
function slab(k, id, warn) {
  const st = bStatus(k),
    N = TOPIC[k].length,
    dn = TOPIC[k].filter((_, i) => tDone(k, i)).length,
    cur = tCur(k),
    T = TOPIC[k][cur],
    [x, y] = SLAB[id][farmOri()] || [0.5, 0.5],
    Lg = L();
  return `<button class="slab${st.todo ? " todo" : ""}" data-act="learn-${k}" style="--x:${x};--y:${y}" aria-label="Učení a úkoly"><span class="sl1">${st.todo ? `<i class="odot w"></i>` : uic(st.done ? "done" : "play", "sli")}<b>${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}/${N}</b><span>${esc(T.t[Lg])}</span></span><i class="sbar"><i style="width:${Math.round((dn / N) * 100)}%"></i></i>${warn ? `<small>${warn}</small>` : ""}</button>`;
}
function learnFS(k, title) {
  return `<div class="learnfs" id="learnfs"${LFS === k ? "" : " hidden"}><div class="lfh"><b>${esc(title)}</b><button class="ib" data-act="lfclose" aria-label="Zpět do scény">${uic("close", "lfx")}</button></div>${lvNav(k)}<div id="game"></div></div>`;
}
function lvNav(k) {
  const cur = tCur(k),
    N = TOPIC[k].length,
    lim = tLim(k),
    T = TOPIC[k][cur],
    Lg = L(),
    d = tDone(k, cur),
    nx = cur + 1 < N && !tOpen(k, cur + 1);
  const nums = TOPIC[k]
    .map((_, i) => {
      const o = tOpen(k, i) && i <= lim,
        dn = tDone(k, i);
      return `<button class="lvb${dn ? " ok" : ""}${i === cur ? " cur" : ""}${o ? "" : " lk"}" data-act="${o ? `tsel-${k}-${i}` : `tlock-${k}-${i}`}" aria-label="Level ${i + 1}">${o ? (dn ? "✓" : i + 1) : "🔒"}</button>`;
    })
    .join("");
  const right =
    cur < lim
      ? `data-act="tsel-${k}-${cur + 1}"`
      : cur + 1 < N
        ? `data-act="tlock-${k}-${cur + 1}"`
        : "disabled";
  return `<div class="lvnav"><button class="ib" ${cur > 0 ? `data-act="tsel-${k}-${cur - 1}"` : "disabled"} aria-label="Předchozí level">‹</button><div class="lvc"><div class="lvt"><span class="lvn">${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}<i>/${N}</i></span><b>${esc(T.t[Lg])}</b><small>${esc(T.t.cs)}</small><span class="rw">${d ? "✓" : tOpen(k, cur) ? "🎁 20 🪙" : ""}</span></div><div class="lvbs">${nums}</div></div><button class="ib${cur >= lim && cur + 1 < N ? " lkb" : ""}" ${right} aria-label="Další level">${cur < lim || cur + 1 >= N ? "›" : "🔒"}</button></div>${d && cur === lim && nx ? `<div class="lockban"><span class="e">🔒</span><div><b>Level ${cur + 2} je zatím zamčený</b><span><b>${unlockTxt(TGATE[k][cur + 1])}</b> v hlavní budově. Tam se naučíš gramatiku, kterou bude level potřebovat.</span></div><button class="btn sm" data-go="tomap">🏛️ ${bi({ en: "Main building", es: "Edificio principal", cs: "Hlavní budova" })}</button></div>` : ""}`;
}
