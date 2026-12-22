// Z-204 oznámení od postav: co se ve městě stane, řekne člověk, který to má na starost (pan Green, paní Smithová, Emma).
// Na místě hlavy ze Z-203 vyskočí portrét a bublina s krátkou větou (cizí jazyk, pod ní čeština, dokud se věta neusadí).
// Data a limity v content/chat.js (ANN). Stav C().ann = { d: den, n: počet dnes, t: čas posledního, done: {klíč: 1},
// hrs: den „ještě … hodiny“, cur: aktuální oznámení }. Učení věty: A.S.annL[jazyk][vzor] = { n, ds: [dny] }.

function annS() {
  const c = C(),
    t = CLOCK.today();
  if (!c.ann || c.ann.d !== t) {
    const o = c.ann || {};
    // klíče událostí, které se týkají konkrétní věci (pole, zakázka, zvíře), platí i přes půlnoc
    c.ann = { d: t, n: 0, t: o.t || 0, done: o.done || {}, hrs: "", cur: null };
    // staré klíče úklid: nejvýš 200
    const k = Object.keys(c.ann.done);
    if (k.length > 200) k.slice(0, k.length - 200).forEach((x) => delete c.ann.done[x]);
  }
  return c.ann;
}
const annOn = () => !(A.S && A.S.annOff) && !(typeof NEWS_OFF !== "undefined" && NEWS_OFF);

// ── věty ──
function annCropTxt(cr, Lg) {
  const D = ANN.CROP[cr.id] || {},
    sg = !!D.sg;
  if (Lg === "en") return `The ${sg ? cr.en1 : cr.en} ${sg ? "is" : "are"} ready!`;
  const g = D.g || "f",
    w = (sg ? cr.es1 : cr.es).split("|")[0],
    art = sg ? (g === "m" ? "El" : "La") : g === "m" ? "Los" : "Las",
    adj = "list" + (g === "m" ? "o" : "a") + (sg ? "" : "s");
  return `¡${art} ${w} ${sg ? "está" : "están"} ${adj}!`;
}
const annCropCs = (cr) => (ANN.CROP[cr.id] || {}).cs || `${cr.cs} – sklizeň je hotová!`;
function annHoursTxt(n, Lg) {
  const w = NUMW[Lg][n] || n;
  if (Lg === "en")
    return n === 1 ? "One more hour!" : `${w[0].toUpperCase() + w.slice(1)} more hours!`;
  return n === 1 ? "¡Una hora más!" : `¡${w[0].toUpperCase() + w.slice(1)} horas más!`;
}
const annHoursCs = (n) =>
  n === 1
    ? "Ještě hodinu!"
    : `Ještě ${["", "", "dvě", "tři", "čtyři", "pět", "šest", "sedm", "osm", "devět", "deset"][n] || n} ${n < 5 ? "hodiny" : "hodin"}!`;
const annCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// zná hráč slovo? (SR.known = klíče naučených slov v aktuálním jazyce)
const annKnows = (w) => {
  try {
    return SR.known().has(SR.key(w));
  } catch (e) {
    return true;
  }
};

// ── kandidáti (pořadí ANN.ORDER) ──
// každý: { k: klíč události, typ, who, pat: vzor věty, f: cizí věta, cs, pic, go: kam vede klepnutí, v: obrazovka, kde je věc vidět }
function annCands() {
  const Lg = L(),
    out = [];
  const farm = slots().farm != null && bReady("farm");
  if (farm) {
    const f = farm2(),
      n = fieldsOpen();
    // zralá úroda: víc polí = jedno oznámení (klíč podle nejstaršího zralého pole)
    const rf = f.fields
      .slice(0, n)
      .map((x, i) => ({ x, i, inf: fieldInfo(x) }))
      .filter((r) => r.inf.st === "ready");
    if (rf.length) {
      const r = rf[0],
        cr = r.inf.cr;
      out.push({
        k: `crop:${r.i}:${r.x.t}`,
        typ: "crop",
        who: "green",
        pat: "crop",
        f: annCropTxt(cr, Lg),
        cs: annCropCs(cr),
        pic: cr.id,
        e: cr.e,
        go: "farm",
        v: "farm",
      });
    }
    // produkty zvířat
    const pk = Object.keys(ECO.FARM.ANIM).find((k) => animInfo(k).st === "ready");
    if (pk) {
      const a = f.anim[pk],
        p = ECO.FARM.ANIM[pk].p,
        w = String(p[Lg]).split("|")[0];
      out.push({
        k: `prod:${pk}:${a.t}`,
        typ: "prod",
        who: "green",
        pat: "prod",
        f: Lg === "es" ? `¡Tenemos ${w}!` : `We have ${w}!`,
        cs: `Máme ${ANN.PROD_CS[pk] || p.cs}!`,
        e: p.e,
        go: "farm",
        v: "farm",
      });
    }
  }
  // nová vlna zakázek na trhu
  if (slots().market != null && bReady("market") && typeof ordersTick === "function") {
    const o = ordersTick().filter(
      (x) => x.b === "market" && x.t0 && CLOCK.now() - x.t0 < ANN.ORD_H * 36e5,
    );
    if (o.length) {
      const t0 = Math.max(...o.map((x) => x.t0));
      out.push({
        k: `ord:${t0}`,
        typ: "order",
        who: "smith",
        pat: "order",
        f: Lg === "es" ? "¡Un pedido nuevo!" : "A new order!",
        cs: "Nová objednávka!",
        e: "📋",
        go: "orders",
        v: "market",
      });
    }
  }
  // přijelo koupené zvíře (zoo)
  const z = C().zoo2;
  if (z && z.bought && typeof zArrived === "function") {
    const seen = C().arrSeen || {};
    const a = ZA.find((x) => z.own[x.id] && z.bought[x.id] && zArrived(x.id) && !seen["z" + x.id]);
    if (a) {
      const es = (a.esg === "f" ? "La " : "El ") + a.es1;
      out.push({
        k: `anim:${a.id}`,
        typ: "animal",
        who: "emma",
        pat: "animal",
        f: Lg === "es" ? `¡${es} está aquí!` : `The ${a.en1} is here!`,
        cs: `${annCap(a.cs)} je tady!`,
        pic: a.en1,
        e: a.e,
        go: "zoo",
        v: "zoo",
        zid: a.id,
      });
    }
  }
  // „ještě … hodiny“: nejvýš 1× denně a jen když není nic hotového
  if (farm && !out.length) {
    const f = farm2(),
      g = f.fields
        .slice(0, fieldsOpen())
        .map((x, i) => ({ x, i, inf: fieldInfo(x) }))
        .filter((r) => r.inf.st === "grow")
        .sort((a, b) => a.inf.left - b.inf.left)[0];
    if (g) {
      const h = Math.ceil(g.inf.left / 36e5);
      if (h >= 1 && h <= 10 && (h === 1 || annKnows(NUMW[Lg][h])))
        out.push({
          k: `hrs:${g.i}:${g.x.t}`,
          typ: "hours",
          who: "green",
          pat: "hours",
          f: annHoursTxt(h, Lg),
          cs: annHoursCs(h),
          pic: g.inf.cr.id,
          e: g.inf.cr.e,
          go: "farm",
          v: "farm",
        });
    }
  }
  const ord = ANN.ORDER;
  return out.filter((x) => x.ok !== false).sort((a, b) => ord.indexOf(a.typ) - ord.indexOf(b.typ));
}

// smí se teď něco oznámit? (lekce, okna, úvod, ranní okno, uzavřený den, rozhovor, obrazovka)
function annQuiet() {
  if (!annOn() || !C().pet) return true;
  if (typeof LFS !== "undefined" && LFS) return true;
  if (!["map", "zoo", "farm", "market"].includes(view)) return true;
  if (typeof ONB === "function" && ONB() < 3) return true;
  const m = document.getElementById("cmodal");
  if (m && !m.hidden) return true;
  if (document.body.classList.contains("chaton") || (typeof GM !== "undefined" && GM)) return true; // chat, minihra
  if (typeof morningDue === "function" && morningDue()) return true;
  if (typeof day1 === "function" && !day1() && C().morn !== CLOCK.today()) return true; // ranní okno ještě neproběhlo
  if (typeof dayLocked === "function" && dayLocked()) return true;
  if (view === "map" && typeof chatToday === "function" && chatToday()) return true; // přednost má rozhovor (Z-203)
  return false;
}
// vybrat další oznámení (nebo nic) podle limitů
function annNext(now = CLOCK.now()) {
  const s = annS();
  if (s.n >= ANN.MAX_DAY || now - (s.t || 0) < ANN.GAP_MIN * 6e4) return null;
  return (
    annCands().find((x) => !s.done[x.k] && x.v !== view && !(x.typ === "hours" && s.hrs === s.d)) ||
    null
  );
}
// je aktuální oznámení pořád platné? (hráč věc mohl vyřídit jinak – sklidil, splnil, otevřel zoo)
function annValid(cur) {
  if (!cur) return false;
  if (cur.v === view) return false;
  return annCands().some((x) => x.k === cur.k);
}

// ── zobrazení: hlava + bublina (fixně, i v zoo / na farmě / na trhu) ──
function annLearn(pat) {
  const Lg = L(),
    m = (A.S.annL || (A.S.annL = {}))[Lg] || (A.S.annL[Lg] = {});
  return m[pat] || (m[pat] = { n: 0, ds: [] });
}
const annCsOn = (pat) => {
  const r = annLearn(pat);
  return r.n < ANN.CS_N || r.ds.length < ANN.CS_DAYS;
};
function annSeenOnce(pat) {
  const r = annLearn(pat),
    t = CLOCK.today();
  r.n++;
  if (!r.ds.includes(t)) r.ds = r.ds.concat(t).slice(-ANN.CS_DAYS);
}
function annTop() {
  // pod horní lištou obrazovky (mapa: .hud, budovy: .thead)
  let y = 0;
  document
    .querySelectorAll("#cityBody .hud.l,#cityBody .hud.r,#cityBody .thead,#cityBody .goal")
    .forEach((x) => {
      const r = x.getBoundingClientRect();
      if (r.width && r.top < 160) y = Math.max(y, r.bottom);
    });
  return Math.round((y || 64) + 10);
}
function annDraw() {
  const s = annS(),
    cur = s.cur;
  let h = document.getElementById("annh");
  if (!cur || annQuiet()) {
    if (h) h.remove();
    return;
  }
  const who = CHAT_WHO[cur.who] || {};
  if (!h || h.dataset.k !== cur.k) {
    if (h) h.remove();
    h = document.createElement("div");
    h.id = "annh";
    h.dataset.k = cur.k;
    const pic =
      cur.pic && cardSrc(cur.pic) ? `<img class="annp" src="${cardSrc(cur.pic)}" alt="">` : "";
    const cs = annCsOn(cur.pat);
    h.innerHTML = `<button class="chhead annhd" type="button" aria-label="${esc(who.cs)}: ${esc(cur.cs)}"><img src="${who.img}?v=${window.VER}" alt=""><i></i></button><button class="annb" type="button"><span class="annf">${pic || (cur.e ? `<em>${cur.e}</em>` : "")}<b></b>${CHAT_SPK}</span><small${cs ? "" : " hidden"}></small></button>`;
    h.querySelector(".annf b").textContent = cur.f;
    h.querySelector("small").textContent = cur.cs;
    document.body.appendChild(h);
    annSeenOnce(cur.pat);
    save();
    // bublina se po ~6 s schová, hlava s tečkou zůstane
    clearTimeout(annDraw.tm);
    annDraw.tm = setTimeout(() => {
      const b = document.querySelector("#annh .annb");
      if (b) b.hidden = true;
    }, ANN.BUB_S * 1000);
    h.querySelector(".annb").onclick = (e) => {
      e.stopPropagation();
      A.say(cur.f);
      h.querySelector("small").hidden = false;
    };
    h.querySelector(".annhd").onclick = () => annGo();
  }
  h.style.top = annTop() + "px";
  const cb = document.getElementById("cityBody"),
    R = cb && cb.getBoundingClientRect();
  h.style.left = Math.round((R && R.width ? R.left : 0) + 12) + "px"; // na počítači uvnitř rámu hry
}
// klepnutí na hlavu: věta zazní a otevře se místo; hlava zmizí
function annGo() {
  const s = annS(),
    cur = s.cur;
  if (!cur) return;
  A.say(cur.f);
  s.cur = null;
  save();
  document.getElementById("annh")?.remove();
  if (cur.typ === "animal") (C().arrSeen || (C().arrSeen = {}))["z" + cur.zid] = 1;
  if (cur.go === "orders") {
    if (typeof ordersModal === "function") return ordersModal("market");
  }
  view = cur.go;
  render();
}
// tik: zkontrolovat aktuální oznámení a případně ukázat další
function annTick() {
  if (annQuiet()) return annDraw();
  const s = annS();
  if (s.cur && !annValid(s.cur)) {
    // vyřízeno jinak (nebo je věc vidět na téže obrazovce) – hlava zmizí
    if (s.cur.v !== view) s.cur = null;
    else return document.getElementById("annh")?.remove();
  }
  // ráno: co bylo hotové přes noc, ukázalo ranní okno („Přes noc“) – to ráno se znovu neoznamuje
  if (s.mk !== s.d) {
    s.mk = s.d;
    annCands().forEach((x) => x.typ !== "order" && x.typ !== "hours" && (s.done[x.k] = 1));
    save();
  }
  if (!s.cur) {
    const x = annNext();
    if (x) {
      s.cur = x;
      s.done[x.k] = 1;
      s.n++;
      s.t = CLOCK.now();
      if (x.typ === "hours") s.hrs = s.d;
      if (x.typ === "animal") (C().arrSeen || (C().arrSeen = {}))["z" + x.zid] = 1; // místo staré oslavy „Přijelo zvíře“
      save();
    }
  }
  annDraw();
}
// tik každých 15 s (unref: v node testech časovač nedrží proces naživu)
if (typeof setInterval === "function" && typeof document !== "undefined") {
  const iv = setInterval(() => {
    try {
      if (!document.hidden && typeof C === "function" && A.S && A.S.lang) annTick();
    } catch (e) {}
  }, 15e3);
  if (iv && typeof iv.unref === "function") iv.unref();
}
