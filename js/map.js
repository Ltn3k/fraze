// Mapa města: rozměry a natočení, parcely, denní doba, kreslení mapy (mapSVG), vykreslení obrazovky mapy (renderMap).

const INNER = [0, 1, 2, 3, 4, 5],
  OUTER = { 6: { id: "doctor", ch: 10 }, 7: { id: "station", ch: 10 } };
let PORT = false,
  mapFitT = 0;
// Z-65 na výšku: otevřená klávesnice zmenší výšku okna, ale telefon je pořád na výšku
// Z-78 orientace se NEurčuje z innerWidth/innerHeight: s interactive-widget=resizes-content je otevřená klávesnice zmenší a telefon na výšku by vypadal naležato
const typingNow = () => {
  const f = document.activeElement;
  return (
    (!!f &&
      /INPUT|TEXTAREA|SELECT/.test(f.tagName) &&
      !f.readOnly &&
      !/checkbox|radio|range|button/.test(f.type || "")) ||
    (f && f.isContentEditable)
  );
};
const isMob = () =>
  Math.min(screen.width, screen.height) < 760 &&
  (matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0);
let LAND0 = null;
function isLand() {
  if (isMob()) {
    const t = screen.orientation && screen.orientation.type;
    if (t) return t.startsWith("landscape");
    if (typeof window.orientation === "number") return Math.abs(window.orientation) === 90;
    return screen.width > screen.height;
  }
  // počítač / bez dotyku: podle okna, ale během psaní drž poslední stav
  if (typingNow() && LAND0 !== null) return LAND0;
  return (LAND0 = innerWidth > innerHeight);
}
const isPort = () => innerWidth < 760 && !isLand();
const sp = (k) => (PORT && SLOTP_P[k]) || SLOTP[k];
let MW = 1344,
  MH = 760,
  MOX = 280,
  MOY = -26,
  MS = 2,
  MIMG = "img/map-vesnice.webp?v=12051340";
let VB = { x: 0, y: 0, w: MW, h: MH };
// výška mapy na výšku = obrazovka bez horního okraje a panelu budov
const PORT_FREE = 0; // Z-111 panel budov pod mapou nahradily ikonky na mapě
function mapVB() {
  PORT = isPort();
  if (!PORT) {
    MW = 1344;
    MH = 760;
    MOX = 280;
    MOY = -26;
    MS = 2;
    MIMG = NIGHT() ? "img/map-vesnice-noc.webp?v=12062230" : "img/map-vesnice.webp?v=12051340";
    if (typeof roadOn === "function" && roadOn())
      MIMG = NIGHT()
        ? `img/map-vesnice-silnice-noc.webp?v=${MAPV}`
        : `img/map-vesnice-silnice.webp?v=${MAPV}`; // Z-189
    return (VB = { x: 0, y: 0, w: MW, h: MH });
  }
  MW = 760;
  MH = 1344;
  MS = 1.8;
  MOX = 380 - MS * 200;
  MOY = 643 - MS * 168;
  MIMG = NIGHT()
    ? "img/map-vesnice-vyska-noc.webp?v=12062230"
    : "img/map-vesnice-vyska.webp?v=12051340";
  if (typeof roadOn === "function" && roadOn())
    MIMG = NIGHT()
      ? `img/map-vesnice-vyska-silnice-noc.webp?v=${MAPV}`
      : `img/map-vesnice-vyska-silnice.webp?v=${MAPV}`; // Z-189
  // Z-107 mapa přesně na výšku plochy hry (obrazovka se neposouvá; panel budov už není pod mapou)
  const bd = document.getElementById("cityBody"),
    W = Math.max(300, innerWidth),
    H = Math.max(
      360,
      bd && bd.clientHeight > 200
        ? bd.clientHeight
        : (window.visualViewport && !document.body.classList.contains("kbd")
            ? visualViewport.height
            : innerHeight) -
            PORT_FREE -
            (DEV() ? 42 : 0),
    ),
    a = W / H;
  if (a < MW / MH) {
    const w = Math.max(560, MH * a);
    return (VB = { x: (MW - w) / 2, y: 0, w, h: w / a });
  }
  const h = MW / a;
  return (VB = { x: 0, y: Math.min(MH - h, Math.max(0, 643 - h / 2)), w: MW, h });
}
const mpos = (x, y) => [MOX + MS * x, MOY + MS * y];
// Z-161 zlomková brána: „po kapitole 2, levelu 1 – …“ (n = 1.25 = kap. 1 hotová + 1 level kap. 2)
const gateLv = (n) => {
  const c0 = Math.floor(n),
    st = c0 ? CHEND[c0 - 1] : 0;
  return st + Math.round((n - c0) * (CHEND[c0] - st));
};
// Z-206: „po 3. lekci kapitoly 1“ / „po kapitole 2“ (pro texty o stavbách, průvodce a cíle)
const gateTxt = (n) =>
  n % 1
    ? `po ${gateLv(n) - (Math.floor(n) ? CHEND[Math.floor(n) - 1] : 0)}. lekci kapitoly ${Math.floor(n) + 1}`
    : `po kapitole ${n}`;
const unlockTxt = (n) =>
  n >= 99
    ? "brzy"
    : n % 1
      ? `Otevře se ${gateTxt(n)} – ${LV[gateLv(n) - 1].t.cs}`
      : `Otevře se po kapitole ${n} – ${CHS[n - 1] ? CHS[n - 1].t.cs : ""}`;
const IMPL = ["zoo", "shop", "farm", "market", "cafe"]; // Z-190 kavárna po kap. 8
const avail = (pl) =>
  IMPL.includes(pl.id) && (progV() >= needLv(pl) || (pl.id === "zoo" && slots().zoo != null)); // Z-206 zlomkové brány (zoo po kap. 1 L3)
// Z-161 zoo po testu kap. 1 (STORY), trh po kap. 2
function slots() {
  const c = C();
  if (!c.slots) {
    c.slots = {};
    if (c.b.shop) c.slots.shop = 0;
    save();
  }
  return c.slots;
}
const pendingPick = () => PLOTS.find((pl) => avail(pl) && slots()[pl.id] == null);
const freeSlots = () => {
  const u = Object.values(slots());
  return INNER.filter((k) => !u.includes(k));
};
// 6. 12. (Jakub): noční město – když je den splněný a další level se otevře až zítra (dayLocked),
// mapa i budovy se přepnou na namalovanou noční verzi (rozsvícená okna), postavy potemní, létají světlušky.
// Na zkoušku: ?tod=noc
function NIGHT() {
  const q = new URLSearchParams(location.search).get("tod");
  if (q) return q === "noc";
  try {
    return typeof dayLocked === "function" && !!dayLocked();
  } catch (e) {
    return false;
  }
}
// denní doba: night · blue · day · gold
function tod() {
  if (NIGHT()) return "noc";
  const q = new URLSearchParams(location.search).get("tod");
  if (q) return q;
  const h = CLOCK.date().getHours() + CLOCK.date().getMinutes() / 60;
  return h < 5 || h >= 21 ? "night" : h < 7.5 || h >= 19.5 ? "blue" : h >= 16.5 ? "gold" : "day";
}
function todLayer(t) {
  if (t === "noc") {
    // světlušky: malé teplé tečky, pomalu blikají a plují
    const ff = Array.from({ length: 18 }, (_, k) => {
      const x = ((k * 197) % 97) / 97,
        y = ((k * 131) % 89) / 89,
        d = 3 + (k % 5);
      return `<circle class="ffly" cx="${(x * MW).toFixed(0)}" cy="${(y * MH).toFixed(0)}" r="${k % 3 ? 2.2 : 3}" fill="#ffe27a" style="animation-delay:-${(k * 0.7).toFixed(1)}s;animation-duration:${d}s"/>`;
    }).join("");
    return `<radialGradient id="nv" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#0a1430" stop-opacity="0"/><stop offset="1" stop-color="#0a1430" stop-opacity=".45"/></radialGradient><rect width="${MW}" height="${MH}" fill="url(#nv)"/>${ff}`;
  }
  if (t === "day")
    return `<rect width="${MW}" height="${MH}" fill="#fff8e0" opacity=".06" style="mix-blend-mode:screen"/>`;
  if (t === "gold")
    return `<rect width="${MW}" height="${MH}" fill="#ff9a3c" opacity=".28" style="mix-blend-mode:multiply"/><radialGradient id="tg" cx=".85" cy=".1" r=".9"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient><rect width="${MW}" height="${MH}" fill="url(#tg)" style="mix-blend-mode:screen"/>`;
  const lights = `<radialGradient id="tl"><stop offset="0" stop-color="#ffd76a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>${[
    [190, 158, 22],
    [214, 166, 16],
    [200, 192, 30],
  ]
    .map(
      ([x, y, r]) =>
        `<circle cx="${MOX + MS * x}" cy="${MOY + MS * y}" r="${r * 2}" fill="url(#tl)" style="mix-blend-mode:screen"/>`,
    )
    .join("")}`;
  if (t === "blue")
    return (
      `<rect width="${MW}" height="${MH}" fill="#4d6fc4" opacity=".42" style="mix-blend-mode:multiply"/><rect width="${MW}" height="${MH}" fill="#9ab8ff" opacity=".12" style="mix-blend-mode:screen"/>` +
      lights.replace(/\.95/, ".6")
    );
  return (
    `<rect width="${MW}" height="${MH}" fill="#1a2550" opacity=".66" style="mix-blend-mode:multiply"/><rect width="${MW}" height="${MH}" fill="#203a80" opacity=".18" style="mix-blend-mode:screen"/>` +
    lights +
    [
      [60, 30],
      [140, 14],
      [330, 24],
      [372, 60],
      [250, 10],
      [30, 380],
      [390, 340],
    ]
      .map(
        ([x, y], k) =>
          `<circle cx="${x * 3.36}" cy="${y}" r="${k % 2 ? 1 : 1.4}" fill="#fff" opacity=".8"/>`,
      )
      .join("")
  );
}
function walkSVG(p, c) {
  const path =
    "M254 214 C268 238 236 250 200 250 C162 250 134 238 136 216 C137 206 144 200 152 200";
  const av = `<g><animateMotion dur="16s" path="${path}" keyPoints="0;1;1;0" keyTimes="0;.45;.55;1" calcMode="linear" fill="freeze"/><g class="walkbob">${`<image href="img/map/${p.g === "f" ? "girl" : "boy"}.webp?v=${MAPV}" x="-28" y="-54" width="56" height="56"/>`}</g></g>`;
  const dog = c.pet
    ? `<g><animateMotion dur="16s" begin=".7s" path="${path}" keyPoints="0;1;1;0" keyTimes="0;.45;.55;1" calcMode="linear" fill="freeze"/><g class="walkbob d"><image href="img/map/${c.pet.kind === "cat" ? "cat" : "dog"}.webp?v=${MAPV}" x="-22" y="-40" width="44" height="44"/></g></g>`
    : "";
  return `<g class="tap" data-act="me">${dog}${av}</g>`;
}
function plotCover(k, sign, gate) {
  // 5. 12. (Jakub): parcely jsou z mapy pryč (tráva v podkladu) – na volném místě jen cedulka se zámkem
  const [x, y] = sp(k);
  // Z-189 b: u nádraží závora (červenobílé rameno)
  const bar = gate
    ? `<g transform="translate(14,6)"><rect x="-1.5" y="-10" width="3" height="14" fill="#5b4a35"/><rect x="0" y="-10" width="34" height="3.5" rx="1.5" class="gatebar"/></g>`
    : "";
  return sign
    ? `<g transform="translate(${x},${y})"><g class="tap" data-act="plotlock-${k}"><rect x="-44" y="-36" width="88" height="76" fill="transparent"/>${bar}<ellipse cx="-4.5" cy="14" rx="9" ry="3" fill="rgba(40,60,20,.25)"/><rect x="-6" y="-2" width="3" height="16" fill="#7a5530"/><rect x="-20" y="-16" width="30" height="16" rx="3" fill="#c98b4f" stroke="#7a5530" stroke-width="1.5"/><text x="-5" y="-4.5" font-size="10" text-anchor="middle">🔒</text></g></g>`
    : "";
}
function mapSVG(pick, walkTo) {
  mapVB();
  const c = C(),
    p = P(),
    Lg = L(),
    out = [DEFS],
    S_ = slots(),
    t = tod();
  const used = Object.values(S_);
  // zakryté parcely: vše, co není postavené (při stavění se odkryjí volné vnitřní)
  INNER.forEach((k) => {
    if (!used.includes(k) && !pick) out.push(plotCover(k, true));
  });
  // Z-189 b: nádraží (parcela 7) je dole na okruhu – dokud není, zamčená cedulka se závorou (i na telefonu)
  if (!PORT) out.push(plotCover(6, true));
  if ((typeof roadOn !== "function" || !roadOn()) && S_.station == null)
    out.push(plotCover(7, true, true));
  PLOTS.forEach((pl) => {
    const k = S_[pl.id];
    if (k == null) return;
    const [x, y] = sp(k),
      T = `transform="translate(${x.toFixed(1)},${y.toFixed(1)})"`;
    // Z-132 stavba přes noc: lešení a štítek „Hotovo zítra ráno“
    if (!bReady(pl.id))
      return out.push(
        `<g class="tap" data-act="building-${pl.id}" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/><g transform="translate(0,6)">${siteArt()}</g>${banner("Hotovo zítra ráno", 44)}</g>`,
      );
    if (pl.id === "zoo") {
      const n = TOPIC.zoo.filter((_, i) => tDone("zoo", i)).length;
      out.push(
        `<g class="tap" data-act="zoo" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("zoo", 92, 22)}${mimg("zookeeper", 30, 26).replace('x="-15"', 'x="22"')}</g>`,
      );
    } else if (pl.id === "market")
      out.push(
        `<g class="tap" data-act="market" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("market", 88, 22)}</g>`,
      );
    else if (pl.id === "station")
      // Z-193 obrázek nádraží je ve vrstvě dopravy (js/traffic.js), tady jen klikací místo
      out.push(
        `<g class="tap" data-act="station" ${T}><rect x="-46" y="-50" width="92" height="76" fill="transparent"/></g>`,
      );
    else if (pl.id === "cafe")
      out.push(
        `<g class="tap" data-act="cafe" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("cafe", 86, 22)}</g>`,
      );
    else if (pl.id === "farm")
      out.push(
        `<g class="tap" data-act="farm" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("farm", 90, 22)}${mimg("farmer", 30, 26).replace('x="-15"', 'x="22"')}</g>`,
      );
    else if (pl.id === "shop" && c.b.shop)
      out.push(
        `<g class="tap" data-act="shop" ${T}><rect x="-44" y="-36" width="88" height="80" fill="transparent"/>${mimg("shop", 88, 22)}</g>`,
      );
    else
      out.push(
        `<g class="tap" data-act="build-${pl.id}" ${T}><g transform="translate(0,6)">${siteArt()}</g><g class="pulse" transform="translate(0,-14)">${badge("+", "g", 13)}</g>${banner(pl[Lg], 26)}</g>`,
      );
  });
  out.push(
    `<g class="tap" data-act="home" transform="translate(200,168)"><rect x="-46" y="-54" width="92" height="88" fill="transparent"/></g>`,
  );
  // Z-165 psí bouda z obchodu: výřez v perspektivě budov vedle domu (kočka má košík ve scéně mazlíčka)
  if (c.own && c.own.home && c.pet && c.pet.kind !== "cat")
    out.push(
      `<image class="kennel" href="img/map/kennel.webp?v=${MAPV}" x="62" y="186" width="36" height="36"/>`,
    );
  if (c.pet)
    out.push(
      `<g transform="translate(150,214)"><ellipse rx="10" ry="4" fill="#5b8fd6"/><ellipse cy="-2" rx="7.5" ry="2.3" fill="${hunger() > 40 ? "#b8864a" : "#cfe0f5"}"/></g>`,
    );
  out.push(decoSVG());
  out.push(transportSVG());
  // Z-117 postava je na mapě až od kroku seznámení, kdy se představuje (onb 2); poprvé se „vynoří“
  const meOn = ONB() >= 2,
    meNew = ONB() === 2 && !(c.onbSeen || {})["2"];
  // Z-145 postava a mazlíček stojí na svém místě a „žijí“ (animace v mapchips / ambient.js), nechodí po mapě
  if (walkTo) out.push(walkersSVG(walkTo));
  else {
    if (p.g && meOn)
      out.push(
        `<g class="tap" data-act="me" transform="translate(258,218)"><g class="${meNew ? "avin" : ""}">${
          // 6. 12. (Jakub): na počítači menší klikací plocha postavy, ať nepřekrývá budovy kolem
          innerWidth >= 900 && innerWidth > innerHeight
            ? `<rect x="-20" y="-66" width="40" height="72" fill="transparent"/>`
            : `<rect x="-10" y="-86" width="40" height="112" fill="transparent"/>` // 7. 12.: i na telefonu užší, ať nepřekrývá dům
        }</g></g>`,
      );
    if (c.pet) {
      const h = hunger();
      out.push(
        `<g class="tap" data-act="pet" transform="translate(115,144) scale(.75)"><rect x="-4" y="-8" width="64" height="96" fill="transparent"/>${h < 40 ? `<g transform="translate(46,-6)"><circle r="14" fill="#fff" stroke="#e0614f" stroke-width="3"/><text y="6" text-anchor="middle" font-size="18" font-weight="700" fill="#e0614f">!</text></g>` : ""}</g>`,
      );
    }
  }
  if (pick)
    freeSlots().forEach((k) => {
      const [x, y] = sp(k);
      out.push(
        `<g class="drop tap" data-slot="${k}" data-act="slot-${k}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="-40" y="-32" width="80" height="64" rx="10" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5"/><g class="pulse">${badge("+", "g", 14)}</g></g>`,
      );
    });
  const L_ = todLayer(t);
  return `<svg class="map tod-${t}${PORT ? " port" : ""}" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="img" aria-label="Map"><image href="${MIMG}" width="${MW}" height="${MH}"/>${typeof trafficSVG === "function" ? trafficSVG() : ""}<g transform="translate(${MOX},${MOY}) scale(${MS})">${out.join("")}</g><g pointer-events="none">${L_}</g></svg>`;
}
function nextUnlocks() {
  const c = C();
  return PLOTS.filter((pl) => IMPL.includes(pl.id) && !avail(pl))
    .map(
      (pl) =>
        `<span class="unl">🔒 ${PIC[pl.id]} ${esc(pl[L()])} <i>${unlockTxt(needLv(pl))}</i></span>`,
    )
    .join("");
}
// Z-190 kavárna: výběr parcely pro každou budovu správně (dřív jen zoo / obchod)
const PICK_ES = {
    zoo: "el zoo",
    shop: "la tienda",
    market: "el mercado",
    farm: "la granja",
    cafe: "el café",
  },
  PICK_CS = { zoo: "zoo", shop: "obchod", market: "trh", farm: "farmu", cafe: "kavárnu" };
function renderPick(pl) {
  body().innerHTML = `<div class="pickh"><span class="pbig">${PIC[pl.id]}</span><div><b>${bi({ en: `Where shall we build the ${pl.en.toLowerCase()}?`, es: `¿Dónde construimos ${PICK_ES[pl.id] || "el edificio"}?`, cs: `Kde postavíme ${PICK_CS[pl.id] || "budovu"}?` })}</b><span class="pokyn">Klepni na volnou parcelu.</span></div></div><div class="mapwrap">${mapSVG(true)}</div>`;
}
// Z-193 nádraží se nestaví na vnitřní parcele: po kap. 10 se samo začne stavět dole na okruhu (parcela 7), hotové ráno
function stationAuto() {
  const c = C();
  if (slots().station != null || !PROG.open("station")) return;
  slots().station = 7;
  (c.b || (c.b = {})).station = true;
  bStartBuild("station");
  save();
  setTimeout(
    () =>
      party(
        bi({ en: "BUILDING STARTED", es: "OBRA EMPEZADA", cs: "STAVBA ZAČALA" }),
        "🚉",
        bi({
          en: "The station is ready tomorrow – trains and cars will come!",
          es: "¡La estación estará lista mañana!",
          cs: "Nádraží bude hotové zítra ráno – přijede vlak a po silnici auta!",
        }),
        A.CRIT[1],
        2600,
      ),
    600,
  );
}
function renderMap() {
  onbAdvance();
  stationAuto();
  const c = C(),
    cards = [],
    pend = pending(),
    pk = pendingPick();
  const picking = !!(pk && P().g);
  if (picking && c.unfog) {
    c.unfog = false;
    save();
  }
  if (c.walkPend || c.walkNow) {
    delete c.walkPend; // Z-145 bez procházek po mapě
    delete c.walkNow;
    save();
  }
  if (pend === "avatar")
    cards.push(
      `<div class="ccard act"><div><b>${bi(OLD[0].done)}</b></div><button class="btn" data-go="avatar">${ui("next")}</button></div>`,
    );
  if (pend === "pet")
    cards.push(
      `<div class="ccard act"><div><b>${bi({ en: "Your reward: a pet! A dog or a cat?", es: "Tu premio: ¡una mascota! ¿Perro o gato?", cs: "Odměna za kapitolu 1: mazlíček! Pes, nebo kočka?" })}</b><span>🎁 zdarma</span></div><button class="btn" data-go="pet-adopt">${ui("adopt")}</button></div>`,
    );
  if (pend === "shop")
    cards.push(
      `<div class="ccard act"><div><b>${bi(OLD[5].done)}</b><span>${COST.shop} 🪙</span></div><button class="btn" data-go="build-shop">${ui("build")}</button></div>`,
    );
  if (c.pet && hunger() < 40)
    cards.push(
      `<div class="ccard warn"><div><b>${bi({ en: `${c.pet.name} is hungry!`, es: `¡${c.pet.name} tiene hambre!`, cs: `${c.pet.name} má hlad!` })}</b></div><button class="btn gold hungbtn" data-act="feed">🍖 Nakrmit</button></div>`, // 8. 12. (Jakub): zlaté, na střed, rovnou krmení – první krok dne
    );
  const hint = picking
    ? `<div class="buildhint${(C().bhint || {})[pk.id] > 1 ? " mini" : ""}"><img class="e btile ready" data-bdrag="${pk.id}" src="img/map/${pk.id}.webp?v=${MAPV}" alt="${esc(PIC[pk.id])}" draggable="false"><div><b>${bi({ en: `New building: ${pk.en}!`, es: `Nuevo edificio: ${pk.es}!`, cs: `Nová budova: ${BNAME[pk.id] ? BNAME[pk.id].cs.toLowerCase() : pk.id}!` })}</b>Přetáhni ji odsud nebo z rozzářené ikonky vpravo dole na volné místo na mapě, nebo na volné místo klepni.</div></div>`
    : "";
  if (picking) {
    // Z-142 d: když hráč stavbu odkládá, banner se zmenší
    const bh = C().bhint || (C().bhint = {});
    if (bh["_" + pk.id] !== CLOCK.today()) {
      bh["_" + pk.id] = CLOCK.today(); // počítá dny, kdy se banner ukázal
      bh[pk.id] = (bh[pk.id] || 0) + 1;
    }
  }
  body().innerHTML = `${hint}<div class="citylay"><div><div class="mapbox${isPort() ? " port" : ""}">${hudHTML()}${dayBannerLock()}<div class="mapscroll"><div class="mapwrap">${mapSVG(picking)}${mapChips(picking)}</div></div><button class="mapnav l" data-mnav="-1" aria-label="Posunout mapu doleva">‹</button><button class="mapnav r" data-mnav="1" aria-label="Posunout mapu doprava">›</button></div><div class="cards">${cards.join("")}</div></div></div>`;
  const ms = $("#cityBody .mapscroll");
  if (ms) {
    const m0 = ms.scrollWidth - ms.clientWidth;
    if (m0 > 0)
      ms.scrollLeft =
        MAPX == null ? ((MOX + MS * 200) / MW) * ms.scrollWidth - ms.clientWidth / 2 : MAPX * m0;
    const upd = () => {
      const m = ms.scrollWidth - ms.clientWidth;
      MAPX = m > 0 ? ms.scrollLeft / m : null;
      $("#cityBody .mapnav.l").disabled = ms.scrollLeft < 4;
      $("#cityBody .mapnav.r").disabled = ms.scrollLeft > m - 4;
    };
    ms.addEventListener("scroll", upd, { passive: true });
    upd();
    document
      .querySelectorAll("#cityBody [data-mnav]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            ms.scrollBy({ left: +b.dataset.mnav * ms.clientWidth * 0.6, behavior: "smooth" })),
      );
  }
  requestAnimationFrame(layoutChips);
  // 8. 12. (Jakub): mapa se počítá podle výšky plochy v okamžiku vykreslení – když se plocha mezitím zvětší
  // (zavřená oslava, klávesnice, přechod z lekce), zůstala mapa uříznutá. Po chvíli zkontrolovat a překreslit.
  clearTimeout(mapFitT);
  const vh0 = VB.h,
    vw0 = VB.w;
  mapFitT = setTimeout(function chk(n = 0) {
    if (view !== "map") return;
    const bd = document.getElementById("cityBody"),
      sv = document.querySelector("#cityBody svg.map");
    if (!bd || !sv) return;
    const gap = bd.clientHeight - sv.getBoundingClientRect().height;
    if (gap > 24 && !document.body.classList.contains("kbd")) {
      if (!$("#cmodal").hidden) return n < 20 && (mapFitT = setTimeout(() => chk(n + 1), 600));
      mapVB();
      if (VB.h !== vh0 || VB.w !== vw0) render();
    }
  }, 900);
  setTimeout(liveInit, 60); // Z-145
  setTimeout(spkRun, 80); // 5. 12. jiskry u úkolů
  if (isPort()) ambSchedule(true);
  document.body.dataset.onb = ONB();
  setTimeout(arrivals, 700); // Z-132 ráno přivítat, co dorazilo přes noc
  // Z-132 karta konce dne, jakmile je dnešní porce hotová
  if (C().pet && dayLocked() && !dayS().card) dayCardSoon();
  if (ONB() < 3) {
    onbPointer();
    if (tourDue()) setTimeout(onbTour, 500);
  } else setTimeout(onbTips, 900);
  setTimeout(twBubble, 700);
  if (eco().welcome && !eco().wbShown && $("#cmodal").hidden) setTimeout(welcomeBack, 400);
  if (c.unfog)
    setTimeout(() => {
      c.unfog = false;
      save();
    }, 1700);
}
