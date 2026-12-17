// Z-190 Rozhovor: bubliny vlevo/vpravo s postavami, zvuk a český překlad pod každou replikou.
// Fáze: 1) Poslech („▶ Další“), 2) Tvoje repliky (výběr ze 3 → dlaždice → psaní/mikrofon podle levelu), 3) Celý rozhovor.
// Hráč si může prohodit roli (hraje číšníka / kamarádku).
// dialogStep(el, { dlgs, li, top, onEnd, role, only }) – dlgs = rozhovory levelu, li = index levelu (0–7) určuje druh odpovědi.

// druh odpovědi podle levelu: L1–L2 výběr, L3–L5 dlaždice, L6–L8 psaní nebo mikrofon
const dlgMode = (li) => (li <= 1 ? "pick" : li <= 4 ? "tiles" : "type");
const dlgTxt = (ln, Lg) => String(ln[Lg] || "").split("|")[0];
const dlgAns = (ln, Lg) =>
  String(ln[Lg] || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
// dlaždice: slova bez koncové interpunkce, interpunkce zůstane u slova
const dlgWords = (s) => String(s).trim().split(/\s+/);
function dlgWho(d, w) {
  const k = w === "me" ? "me" : w;
  if (k === "me") return { e: "🙂", cs: "ty", img: "" };
  return (typeof CAFE_WHO !== "undefined" && CAFE_WHO[k]) || { e: "🙂", cs: k, img: "" };
}
// role: "me" = hráč hraje své repliky (výchozí), "o" = hráč hraje druhou postavu
const dlgMine = (ln, role) => (role === "o" ? ln.w !== "me" : ln.w === "me");

function dialogStep(el, o) {
  const Lg = L(),
    dlgs = o.dlgs || [],
    mode = o.mode || dlgMode(o.li || 0);
  let di = 0,
    role = o.role || "me",
    phase = o.only ? 2 : 1, // only = rovnou hraní (ranní úkol)
    k = 0, // index repliky
    errs = 0,
    gen = 0; // Z-194 c: každé překreslení zruší naplánované časovače (gen se zvýší)
  const tms = [];
  const stopT = () => {
    gen++;
    tms.splice(0).forEach(clearTimeout);
  };
  const later = (f, ms) => {
    const g = gen;
    tms.push(setTimeout(() => g === gen && el.isConnected !== false && f(), ms));
  };
  // Z-194 b: rozhovor vyplní místo do spodního okraje – bubliny se posouvají, odpověď je vždy dole vidět
  const fit = () => {
    if (!el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(),
      box = el.closest && el.closest(".learnfs"),
      pb = box ? parseFloat(getComputedStyle(box).paddingBottom) || 0 : 0,
      bot =
        Math.min(window.innerHeight || 800, box ? box.getBoundingClientRect().bottom - pb : 1e4) -
        4,
      h = Math.max(260, Math.floor(bot - Math.max(0, r.top)));
    el.style.setProperty("--dlgH", h + "px");
  };
  const d = () => dlgs[di];
  const head = () => {
    const ph = [
      { n: 1, t: "Poslech" },
      { n: 2, t: "Tvoje repliky" },
      { n: 3, t: "Celý rozhovor" },
    ];
    const other = dlgWho(d(), d().who);
    return `${o.top || ""}<div class="dlghead"><b class="dlgti">💬 ${esc(d().t.cs)}</b>${dlgs.length > 1 && !o.only ? `<span class="dlgn">${di + 1}/${dlgs.length}</span>` : ""}${o.only ? "" : `<span class="dlgph">${ph.map((p) => `<i class="${p.n < phase ? "ok" : p.n === phase ? "on" : ""}">${p.n}. ${p.t}</i>`).join("")}</span>`}${phase === 2 && !o.noSwap ? `<button class="btn ghost sm dlgswap" type="button" data-dlg="swap">🔄 ${role === "me" ? `Hrát za: ${esc(other.cs)}` : "Hrát za sebe"}</button>` : ""}</div>`;
  };
  const bub = (ln, i, hide, old) => {
    const wh = dlgWho(d(), ln.w),
      right = ln.w === "me",
      me = dlgMine(ln, role) && phase === 2;
    const face = wh.img
      ? `<img class="dlgav" src="${wh.img}" alt="${esc(wh.cs)}">`
      : `<span class="dlgav dlgem">${wh.e}</span>`;
    return `<div class="dlgl${right ? " r" : ""}${me ? " mine" : ""}${old ? " old" : ""}" data-i="${i}">${face}<div class="dlgb${hide ? " hid" : ""}"><span class="dlgw">${esc(wh.cs)}${ln.pin ? " 📌" : ""}</span><b class="dlgt">${hide ? "…" : esc(dlgTxt(ln, Lg))}</b>${hide ? "" : `<button class="say dlgsay" type="button" data-say="${i}" aria-label="Přehrát">${A.SPK}</button>`}<small class="dlgcs">${esc(ln.cs)}</small></div></div>`;
  };
  // viditelné repliky: v poslechu do k, při hraní do k (aktuální moje skrytá), v celém rozhovoru všechny
  const chat = () => {
    const L0 = d().lines,
      n = phase === 3 ? L0.length : Math.min(k + 1, L0.length);
    return `<div class="dlgchat" aria-live="polite">${L0.slice(0, n)
      .map((ln, i) =>
        bub(ln, i, phase === 2 && i === k && dlgMine(ln, role), phase !== 3 && i < n - 2),
      )
      .join("")}</div>`;
  };
  const say = (ln) => ln && A.say(dlgTxt(ln, Lg));
  const bindSay = () => {
    el.querySelectorAll("[data-say]").forEach(
      (b) => (b.onclick = () => say(d().lines[+b.dataset.say])),
    );
    const sw = el.querySelector("[data-dlg=swap]");
    if (sw)
      sw.onclick = () => {
        role = role === "me" ? "o" : "me";
        k = 0;
        errs = 0;
        stopT();
        play();
      };
  };
  const scrollEnd = () => {
    fit();
    const c = el.querySelector(".dlgchat");
    if (c) c.scrollTop = c.scrollHeight;
  };
  // ── 1) Poslech ──
  const listen = () => {
    stopT();
    const L0 = d().lines;
    el.innerHTML =
      head() +
      chat() +
      `<div class="dlgbtns"><button class="btn ghost" type="button" data-dlg="again">🔁 Přehrát znovu</button><button class="btn gold" type="button" data-dlg="next">${k + 1 < L0.length ? "▶ Další" : "▶ Teď ty"}</button></div>`;
    bindSay();
    scrollEnd();
    say(L0[k]);
    el.querySelector("[data-dlg=again]").onclick = () => say(L0[k]);
    el.querySelector("[data-dlg=next]").onclick = () => {
      if (k + 1 < L0.length) {
        k++;
        return listen();
      }
      phase = 2;
      k = 0;
      play();
    };
  };
  // ── 2) Tvoje repliky ──
  const play = () => {
    stopT();
    const L0 = d().lines;
    // repliky druhé postavy se jen přehrají
    while (k < L0.length && !dlgMine(L0[k], role)) k++;
    if (k >= L0.length) return endPlay();
    errs = 0;
    const ln = L0[k],
      ans = dlgAns(ln, Lg),
      prev = L0[k - 1];
    el.innerHTML =
      head() +
      chat() +
      `<div class="dlgans"><p class="pokyn dlgq">Co řekneš? <b>${esc(ln.cs)}</b></p><div class="dlgin"></div><p class="amsg dlgmsg" aria-live="polite"></p></div>`;
    bindSay();
    scrollEnd();
    if (prev && k > 0) say(prev);
    const box = el.querySelector(".dlgin"),
      msg = el.querySelector(".dlgmsg");
    const ok = (a) => {
      SND.correct();
      const b = el.querySelector(`.dlgl[data-i="${k}"] .dlgb`);
      if (b) {
        b.classList.remove("hid");
        b.querySelector(".dlgt").textContent = a || ans[0];
        sparkle && sparkle(b);
      }
      A.say(a || ans[0]);
      o.onLine && o.onLine(ln, errs);
      box.innerHTML = "";
      later(() => {
        k++;
        play();
      }, 1100);
    };
    const bad = () => {
      errs++;
      SND.play("wrong");
      msg.innerHTML =
        errs >= 2
          ? `Správně: <b>${esc(ans[0])}</b> <button class="say" type="button" data-hint aria-label="Přehrát">${A.SPK}</button>`
          : "Zkus to znovu.";
      const h = msg.querySelector("[data-hint]");
      if (h) h.onclick = () => A.say(ans[0]);
      if (errs >= 2) A.say(ans[0]);
    };
    if (mode === "pick") {
      // výběr ze 3: správná + 2 repliky stejné strany z jiných míst rozhovorů levelu
      const pool = dlgs
        .flatMap((x) => x.lines)
        .filter((x) => x !== ln && dlgMine(x, role) === true && dlgTxt(x, Lg) !== ans[0])
        .map((x) => dlgTxt(x, Lg));
      const other = dlgs
        .flatMap((x) => x.lines)
        .map((x) => dlgTxt(x, Lg))
        .filter((t) => t !== ans[0]);
      const wrong = shuffle([...new Set(pool.length >= 2 ? pool : other)]).slice(0, 2),
        opts = shuffle([ans[0], ...wrong]);
      box.innerHTML = `<div class="dlgopts">${opts.map((t, i) => `<button class="btn dlgopt" type="button" data-o="${i}">${esc(t)}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-o]").forEach(
        (b) =>
          (b.onclick = () => {
            const t = opts[+b.dataset.o];
            if (t === ans[0]) return ok(t);
            b.disabled = true;
            b.classList.add("bad");
            bad();
          }),
      );
    } else if (mode === "tiles") {
      const words = dlgWords(ans[0]),
        tiles = shuffle(words.map((w, i) => ({ w, i })));
      let pos = 0;
      box.innerHTML = `<div class="dlgslots">${words.map((_, i) => `<span class="slot wide" data-s="${i}"></span>`).join("")}</div><div class="tiles">${tiles.map((t, i) => `<button class="tile wide" type="button" data-t="${i}">${esc(t.w)}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-t]").forEach(
        (b) =>
          (b.onclick = () => {
            const t = tiles[+b.dataset.t];
            if (t.w === words[pos]) {
              box.querySelector(`[data-s="${pos}"]`).textContent = t.w;
              b.disabled = true;
              b.classList.add("used");
              SND.play("tap", 0.25);
              pos++;
              if (pos === words.length) ok(ans[0]);
              else if (errs >= 2) glow();
            } else {
              b.classList.remove("shake");
              void b.offsetWidth;
              b.classList.add("shake");
              bad();
              glow();
            }
          }),
      );
      const glow = () => {
        box.querySelectorAll(".tile.glow").forEach((x) => x.classList.remove("glow"));
        if (errs < 2) return;
        const g = [...box.querySelectorAll(".tile:not(.used)")].find(
          (x) => tiles[+x.dataset.t].w === words[pos],
        );
        if (g) g.classList.add("glow");
      };
    } else {
      // psaní (nebo mikrofon vedle pole) – stejná tolerance jako jinde: check() + varianty „|“, u řeči spFuzzy/spAlts
      box.innerHTML = `<div class="ainw"><textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea></div><button class="btn wide" type="button" data-dlg="ok">${ui("ok")}</button>`;
      const inp = box.querySelector(".ain"),
        all = ans;
      const judge = () => {
        const r = check(inp.value, all, false, false);
        if (r.s === "empty") return;
        if (r.s === "ok" || r.s === "accent" || r.s === "noq") {
          if (r.s === "accent") A.toast(`Pozor na diakritiku: ${r.a}`);
          return ok(r.a || ans[0]);
        }
        inp.classList.remove("shake");
        void inp.offsetWidth;
        inp.classList.add("shake");
        bad();
      };
      box.querySelector("[data-dlg=ok]").onclick = judge;
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          judge();
        }
      });
      inp.addEventListener("input", () => {
        const r = check(inp.value, all, false, false);
        clearTimeout(inp._alT);
        if (r.s === "ok") autoLater(inp, inp.value, all, judge); // Z-201 a
      });
      if (typeof micField === "function") micField(box.querySelector(".ainw"), inp, all, false);
      if (!o.noFocus) setTimeout(() => inp.focus({ preventScroll: true }), 50);
    }
  };
  const endPlay = () => {
    if (o.only) return o.onEnd && o.onEnd(true);
    phase = 3;
    whole();
  };
  // ── 3) Celý rozhovor ──
  const whole = () => {
    stopT();
    const last = di + 1 >= dlgs.length;
    el.innerHTML =
      head() +
      chat() +
      `<div class="dlgbtns"><button class="btn ghost" type="button" data-dlg="all">🔁 Přehrát celý</button><button class="btn gold" type="button" data-dlg="fin">${last ? "✓ Hotovo" : "▶ Další rozhovor"}</button></div>`;
    bindSay();
    scrollEnd();
    el.querySelector("[data-dlg=all]").onclick = () => {
      // přehrát postupně: další replika až po skončení předchozí (pojistka podle délky, kdyby řeč neohlásila konec)
      stopT();
      const L0 = d().lines,
        g = gen;
      const step = (i) => {
        if (g !== gen || i >= L0.length || el.isConnected === false) return;
        el.querySelectorAll(".dlgl.cur").forEach((x) => x.classList.remove("cur"));
        const b = el.querySelector(`.dlgl[data-i="${i}"]`);
        if (b) {
          b.classList.add("cur");
          b.scrollIntoView && b.scrollIntoView({ block: "nearest" });
        }
        let went = 0;
        const go = () => !went && (went = 1) && later(() => step(i + 1), 350);
        A.say(dlgTxt(L0[i], Lg), go);
        later(go, 1200 + dlgTxt(L0[i], Lg).length * 90);
      };
      step(0);
    };
    el.querySelector("[data-dlg=fin]").onclick = () => {
      stopT();
      if (!last) {
        di++;
        phase = 1;
        k = 0;
        role = "me";
        return listen();
      }
      o.onEnd && o.onEnd(true);
    };
  };
  el.classList.add("dlgon");
  // odchod z rozhovoru (jiný krok, zavření) zruší časovače – zavolá topicGame / cafeTalk přes el._dlgStop
  el._dlgStop = stopT;
  if (phase === 1) listen();
  else play();
  return {
    // pro testy
    get st() {
      return { di, phase, k, role, mode };
    },
  };
}
