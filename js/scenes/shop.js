// Obchod: cesta do obchodu, obchod s nábytkem a výzdobou, levely obchodu, nákup.

// Z-93 v kap. 1 ještě žádné cizí věty
// ── cesta do obchodu a zpět ──
let WALK = null;
function goWalk(to) {
  const c = C();
  WALK = { to, t0: CLOCK.now() };
  view = "walk";
  render();
  toTop();
  clearTimeout(goWalk.t);
  goWalk.t = setTimeout(() => {
    if (view !== "walk") return;
    WALK = null;
    view = to === "store" ? "store" : "house";
    render();
    toTop();
  }, 3600);
}
function walkPath(to) {
  const k = slots().shop;
  const [x, y] = k != null ? sp(k) : [200, 60];
  const H = [214, 212],
    S = [x, y + 26],
    mid = [(H[0] + S[0]) / 2, Math.max(H[1], S[1]) + 34];
  const [a, b] = to === "store" ? [H, S] : [S, H];
  return `M${a[0]} ${a[1]} Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
}
function walkersSVG(to) {
  const c = C(),
    p = P(),
    path = walkPath(to);
  const av = `<g><animateMotion dur="3.2s" path="${path}" fill="freeze"/><g class="walkbob">${`<image href="img/map/${p.g === "f" ? "girl" : "boy"}.webp?v=${MAPV}" x="-28" y="-54" width="56" height="56"/>`}</g></g>`;
  const dog = c.pet
    ? `<g><animateMotion dur="3.2s" begin=".35s" path="${path}" fill="freeze"/><g class="walkbob d"><image href="img/map/${c.pet.kind === "cat" ? "cat" : "dog"}.webp?v=${MAPV}" x="-36" y="-36" width="44" height="44"/></g></g>`
    : "";
  return `<g class="walkers">${dog}${av}</g>`;
}
function renderWalk() {
  const to = WALK.to;
  body().innerHTML = `<div class="walkh">${to === "store" ? "🛒 " + bi({ en: "Going to the shop…", es: "Vamos a la tienda…", cs: "Jdu do obchodu…" }) : "🏠 " + bi({ en: "Going home…", es: "Vamos a casa…", cs: "Jdu domů…" })}</div><div class="mapwrap tap" data-act="walk-skip">${mapSVG(false, to)}</div>`;
}
const catOpen = (id) => (id === "food" ? false : true);
// Z-147 polička „Pro mazlíčka 🐾“ (jen když hráč má mazlíčka)
const PETCAT = { id: "pet", en: "For your pet", es: "Para tu mascota", cs: "Pro mazlíčka" };
// Z-167 d ikony záložek (na telefonu posuvná lišta: ikona, pod ní popisek)
const CATICO = {
  furn: "🛋️",
  deco: "🖼️",
  paint: "🎨",
  clothes: "👕",
  food: "🍎",
  pet: "🐾",
  room: "🏠",
  floor: "🪵",
};
// Z-170 b: Potraviny zatím nic neprodávají → záložka se neukazuje, dokud nebude k ničemu
const shopCats = () => (C().pet ? CATS.concat(PETCAT) : CATS).filter((k) => catOpen(k.id));
function furnPreview(f, wall) {
  const src = cardSrc(f.id);
  if (src) return `<img class="cimg fpimg" src="${src}" alt="" loading="lazy">`;
  return `<span class="cemo fpimg">${f.id === "plant" ? "🪴" : "🟥"}</span>`;
}
function renderStore() {
  const c = C(),
    own = c.own || (c.own = {}),
    Lg = L();
  const greet = {
    en: "Hello! What would you like?",
    es: "¡Hola! ¿Qué desea?",
    cs: "Dobrý den! Co si přejete?",
  };
  const cats = shopCats();
  let cat =
    c.storeCat && catOpen(c.storeCat) && cats.some((k) => k.id === c.storeCat)
      ? c.storeCat
      : cats.find((k) => catOpen(k.id)).id;
  const CAT = cats.find((k) => k.id === cat);
  let slides = [];
  if (cat === "furn") slides = roomShopSlides("living");
  else if (cat === "floor") slides = floorShopSlides("living");
  else if (CAT.items)
    slides = CAT.items.map((id) => {
      const f = FURN[id],
        has = own[id];
      return `<div class="slide"><div class="pv">${furnPreview(f, c.paint)}</div><div class="pinfo"><div><b>${esc(f[Lg][0])}</b><small>${esc(f.cs)}</small></div>${has ? `<span class="owned">✓ ${bi({ en: "At home", es: "En casa", cs: "Doma" })}</span>` : `<span class="price">${f.price} 🪙</span>${shopLv() >= SHOPB.length ? `<button class="btn" data-act="fbuy-${id}">${bi({ en: "Buy", es: "Comprar", cs: "Koupit" })}</button>` : `<button class="btn ghost" data-act="shopb-go">🔒 Otevře se po 4. levelu obchodu</button>`}`}</div></div>`;
    });
  else if (cat === "pet")
    // Z-165 věci pro mazlíčka (content/petshop.js): po koupi ve scéně mazlíčka, bouda na mapě
    slides = petShop(c.pet.kind).map((f) => {
      const id = f.id,
        src = f.card ? `img/cards/${f.card}.webp` : cardSrc(id === "home" ? "kennel" : id);
      return `<div class="slide"><div class="pv">${src ? `<img class="cimg fpimg" src="${src}" alt="" loading="lazy">` : `<span class="cemo fpimg">🐾</span>`}</div><div class="pinfo"><div><b>${esc(f[Lg][0])}</b><small>${esc(f.cs)}</small></div>${own[id] ? `<span class="owned">✓ ${esc(c.pet.name)}</span>` : `<span class="price">${f.price} 🪙</span><button class="btn" data-act="pbuy-${id}">${bi({ en: "Buy", es: "Comprar", cs: "Koupit" })}</button>`}</div></div>`;
    });
  else if (cat === "clothes") {
    // Z-165 c oblečení: koupené je v šatníku na obrazovce Já; zimní oblečení se rovnou oblékne
    const clo = P().clo || {};
    slides = clothesFor(P().g).map((f) => {
      // zimní oblečení: náhled oblečené postavy, ne kartička „zima“
      const src = cardSrc(f.id),
        pv =
          f.id === "winter"
            ? `<img src="img/scenes/me-${P().g === "f" ? "girl" : "boy"}-winter.webp?v=${SCENE_V}" alt="" style="height:100%;width:auto;max-width:100%;object-fit:contain;display:block;margin:auto">`
            : "";
      return `<div class="slide"><div class="pv">${pv ? pv : src ? `<img class="cimg fpimg" src="${src}" alt="" loading="lazy">` : `<span class="cemo fpimg">👕</span>`}</div><div class="pinfo"><div><b>${esc(f[Lg][0])}</b><small>${esc(f.cs)}</small></div>${clo[f.id] ? `<span class="owned">✓ ${bi({ en: "In the wardrobe", es: "En el armario", cs: "V šatníku" })}</span>` : `<span class="price">${f.price} 🪙</span><button class="btn" data-act="cbuy-${f.id}">${bi({ en: "Buy", es: "Comprar", cs: "Koupit" })}</button>`}</div></div>`;
    });
  } else if (cat === "paint")
    slides = PAINT.map((p) => {
      const on = (c.paint || "#f6efe3") === p[0];
      return `<div class="slide"><div class="pv"><svg viewBox="0 0 300 400">${roomSVG(own, false, p[0], 0)}</svg></div><div class="pinfo"><div><b>${Lg === "es" ? { white: "blanco", blue: "azul", green: "verde", red: "rojo" }[p[1]] : p[1]}</b><small>${esc({ white: "bílá", blue: "modrá", green: "zelená", red: "červená" }[p[1]] || "")}</small></div>${on ? `<span class="owned">✓ ${bi({ en: "On the walls", es: "En las paredes", cs: "Na zdech" })}</span>` : `<span class="price">0 🪙</span>${shopLv() >= SHOPB.length ? `<button class="btn" data-act="paint-${p[0]}">${bi({ en: "Paint", es: "Pintar", cs: "Vymalovat" })}</button>` : `<button class="btn ghost" data-act="shopb-go">🔒 Otevře se po 4. levelu obchodu</button>`}`}</div></div>`;
    });
  else
    slides = Object.entries(GOODS).map(
      ([k, g]) =>
        `<div class="slide"><div class="pv emo">${g.pic}</div><div class="pinfo"><div><b>${esc(BYID[k][Lg][0])}</b><small>${esc(BYID[k].cs)}</small></div><span class="price">${g.price} 🪙</span><button class="btn" data-act="shop">${bi({ en: "Buy", es: "Comprar", cs: "Koupit" })}</button></div></div>`,
    );
  const N = slides.length,
    idx = Math.min((c.storeIdx || {})[cat] || 0, N - 1);
  body().innerHTML = `${topHead(Lg === "es" ? "La tienda" : "The shop", "Obchod", coinPill())}
 <div class="shopk small2"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi(greet)}</div></div>
 <div class="dmodes cats" onscroll="catsEdge(this)">${cats.map((k) => `<button class="${k.id === cat ? "on" : ""}" ${catOpen(k.id) ? `data-act="scat-${k.id}"` : "disabled"}><span class="cico">${catOpen(k.id) ? CATICO[k.id] || "🛍️" : "🔒"}</span>${esc(k[Lg])}<small>${esc(k.cs)}</small></button>`).join("")}</div>
 <div class="carw"><button class="ib carb l" data-car="-1" aria-label="Předchozí">‹</button><div class="car" id="car">${slides.join("")}</div><button class="ib carb r" data-car="1" aria-label="Další">›</button></div>
 <div class="cardots">${slides.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("")}</div>
 ${(c.newFurn || []).length ? `<p class="small" style="text-align:center">🛍️ ${esc(c.newFurn.map((id) => FURN[id][Lg][0]).join(", "))}</p>` : ""}
 ${shopLv() < SHOPB.length ? `<button class="btn ghost wide" data-act="shopb-go2" style="margin-top:8px">📚 ${bi({ en: "Learn to shop", es: "Aprende a comprar", cs: "Naučit se nakupovat" })}</button>` : ""}
 <button class="btn wide" data-act="go-home" style="margin-top:8px">🏠 ${bi({ en: "Go home", es: "Ir a casa", cs: "Jít domů" })}</button>`;
  const car = $("#car"),
    dots = [...body().querySelectorAll(".cardots i")];
  car.scrollLeft = idx * car.clientWidth;
  document.querySelectorAll(".dmodes.cats").forEach(catsEdge); // Z-170 b
  let raf;
  car.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.round(car.scrollLeft / car.clientWidth);
      dots.forEach((d, j) => d.classList.toggle("on", j === i));
      c.storeIdx = c.storeIdx || {};
      c.storeIdx[cat] = i;
    });
  });
  body()
    .querySelectorAll("[data-car]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          car.scrollBy({ left: +b.dataset.car * car.clientWidth, behavior: "smooth" })),
    );
}
const shopLv = () => C().shopLv || 0;
function shopSrc(i) {
  const c = C(),
    l = SHOPB[i];
  return {
    key: "sh" + (i + 1),
    lv: l,
    older: SHOPB.slice(0, i).flatMap((x) => x.w || []),
    rk: "SB" + (i + 1),
    back: "shopb",
    done: () => shopLvDone(i + 1),
  };
}
function shopLvDone(n) {
  SND.play("level", 0.45, { fade: 2 });
  const c = C();
  dailyMark("lesson");
  const first = (c.shopLv || 0) < n;
  c.shopLv = Math.max(c.shopLv || 0, n);
  const v = first ? pay(20, "SB" + n + "x") : 0;
  c.walkPend = 1;
  save();
  LS = null;
  view = "shopb";
  render();
  toTop();
  party(
    `${L() === "es" ? "TIENDA" : "SHOP"} · ${L() === "es" ? "NIVEL" : "LEVEL"} ${n}`,
    `✓ ${bi(SHOPB[n - 1].t)}${v ? ` · +${fmt(v)} 🪙${WAIT}` : ""}`,
    bi(
      n === SHOPB.length
        ? { en: "Now you can buy things!", es: "¡Ya puedes comprar!", cs: "Teď můžeš nakupovat!" }
        : shopOpen(n)
          ? {
              en: "Next: " + SHOPB[n].t.en,
              es: "Ahora: " + SHOPB[n].t.es,
              cs: "Další: " + SHOPB[n].t.cs,
            }
          : {
              en: `Level ${n + 1} opens after chapter ${SGATE[n]}.`,
              es: `El nivel ${n + 1} se abre tras el capítulo ${SGATE[n]}.`,
              cs: `Level ${n + 1} se otevře po kapitole ${SGATE[n]}.`,
            },
    ),
    A.CRIT[n % A.CRIT.length],
    2800,
  );
}
function renderShopB() {
  const c = C(),
    Lg = L(),
    n = shopLv(),
    cur = Math.min(n, SHOPB.length - 1);
  const rows = SHOPB.map((l, i) => {
    const d = n > i,
      isCur = i === n && shopOpen(i),
      lock = i > n || !shopOpen(i);
    return `<div class="ccard${isCur ? " main" : ""}${lock ? " dim" : ""}"><div><span class="kap">${Lg === "es" ? "Nivel" : "Level"} ${i + 1}/${SHOPB.length}${d ? " · ✓" : ""}</span><b>${bi(l.t)}</b><span>${["Slova: nábytek a oblečení", "Věty: jaké to je (velký, nový, hezký)", "Věty: fráze k nakupování", "Rozhovor s prodavačem – pak můžeš nakupovat"][i]}</span></div>${lock ? `<span class="lockwhy">🔒 ${!shopOpen(i) ? `${unlockTxt(SGATE[i])}` : `nejdřív level ${i}`}</span>` : `<button class="btn${d ? " ghost" : ""}" data-act="shopl-${i}">${d ? `🔁 ${ui("practice")}` : bi({ en: "Start", es: "Empezar", cs: "Začít" })}</button>`}</div>`;
  }).join("");
  body().innerHTML = `${topHead(Lg === "es" ? "La tienda" : "The shop", "Obchod", n >= SHOPB.length ? coinPill() : "")}<img class="bldhead" src="img/scenes/shop.webp?v=${SCENE_V}" alt="">${ecoBar("shop")}
 <div class="shopk small2"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi(n >= SHOPB.length ? { en: "Welcome back! Do you want to buy something?", es: "¡Bienvenido! ¿Quiere comprar algo?", cs: "Vítej zpátky! Chceš si něco koupit?" } : { en: "Hello! First learn the words, then you can buy.", es: "¡Hola! Primero aprende las palabras, luego puedes comprar.", cs: "Ahoj! Nejdřív se nauč slova, pak můžeš nakupovat." })}</div></div>
 <div class="cards">${rows}</div>
 <button class="btn ghost wide" data-act="store-open" style="margin-top:10px">🛍️ ${bi({ en: "Look around the shop", es: "Mirar la tienda", cs: "Prohlédnout obchod" })}</button>`;
}
function startShopLevel(i) {
  const c = C();
  if (i > shopLv()) return;
  if (!shopOpen(i)) return A.toast(`🔒 Level ${i + 1}: ${unlockTxt(SGATE[i])}`);
  if (SHOPB[i].conv) return converse(FURN.plant, () => shopLvDone(SHOPB.length), true);
  const src = shopSrc(i);
  c.learned = c.learned || {};
  startBLesson(src, !c.learned[src.key] && !src.lv.w.some((x) => st(x.id).c > 0));
}
function shop(knowPrice) {
  const c = C(),
    Lg = L();
  const greet = {
    en: "Hello! What would you like?",
    es: "¡Hola! ¿Qué desea?",
    cs: "Dobrý den! Co si přejete?",
  };
  if (!PROG.open("shopgoods"))
    return openModal(
      `<div class="shopk"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi({ en: "Hello! Sorry, the shelves are empty.", es: "¡Hola! Lo siento, no hay nada.", cs: "Dobrý den! Promiň, regály jsou zatím prázdné." })}</div></div><p class="pokyn">Zboží přibude po levelu 7.</p><button class="btn ghost wide" data-close>${ui("close")}</button>`,
    );
  openModal(
    `<div class="shopk"><div class="sk">${A.CRIT[1]}</div><div class="bub">${bi(greet)}</div></div>
<p class="small">🪙 ${c.coins}</p>
<div class="items">${Object.entries(GOODS)
      .map(
        ([k, g]) =>
          `<button class="item" data-buy="${k}"><span class="emo">${g.pic}</span><b>${esc(BYID[k].cs)}</b><span>${knowPrice ? g.price + " 🪙" : "? 🪙"}</span></button>`,
      )
      .join("")}</div>
${knowPrice ? "" : `<button class="btn ghost wide" id="askPrice">💬 ${ui("ask")}</button>`}<button class="btn ghost wide" data-close style="margin-top:8px">${ui("back")}</button>`,
    (b) => {
      const ap = b.querySelector("#askPrice"),
        q = OLD[5].s[1];
      if (ap)
        ap.onclick = () =>
          askWord({
            title: bi({
              en: "Ask the shopkeeper",
              es: "Pregunta al tendero",
              cs: "Zeptej se prodavače",
            }),
            cs: q.cs,
            answers: q[Lg],
            strip: false,
            onOk: () => {
              A.say(q[Lg][0]);
              shop(true);
            },
          });
      b.querySelectorAll("[data-buy]").forEach(
        (btn) =>
          (btn.onclick = () => {
            const k = btn.dataset.buy,
              g = GOODS[k];
            if (!knowPrice) return A.toast("Nejdřív se zeptej na cenu.");
            if (c.coins < g.price) return A.toast(`${g.price} 🪙 · ${shortTxt(g.price)}`);
            askWord({
              title: bi({ en: "What would you like?", es: "¿Qué desea?", cs: "Co si přejete?" }),
              cs: BYID[k].cs,
              answers: BYID[k][Lg],
              okHtml: `${ui("buy")} · ${g.price} 🪙`,
              onOk: () => {
                c.coins -= g.price;
                c.goods[k]++;
                if (k === "petfood" && c.pet) {
                  c.pet.h = 100;
                  c.pet.ts = CLOCK.now();
                }
                save();
                render();
                A.toast(k === "petfood" && c.pet ? `🦴 ${c.pet.name}: Mňam!` : `${g.pic} +1`);
                shop(true);
              },
            });
          }),
      );
    },
  );
}

// Z-170 b: lišta záložek jde posunout → u okraje přechod do ztracena, na konci zmizí; vybraná záložka vždy vidět
function catsEdge(el) {
  if (!el.__seen) {
    el.__seen = 1;
    const cur = el.querySelector("button.on"),
      r = cur ? cur.offsetLeft + cur.offsetWidth - el.clientWidth : 0;
    if (r > 0) el.scrollLeft = r + 16;
  }
  const more = el.scrollWidth > el.clientWidth + 4,
    end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  el.classList.toggle("more", more && !end);
  el.classList.toggle("start", el.scrollLeft > 4);
}
