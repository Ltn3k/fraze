// Seznámení a začátek: průvodce hrou (📖), kroky seznámení (Z-91), bubliny, startovní slova (Z-85).

// ── průvodce hrou (📖) ──
function guideHTML(first) {
  const en = L() !== "es",
    lng = en ? "anglicky" : "španělsky";
  return `<div class="guide">${first ? "" : `<button class="btn ghost sm" id="greset2" style="float:right;margin:0 0 6px 8px">🔄 Od začátku</button>`}<h2>📖 ${first ? "Vítej ve hře" : "Průvodce hrou"}</h2><p>Učíš se ${lng} a z každého levelu roste tvoje městečko.</p>
 <h3>🏛️ Hlavní budova = gramatika</h3><p>Uprostřed mapy je <b>hlavní budova</b> – klepni na ni a vstoupíš do lekcí. Oranžová tečka u ní ukazuje, že čeká lekce. Učíš se v ní po <b>kapitolách</b>, každá má několik levelů a na konci test. Kapitola určuje, jakou gramatiku už umíš: nejdřív „I am“, pak otázky, my a oni, mít, předložky, popis… později i časy. Slovíčka jako čísla nebo barvy se učíš v budovách.</p>
 <h3>🏠 🦁 🏪 Ostatní budovy = slovíčka</h3><p>Dům, zoo, trh, farma, obchod, postava a mazlíček mají vlastní levely. Každý level přinese nová slova (hlavně podstatná jména, později i slovesa) a věty jen z gramatiky, kterou už znáš. Další level budovy se otevře až po další kapitole v hlavní budově – proto vždycky nejdřív posuň hlavní budovu, pak dorovnej ostatní.</p>
 <h3>🧠 Jak probíhá level</h3><div class="flow"><span>1 Kartičky</span><span>2 Poznej</span><span>3 Spoj</span><span>4 Doplň</span><span>5 Napiš</span></div><p>Nové slovo nejdřív vidíš na kartičkách, poznáváš ho podle zvuku a obrázku, spojuješ s překladem, doplňuješ v tabulce a nakonec píšeš – každé slovo tak potkáš aspoň 8×. Gramatický level začíná kartou „Jak se to tvoří“ (vzor, příklady, Všimni si, Pozor a krátké procvičení), kterou kdykoli znovu otevřeš přes 💡. U vět skládáš slova z dlaždic. Každá položka musí být <b>2× správně</b>. Podruhé už se kontroluje přesněji (otazník u otázky${en ? "" : ", diakritika"}).</p>
 <h3>👆 Ovládání</h3><ul><li><b>Podrž</b> český text = nápověda se správnými variantami (bez odměny).</li><li>Správná odpověď blikne zeleně a samo se pokračuje.</li><li><b>‹ ›</b> nahoře přepínají levely budovy, <b>?</b> vysvětlí aktuální obrazovku.</li><li>Tlačítka jsou ${lng} s malým českým překladem, který po kapitole 6 zmizí.</li></ul>
 <h3>🪙 Město vydělává</h3><ul><li>Každá budova (zoo, trh, obchod) vydělává <b>mince za hodinu</b>. Ukazatel „🪙 +X/h“ nahoře otevře přehled; mince se hromadí u budov nejvýš 24 h – vyber je klepnutím na bublinu 🪙 u budovy nebo tlačítkem <b>Vybrat vše</b>. Odměny za lekce, levely, zakázky a truhlu se taky nepřičítají hned – čekají v bublině 🪙 u budovy (nebo u hlavní budovy) a nepropadají.</li><li><b>⭐ Hodnocení</b>: každá nová budova začíná na <b>2 ⭐ z 5</b>. Hvězdy se získávají jen prací – dokončené levely, opakování slov (🔁, +1 ⭐ jednou denně), splněné zakázky (oranžová tečka), plné zásoby jídla, včasná sklizeň a doplněné karty zvířat. Za každý den bez péče klesne o 1 ⭐ (nejníž na 1). Víc hvězd = vyšší příjem budovy.</li><li><b>👥 Obyvatelé</b> jedí: 1 porce za 4 hodiny. Málo jídla = nižší příjem (nejvýš o polovinu).</li><li><b>🚜 Farma</b>: klepni na pole a zasej (semínka za mince), za pár hodin skliď – napíšeš, co sklízíš. Zvířata se nesejí, ale <b>krmí</b> (mléko, vejce, vlna).</li><li><b>🦁 Zoo</b>: kupuješ zvířata do výběhů (napíšeš jejich jméno), přivádějí návštěvníky, kteří platí vstupné. Zvířata jedí ze skladu jídla. Každé má <b>kartu</b>, která s každou kapitolou dostane nový řádek k doplnění – hotová karta = +10 % návštěvníků.</li><li><b>🛒 Doprava</b> rozváží jídlo – košík, později trakař a povoz (kupuješ v přehledu).</li></ul>
 <h3>🔁 🎁 Každý den</h3><ul><li><b>🔁 N</b> vlevo dole na mapě = slova, která máš dnes zopakovat. Hra si pamatuje, co umíš: správně → slovo se vrátí za 1, 2, 4, 8 a 16 dní; chyba → slovo je <b>slabé</b> a přijde brzy znovu.</li><li><b>🎁 0/3</b> = tři úkoly dne. Když je splníš, otevřeš <b>truhlu</b> (mince, vzácné semínko, zvíře zdarma nebo oblečení). Sedmý den v řadě je velká truhla; jeden vynechaný den v týdnu sérii nepřeruší.</li><li><b>🃏 Pexeso</b> najdeš v úkolech dne: hledáš dvojice obrázek ↔ slovo.</li></ul>
 <h3>🏗️ Stavění</h3><p>Za levely dostáváš mince (opakování dává méně). Po kapitolách se odemykají nové budovy: jejich ikonka vpravo dole na mapě se rozzáří a ty je <b>přetáhneš na volné místo na mapě</b>. V obchodě nakoupíš nábytek a barvy.</p>
 <button class="btn wide" id="hok" style="margin-top:16px">${first ? ui("start") : "OK"}</button>${first ? "" : `<button class="btn ghost wide" id="greset" style="margin-top:8px">🔄 Začít hru úplně od začátku</button>`}</div>`;
}
function showGuide(then) {
  openModal(guideHTML(!A.S.guideSeen), (b) => {
    b.querySelector("#hok").onclick = () => {
      A.S.guideSeen = 1;
      save();
      closeModal();
      then && then();
    };
    b.querySelectorAll("#greset,#greset2").forEach((r) => (r.onclick = askReset));
  });
}
// ── Z-91 seznámení krok za krokem: 1 = jen hlavní budova, 2 = „Tohle jsi ty!“ (postava L1), 3 = hotovo ──
const ONB = () => C().onb || 3;
const ONB_OK = new Set([
  "main",
  "guide",
  "snd",
  "exit",
  "settings",
  "stgo",
  "starter",
  "help",
  "gram",
  "avatar",
  "srs",
]);
// Z-106 ukazatel seznámení: bublina se šipkou přímo nad cílem (štítek hlavní budovy / postava hráče),
// klepnutí na bublinu = klepnutí na cíl (data-act). Zmizí, jakmile hráč do cíle poprvé vstoupí (c.onbSeen),
// a ukáže se znovu až u dalšího kroku seznámení. U postavy sleduje její aktuální polohu (i když chodí).
let ONBP = 0;
function onbPointer() {
  cancelAnimationFrame(ONBP);
  document.querySelectorAll(".onbtip").forEach((x) => x.remove());
  const o = ONB(),
    seen = C().onbSeen || {};
  if (view !== "map" || o >= 3 || seen[o]) return;
  const act = o === 1 ? "main" : "me",
    host = $("#cityBody");
  if (!host) return;
  const tip = document.createElement("button");
  tip.className = "onbtip";
  tip.dataset.act = act;
  tip.innerHTML = `<i>👆</i>${o === 1 ? "Klepni sem" : "Tohle jsi ty!"}`;
  host.appendChild(tip);
  const target = () =>
    o === 1
      ? document.querySelector('#cityBody .mico[data-act="main"]') ||
        document.querySelector('#cityBody svg.map [data-act="main"]')
      : document.querySelector('#cityBody svg.map [data-act="me"]') ||
        document.querySelector('#cityBody .mico[data-act="me"]');
  const place = () => {
    if (!tip.isConnected) return;
    const el = target();
    let r = el && el.getBoundingClientRect();
    // nad bublinou s mincemi, ať se nepřekrývají (Z-106 d)
    const co = el && el.querySelector && el.querySelector(".micoin");
    if (r && co) {
      const q = co.getBoundingClientRect();
      r = { left: r.left, width: r.width, top: Math.min(r.top, q.top), bottom: r.bottom };
    }
    const ok = r && r.width > 0 && r.bottom > 0 && r.top < innerHeight;
    const vis = ok ? "visible" : "hidden";
    if (tip.style.visibility !== vis) tip.style.visibility = vis;
    if (ok) {
      const w = tip.offsetWidth,
        h = tip.offsetHeight,
        x = Math.max(w / 2 + 6, Math.min(innerWidth - w / 2 - 6, r.left + r.width / 2));
      let y = r.top - 8;
      // nepřekrýt mince u jiných budov – bublina se posune výš
      document.querySelectorAll("#cityBody .micoin").forEach((m) => {
        const q = m.getBoundingClientRect();
        if (q.left < x + w / 2 && q.right > x - w / 2 && q.top < y && q.bottom > y - h - 14)
          y = Math.min(y, q.top - 4);
      });
      y = Math.max(h + 8, y);
      const L = Math.round(x) + "px",
        T = Math.round(y) + "px";
      if (tip.style.left !== L) tip.style.left = L;
      if (tip.style.top !== T) tip.style.top = T;
    }
    ONBP = requestAnimationFrame(place);
  };
  place();
}
// jedna krátká bublina se šipkou, jen poprvé (mince, truhla, opakování…)
function tipOnce(id, el, text) {
  const c = C(),
    t = c.tips || (c.tips = {});
  if (t[id] || !el || ONB() < 3) return;
  const r = el.getBoundingClientRect();
  if (!r.width || r.top < 0 || r.top > innerHeight) return;
  t[id] = 1;
  save();
  showTip(el, `${text}<small>klepni kamkoli</small>`, 9000, true);
}
// bublina se šipkou u prvku (zavře ji klepnutí kamkoli nebo čas)
function showTip(el, html, ms = 2800, hl = false) {
  document.querySelectorAll(".tip1").forEach((x) => x.remove());
  const r = el.getBoundingClientRect();
  const b = document.createElement("div");
  b.className = "tip1";
  b.innerHTML = html;
  document.body.appendChild(b);
  const bw = b.offsetWidth,
    bh = b.offsetHeight,
    below = r.top < bh + 24;
  b.classList.toggle("below", below);
  b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.left + r.width / 2 - bw / 2)) + "px";
  b.style.top = (below ? r.bottom + 12 : r.top - bh - 12) + "px";
  b.style.setProperty("--ax", r.left + r.width / 2 - parseFloat(b.style.left) + "px");
  if (hl) el.classList.add("tiphl");
  // bublina patří k obrazovce: zmizí, jakmile se obsah hry vymění (jiná obrazovka)
  const mo = new MutationObserver(() => off()),
    host = document.getElementById("cityBody");
  if (host) mo.observe(host, { childList: true });
  const off = () => {
    mo.disconnect();
    b.remove();
    el.classList.remove("tiphl");
    document.removeEventListener("pointerdown", off, true);
  };
  setTimeout(() => document.addEventListener("pointerdown", off, true), 300);
  setTimeout(off, ms);
}
let TIPQ = 0;
function onbTips() {
  if (
    ONB() < 3 ||
    view !== "map" ||
    pendingPick() ||
    document.querySelector(".buildhint") ||
    pending()
  )
    return;
  // Z-91 bubliny až po zavření všech oken (a po oslavě), vždy jen jedna
  if (!$("#cmodal").hidden || document.querySelector("#lvl,.tip1")) {
    clearTimeout(TIPQ);
    TIPQ = setTimeout(onbTips, 1500);
    return;
  }
  const q = (s) => document.querySelector(s);
  const co = q("#cityBody .micoin");
  if (co) return tipOnce("coin", co, "🪙 Tady čekají tvoje mince. Klepni a přiletí do počítadla.");
  const ch = q('#cityBody [data-act="daily"]');
  if (ch && dDoneN(daily()) > 0)
    return tipOnce("chest", ch, "🎁 Denní truhla: splň 3 malé úkoly a otevři ji.");
  const sr = q('#cityBody [data-act="srs"]:not(.dim)');
  if (sr) return tipOnce("srs", sr, "🔁 Chytré opakování: slova, která máš dnes zopakovat.");
}
function meIntro() {
  const c = C();
  openModal(
    `<div class="onbm"><div class="onbe">🙋</div><h2>Tohle jsi ty!</h2><p>Úkoly v hlavní budově máš hotové. Teď se seznam se svou postavou – klepni na sebe na mapě a nauč se pár slov o těle a oblečení.</p><p class="small">Kapitola 1 bude hotová, až splníš i tohle. Pak tě čeká odměna. 🎁</p><button class="btn wide" data-close>${bi({ en: "OK", es: "OK", cs: "Jdu na to" })}</button></div>`,
  );
}
const numTile = (n, cls = "") => `<span class="numtile ${cls}">${n}</span>`;
function stPic(p) {
  if (!p) return "";
  if (p === "m" || p === "f") return `<svg viewBox="0 0 100 140">${AV(p, {})}</svg>`;
  if (p.startsWith("ui:"))
    return `<img class="cimg uiw" src="img/ui/${p.slice(3)}.webp?v=${UIV}" alt="">`;
  if (p.startsWith("map:"))
    return `<img class="cimg uiw" src="img/map/${p.slice(4)}.webp?v=${MAPV}" alt="">`;
  if (p[0] === "#" && /^#\d+$/.test(p)) return numTile(p.slice(1));
  if (p[0] === "#") return swatch(p, "big");
  const s = cardSrc(p);
  return s ? `<img class="cimg" src="${s}" alt="">` : `<span class="cemo">${p}</span>`;
}
const stItems = (g) => {
  const Lg = L();
  return g.w.map((r, i) => ({
    id: "st_" + g.id + "_" + i,
    w: [Lg === "es" ? r[1] : r[0]],
    cs: r[2],
    say: Lg === "es" ? r[1] : r[0],
    pic: stPic(r[3]),
    p: r[3],
  }));
};
const stDone = () => C().starter || (C().starter = {});
const starterFinished = () => STARTER.every((g) => stDone()[g.id]);
// Z-108 první procházení startovních slov je povinné celé; kdo už kapitolu 1 začal (stSkip), nemá nic zamčené
const stLock = () => C().lv === 1 && !C().stSkip && !starterFinished();
const stLockTxt = () =>
  `Nejdřív si projdi první slova (${STARTER.filter((g) => stDone()[g.id]).length}/${STARTER.length})`;
// do chytrého opakování jako „viděná“ (ne naučená): přijde na řadu zítra, nezvyšuje úroveň
function srSeen(it) {
  const a = it.w;
  if (!SR.ok4(a)) return;
  const db = SR.db(),
    k = SR.key(a[0]);
  if (!k || db[k]) return;
  db[k] = {
    cs: it.cs,
    a: a.slice(0, 4),
    b: 0,
    d: dayStart() + DAYMS,
    e: 0,
    wk: 0,
    s: 0,
    n: 0,
    v: 1,
    p: it.p && !/^#/.test(it.p) ? it.p : undefined,
  };
}
function starterHub() {
  const Lg = L(),
    dn = stDone();
  view = "starter";
  body().innerHTML = `<div class="thead">${backBtn('data-go="tomap"', "Mapa")}<div class="tt"><b>⭐ ${Lg === "es" ? "Primeras palabras" : "First words"}</b><small>Startovní slova</small></div></div>
 <div class="ccard"><div><b>Rozkoukej se v prvních slovech.</b><span>Jen se díváš, posloucháš a klepeš na obrázky – nic nepíšeš a nic nemůžeš pokazit. Skupina je hotová, když ji jednou projdeš.${stLock() ? " Kapitola 1 se otevře, až projdeš všechny skupiny." : ""}</span></div></div>
 <div class="sthub">${STARTER.map((g) => `<button class="stg${dn[g.id] ? " ok" : ""}" data-stg="${g.id}"><span class="e">${g.e}</span><b>${esc(g.t)}</b><small>${g.w.length} slov${dn[g.id] ? " · ✓ hotovo" : ""}</small></button>`).join("")}</div>
 ${
   stLock()
     ? `<button class="btn wide ghost stlock" data-act="stgo" style="margin-top:14px">${uic("lock", "blk")} ${stLockTxt()}</button>`
     : `<button class="btn wide" data-act="stgo" style="margin-top:14px">${starterFinished() ? "✓ " : ""}${bi({ en: "Chapter 1", es: "Capítulo 1", cs: "Kapitola 1" })} →</button>`
 }`;
  body()
    .querySelectorAll("[data-stg]")
    .forEach((b) => (b.onclick = () => starterGroup(STARTER.find((g) => g.id === b.dataset.stg))));
}
// Z-92 skupina = kartičky → Poslouchej a ukaž → pexeso → Chytej; bez psaní, chyba jen ukáže správnou odpověď; na konci oslava
const stGame = (x) => {
  const p = x.p || "";
  let pic = null;
  if (/^#\d+$/.test(p)) pic = { e: p.slice(1), key: "n" + p };
  else if (p[0] === "#") pic = { color: p, key: p };
  else if (p.startsWith("ui:")) pic = { src: `img/ui/${p.slice(3)}.webp?v=${UIV}`, key: p };
  else if (p.startsWith("map:")) pic = { src: `img/map/${p.slice(4)}.webp?v=${MAPV}`, key: p };
  else if (cardSrc(p)) pic = { src: cardSrc(p), key: p };
  return pic ? { cs: x.cs, a: x.w, label: x.say, pic, grp: { cs: x.g, en: x.g } } : null;
};
function starterGroup(g) {
  const items = stItems(g).map((x) => ({ ...x, g: g.t })),
    top = `<div class="thead">${backBtn('id="stBack"')}<div class="tt"><b>${g.e} ${esc(g.t)}</b><small>Startovní slova · jen poznávání, nic nepíšeš</small></div></div>`;
  const root = () => body();
  body()._bind = () => {
    const b = body().querySelector("#stBack");
    if (b) b.onclick = () => starterHub();
  };
  const mine = items.map(stGame).filter(Boolean),
    others = shuffle(
      STARTER.filter((x) => x !== g)
        .flatMap((x) => stItems(x).map((y) => ({ ...y, g: x.t })))
        .map(stGame)
        .filter(Boolean),
    );
  const finish = () => {
    items.forEach(srSeen);
    stDone()[g.id] = 1;
    save();
    view = "starter";
    SND.play("level", 0.45, { fade: 2 });
    burst();
    const nx = STARTER.find((x) => !stDone()[x.id]);
    body().innerHTML =
      top +
      `<div class="ccard stdone"><div><b>🎉 ${esc(g.t)} – hotovo!</b><span>Těchhle ${items.length} slov uvidíš znovu v kapitolách a v chytrém opakování.</span></div></div>
<div class="row2" style="margin-top:12px"><button class="btn ghost" id="stHub">← Startovní slova</button>${nx ? `<button class="btn" id="stNx">${nx.e} ${esc(nx.t)} →</button>` : `<button class="btn" data-act="stgo">${bi({ en: "Chapter 1", es: "Capítulo 1", cs: "Kapitola 1" })} →</button>`}</div>`;
    body()._bind();
    body().querySelector("#stHub").onclick = () => starterHub();
    const n2 = body().querySelector("#stNx");
    if (n2) n2.onclick = () => starterGroup(nx);
  };
  const catchStep = () => {
    if (mine.length < 3) return finish();
    const ws = mine.concat(others).slice(0, Math.max(6, mine.length));
    gStart("catch", "starter", true, ws, finish);
  };
  const pexStep = () => {
    if (mine.length < 3) return finish();
    const pool = mine
      .concat(others.filter((o) => !mine.some((m) => m.pic.key === o.pic.key)))
      .slice(0, 6);
    PXPOOL = pool;
    PXMETA = { bid: "starter", dev: true, onEnd: catchStep };
    pexGame(6, false);
  };
  drillCards(root(), top, items, () =>
    drillRecog(
      root(),
      top.replace("jen poznávání, nic nepíšeš", "Poslouchej a ukaž"),
      items,
      [],
      pexStep,
      { soft: true, modes: ["a", "c"] },
    ),
  );
}
