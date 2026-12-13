// Budovy na mapě: ikonky budov vpravo dole (Z-111), odemčené se přetáhnou na mapu, stavba a otočení telefonu.

// ── panel budov: odemčené se rozzáří a přetáhnou se na mapu ──
function bstate(pl) {
  if (slots()[pl.id] != null) return "done";
  if (avail(pl)) return "ready";
  return "lock";
}
// Z-111 místo panelu budov dvě průhledné ikonky vpravo dole (ve výšce truhly): budovy, které se otevřou nejdřív.
// Odemčená budova (lze postavit) se rozzáří a přetáhne se na mapu (data-bdrag) jako dřív.
function bIconsHTML() {
  const list = PLOTS.filter((pl) => needLv(pl) < 99 && IMPL.includes(pl.id));
  const ready = list.filter((pl) => bstate(pl) === "ready"),
    lock = list
      .filter((pl) => bstate(pl) === "lock")
      .sort((a, b) => needLv(a) - needLv(b))
      .slice(0, Math.max(0, 2 - ready.length));
  if (!ready.length && !lock.length) return "";
  const img = (pl) =>
    MAPIMG.has(pl.id)
      ? `<img src="img/map/${pl.id}.webp?v=${MAPV}" alt="" draggable="false">`
      : `<span>${PIC[pl.id]}</span>`;
  const nm = (pl) => (BNAME[pl.id] ? BNAME[pl.id].cs : pl.cs || pl.id);
  return `<div class="hud bb">${ready
    .map(
      (pl) =>
        `<button class="bic ready" data-bdrag="${pl.id}" aria-label="${esc(nm(pl))} – přetáhni na mapu">${img(pl)}</button>`,
    )
    .join("")}${lock
    .map((pl) => {
      const w = `${nm(pl)} – otevře se po kapitole ${needLv(pl)}`;
      return `<button class="bic lock" data-act="why" data-why="${esc(w)}" aria-label="${esc(w)}">${img(pl)}${uic("lock", "blk")}</button>`;
    })
    .join("")}</div>`;
}
function placeBuilding(id, k) {
  SND.play("build");
  const pl = PLOTS.find((p) => p.id === id);
  if (!pl || slots()[id] != null || !freeSlots().includes(k)) return;
  slots()[id] = k;
  bStartBuild(id); // Z-132 hotovo až zítra ráno
  if (id === "shop") C().b.shop = true;
  if (id === "farm") {
    const e = eco();
    e.food.unit = "p";
    invAdd("potato", invPcs(population() * ECO.PORTION_DAY + zooFood4h() * 6)); // Z-180 startovní zásoba
  }
  save();
  render();
  // Z-132 stavba přes noc
  party(
    bi({ en: "BUILDING STARTED", es: "OBRA EMPEZADA", cs: "STAVBA ZAČALA" }),
    PIC[id],
    bi({
      en: "Ready tomorrow morning!",
      es: "¡Lista mañana por la mañana!",
      cs: "Přes noc se postaví – hotovo zítra ráno!",
    }),
    A.CRIT[1],
    2600,
  );
}
let BD = null,
  MAPX = null,
  ORI = isLand();
// Z-78 překreslení kvůli otočení nikdy během psaní – pole by ztratilo fokus a klávesnice by zmizela; odloží se na focusout
let ORI_PEND = false;
function oriCheck() {
  const o = isLand();
  if (o === ORI) return;
  if (typingNow()) {
    ORI_PEND = true;
    return;
  }
  ORI = o;
  ORI_PEND = false;
  MAPX = null;
  if (document.body.dataset.screen === "city" && ["map", "farm", "zoo", "market"].includes(view))
    render();
}
addEventListener("resize", oriCheck);
if (screen.orientation && screen.orientation.addEventListener)
  screen.orientation.addEventListener("change", () => setTimeout(oriCheck, 60));
document.addEventListener("focusout", () =>
  setTimeout(() => {
    if (ORI_PEND && !typingNow()) oriCheck();
  }, 150),
);
document.addEventListener("pointerdown", (e) => {
  const t = e.target.closest("[data-bdrag]");
  if (!t) return;
  e.preventDefault();
  const g = document.createElement("div");
  g.className = "dragghost";
  g.textContent = PIC[t.dataset.bdrag];
  document.body.appendChild(g);
  BD = { id: t.dataset.bdrag, g, x0: e.clientX, y0: e.clientY, moved: false };
  mvBD(e);
  document.body.classList.add("bdragging");
});
function slotAt(x, y) {
  const sv = $("#cityBody svg.map");
  if (!sv) return null;
  const pt = sv.createSVGPoint();
  pt.x = x;
  pt.y = y;
  const m = sv.getScreenCTM();
  if (!m) return null;
  const q0 = pt.matrixTransform(m.inverse()),
    q = { x: (q0.x - MOX) / MS, y: (q0.y - MOY) / MS };
  let best = null,
    bd = 48;
  freeSlots().forEach((k) => {
    const [sx, sy] = sp(k),
      d = Math.hypot(sx - q.x, sy - q.y);
    if (d < bd) {
      bd = d;
      best = k;
    }
  });
  return best;
}
function mvBD(e) {
  if (!BD) return;
  BD.g.style.left = e.clientX + "px";
  BD.g.style.top = e.clientY + "px";
  if (Math.hypot(e.clientX - BD.x0, e.clientY - BD.y0) > 8) BD.moved = true;
  const k = slotAt(e.clientX, e.clientY);
  BD.g.classList.toggle("over", k != null);
  document
    .querySelectorAll("#cityBody .drop")
    .forEach((d) => d.classList.toggle("hot", +d.dataset.slot === k));
}
document.addEventListener("pointermove", mvBD);
document.addEventListener("pointerup", (e) => {
  if (!BD) return;
  const b = BD;
  BD = null;
  b.g.remove();
  document.body.classList.remove("bdragging");
  document.querySelectorAll("#cityBody .drop.hot").forEach((d) => d.classList.remove("hot"));
  const k = slotAt(e.clientX, e.clientY);
  if (k != null) return placeBuilding(b.id, k);
  if (!b.moved)
    A.toast(
      L() === "es"
        ? "Arrastra el edificio a un lugar libre del mapa"
        : "Drag the building onto a free place on the map · Přetáhni budovu na volné místo na mapě",
    );
});
document.addEventListener("pointercancel", () => {
  if (BD) {
    BD.g.remove();
    BD = null;
  }
});
function build() {
  const c = C();
  if (c.coins < COST.shop)
    return info(
      bi({ en: "Not enough coins", es: "No tienes suficientes monedas", cs: "Málo mincí" }),
      `${COST.shop} 🪙 · ${bi({ en: `You have ${c.coins}.`, es: `Tienes ${c.coins}.`, cs: `Máš ${c.coins}. Procvičuj a vyděláš si.` })}`,
    );
  askWord({
    title: `${ui("build")}: ${COST.shop} 🪙`,
    top: `<div class="petpick"><svg viewBox="${VB_S}">${DEFS}${SHOP(shopLbl())}</svg></div><p class="pokyn">Řekni stavitelům, co mají postavit.</p>${haveCoins()}`, // Z-148
    cs: "obchod",
    answers: BYID.shop[L()],
    okHtml: ui("build"),
    onOk: () => {
      c.coins -= COST.shop;
      c.b.shop = true;
      save();
      closeModal();
      render();
      party(
        bi({ en: "NEW BUILDING", es: "NUEVO EDIFICIO", cs: "NOVÁ BUDOVA" }),
        `<svg viewBox="${VB_S}" style="height:1.6em">${DEFS}${SHOP(shopLbl())}</svg>`,
        bi({
          en: "The shop is open, but it is empty.",
          es: "La tienda está abierta, pero está vacía.",
          cs: "Obchod je otevřený, ale je prázdný.",
        }),
        A.CRIT[1],
        3200,
      ).then(() => storyModal(C().lv));
    },
  });
}

// ── Z-154 každá nově odemčená budova má vlastní okno „Postavit“ a nepostavená se připomene další ráno ──
// c.bOff[id] = herní den, kdy se okno ukázalo naposledy. Víc odemčených naráz → okna postupně (po zavření další).
function bWaiting() {
  return PLOTS.filter((pl) => IMPL.includes(pl.id) && avail(pl) && slots()[pl.id] == null);
}
function buildOffer(then) {
  const c = C(),
    off = c.bOff || (c.bOff = {}),
    today = CLOCK.today();
  if (!P().g || !$("#cmodal").hidden || view !== "map") return false;
  const pl = bWaiting().find((p) => off[p.id] !== today);
  if (!pl || !freeSlots().length) return false;
  const first = !off[pl.id];
  off[pl.id] = today;
  save();
  const nm = BNAME[pl.id] ? BNAME[pl.id].cs : pl.id,
    st = STORY.find((m) => m.id === pl.id) || {},
    img = MAPIMG.has(pl.id)
      ? `<img class="boimg" src="img/map/${pl.id}.webp?v=${MAPV}" alt="">`
      : `<div class="boimg e">${PIC[pl.id]}</div>`;
  const next = () => {
    closeModal();
    setTimeout(() => buildOffer(then) || (then && then()), 250);
  };
  openModal(
    `<div class="boffer">${img}<h2>${first ? `🎉 Nová budova: ${esc(nm)}!` : `🏗️ ${esc(nm)} čeká na stavbu`}</h2><p>${first ? `Odemkla se ti po kapitole ${needLv(pl)}.` : `Odemkla se ti po kapitole ${needLv(pl)}, ale ještě nestojí.`} Stavba trvá přes noc – ráno bude hotová.</p><button class="btn gold wide" id="bobuild">🏗️ Postavit</button><button class="btn ghost wide" id="bolater">Později</button></div>`,
    (m) => {
      m.querySelector("#bobuild").onclick = () => {
        closeModal();
        placeBuilding(pl.id, freeSlots()[0]);
        setTimeout(() => buildOffer(then) || (then && then()), 2800);
      };
      m.querySelector("#bolater").onclick = next;
    },
  );
  return true;
}
