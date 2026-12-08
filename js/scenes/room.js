// 8. 12. (beta): náhled kusu na výřezu prázdného pokoje – okraje výřezů (kousky okna, listí) pak splynou s pokojem
function rstPic(R, st, slot) {
  const p = R.pos && R.pos[st] && R.pos[st][slot],
    src = `${R.dir}/${st}/${slot}.webp?v=${SCENE_V}`;
  if (!p || !R.empty) return `<img src="${src}" alt="" loading="lazy">`;
  const [x, y, w, h] = p,
    m = 3;
  return `<svg viewBox="${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><image href="${R.empty}?v=${SCENE_V}" x="0" y="0" width="300" height="400"/><image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}"/></svg>`;
}
// 8. 12. (beta): název místa anglicky / španělsky + česky (jako jinde ve hře)
const slotT = (R, slot) => {
  const fg = R.slotfg && R.slotfg[slot];
  return fg ? bi({ en: fg[0], es: fg[1], cs: R.slotcs[slot] }) : esc(R.slotcs[slot]);
};
// Z-166 upravitelný obývák: štítky levelu Věci podle nábytku, zařizování pokoje, polička Nábytek a Podlaha v obchodě.

// level Věci (living L1): stůl a židle podle stylu na místě „dining“, podlaha na volném místě (Z-168 d)
function roomTargets(arr) {
  return arr.map((t) => {
    if (t.k === "table" || t.k === "chair") {
      const [ax, ay] = roomAnchor(t.k);
      return { ...t, ax, ay, lx: t.k === "chair" ? 34 : 134 }; // 8. 12. (beta) štítky chair a table dál od sebe
    }
    if (t.k === "floor") return { ...t, ax: 168, ay: 336, lx: 236, ly: 378 };
    return t;
  });
}
// okno se zařizováním pokoje
function roomEdit(room = "living") {
  openModal(
    `<h2>${cpic("sofa", "🛋️", "hico")} ${bi({ en: "Your living room", es: "Tu salón", cs: "Tvůj obývák" })}</h2><p class="pokyn">Klepni na kus nábytku: vybereš jiný koupený styl nebo ho odebereš. Prázdné místo (+) zaplníš tím, co máš koupené.</p><div class="redit"><svg viewBox="0 0 300 400">${roomScene(room, { tap: true, wall: C().paint })}</svg></div><div class="rbtns"><button class="btn ghost" data-act="go-store-furn">🛍️ ${bi({ en: "Shop", es: "Tienda", cs: "Do obchodu" })}</button><button class="btn" data-close>${ui("ok")}</button></div>`,
    (b) => {
      b.querySelectorAll("[data-close]").forEach(
        (x) => (x.onclick = () => (closeModal(), render())),
      );
      roomModalClicks(b);
    },
  );
}
// klepnutí v okně (okno není v #cityBody, obecná obsluha ho nevidí)
function roomModalClicks(b) {
  if (b.__room) return; // obsah okna se mění, prvek zůstává – posluchač jen jednou
  b.__room = 1;
  b.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (
      !t ||
      !/^(room-edit|go-store-furn|rslot-|rset-|rbuy-|rfbuy-|rfloor-|shopb-go)/.test(t.dataset.act)
    )
      return;
    e.stopPropagation();
    if (t.dataset.act === "shopb-go" || !roomAct(t.dataset.act)) return;
  });
}
// malá nabídka u jednoho místa: koupené styly + Odebrat
function roomSlotMenu(room, slot) {
  const R = ROOMKIT[room],
    sel = roomSel(room),
    own = roomOwn(),
    Lg = L(),
    have = R.styles.filter((st) => own[`${room}.${slot}.${st}`]);
  openModal(
    `<h2>${slotT(R, slot)}</h2><div class="rstyles">${R.styles
      .map((st) => {
        const it = roomItem(room, slot, st),
          on = sel[slot] === st,
          got = have.includes(st);
        return `<button type="button" class="rst${on ? " on" : ""}${got ? "" : " no"}" data-act="${got ? `rset-${room}-${slot}-${st}` : "go-store-furn"}">${rstPic(R, st, slot)}<b>${esc(it[Lg][0])}</b><small>${got ? (on ? "✓ teď" : esc(it.cs)) : `${it.price} 🪙 v obchodě`}</small></button>`;
      })
      .join(
        "",
      )}</div>${sel[slot] ? `<button class="btn ghost wide" data-act="rset-${room}-${slot}-none">${bi({ en: "Remove", es: "Quitar", cs: "Odebrat" })}</button>` : ""}<button class="btn wide" data-act="room-edit">← ${bi({ en: "Back", es: "Volver", cs: "Zpět" })}</button>`,
    roomModalClicks,
  );
}
// polička Nábytek v obchodě: jedna stránka = jedno místo, 3 styly
function roomShopSlides(room = "living") {
  const R = ROOMKIT[room],
    sel = roomSel(room),
    own = roomOwn(),
    Lg = L(),
    canBuy = shopLv() >= SHOPB.length;
  return R.slots.map(
    (slot) =>
      `<div class="slide"><div class="rshop"><b class="rsh">${slotT(R, slot)}</b><div class="rstyles">${R.styles
        .map((st) => {
          const it = roomItem(room, slot, st),
            got = own[`${room}.${slot}.${st}`],
            on = sel[slot] === st;
          return `<div class="rst${on ? " on" : ""}">${rstPic(R, st, slot)}<b>${esc(it[Lg][0])}</b><small>${esc(it.cs)}</small>${
            got
              ? on
                ? `<span class="owned">✓ ${bi({ en: "At home", es: "En casa", cs: "Doma" })}</span>`
                : `<button class="btn sm ghost" data-act="rset-${room}-${slot}-${st}">${bi({ en: "Put in", es: "Poner", cs: "Postavit" })}</button>`
              : canBuy
                ? `<button class="btn sm" data-act="rbuy-${room}-${slot}-${st}">${it.price} 🪙</button>`
                : `<button class="btn sm ghost" data-act="shopb-go">🔒</button>`
          }</div>`;
        })
        .join("")}</div></div></div>`,
  );
}
// polička Podlaha: 4 barvy, náhled pokoje s tónovanou podlahou
function floorShopSlides(room = "living") {
  const sel = roomSel(room),
    c = C(),
    owned = (c.room.ownFloor = c.room.ownFloor || { oak: true }),
    canBuy = shopLv() >= SHOPB.length,
    Lg = L();
  return [
    `<div class="slide"><div class="rshop"><b class="rsh">${bi({ en: "Floor", es: "Suelo", cs: "Podlaha" })}</b><div class="rstyles fl">${FLOORS.map(
      (f) => {
        const on = (sel.floor || "oak") === f.id,
          got = owned[f.id];
        return `<div class="rst${on ? " on" : ""}"><svg viewBox="0 210 300 190">${roomScene(room, { floor: f.id, wall: c.paint })}</svg><b>${esc(Lg === "es" ? f.es : f.en)}</b><small>${esc(f.cs)}</small>${
          on
            ? `<span class="owned">✓</span>`
            : got
              ? `<button class="btn sm ghost" data-act="rfloor-${room}-${f.id}">${bi({ en: "Put in", es: "Poner", cs: "Položit" })}</button>`
              : canBuy
                ? `<button class="btn sm" data-act="rfbuy-${room}-${f.id}">${FLOOR_PRICE} 🪙</button>`
                : `<button class="btn sm ghost" data-act="shopb-go">🔒</button>`
        }</div>`;
      },
    ).join("")}</div></div></div>`,
  ];
}
// akce (volá js/actions.js)
function roomAct(a) {
  const c = C();
  if (a === "room-edit") return (roomEdit("living"), true);
  if (a === "go-store-furn") {
    closeModal();
    c.storeCat = "furn";
    view = "store";
    render();
    return true;
  }
  if (a.startsWith("rslot-")) {
    const [, room, slot] = a.split("-");
    return (roomSlotMenu(room, slot), true);
  }
  if (a.startsWith("rset-")) {
    const [, room, slot, st] = a.split("-"),
      sel = roomSel(room);
    if (st === "none") delete sel[slot];
    else sel[slot] = st;
    save();
    if (view === "store") {
      render();
      return true;
    }
    roomEdit(room);
    render();
    return true;
  }
  if (a.startsWith("rbuy-")) {
    const [, room, slot, st] = a.split("-"),
      it = roomItem(room, slot, st);
    converse(it, () => {
      roomOwn()[it.id] = true;
      roomSel(room)[slot] = st; // koupený kus se hned postaví
      c.newRoom = it[L()][0];
    });
    return true;
  }
  if (a.startsWith("rfbuy-") || a.startsWith("rfloor-")) {
    const [k, room, id] = a.split("-"),
      f = FLOORS.find((x) => x.id === id);
    if (k === "rfloor") {
      roomSel(room).floor = id;
      save();
      render();
      return true;
    }
    converse(floorItem(f), () => {
      (c.room.ownFloor = c.room.ownFloor || { oak: true })[id] = true;
      roomSel(room).floor = id;
    });
    return true;
  }
  return false;
}
