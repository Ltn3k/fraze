// Ikonky a štítky na mapě: co čeká v budovách, stav budov, rozložení ikon.

// ── budovy: co je otevřené a nehotové (bez toho nejde test kapitoly) ──
const shopOpen = (i) => (SGATE[i] || 1) <= (C().ch || 0);
// Z-160/Z-161 levely budov, které musí být hotové před testem kapitoly. Ty, které se otevřely až během
// rozjeté kapitoly (zlomková brána nad počtem hotových kapitol), test neblokují.
const testBlockers = () =>
  bTodo().filter(
    (x) =>
      x.k === "shop" ||
      Math.max(1, TGATE[x.k] && TGATE[x.k][x.i] != null ? TGATE[x.k][x.i] : 1) <= (C().ch || 0),
  );
function bTodo() {
  const c = C(),
    out = [],
    ks = ["living", "body"];
  // Z-132 budova ve stavbě (do zítřka) ještě nic nežádá
  if (slots().zoo != null && bReady("zoo")) ks.push("zoo");
  if (slots().farm != null && bReady("farm")) ks.push("farm");
  if (slots().market != null && bReady("market")) ks.push("market");
  if (slots().cafe != null && bReady("cafe")) ks.push("cafe"); // Z-190
  if (slots().station != null && bReady("station")) ks.push("station"); // Z-193
  if (c.pet) ks.push("pet");
  ks.forEach((k) => {
    const i = TOPIC[k].findIndex((_, j) => !tDone(k, j));
    if (i >= 0 && tOpen(k, i) && !bToday(k)) out.push({ k, i, n: TOPIC[k].length }); // 8. 12. dnes už tu level byl
  });
  if (c.b.shop && slots().shop != null && bReady("shop")) {
    const n = shopLv();
    if (n < SHOPB.length && shopOpen(n)) out.push({ k: "shop", i: n, n: SHOPB.length });
  }
  return out;
}
const todoChips = () =>
  testBlockers()
    .map((t) => {
      const B = BNAME[t.k];
      return `<button class="tdchip" data-go="${B.go}">${B.e} ${esc(B[L()])} <small>L ${t.i + 1}/${t.n}</small></button>`;
    })
    .join("");
// stav budovy pro plovoucí štítek na mapě
function bStatus(k) {
  const c = C();
  if (k === "shop") {
    const n = shopLv();
    if (n >= SHOPB.length) return { done: 1 };
    if (shopOpen(n)) return { todo: 1, i: n, n: SHOPB.length };
    return { lock: SGATE[n], i: n, n: SHOPB.length };
  }
  const T = TOPIC[k],
    i = T.findIndex((_, j) => !tDone(k, j));
  if (i < 0) return { done: 1, n: T.length };
  if (tOpen(k, i)) return bToday(k) ? { today: 1, i, n: T.length } : { todo: 1, i, n: T.length };
  return { lock: TGATE[k][i], i, n: T.length };
}
const pc = (x, y) => {
  const [nx, ny] = mpos(x, y);
  return `left:${Math.min(95, Math.max(5, ((nx - VB.x) / VB.w) * 100)).toFixed(2)}%;top:${Math.min(97, Math.max(3, ((ny - VB.y) / VB.h) * 100)).toFixed(2)}%`;
};
// Z-31: štítek jen tam, kde něco čeká; jinak malá ikona bez textu
const tw = (en, cs) =>
  `<span class="tw" data-tw="${esc(en)}" data-cs="${esc(cs)}">${esc(en)}</span>`;
function mmini(x, y, act, icon) {
  return `<button class="mmini" data-act="${act}" style="${pc(x, y)}" aria-label="${icon === "✓" ? "hotovo" : "zamčeno"}">${icon}</button>`;
}
function mtodo(x, y, act, icon, lab, sub, cls = "") {
  return `<button class="mchip todo ${cls}" data-act="${act}" style="${pc(x, y)}"><b>${icon} ${lab}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
}
function mchip(x, y, act, st, lab, cls = "") {
  const Lg = L();
  if (st.todo)
    return mtodo(
      x,
      y,
      act,
      st.i === 0 ? "✨" : "▶",
      esc(lab),
      `${tw("Level", "úroveň")} ${st.i + 1}/${st.n}`,
      cls,
    );
  return mmini(x, y, act, st.lock ? "🔒" : "✓");
}
// nejdůležitější akce budovy (pořadí podle naléhavosti)
function bAction(id) {
  const c = C(),
    O_ = (c.orders || []).filter((o) => o.b === id);
  if (id === "zoo") {
    const z = zoo2(),
      own = owned(),
      open = [0, 1, 2, 3, 4, 5, 6, 7].filter(enclOpen);
    if (zooHungry() && own.length) return ["⚠️", tw("Hungry", "hlad"), "zvířata mají hlad"];
    if (open.length && !own.length) {
      const a =
        ZA.find((x) => x.encl === open[0] && x.sz === "S") || ZA.find((x) => x.encl === open[0]);
      return [
        "🐾",
        tw("Buy an animal", "kup zvíře"),
        `${a.e} ${a.cs} za ${ECO.ZOO.SIZE[a.sz].price} 🪙`,
      ];
    }
    const k = own.filter((a) => rowsToFill(a)).length;
    if (k)
      return [
        "✏️",
        `${k} ${k === 1 ? "karta" : k < 5 ? "karty" : "karet"}`,
        tw("Fill in", "doplnit"),
      ];
  }
  if (id === "farm") {
    const f = farmState();
    if (f.ready) return ["🧺", tw("Harvest", "sklizeň"), `×${f.ready}`];
    const emp = f.crops.length
      ? farm2()
          .fields.slice(0, fieldsOpen())
          .filter((x) => !x.crop).length
      : 0;
    if (emp)
      return ["🌱", tw("Sow", "zasít"), `${emp} ${emp === 1 ? "pole" : emp < 5 ? "pole" : "polí"}`];
  }
  if (O_.length) return ['<i class="odot"></i>', tw("Order", "zakázka"), `${O_.length}×`];
  const st = bStatus(id);
  if (st.todo) return [st.i === 0 ? "✨" : "▶", `${tw("Level", "úroveň")} ${st.i + 1}/${st.n}`, ""];
  return null;
}
function bchip(id, x, y, lab) {
  const act = bAction(id),
    st = bStatus(id);
  return act
    ? mtodo(x, y, id, act[0], act[1], act[2] ? `${esc(lab)} · ${act[2]}` : esc(lab))
    : mmini(x, y, id, st.lock ? "🔒" : "✓");
}
// 7. 12. (Jakub): hlavní budova + dům = jeden objekt. Kam vede klepnutí: podle průvodce dnem,
// jinak nejdřív slova (dům), potom gramatika (hlavní budova).
function homeAct() {
  const g = typeof gdCur === "function" ? gdCur() : null;
  if (g && (g.act === "house" || g.act === "main")) return g.act;
  const hs = bStatus("living");
  if (hs.todo && !bldLocked()) return "house";
  return "main";
}
// Z-50 na mapě jen malé kulaté ikonky v pravém horním rohu: ❗ = něco čeká, šedý 🔒 = teď nic; podrobnosti až po klepnutí
// Z-50/Z-60 ikonky na mapě: jen jedna nejdůležitější ❗ pulzuje, ostatní ❗ jsou menší bez pulzu; 🔒 jen u budov
function mico(x, y, act, st, what, go, extra = "") {
  return `<button class="mico ${st}" ${go ? `data-go="${go}"` : `data-act="${act}"`} style="${pc(x, y)}" aria-label="${esc(what)}" title="${esc(what)}"><span>${st === "idle" ? uic("lock", "mlk") : ""}</span>${extra}</button>`;
}
function mapChips(picking) {
  if (picking) return "";
  const c = C(),
    S_ = slots(),
    tp = testPending(),
    E_ = ecoTick();
  ordersTick();
  // 5. 12. (Jakub): konec dne – na mapě jen péče (mazlíček, zvířata v zoo, sklizeň), jiskry jen u jedné věci, bez 🎮
  const dayEnd = !!c.pet && dayLocked();
  const items = [],
    pd = c.pend || {},
    coin = (id) => {
      const v = Math.floor((E_.bank || {})[id] || 0) + Math.floor(pd[id] || 0);
      return v >= 1
        ? `<b class="micoin${pd[id] ? " new" : ""}" data-act="collect-${id}">${uic("coin")} ${v}</b>`
        : "";
    };
  // střed: hlavní budova + dům = jedna stavba, jedna ikonka
  // Z-160 gramatika 1× denně: když má hlavní budova na dnes hotovo, ikonka vede do domu
  const mainTodo = (c.lv <= LV.length && !tp && !mainLocked()) || (tp && !testBlockers().length),
    hs = bStatus("living"),
    houseNow = hs.todo && !bldLocked();
  // 7. 12. (Jakub): hlavní budova = jeden objekt, jedna ikonka. Nejdřív slova (dům), pak gramatika.
  const hAct = homeAct();
  items.push({
    x: 246,
    y: 116, // Z-168 c: výš a vpravo, mince nad ikonou nesmí ležet přes střechu domu
    act: hAct,
    pri: hAct === "house" ? (mainTodo ? 0 : 4) : mainTodo ? 0 : 9,
    what:
      hAct === "house"
        ? "Dům – nový level"
        : mainTodo
          ? "Hlavní budova – čeká lekce"
          : "Hlavní budova",
    coin: coin("main"),
  });
  if (P().g) {
    const bs = bStatus("body");
    // 6. 12. (Jakub): průvodce „jdi za postavou“ (onb 2) jen dokud level 1 postavy není hotový – jinak jiskry svítily bez úkolu
    const meGuide = ONB() === 2 && !tDone("body", 0) && tOpen("body", 0) && !bldLocked(); // Z-160 až den 2
    if (ONB() >= 2 && (bs.todo || meGuide))
      items.push({
        x: 284,
        y: 170,
        act: "me",
        pri: meGuide ? 0 : 4,
        what: "Já – nový level",
        noLock: 1,
      });
  }
  if (c.pet) {
    const ps = bStatus("pet"),
      hun = hunger() < 40 || (dayEnd && petHungry());
    if (hun || ps.todo)
      items.push({
        x: innerWidth >= 860 ? 126 : 118,
        y: innerWidth >= 860 ? 186 : 172,
        act: "pet",
        pri: hun ? 1 : 4,
        what: hun ? "Mazlíček má hlad" : "Mazlíček – nový level",
        noLock: 1,
      });
  } else if (pending() === "pet")
    items.push({
      x: 130,
      y: 206,
      act: "pet",
      go: "pet-adopt",
      pri: 1,
      what: "Dárek: mazlíček! 🎁",
      noLock: 1,
      coin: `<b class="mgift">🎁</b>`,
    });
  ["zoo", "market", "farm", "shop"].forEach((id) => {
    if (S_[id] == null || (id === "shop" && !c.b.shop)) return;
    const [x, y] = sp(S_[id]),
      a = bAction(id);
    const pri = !a
      ? 9
      : /Harvest|Hungry|Buy an animal/.test(a[1])
        ? 1
        : /Order/.test(a[1])
          ? 2
          : /karta|karty|karet/.test(a[1])
            ? 3
            : 4;
    items.push({
      x: x + 34,
      y: y - 52,
      act: id,
      pri,
      what: a
        ? `${BNAME[id] ? BNAME[id].cs : id}: ${String(a[2] || "").replace(/<[^>]+>/g, "")}`
        : BNAME[id]
          ? BNAME[id].cs
          : id,
      coin: coin(id),
    });
  });
  const spkFor = (act) => {
    if (act === "main" || act === "house") return spkBox("main");
    if (act === "me") {
      const g = P().g === "f" ? "girl" : "boy";
      return spkBox(g, { x: 258, y: 220, hu: 80, fw: g === "girl" ? 128 : 109 });
    }
    if (act === "pet") {
      if (!c.pet) return "";
      const k = c.pet.kind === "cat" ? "cat" : "dog";
      return spkBox(k, {
        x: 148,
        y: 210,
        hu: innerWidth >= 860 ? 46 : 66,
        fw: k === "cat" ? 162 : 183,
      });
    }
    if (SPKIMG[act] && S_[act] != null && bReady(act)) {
      const [x, y] = sp(S_[act]);
      return spkBox(act, { x, y });
    }
    return "";
  };
  if (dayEnd)
    items.forEach((i) => {
      const care =
        (i.act === "pet" && /hlad/.test(i.what)) ||
        (i.act === "zoo" && zooHungry() && owned().length > 0) ||
        ((i.act === "zoo" || i.act === "farm") && !bfDone(i.act) && bfCands().includes(i.act)) || // Z-174 f 🍖
        (i.act === "farm" && !!farmState().ready);
      if (!care) i.pri = 9;
    });
  const todo = items.filter((i) => i.pri < 9).sort((a, b) => a.pri - b.pri),
    top = todo[0];
  // Z-99 c: šedý zámek jen u stavby, kterou jde ještě odemknout (klepnutí řekne proč)
  const why = (i) => {
    if (i.act === "main" || i.act === "house") {
      if (c.lv > LV.length) return "";
      if (tp && testBlockers().length)
        return "Hlavní budova: nejdřív dokonči otevřené levely v budovách, pak přijde test kapitoly.";
      return "";
    }
    const k = i.act === "me" ? "body" : i.act === "pet" ? "pet" : i.act;
    if (!TOPIC[k] && k !== "shop") return "";
    const st = bStatus(k);
    return st.lock
      ? `${BNAME[k] ? BNAME[k].cs : k}: další level se otevře po kapitole ${st.lock}.`
      : "";
  };
  let SPK_HIT = 0; // 13. 12. má aktuální krok průvodce jiskry u nějaké budovy?
  const out = items.map((i) => {
    if (i.pri < 9 || (i.coin && i.pri < 9)) {
      // 5. 12. (Jakub): místo oranžového puntíku jiskry po obrysu budovy / postavy / mazlíčka
      const g = gdCur(), // Z-157 průvodce dnem: jiskry jen u aktuálního kroku
        gact = g && g.act;
      const sk = g
        ? i.act === gact
          ? spkFor(i.act)
          : ""
        : !dayEnd || i === top
          ? spkFor(i.act)
          : "";
      if (g && sk && i.act === gact) SPK_HIT = 1;
      const bub = // 13. 12. (Jakub): na mapě jen jiskry kolem objektu s úkolem, žádná bublina s textem
        false && g && sk && !((C().gd || {}).bubOff || {})[g.k]
          ? `<button type="button" class="gbub gbdn gbtap${PORT ? " gbfix" : ""}" data-act="${i.act}" style="${PORT ? "left:50%;top:84%" : pc(i.x, i.y + 16)}">${g.e} ${esc(g.t)} ›</button>` // 13. 12. (Jakub): bublina je klepací a spustí svůj krok – dřív propouštěla klepnutí na budovu pod sebou (hlavní budova → gramatika místo krmení zoo) // 8. 12. (Jakub): na telefonu pod městem v prázdném prostoru, nezakrývá budovy (kde, ukazují jiskry)
          : ""; // Z-157 bublina kroku; Z-164 b pod budovou (mince jsou nad ní)
      return (
        mico(
          i.x,
          i.y,
          i.act,
          (i === top ? "todo" : "todo2") + (sk ? " spkd" : ""),
          i.what,
          i.go,
          i.coin || "",
        ) +
        sk +
        bub
      );
    }
    const w = i.noLock ? "" : why(i);
    if (!w) return i.coin ? mico(i.x, i.y, i.act, "cn", i.what, i.go, i.coin) : "";
    return mico(i.x, i.y, "why", `idle`, w, null, i.coin || "").replace(
      'data-act="why"',
      `data-act="why" data-why="${esc(w)}"`,
    );
  });
  // Z-138 a: odznak 🎮 u budovy, kde je dnes co hrát
  // Z-164 b: pevná místa – mince vpravo nahoře (nad budovou), odznak 🎮 vlevo nahoře, úkol pod budovou
  const gpos = { house: [158, 100], me: [290, 150], pet: [126, 152] }; // Z-168 b 🎮 domu na střechu vlevo, ne přes dveře // Z-138: u domu, u hlavy postavy / mazlíčka
  // 5. 12.: na počítači odznak blíž k budově
  const gd = innerWidth >= 860 ? [-20, -34] : [-34, -52];
  ["zoo", "market", "farm"].forEach(
    (id) =>
      S_[id] != null &&
      bReady(id) &&
      (gpos[id] = ((x, y) => [x + gd[0], y + gd[1]])(...sp(S_[id]))),
  );
  if (S_.shop != null && c.b.shop && bReady("shop"))
    gpos.shop = ((x, y) => [x + gd[0], y + gd[1]])(...sp(S_.shop));
  // 5. 12. (Jakub): 🎮 až po seznámení (konec kap. 1) – tehdy se ukáže i bublina, co odznak znamená
  // Z-168 c: jeden odznak na budovu a nikdy dva přes sebe – blízký další se odsune
  const placed = [];
  // 8. 12. (Jakub po betě): žádné 🎮 u budov – hry jsou jen u truhly 🎁 (mapa byla přeplněná)
  if (false)
    Object.entries(gpos).forEach(([bid, [x, y]]) => {
      if ((bid === "me" && !(P().g && ONB() >= 2)) || (bid === "pet" && !c.pet)) return;
      if (!gBadge(bid)) return;
      const near = (X, Y) => placed.some(([px, py]) => Math.hypot(px - X, py - Y) < 34);
      if (near(x, y))
        [x, y] = [
          [x, y + 34],
          [x + 34, y + 34],
          [x + 60, y],
          [x, y - 34],
          [x - 34, y],
        ].find(([X, Y]) => !near(X, Y)) || [x, y];
      placed.push([x, y]);
      if (true)
        out.push(
          `<button class="mgame" data-act="games-${bid}" data-gb="${bid}" style="${pc(x, y)}" aria-label="Hry – ${esc(GB[bid].cs)}">🎮</button>`,
        );
    });
  // 7. 12. (Jakub po betě): hra dne už není u domu, je u truhly 🎁
  // Z-129 velká klepací plocha (88×88 px) přes postavu a mazlíčka, nad vším ostatním na mapě
  // Z-145 postava a mazlíček: živé animace ze snímků img/map/anim-*.webp (9 snímků), na místě (±30 px)
  if (P().g && ONB() >= 2)
    out.push(
      `<div class="mlive${ONB() === 2 && !(c.onbSeen || {})["2"] ? " avin" : ""}" data-live="${P().g === "f" ? "girl" : "boy"}" style="${pc(258, 220)};--hu:80"><i></i></div>`,
    );
  if (c.pet)
    out.push(
      `<div class="mlive" data-live="${c.pet.kind === "cat" ? "cat" : "dog"}" style="${pc(148, 210)};--hu:${innerWidth >= 860 ? 46 : 66}"><i></i></div>`,
    );
  const walking = false;
  if (P().g && ONB() >= 2 && !walking)
    out.push(
      `<button class="mhit" data-act="me" style="${pc(258, 192)}" aria-label="Já – postava"></button>`,
    );
  if (c.pet && !walking)
    out.push(
      `<button class="mhit" data-act="pet" style="${pc(148, 186)}" aria-label="Mazlíček"></button>`,
    );
  // 12. 12. (Jakub): 📚 lekce ze zásobníku není ikona na mapě – v plánu dne ji spustí zlatá bublina kroku, po uzavření dne je v kartě konce dne
  {
    const g = gdCur();
    // 13. 12. (Jakub): každý nesplněný krok musí být vidět – když krok nemá jiskry u budovy (zásobník slov, opakování 🔁,
    // hra u truhly, …), ukáže se zlatá klepací bublina dole, která krok spustí
    const ACT2 = { games: "dayfun" };
    if (false && g && (g.k.startsWith("wl") || !SPK_HIT))
      // 13. 12. bez bublin – krok bez budovy má jiskry na tlačítku dole (🔁 / truhla), viz hudB
      out.push(
        `<button class="gbub gbdn gbtn${PORT ? " gbfix" : ""}" data-act="${g.k.startsWith("wl") ? "wl" : ACT2[g.act] || g.act}" type="button" style="left:50%;top:${PORT ? 84 : 86}%">${g.e} ${esc(g.t)} ›</button>`,
      );
  }
  return `<div class="mchips">${out.join("")}</div>`;
}
function layoutIcons() {
  const ic = [...document.querySelectorAll("#cityBody .mico,#cityBody .mcoin")];
  ic.forEach((x) => (x.style.marginLeft = "0"));
  for (let it = 0; it < 4; it++) {
    let moved = false;
    for (let i = 0; i < ic.length; i++)
      for (let j = 0; j < i; j++) {
        const a = ic[j].getBoundingClientRect(),
          b = ic[i].getBoundingClientRect();
        if (
          a.left < b.right - 4 &&
          b.left < a.right - 4 &&
          a.top < b.bottom - 4 &&
          b.top < a.bottom - 4
        ) {
          ic[i].style.marginLeft =
            (parseFloat(ic[i].style.marginLeft) || 0) +
            (b.left >= a.left ? 1 : -1) *
              (Math.min(a.right, b.right) - Math.max(a.left, b.left) + 4) +
            "px";
          moved = true;
        }
      }
    if (!moved) break;
  }
}
// rozestrčit štítky, aby se nepřekrývaly
function layoutChips() {
  layoutIcons();
  const ch = [...document.querySelectorAll("#cityBody .mchip")];
  if (!ch.length) return;
  ch.forEach((x) => (x.style.marginTop = "0"));
  for (let it = 0; it < 4; it++) {
    let moved = false;
    for (let i = 0; i < ch.length; i++)
      for (let j = 0; j < i; j++) {
        const a = ch[j].getBoundingClientRect(),
          b = ch[i].getBoundingClientRect();
        if (
          a.left < b.right - 2 &&
          b.left < a.right - 2 &&
          a.top < b.bottom - 2 &&
          b.top < a.bottom - 2
        ) {
          const up = b.top < a.top,
            el = ch[i].classList.contains("main") ? ch[j] : ch[i],
            dy = up ? -(b.bottom - a.top + 3) : a.bottom - b.top + 3;
          el.style.marginTop =
            (parseFloat(el.style.marginTop) || 0) + (el === ch[i] ? dy : -dy) + "px";
          moved = true;
        }
      }
    if (!moved) break;
  }
}

// Z-170 a: bublina mincí nesmí ležet přes cizí budovu (klepnutí tam má otevřít budovu) ani mimo obrazovku.
// Po vykreslení mapy změří bubliny a budovy a bublinu posune nahoru / do strany, dokud nic cizího nepřekrývá.
function coinsFit() {
  const body = document.getElementById("cityBody");
  if (!body || view !== "map") return;
  const own = { main: "home", house: "home" },
    blds = [...body.querySelectorAll("svg [data-act]")]
      .map((e) => ({ a: e.dataset.act, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width > 30 && !/^plotlock|^plot-|^why/.test(b.a)),
    W = window.innerWidth,
    hit = (r, b) =>
      r.left < b.right - 2 && r.right > b.left + 2 && r.top < b.bottom - 2 && r.bottom > b.top + 2;
  const placed = []; // Z-185 g: mince se nesmí překrývat navzájem
  body.querySelectorAll(".micoin").forEach((c) => {
    c.style.translate = "";
    const id = (c.dataset.act || "").replace(/^collect-/, ""),
      mine = own[id] || id,
      r0 = c.getBoundingClientRect();
    let dx = 0,
      dy = 0;
    if (r0.right > W - 4) dx = W - 4 - r0.right;
    if (r0.left + dx < 4) dx = 4 - r0.left;
    const at = (dx2, dy2) => ({
        left: r0.left + dx2,
        right: r0.right + dx2,
        top: r0.top + dy2,
        bottom: r0.bottom + dy2,
      }),
      bad = (dx2, dy2) =>
        blds.some((b) => b.a !== mine && hit(at(dx2, dy2), b.r)) ||
        placed.some((p) => hit(at(dx2, dy2), p));
    if (bad(dx, dy)) {
      const tries = [];
      for (let k = 1; k <= 8; k++)
        tries.push(
          [dx, -8 * k],
          [dx, 8 * k],
          [dx + 8 * k, 0],
          [dx - 8 * k, 0],
          [dx + 6 * k, -6 * k],
          [dx - 6 * k, -6 * k],
        ); // dolů = na vlastní budovu
      const ok = tries.find(([x, y]) => {
        const r = at(x, y);
        return r.left >= 4 && r.right <= W - 4 && !bad(x, y);
      });
      if (ok) [dx, dy] = ok;
    }
    if (dx || dy) c.style.translate = `calc(-50% + ${Math.round(dx)}px) ${Math.round(dy)}px`; // základ v CSS je -50% 0
    placed.push(at(dx, dy));
  });
}
