// Obrazovka budovy (Z-73): levely budovy, zámky, hlavička, navigace mezi levely.

const tKey = (k, i) => {
  const T = TOPIC[k] && TOPIC[k][i];
  return (T && T.key) || (i ? `${k}${i + 1}` : k);
};
const tDone = (k, i) => !!(C().quiz || {})[tKey(k, i)];
const tOpen = (k, i) => tDone(k, i) || (TGATE[k][i] ?? 1) <= progV(); // Z-160 i zlomky kap. 1 (0.5 = po L2)
function tLim(k) {
  const first = TOPIC[k].findIndex((_, i) => !tDone(k, i));
  let lim = first < 0 ? TOPIC[k].length - 1 : first;
  while (lim > 0 && !tOpen(k, lim)) lim--;
  return lim;
}
// Z-155 proč je level zamčený: null = hratelný; jinak { ic, t (nápis), s (podrobně) }
const dayAt = () => `zítra ráno od ${CLOCK.DAY_H}:00`;
function lockWhy(k, i = tCur(k)) {
  if (tDone(k, i)) return null;
  if (!tOpen(k, i))
    return {
      ic: "🔒",
      t: unlockTxt(TGATE[k][i]),
      s: "Tam se naučíš gramatiku, kterou tu budeš potřebovat.",
    };
  const first = TOPIC[k].findIndex((_, j) => !tDone(k, j));
  if (first >= 0 && i > first)
    return {
      ic: "🔒",
      t: `Nejdřív dokonči level ${first + 1}${bldLocked() ? ` – půjde to ${dayAt()}` : ""}.`,
      s: "",
    };
  if (bToday(k) && !bldLocked())
    return {
      ic: "🌙",
      t: "Tady už máš dnešní level hotový.",
      s: `Další level tady ${dayAt()}. Dnes se nauč něco v jiné budově – nebo tu procvičuj a hraj hry.`,
    };
  if (bldLocked())
    return {
      ic: "🌙",
      t: day1() ? "Dnes už máš hotovo." : `Dnešní ${DAY_BLD} levely slov v budovách máš hotové.`,
      s: `Další nové levely ${dayAt()}. Teď můžeš procvičovat a hrát hry.`,
    };
  return null;
}
// zamčený level: scénu nakreslí topicGame zešedlou s nápisem (Z-155), tady jen důvod
function lockCard(k) {
  return lockWhy(k);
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
// Z-148 mince jen tam, kde se nakupuje (obchod, stavba, nákup zvířete): čip a „Máš: 🪙 N“
const coinPill = () => `<span class="coin">🪙 ${C().coins}</span>`;
const haveCoins = () => `<p class="have">Máš: 🪙 <b>${Math.floor(C().coins)}</b></p>`;
const VIEW_GB = {
  zoo: "zoo",
  farm: "farm",
  market: "market",
  house: "house",
  shopb: "shop",
  me: "me",
  petv: "pet",
  cafe: "cafe",
  station: "station",
};
function topHead(title, cs, extra = "", sub = "", cls = "") {
  const gb = VIEW_GB[view];
  return `<div class="thead${cls}">${backBtn('data-go="tomap"', "Mapa")}<div class="tt"><b>${esc(title)}</b>${cs ? `<small>${esc(cs)}</small>` : ""}${sub}</div>${extra}${gb && view !== "game" ? gBtn(gb) : ""}${helpBtn}</div>`;
}
// ── Z-73 obrazovka budovy: nízká lišta, stavový štítek u hlavní stavby ve scéně, učení přes celou obrazovku ──
let LFS = null;
const starIc = (n) =>
  `<span class="bst" aria-label="${n} z 5 hvězd">${[0, 1, 2, 3, 4].map((i) => uic(i < n ? "star" : "star-empty", "sti")).join("")}</span>`;
function bhead(id, title, cs) {
  const fd = id === "zoo" || id === "farm", // Z-174 f zoo a farma: 🍖 Nakrmit zvířata
    rd = fd ? bfDone(id) : (eco().revDay || {})[id] === CLOCK.dayStr(),
    e = ecoTick(),
    v = Math.floor((e.bank || {})[id] || 0),
    op = orderPool(id).length;
  const chips =
    `<span class="bchip bpop" title="Obyvatelé města">${uic("people")}${population()}</span>${invBtn("bchip")}` + // Z-180 d sklad (košík) v liště i v budovách
    // Z-198 c: 🍖 jen když krmení dnes chybí a bublina „Nakrmit“ není vidět (hráč ji zavřel / není mazlíček)
    (fd
      ? rd || bfBar(id)
        ? ""
        : `<button class="bchip rv feed${rd ? " dim" : " hun"}" data-act="review-${id}" aria-label="Nakrmit zvířata" title="Nakrmit zvířata – péče pro ⭐">🍖</button>`
      : `<button class="bchip rv${rd ? " dim" : ""}" data-act="review-${id}" aria-label="Opakovat slova" title="${rd ? "Opakovat slova (dnes už bez odměny)" : "Opakovat slova: +3 🪙 jednou denně"}">${uic("repeat")}</button>`) +
    (op
      ? `<button class="bchip" data-act="orders-${id}" aria-label="Zakázky"><i class="odot"></i>${ordersFor(id).length}</button>`
      : "") +
    (v
      ? `<button class="bchip cn" data-act="collect-${id}" aria-label="Vybrat mince">${uic("coin")}${v}</button>`
      : "") +
    upgChip(id);
  // Z-196 d: ⭐ jen u farmy a zoo, s produkcí; klepnutí vysvětlí
  const sub = fd
    ? `<button class="bstb" type="button" data-act="stars-${id}" aria-label="Hvězdičky ${stars(id)} z 5, produkce ${Math.round(starFx(id) * 100)} %">${starIc(stars(id))}<small>${Math.round(starFx(id) * 100)} %</small></button>`
    : "";
  // Z-198 b: na úzkém displeji je čip dalšího nákupu v řádku s názvem (lišta pak nemá řádek navíc)
  return topHead(
    title,
    "",
    `<div class="bchips">${chips}</div>`,
    sub + upgChip(id).replace('class="bchip upn', 'class="bchip upn ttu'),
    " bh",
  );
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
  return `<button class="slab${st.todo ? " todo" : ""}" data-act="learn-${k}" style="--x:${x};--y:${y}" aria-label="Učení a úkoly"><span class="sl1">${st.todo ? `<i class="odot w"></i>` : uic(st.done ? "done" : "play", "sli")}<b>${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}/${N}</b> <span>${esc(T.t[Lg])}</span></span><i class="sbar"><i style="width:${Math.round((dn / N) * 100)}%"></i></i>${warn ? `<small>${warn}</small>` : ""}</button>`;
}
function learnFS(k, title) {
  return `<div class="learnfs" id="learnfs"${LFS === k ? ' data-shown="1"' : " hidden"}><div class="lfh">${backBtn('data-act="lfclose"', "Zpět do scény")}<b>${esc(title)}</b></div>${lvNav(k)}<div id="game"></div></div>`;
}
// ── Z-179 úvodní obrazovka budovy (dům, postava, mazlíček): scéna + štítek levelu + „▶ Učit se“ + čipy ──
// Cvičení je v learnFS přes celou obrazovku (jako trh, farma a zoo). Krok plánu dne pro tuto budovu → rovnou
// cvičení (jednou denně a za level), jinak úvodní obrazovka.
const HUB_AUTO = {};
function hubAuto(k) {
  const i = tCur(k),
    key = CLOCK.today() + ":" + i,
    g = typeof gdCur === "function" ? gdCur() : null;
  if (
    LFS !== k &&
    g &&
    g.bk === k &&
    HUB_AUTO[k] !== key &&
    tOpen(k, i) &&
    !tDone(k, i) &&
    !lockCard(k)
  ) {
    LFS = k;
    HUB_AUTO[k] = key;
  }
  document.body.classList.toggle("lfs", LFS === k);
  if (LFS !== k && typeof tourTick === "function") setTimeout(() => tourTick("hub"), 900); // Z-179 d bublina u „Učit se“
}
const hubChip = (act, ico, txt, cls = "") =>
  `<button class="hchip${cls ? " " + cls : ""}" data-act="${act}" type="button">${ico}<span>${txt}</span></button>`;
function hubHTML(k, title, svg, chips) {
  const cur = tCur(k),
    N = TOPIC[k].length,
    dn = TOPIC[k].filter((_, i) => tDone(k, i)).length,
    T = TOPIC[k][cur],
    Lg = L(),
    done = tDone(k, cur);
  return `<div class="hub"><div class="hubsc"><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${svg}</svg></div><div class="hubbar"><div class="hublab"><b>${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}/${N}</b> <span>${esc(T.t[Lg])}</span><small>${esc(T.t.cs)}</small><i class="sbar"><i style="width:${Math.round((dn / N) * 100)}%"></i></i></div><button class="btn gold hubgo" data-act="learn-${k}" type="button">▶ ${done ? "Procvičit" : "Učit se"} – Level ${cur + 1}</button>${chips ? `<div class="hubchips">${chips}</div>` : ""}</div></div>${learnFS(k, title)}`;
}
// 14. 12. (Jakub): při prvním otevření úvodní obrazovky (Já, …) krátké seznámení – co tu najdu a k čemu to je
function hubTour(k, rows) {
  const c = C(),
    t = c.htour || (c.htour = {});
  if (t[k] || document.querySelector(".modal") || (typeof onbStage === "function" && onbStage()))
    return;
  t[k] = 1;
  save();
  setTimeout(
    () =>
      openModal(
        `<h2>👋 Co tu najdeš</h2><div class="tourl">${rows.map(([i, h, p]) => `<div class="tourr"><b class="touri">${String(i).startsWith("<") ? i : esc(i)}</b><div><b>${esc(h)}</b><p>${esc(p)}</p></div></div>`).join("")}</div><button class="btn gold wide" data-close>Rozumím</button>`,
      ),
    350,
  );
}
// akce z okna (mimo #cityBody) – předat obsluze klepnutí ve městě
function actGo(a) {
  const t = document.createElement("button");
  t.dataset.act = a;
  t.hidden = true;
  body().appendChild(t);
  t.click();
  t.remove();
}
function hubModal(html) {
  openModal(`${html}<button class="btn ghost wide" data-close>Zavřít</button>`, (b) =>
    b.querySelectorAll("[data-act]").forEach(
      (x) =>
        (x.onclick = (e) => {
          e.preventDefault();
          closeModal();
          actGo(x.dataset.act);
        }),
    ),
  );
}
let LVGRID = "";
// mřížka levelů (dřívější řada tlačítek) jako vyskakovací panel
const lvGrid = () =>
  openModal(
    `<h2>Levely</h2><div class="lvbs grid">${LVGRID}</div><button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) =>
      b
        .querySelectorAll("[data-act]")
        .forEach((x) => x.addEventListener("click", () => closeModal())),
  );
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
  // Z-139 nízký přepínač: ‹ · štítek + název (1 řádek), česky (1 řádek), pruh teček · ›; mřížka levelů po klepnutí na tečky
  const dots = TOPIC[k]
    .map((_, i) => {
      const o = tOpen(k, i) && i <= lim;
      return `<i class="${tDone(k, i) ? "ok" : ""}${i === cur ? " cur" : ""}${o ? "" : " lk"}"></i>`;
    })
    .join("");
  LVGRID = nums;
  return `<div class="lvnav"><button class="ib" ${cur > 0 ? `data-act="tsel-${k}-${cur - 1}"` : "disabled"} aria-label="Předchozí level">‹</button><div class="lvc"><div class="lvt"><span class="lvn">${Lg === "es" ? "Nivel" : "Level"} ${cur + 1}<i>/${N}</i></span><b>${esc(T.t[Lg])}</b></div><div class="lvt2"><small>${esc(T.t.cs)}</small><button class="lvdots" data-act="lvgrid" aria-label="Všechny levely">${dots}</button></div></div><button class="ib${cur >= lim && cur + 1 < N ? " lkb" : ""}" ${right} aria-label="Další level">${cur < lim || cur + 1 >= N ? "›" : "🔒"}</button></div>${d && cur === lim && nx ? `<div class="lockban"><span>🔒 <b>Level ${cur + 2}</b> · ${unlockTxt(TGATE[k][cur + 1])}</span><button class="btn sm ghost lbmap" data-go="tomap" aria-label="Zpět na mapu">${uic("map", "lbi")}<span>Mapa</span></button></div>` : ""}`;
}

// Z-138 c: velké zlaté tlačítko her s počtem a hvězdami („🎮 Hry 3 · ⭐ 4/9“)
function gBtn(gb) {
  const s = gStats(gb);
  // Z-186 j: bez her (zamčené) jen ikona – nápis „Hry“ se do úzkého tlačítka nevešel
  if (!s.n)
    return `<button class="ib gbtn" data-act="games-${gb}" aria-label="Hry">${uic("games")}</button>`;
  return `<button class="ib wide gbtn gold" data-act="games-${gb}" aria-label="Hry">${uic("games")} <span><em class="gw">Hry </em>${s.n} · ⭐ ${s.s}/${s.max}</span></button>`;
}
