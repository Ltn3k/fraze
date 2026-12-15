// Z-190 Kavárna: úvodní obrazovka (interiér, Level, ▶ Učit se, 💬 Rozhovory, 🎮), levely se slovy, větami a rozhovory.
// Kavárna nevydělává (ECO.BASE ji nemá), odměna za level je stejná jako u ostatních budov (topicDone).
let CF_AUTO = ""; // jako MK_AUTO u trhu
// rozhovory z hotových levelů (pro 💬 Rozhovory a ranní úkol)
const cafeLearned = (k = "cafe") =>
  (TOPIC[k] || []).flatMap((T, i) => (tDone(k, i) ? (T.dlg || []).map((d) => ({ d, i })) : []));
function renderCafe() {
  const Lg = L(),
    i = tCur("cafe"),
    T = TOPIC.cafe[i];
  // Z-190 b: jako trh – interiér na celý rám, štítek levelu dole (▶ učení), 💬 Rozhovory nad ním, 🎮 v hlavičce.
  // Nehotový level se při vstupu otevře rovnou (jednou za level a den).
  if (
    LFS !== "cafe" &&
    CF_AUTO !== CLOCK.today() + i &&
    tOpen("cafe", i) &&
    !tDone("cafe", i) &&
    !lockCard("cafe")
  ) {
    LFS = "cafe";
    CF_AUTO = CLOCK.today() + i;
  }
  const title = Lg === "es" ? "El café" : "The café",
    talk = cafeLearned().length
      ? `<div class="cafechips">${hubChip("cafe-talk", "💬", bi({ en: "Conversations", es: "Conversaciones", cs: "Rozhovory" }))}</div>`
      : "";
  body().innerHTML = `${topHead(title, "Kavárna")}${isPort() ? `<div class="bscene mk mkp" style="--ar:${1080 / 1910}"><div class="mkin"><img class="bldhead" src="img/scenes/cafe-port.webp?v=${SCENE_V}" alt="Kavárna"></div>${talk}${slab("cafe", "cafe")}</div>` : `<div class="bscene mk mk2"><img class="bldhead" src="img/scenes/cafe.webp?v=${SCENE_V}" alt="Kavárna">${talk}${slab("cafe", "cafe")}</div>`}${learnFS("cafe", title)}`;
  document.body.classList.toggle("lfs", LFS === "cafe");
  const locked = lockCard("cafe");
  topicGame($("#game"), {
    locked,
    gb: "cafe",
    key: tKey("cafe", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 400, 300],
    xp: T.xp,
    targets: withLabel(T.targets),
    svg: () => zooSVG(i, "cafe"),
    dlg: T.dlg,
    dli: i,
    onDone: () =>
      topicDone(
        "cafe",
        i,
        `${ui("level")} ${i + 1} ✓`,
        bi({ en: "Enjoy your coffee!", es: "¡Que aproveche!", cs: "Dobrou chuť!" }),
        `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="62" font-size="60" text-anchor="middle">☕</text></svg>`,
      ),
  });
}
// 💬 Rozhovory: náhodný naučený rozhovor, hráč si vybere roli (bez odměny, procvičení)
function cafeTalk(onEnd, opt = {}) {
  const k = opt.k || "cafe", // Z-193 i nádraží
    all = cafeLearned(k);
  if (!all.length) return A.toast("💬 Rozhovory přibudou po prvním levelu.");
  const pref = opt.who ? all.filter((x) => opt.who.includes(x.d.who)) : [],
    from = pref.length ? pref : all,
    pick = from[Math.floor(Math.random() * from.length)];
  LFS = k;
  if (view !== k) {
    view = k;
    render();
  }
  document.body.classList.add("lfs");
  const f = document.getElementById("learnfs");
  if (f) {
    f.hidden = false;
    f.dataset.shown = "1";
    const nav = f.querySelector(".lvnav");
    if (nav) nav.style.display = "none";
  }
  const g = $("#game");
  return dialogStep(g, {
    dlgs: [pick.d],
    li: pick.i,
    role: opt.role || "me",
    only: !!opt.only,
    noSwap: !!opt.only,
    top: opt.top || "",
    onEnd: (ok) => {
      g.classList.remove("dlgon");
      if (onEnd) return onEnd(ok);
      A.toast("Výborně ✓");
      LFS = null;
      render();
    },
  });
}

// ── Z-193 Nádraží: stejné jako kavárna (rozhovory), zatím jednoduchá scéna – budova nádraží na světlém pozadí ──
let ST_AUTO = "";
function renderStation() {
  const Lg = L(),
    i = tCur("station"),
    T = TOPIC.station[i];
  if (
    LFS !== "station" &&
    ST_AUTO !== CLOCK.today() + i &&
    tOpen("station", i) &&
    !tDone("station", i) &&
    !lockCard("station")
  ) {
    LFS = "station";
    ST_AUTO = CLOCK.today() + i;
  }
  const title = Lg === "es" ? "La estación" : "The station",
    talk = cafeLearned("station").length
      ? `<div class="cafechips">${hubChip("station-talk", "💬", bi({ en: "Conversations", es: "Conversaciones", cs: "Rozhovory" }))}</div>`
      : "";
  body().innerHTML = `${topHead(title, "Nádraží")}<div class="bscene mk ${isPort() ? "mkp" : "mk2"} stsc"${isPort() ? ` style="--ar:${1080 / 1910}"` : ""}>${isPort() ? `<div class="mkin">` : ""}<img class="bldhead" src="img/map/station.webp?v=${MAPV}" alt="Nádraží">${isPort() ? "</div>" : ""}${talk}${slab("station", "station")}</div>${learnFS("station", title)}`;
  document.body.classList.toggle("lfs", LFS === "station");
  const locked = lockCard("station");
  topicGame($("#game"), {
    locked,
    gb: "station",
    key: tKey("station", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 400, 300],
    targets: withLabel(T.targets),
    svg: () => zooSVG(i, "station"),
    dlg: T.dlg,
    dli: i,
    onDone: () =>
      topicDone(
        "station",
        i,
        `${ui("level")} ${i + 1} ✓`,
        bi({ en: "Have a nice trip!", es: "¡Buen viaje!", cs: "Šťastnou cestu!" }),
        `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="62" font-size="60" text-anchor="middle">🚆</text></svg>`,
      ),
  });
}
