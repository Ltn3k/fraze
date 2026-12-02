// Panel budov: odemčené budovy se přetáhnou na mapu, stavba a otočení telefonu.

// ── panel budov: odemčené se rozzáří a přetáhnou se na mapu ──
function bstate(pl) {
  if (slots()[pl.id] != null) return "done";
  if (avail(pl)) return "ready";
  return "lock";
}
function bpanelHTML() {
  const Lg = L();
  const rk = { ready: 0, done: 1, lock: 2 },
    order = PLOTS.filter((pl) => needLv(pl) < 99 && IMPL.includes(pl.id)).sort(
      (a, b) => rk[bstate(a)] - rk[bstate(b)] || needLv(a) - needLv(b),
    );
  return `<div class="bpanel"><h4>${bi({ en: "Buildings", es: "Edificios", cs: "Budovy" })}</h4><div class="blist">${order
    .map((pl) => {
      const s = bstate(pl),
        n = needLv(pl);
      const sub =
        s === "done"
          ? "✓ " + (Lg === "es" ? "construido" : "built")
          : s === "ready"
            ? Lg === "es"
              ? "¡Arrástralo al mapa!"
              : "Drag to the map!"
            : n < 99
              ? unlockTxt(n)
              : "brzy";
      return `<div class="btile ${s}" ${s === "ready" ? `data-bdrag="${pl.id}"` : ""}><span class="e">${MAPIMG.has(pl.id) ? `<img src="img/map/${pl.id}.webp?v=${MAPV}" alt="">` : PIC[pl.id]}${s === "lock" ? uic("lock", "blk") : ""}</span><span><b>${esc(pl[Lg])}</b><small>${sub}</small></span>${
        s === "ready"
          ? [
              [8, 6],
              [84, 4],
              [110, 30],
              [40, 36],
            ]
              .map(
                ([x, y], k) =>
                  `<i class="spark" style="left:${x}%;top:${y}px;animation-delay:${k * 0.4}s">✦</i>`,
              )
              .join("")
          : ""
      }</div>`;
    })
    .join(
      "",
    )}<div class="btile more"><span class="e">🏗️</span><span><small>Další budovy přibudou s rozšířením města</small></span></div></div></div>`;
}
function placeBuilding(id, k) {
  SND.play("build");
  const pl = PLOTS.find((p) => p.id === id);
  if (!pl || slots()[id] != null || !freeSlots().includes(k)) return;
  slots()[id] = k;
  if (id === "shop") C().b.shop = true;
  if (id === "farm") {
    const e = eco();
    e.food.unit = "p";
    e.food.stock += population() * ECO.PORTION_DAY + zooFood4h() * 6;
  }
  save();
  render();
  party(
    bi({ en: "NEW BUILDING", es: "NUEVO EDIFICIO", cs: "NOVÁ BUDOVA" }),
    PIC[id],
    bi(
      {
        zoo: { en: "The zoo is open!", es: "¡El zoo está abierto!", cs: "Zoo je otevřená!" },
        market: {
          en: "The market is open!",
          es: "¡El mercado está abierto!",
          cs: "Trh je otevřený!",
        },
        farm: {
          en: "The farm is ready – sow your first field!",
          es: "La granja está lista: ¡siembra tu primer campo!",
          cs: "Farma je hotová – zasej první pole!",
        },
        shop: {
          en: "The shop is open!",
          es: "¡La tienda está abierta!",
          cs: "Obchod je otevřený!",
        },
      }[id] || { en: "New building!", es: "¡Nuevo edificio!", cs: "Nová budova!" },
    ),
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
    top: `<div class="petpick"><svg viewBox="${VB_S}">${DEFS}${SHOP(shopLbl())}</svg></div><p class="small">Řekni stavitelům, co mají postavit.</p>`,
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
