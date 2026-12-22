// Z-203 chat s postavami (data content/chat.js, ukázka docs/ukazky/chat/index.html).
// Hlava postavy na mapě (vlevo pod lištou, červená tečka) → klepnutí otevře chat. Jeden rozhovor = 4 herní dny
// (stupně 1–4, viz content/chat.js). Stav C().chat = { k: rozhovor, st: stupeň, d: den posledního dokončení,
// pos: kde hráč skončil, log: zobrazené zprávy, h: nápověda v tomto stupni, pd: den odměny }.
// S nápovědou / ukázanou odpovědí se další den opakuje stejný stupeň. Nedokončený rozhovor počká, žádný trest.

function chatS() {
  const c = C();
  if (!c.chat || typeof c.chat !== "object") c.chat = { k: 0, st: 1, d: "", pos: 0, log: [], h: 0 };
  return c.chat;
}
const chatGameDay = () =>
  typeof dayOrdinal === "function" ? dayOrdinal() : (C().daysDone || 0) + 1;
// kdy se rozhovor smí nabídnout: den, budova postavy, slova z kapitoly (need) a mazlíček dnes nakrmený
const CHAT_NEED = { anna1: 0.5, emma1: 0.75, smith1: 2, anna2: 1 };
function chatCur(loose) {
  const s = chatS(),
    cv = CHATS[s.k];
  if (!cv) return null;
  const who = CHAT_WHO[cv.who] || {};
  if (chatGameDay() < cv.day) return null;
  if (typeof progV === "function" && progV() < (CHAT_NEED[cv.id] || 0)) return null;
  if (who.b && !(slots()[who.b] != null && bReady(who.b))) return null;
  const c = C();
  if (!loose && (!c.pet || c.pet.fed !== CLOCK.today())) return null; // první rozhovor až po ranním nakrmení mazlíčka
  return { cv, s, who };
}
// dnes je co dělat (pro hlavu na mapě i úkol truhly)
// loose: pro úkol truhly už ráno (před nakrmením mazlíčka)
const chatToday = (loose) => {
  const r = chatCur(loose);
  return !!r && r.s.d !== CLOCK.today();
};
function chatHead() {
  // nikdy při lekci (LFS), v úvodu (ONB) ani před ranním oknem; modální okna a minihry hlavu překryjí
  if (!chatToday() || (typeof LFS !== "undefined" && LFS) || view !== "map") return "";
  if (
    (typeof ONB === "function" && ONB() < 3) ||
    (typeof morningDue === "function" && morningDue())
  )
    return "";
  const { who, s } = chatCur();
  return `<button class="chhead" data-act="chat" type="button" aria-label="${esc(who.cs)} ti píše${s.pos ? " – rozhovor čeká" : ""}"><img src="${who.img}?v=${window.VER}" alt=""><i></i></button>`;
}
// jméno v rozhovoru 4: když se hráč jmenuje Leo, postava splete Toma
const chatTxt = (cv, t) =>
  cv.alt &&
  String(P().name || "")
    .trim()
    .toLowerCase() === "leo"
    ? t.replace(/\bLeo\b/g, cv.alt)
    : t;
const CHAT_SPK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5zm-2-8v2.1a6 6 0 0 1 0 11.8V20a8 8 0 0 0 0-16z"/></svg>`;

// dokončení dnešního stupně: posun (s nápovědou se stupeň opakuje, stupeň 1 jen čtení – vždy dál),
// po stupni 4 další rozhovor; odměna ECO.PAY.bfeed jednou denně. Vrací true, když se stupeň posunul.
function chatFinish() {
  const r = chatCur();
  if (!r) return false;
  const { s } = r,
    t = CLOCK.today(),
    st = s.st || 1,
    up = !s.h || st === 1;
  s.d = t;
  s.pos = 0;
  s.log = [];
  s.h = 0;
  if (up) {
    s.st = st + 1;
    if (s.st > 4) {
      s.k++;
      s.st = 1;
    }
  }
  if (s.pd !== t) {
    s.pd = t;
    if (typeof earnL === "function") earnL(ECO.PAY.bfeed, "main");
    else C().coins += ECO.PAY.bfeed;
  }
  typeof dailyMark === "function" && dailyMark("chat");
  save();
  return up;
}

function chatOpen() {
  const r = chatCur();
  if (!r) return;
  const { cv, s, who } = r,
    Lg = L(),
    li = Lg === "es" ? 2 : 1;
  const st = s.st || 1;
  let tm = 0;
  document.getElementById("chatv")?.remove();
  const v = document.createElement("div");
  v.id = "chatv";
  v.className = "chatv";
  v.innerHTML = `<div class="chtop"><img src="${who.img}?v=${window.VER}" alt=""><span><b>${esc(who.cs)}</b><small>${esc(who.role)} · ${st}/4</small></span><button class="chx" type="button" aria-label="Zavřít chat">×</button></div><div class="chlog" aria-live="polite"></div><div class="chbar"></div>`;
  document.body.appendChild(v);
  document.body.classList.add("chaton");
  const log = v.querySelector(".chlog"),
    bar = v.querySelector(".chbar");
  // výška podle viditelné části okna (klávesnice na telefonu) – řádek odpovědi a Poslat zůstanou vidět
  const fit = () => {
    const vv = window.visualViewport;
    v.style.height = (vv ? vv.height : innerHeight) + "px";
    v.style.top = (vv ? vv.offsetTop : 0) + "px";
  };
  fit();
  window.visualViewport && visualViewport.addEventListener("resize", fit);
  const close = () => {
    clearTimeout(tm);
    window.visualViewport && visualViewport.removeEventListener("resize", fit);
    v.remove();
    document.body.classList.remove("chaton");
    save();
    render();
  };
  v.querySelector(".chx").onclick = close;
  const down = () => {
    log.scrollTop = 1e6;
    requestAnimationFrame(() => (log.scrollTop = 1e6));
  };
  const bubble = (k, txt, quiet) => {
    const m = cv.m[k],
      f = chatTxt(cv, txt || m[li]),
      b = document.createElement("button");
    b.type = "button";
    b.className = "chm" + (m[0] === "me" ? " chme" : "");
    const pic = m[4] ? (st === 4 && cv.pic4 ? cv.pic4 : m[4]) : "";
    b.innerHTML =
      (pic ? `<img src="img/chat/${pic}.webp?v=${window.VER}" alt="">` : "") +
      `<span class="chf"><span></span>${CHAT_SPK}</span><span class="chc"></span>`;
    b.querySelector(".chf span").textContent = f;
    const cs = b.querySelector(".chc");
    cs.textContent = m[3];
    cs.hidden = st >= 3; // stupeň 3–4: čeština až po klepnutí
    b.onclick = () => {
      A.say(f);
      cs.hidden = false;
    };
    log.append(b);
    down();
    const g = b.querySelector("img");
    if (g) g.onload = down;
    if (!quiet) A.say(f);
  };
  // znovuotevření: zprávy, které už byly
  (s.log || []).forEach(([k, t]) => bubble(k, t, true));
  const next = (k, t) => {
    bubble(k, t);
    s.log = (s.log || []).concat([[k, t || null]]);
    s.pos = k + 1;
    save();
  };
  const step = () => {
    const k = s.pos || 0;
    if (k >= cv.m.length) {
      bar.innerHTML = `<button class="btn gold wide" id="cfin" type="button">Hotovo</button>`;
      bar.querySelector("#cfin").onclick = finish;
      return;
    }
    const m = cv.m[k],
      g = st === 4 ? cv.ask && cv.ask[k] : ((cv.g || {})[st] || {})[k];
    if (m[0] === "me" && g) return ask(k, g);
    if (m[0] === "o" && (k === 0 || st > 1)) {
      next(k);
      return step();
    }
    bar.innerHTML = `<p class="chq">${m[0] === "me" ? (st === 1 ? "Jen čti a poslouchej." : "Tuhle odpověď řekneš za chvíli.") : "Jen čti a poslouchej."}</p><button class="btn gold wide" id="cgo" type="button">Další</button>`;
    bar.querySelector("#cgo").onclick = () => {
      next(k);
      tm = setTimeout(step, m[0] === "me" ? 500 : 0);
    };
  };
  const ask = (k, g) => {
    const m = cv.m[k],
      four = st === 4,
      gg = four ? null : g[Lg] || g.en,
      answers = four ? (g[Lg] || []).concat((g.soft && g.soft[Lg]) || []) : gg[1],
      full = chatTxt(cv, m[li]);
    let miss = 0;
    bar.innerHTML =
      (four
        ? `<p class="chq">${esc(g.cs)}</p>`
        : `<p class="chs">${esc(gg[0])}<span class="chgap">?</span>${esc(gg[2])}</p><p class="chq">${esc(m[3])}</p>`) +
      `<form class="chrow"><input class="chin" lang="${Lg}" aria-label="Tvoje odpověď" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn gold">Poslat</button></form><p class="chmsg" aria-live="polite" hidden></p><button class="chlink" type="button">Nevím, ukaž mi to</button>`;
    const inp = bar.querySelector(".chin"),
      msg = bar.querySelector(".chmsg"),
      fm = bar.querySelector(".chrow");
    if (typeof micField === "function") micField(inp, inp, answers, false);
    inp.addEventListener("focus", () => (v.classList.add("chtyping"), down()));
    const done = (a, soft) => {
      inp.blur();
      v.classList.remove("chtyping");
      const said = four
        ? a.charAt(0).toUpperCase() + a.slice(1)
        : (gg[0] + a + gg[2]).replace(/^(\W*)(\w)/, (x, p, c) => p + c.toUpperCase());
      next(k, four ? said : full);
      if (soft) A.toast(`👍 Zdvořilejší je: ${(g[Lg] || [])[0]}`);
      bar.innerHTML = `<p class="chq">${esc(who.cs)} píše…</p>`;
      clearTimeout(tm);
      tm = setTimeout(step, 1100);
    };
    fm.onsubmit = (e) => {
      e.preventDefault();
      const raw = inp.value.trim();
      if (!raw) return;
      const r = check(raw, answers, false);
      if (r.s === "ok" || r.s === "accent") {
        if (r.s === "accent") A.toast(`Pozor na diakritiku: ${r.a}`);
        const soft = four && g.soft && (g.soft[Lg] || []).includes(r.a);
        return done(four ? raw.replace(/\s+/g, " ") : r.a, soft);
      }
      miss++;
      msg.hidden = false;
      if (miss > 1) s.h = 1;
      msg.textContent =
        miss > 1
          ? `Napiš: ${answers[0]}`
          : `Skoro. Začíná na „${String(answers[0]).replace(/^[¡¿]/, "")[0]}“.`;
      inp.select();
    };
    inp.addEventListener("input", () => {
      if (check(inp.value, answers, false).s === "ok")
        autoLater(inp, inp.value, answers, () =>
          fm.requestSubmit ? fm.requestSubmit() : fm.onsubmit(new Event("submit")),
        );
    });
    bar.querySelector(".chlink").onclick = () => {
      s.h = 1;
      save();
      msg.hidden = false;
      msg.textContent = `Napiš: ${answers[0]}`;
    };
    down();
  };
  const finish = () => {
    const helped = !!s.h,
      paid = s.pd === CLOCK.today();
    chatFinish();
    const txt =
      helped && st > 1
        ? "Dobrá práce! Zítra si dáš ještě jednou stejný stupeň."
        : st === 4
          ? `Rozhovor zvládneš sám! ${who.cs} se zase ozve, až bude mít co říct.`
          : [
              "",
              "Zítra přijde stejný rozhovor a doplníš v něm jedno slovo.",
              "Zítra doplníš větší část.",
              "Zítra odpovíš úplně sám.",
            ][st];
    close();
    A.toast(`💬 ${txt}${paid ? "" : ` +${ECO.PAY.bfeed} 🪙`}`);
  };
  step();
}
