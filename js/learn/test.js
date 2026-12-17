// Test kapitoly, opakovaný pokus, konec levelu a kapitoly (oslava, odměna).

// ── test kapitoly ──
let TS = null;
const TCFG = (ch) =>
  ch >= NCH
    ? { n: 30, choice: 6, pass: 0.8, old: 0.6 }
    : ch <= 3
      ? { n: 10, choice: 6, pass: 0.7, old: 0.2 }
      : ch <= 8 // Z-158 dřívější kap. 4–7 jsou teď 5–8
        ? { n: 15, choice: 5, pass: 0.8, old: 0.3 }
        : { n: 20, choice: 5, pass: 0.8, old: 0.4 };
const notSame = (x) => {
  const f = (t) => A.noAcc(A.norm(String(t)).t).replace(/^(the|a|an|el|la|los|las) /, "");
  return !(x[L()] || []).some((v) => f(v) === f(x.cs));
};
function testCount(ch) {
  const g = TCFG(ch),
    cur = LV.filter((l) => l.ch === ch)
      .flatMap((l) => l.w)
      .filter(notSame),
    old = LV.filter((l) => l.ch < ch)
      .flatMap((l) => l.w)
      .filter(notSame),
    nOld = old.length ? Math.round(g.n * g.old) : 0;
  return Math.min(cur.length, g.n - nOld) + Math.min(old.length, nOld);
}
function testInfo() {
  const ch = testPending();
  if (!ch) return;
  const g = TCFG(ch);
  if (testBlockers().length)
    return openModal(
      `<h2>🔒 ${bi({ en: `Chapter ${ch} test`, es: `Examen del capítulo ${ch}`, cs: `Test kapitoly ${ch}` })}</h2><p>Než půjdeš na test, dokonči otevřené levely v budovách. ${ch >= CHS.length ? "Procvičíš v nich slovíčka, která v posledním testu úrovně A1 využiješ." : "Procvičíš v nich slovíčka, která budeš v další kapitole potřebovat."}</p><div class="tdchips">${todoChips()}</div><button class="btn ghost wide" data-close style="margin-top:12px">OK</button>`,
      (b) =>
        b
          .querySelectorAll("[data-go]")
          .forEach((x) => x.addEventListener("click", () => closeModal())),
    );
  const R = C().tret,
    cont = R && R.ch === ch && R.left && R.left.length;
  // Z-150 úvod testu: co test je, bez nápovědy, a možnost nejdřív průřezu s nápovědou
  openModal(
    `<h2>🎓 ${bi({ en: `Chapter ${ch} test`, es: `Examen del capítulo ${ch}`, cs: `Závěrečný test kapitoly ${ch}` })}</h2>
<p class="pokyn">Ukáže, jestli už umíš všechno z této kapitoly. ${cont ? `Máš už ${R.ok} z ${R.N} správně, zbývají jen ${R.left.length} – ty, ve kterých se to minule spletlo.` : `Čeká tě ${testCount(ch)} otázek: vybereš překlad nebo napíšeš větu. Na postup potřebuješ ${Math.round(g.pass * 100)} %.`}</p>
<p class="pokyn"><b>Bez nápovědy</b> – teď už to máš umět ${P().g === "f" ? "sama" : "sám"}. Když něco spleteš, nevadí: po testu si zopakuješ jen chyby a zkusíš je znovu. ${ch >= CHS.length ? "Za úspěšný test máš hotovou celou úroveň A1!" : "Za úspěšný test se otevře další kapitola a nové budovy."}</p>
<div class="tbtns"><button class="btn wide gold" id="tgo">✍️ ${cont ? "Pokračovat v testu" : "Spustit test"}</button><button class="fgb" id="tprac"><i>🔁</i><b>Nejdřív průřez s nápovědou</b><small>Nejsi si ${P().g === "f" ? "jistá" : "jistý"}? Zopakuj si všechno z kapitol 1–${ch}.</small></button></div>`,
    (b) => {
      b.querySelector("#tgo").onclick = () => {
        closeModal();
        startTest();
      };
      b.querySelector("#tprac").onclick = () => {
        closeModal();
        startPrurez(ch);
      };
    },
  );
}
// Z-162 b: rušivé možnosti ze stejného druhu – nejdřív ze stejného levelu (zájmena se zájmeny, předložky
// s předložkami), pak ze stejné kapitoly; fráze s frázemi, jednotlivá slova se slovy
function tOpts(it) {
  const Lg = L(),
    a0 = tx(it, Lg)[0],
    ph = (x) => /\s|[.!?¡¿]/.test(tx(x, Lg)[0]),
    chOf = (x) => (LV[x.lv - 1] || {}).ch,
    pool = ALL.filter((x) => x.t === it.t && x.lv < C().lv && tx(x, Lg)[0] !== a0),
    sc = (x) =>
      (x.lv === it.lv ? 0 : chOf(x) === chOf(it) ? 1 : 2) +
      (ph(x) === ph(it) ? 0 : 10) +
      Math.random(),
    seen = new Set([a0.toLowerCase()]),
    out = noConf([it, ...pool.sort((x, y) => sc(x) - sc(y))])
      .slice(1)
      .map((x) => tx(x, Lg)[0])
      .filter((w) => !seen.has(w.toLowerCase()) && seen.add(w.toLowerCase()))
      .slice(0, 3);
  return shuffle([a0, ...out]);
}
// Z-82 opakovaný pokus: jen položky s chybou, správné zůstávají splněné (c.tret ukládá rozpracovaný test)
const itemById = (id) => ALL.find((x) => x.id === id);
function startRetry() {
  const c = C(),
    R = c.tret;
  if (!R) return startTest(true);
  const qs = R.left
    .map((o) => {
      const it = itemById(o.id);
      if (!it) return null;
      const q = { it, mode: o.mode };
      if (q.mode === "c") {
        q.opts = tOpts(it);
      }
      q.learn = (R.fails[o.id] || 0) >= 2;
      return q;
    })
    .filter(Boolean);
  TS = { ch: R.ch, qs, i: 0, ok: 0, wrong: [], ans: null, retry: { N: R.N, okBefore: R.ok } };
  view = "test";
  render();
  toTop();
}
function startTest(fresh) {
  const ch = testPending();
  if (!ch) return;
  const g = TCFG(ch);
  const c = C();
  if (!fresh && c.tret && c.tret.ch === ch && c.tret.left && c.tret.left.length)
    return startRetry();
  if (c.tret) {
    delete c.tret;
    save();
  }
  const cur = LV.filter((l) => l.ch === ch)
      .flatMap((l) => l.w)
      .filter(notSame),
    old = LV.filter((l) => l.ch < ch)
      .flatMap((l) => l.w)
      .filter(notSame);
  const nOld = old.length ? Math.round(g.n * g.old) : 0,
    items = shuffle(cur.slice())
      .slice(0, g.n - nOld)
      .concat(shuffle(old.slice()).slice(0, nOld));
  const words = shuffle(items.filter((i) => i.t !== "s")),
    sents = shuffle(items.filter((i) => i.t === "s"));
  const ordered = words.concat(sents),
    qs = ordered.map((it, k) => ({ it, mode: k < g.choice ? "c" : "t" }));
  qs.forEach((q) => {
    if (q.mode === "c") {
      q.opts = tOpts(q.it);
    }
  });
  TS = { ch, qs, i: 0, ok: 0, wrong: [], ans: null };
  view = "test";
  render();
  toTop();
}
// Z-150 průřez s nápovědou: ~15 otázek ze všeho do kapitoly N (výběr i psaní), váha na chyby, nic neovlivní
function startPrurez(ch) {
  const db = SR.db(),
    w = (x) => {
      const r = db[SR.key(tx(x, L())[0])];
      return (r && r.wk ? 3 : 0) + (r && SR.isDue(r) ? 1 : 0) + Math.random();
    };
  const pool = LV.filter((l) => l.ch <= ch)
    .flatMap((l) => l.w)
    .filter(notSame)
    .sort((a, b) => w(b) - w(a))
    .slice(0, 15);
  const words = shuffle(pool.filter((i) => i.t !== "s")),
    sents = shuffle(pool.filter((i) => i.t === "s"));
  const qs = words.concat(sents).map((it, k) => ({ it, mode: k < 6 ? "c" : "t" }));
  qs.forEach((q) => {
    if (q.mode !== "c") return;
    q.opts = tOpts(q.it);
  });
  TS = { ch, qs, i: 0, ok: 0, wrong: [], ans: null, prac: 1 };
  view = "test";
  render();
  toTop();
}
function renderTest() {
  const q = TS.qs[TS.i],
    Lg = L(),
    it = q.it,
    N = TS.qs.length,
    ans = tx(it, Lg);
  const head = `<div class="thead">${backBtn('id="tBack"', "Mapa")}<div class="tt"><b>${TS.prac ? "🔁 Průřez s nápovědou" : bi({ en: `Test ${TS.ch}`, es: `Examen ${TS.ch}`, cs: `Test ${TS.ch}` })}</b><small>${esc(CHS[TS.ch - 1].t.cs)}</small></div></div>
 <div class="stepbar"><div class="tprog"><i style="width:${(TS.i / N) * 100}%"></i></div><span>${TS.retry ? `Zbývají <b>${N - TS.i}</b> z ${TS.retry.N}` : `<b>${TS.i + 1}/${N}</b> ✓ ${TS.ok}`}</span></div>`;
  // Z-82 po 2. neúspěchu u stejné položky nejdřív kartička (učení), pak otázka
  if (q.learn && !q.seen) {
    body().innerHTML =
      head +
      `<div class="ccard tq tlearn"><p class="pokyn">Tohle slovo ti zatím nejde – podívej se na něj ještě jednou.</p><div class="tlc">${it.pic ? `<span class="cpic">${pic(it.pic, tx(it, "en")[0], tx(it, "cs"))}</span>` : ""}<b class="tlw">${esc(ans[0])}</b><span>${esc(tx(it, "cs"))}</span><button class="say" id="tsay" aria-label="Přehrát">${A.SPK}</button></div><button class="btn wide" id="tlgo">${bi({ en: "Got it – ask me", es: "Entendido – pregúntame", cs: "Rozumím – zeptej se mě" })}</button></div>`;
    $("#tBack").onclick = () => {
      view = "map";
      TS = null;
      render();
    };
    $("#tsay").onclick = () => A.say(ans[0]);
    A.say(ans[0]);
    $("#tlgo").onclick = () => {
      q.seen = 1;
      render();
    };
    return;
  }
  const fb = TS.ans
    ? `<div class="tfb ${TS.ans.ok ? "ok" : "no"}">${TS.ans.ok ? "✓ Správně" : `✗ Správně je: <b>${esc(ans[0])}</b>`}</div>${TS.ans.ok ? "" : `<button class="btn wide" id="tnext" style="margin-top:10px">${bi({ en: "Next →", es: "Siguiente →", cs: "Dál →" })}</button>`}`
    : "";
  let main;
  if (q.mode === "c")
    main = `<p class="pokyn">${bi({ en: "Choose the translation.", es: "Elige la traducción.", cs: "Vyber překlad." })}</p><div class="topts">${q.opts.map((o, k) => `<button class="topt${TS.ans ? (o === ans[0] ? " ok" : TS.ans.pick === k ? " no" : "") : ""}" data-o="${k}" ${TS.ans ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
  else
    main = `<p class="pokyn">${bi({ en: "Write it.", es: "Escríbelo.", cs: "Napiš překlad." })} ${TS.prac ? "" : `<span class="tag st">${Lg === "es" ? "přesně, s diakritikou" : "přesně"}</span>`}</p><textarea class="tin tta" rows="1" autocomplete="off" autocapitalize="off" spellcheck="false" ${TS.ans ? "readonly" : ""}>${TS.ans ? esc(TS.ans.val) : ""}</textarea>${TS.ans ? "" : `<button class="btn wide" id="tok" style="margin-top:8px">${bi({ en: "Check", es: "Comprobar", cs: "Zkontrolovat" })}</button>`}`;
  body().innerHTML =
    head +
    `<div class="ccard tq"><div class="tqcz">${it.t === "w" && it.pic ? `<span class="cpic sm">${pic(it.pic, tx(it, "en")[0], it.t === "w" ? tx(it, "cs") : "")}</span>` : ""}<b class="${TS.prac ? "hold" : ""}">${esc(tx(it, "cs"))}</b></div>${TS.prac && !TS.ans ? `<p class="holdl">💡 Podrž českou větu pro nápovědu</p>` : ""}${main}${fb}</div>`;
  if (TS.prac && !TS.ans) holdPeek(body().querySelector(".tq"), ans[0]); // Z-150 v průřezu nápověda jde
  $("#tBack").onclick = () => {
    view = "map";
    TS = null;
    render();
  };
  const next = () => {
    TS.i++;
    TS.ans = null;
    if (TS.i >= N) return testFinish();
    render();
  };
  const answer = (ok, extra) => {
    if (TS.ans) return;
    TS.ans = Object.assign({ ok }, extra);
    if (ok) {
      TS.ok++;
      okFlash();
      A.say(ans[0]);
    } else TS.wrong.push({ it, val: extra.val != null ? extra.val : q.opts[extra.pick] });
    render();
    if (ok) setTimeout(next, 750);
  };
  if (TS.ans && !TS.ans.ok) $("#tnext").onclick = next;
  if (q.mode === "c" && !TS.ans)
    body()
      .querySelectorAll("[data-o]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const k = +b.dataset.o;
            answer(q.opts[k] === ans[0], { pick: k });
          }),
      );
  if (q.mode === "t" && !TS.ans) {
    const inp = body().querySelector(".tta");
    const strict = (v) => {
      const s = check(v, ans, it.t === "w", !TS.prac).s;
      return s === "ok" || (TS.prac && s === "accent"); // průřez je tolerantní jako lekce
    };
    inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/\s*\n\s*/g, " ");
      clearTimeout(inp._alT);
      if (strict(inp.value)) {
        const v = inp.value;
        autoLater(inp, v, ans, () => answer(true, { val: v })); // Z-201 a
      }
    });
    const sub = () => {
      if (!inp.value.trim()) return;
      answer(strict(inp.value), { val: inp.value });
    };
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sub();
      }
    });
    $("#tok").onclick = sub;
    setTimeout(() => inp.focus({ preventScroll: true }), 60);
  }
}
function testFinish() {
  if (TS.prac) {
    // Z-150 průřez nic neovlivní; nabídne rovnou test
    const ch = TS.ch,
      ok = TS.ok,
      N = TS.qs.length;
    TS = null;
    view = "map";
    render();
    return openModal(
      `<h2>🔁 Průřez hotový</h2><p class="pokyn">Správně <b>${ok} z ${N}</b>. ${ok >= N * 0.7 ? "Výborně! Teď zkus test." : "Ještě jednou průřez, nebo rovnou test – jak chceš."}</p><div class="tbtns"><button class="btn wide gold" id="tgo">✍️ Spustit test</button><button class="btn ghost wide" id="tprac">🔁 Ještě jednou průřez</button></div>`,
      (b) => {
        b.querySelector("#tgo").onclick = () => (closeModal(), startTest());
        b.querySelector("#tprac").onclick = () => (closeModal(), startPrurez(ch));
      },
    );
  }
  const g = TCFG(TS.ch),
    c = C(),
    N0 = TS.retry ? TS.retry.N : TS.qs.length,
    okAll = (TS.retry ? TS.retry.okBefore : 0) + TS.ok,
    sc = okAll / N0,
    pct = Math.round(sc * 100);
  if (sc >= g.pass) {
    delete c.tret;
    // Z-118 (5) konec kapitoly 1 = konec seznámení, pak volba mazlíčka (chapterDone)
    if (TS.ch === 1 && c.onb && c.onb < 3) c.onb = 3;
    save();
    return chapterDone(TS.ch, pct);
  }
  {
    const R = c.tret && TS.retry ? c.tret : { ch: TS.ch, N: N0, fails: {} };
    R.ok = okAll;
    R.left = TS.qs
      .filter((q) => TS.wrong.some((w) => w.it === q.it))
      .map((q) => ({ id: q.it.id, mode: q.mode }));
    R.left.forEach((o) => (R.fails[o.id] = (R.fails[o.id] || 0) + 1));
    c.tret = R;
    save();
  }
  const left = c.tret.left.length;
  body().innerHTML = `<div class="thead">${backBtn('id="tBack"', "Mapa")}<div class="tt"><b>${pct} %</b><small>na postup je potřeba ${Math.round(g.pass * 100)} %</small></div></div>
 <div class="ccard"><div><b>Už máš ${okAll} z ${N0} – skoro tam!</b><span>Správné odpovědi ti zůstávají. Příště dostaneš jen ${left === 1 ? "to jedno slovo" : `těch ${left}`}, ${left === 1 ? "ve kterém" : "ve kterých"} se to spletlo. Podívej se na ně:</span></div></div>
 <div class="dlist" style="margin-top:8px">${TS.wrong.map((w) => `<div class="drow"><span class="cz">${esc(tx(w.it, "cs"))}</span><span class="en" style="flex:1;text-align:right"><s style="opacity:.55">${esc(w.val || "")}</s><br>${esc(tx(w.it, L())[0])}</span></div>`).join("")}</div>
 <div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" id="tMap" style="flex:1">← ${bi({ en: "Map", es: "Mapa", cs: "Mapa" })}</button><button class="btn" id="tAgain" style="flex:1">${bi({ en: `Try again (${left})`, es: `Intentar otra vez (${left})`, cs: `Zkusit ${left === 1 ? "to jedno" : `těch ${left}`}` })}</button></div>`;
  $("#tBack").onclick = $("#tMap").onclick = () => {
    view = "map";
    TS = null;
    render();
  };
  $("#tAgain").onclick = () => {
    TS = null;
    startRetry();
  };
}
// Z-94 konfety přes celou obrazovku (kapitola)
function burst() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const d = document.createElement("div");
  d.className = "gconf burst";
  d.innerHTML = Array.from({ length: 60 }, (_, k) => {
    const a = Math.random() * Math.PI * 2,
      r = 120 + Math.random() * 260;
    return `<i class="cf" style="--x:${(Math.cos(a) * r) | 0}px;--y:${(Math.sin(a) * r - 60) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg;background:${["#F2D675", "#F59E0B", "#4cc26a", "#2E6B4F", "#ff5c8a"][k % 5]};animation-delay:${(Math.random() * 0.25).toFixed(2)}s"></i>`;
  }).join("");
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 3200);
}
function chapterDone(ch, pct) {
  SND.play("level");
  burst();
  const c = C();
  c.ch = Math.max(c.ch || 0, ch);
  if (ch === 1) c.unfog = true;
  const v = pay(10, "T" + ch);
  c.walkPend = 1;
  // 8. 12. (Jakub): úspěšný test kapitoly uzavírá den (pak už jen stavba nové budovy, která bude hotová zítra ráno)
  if (c.pet && typeof daySkip === "function" && !daySkip()) dayS().lock = 1;
  save();
  TS = null;
  view = "map";
  render();
  toTop();
  party(
    bi({ en: `CHAPTER ${ch}`, es: `CAPÍTULO ${ch}`, cs: `KAPITOLA ${ch}` }),
    `✓ ${pct} % · +${fmt(v)} 🪙${WAIT}`,
    bi(
      UNLOCK[ch] || {
        en: "Main level up!",
        es: "¡Subes de nivel!",
        cs: "Hlavní level o jeden výš!",
      },
    ),
    A.CRIT[ch % A.CRIT.length],
    3200,
  ).then(() => {
    if (ch === 7 && !c.nocsInfo) {
      // Z-158 dřív kap. 6
      c.nocsInfo = 1;
      save();
      return openModal(
        `<h2>🎉 Umíš už dost!</h2><p>Od teď jsou tlačítka a nápisy ve hře jen ${L() === "es" ? "španělsky" : "anglicky"}, bez českého překladu pod nimi. Slova jako Next, Start nebo Back už znáš. Když si nebudeš jistý, podrž text nebo klepni na ?.</p><button class="btn wide" id="ncok">OK</button>`,
        (b) =>
          (b.querySelector("#ncok").onclick = () => {
            closeModal();
            storyModal(c.lv);
          }),
      );
    }
    if (view !== "map") return;
    if (ch >= CHEND.length && !c.a1Seen) return a1Card(); // Z-170 c konec úrovně A1
    const pend = pending();
    if (pend === "avatar") return chooseAvatar();
    if (pend === "pet") return adopt();
    if (pendingPick()) return render();
    if (buildOffer(() => storyModal(c.lv))) return; // Z-154 okno pro nově odemčenou budovu
    storyModal(c.lv);
  });
}
function levelDone() {
  const c = C(),
    n = c.lv,
    lv = LV[n - 1];
  c.lv++;
  dayCount(); // Z-132
  c.part = "w";
  earnL(BONUS, "main"); // Z-175 c podle poctivosti
  c.walkPend = 1;
  SND.play("level", 0.45, { fade: 2 });
  dailyMark("lesson");
  save();
  view = "map";
  LS = null;
  render();
  toTop();
  const last = n === CHEND[lv.ch - 1];
  const sub = last
    ? bi({
        en: "Chapter finished! Now the chapter test.",
        es: "¡Capítulo terminado! Ahora el examen.",
        cs: "Kapitola hotová! Teď test kapitoly.",
      })
    : bi({ en: `Next: ${LV[n].t.en}`, es: `Ahora: ${LV[n].t.es}`, cs: `Další: ${LV[n].t.cs}` });
  party(
    `${L() === "es" ? "NIVEL" : "LEVEL"} ${lv.ch}.${lv.li}`,
    `✓ ${esc(lv.t[L()])}`,
    sub,
    A.CRIT[n % A.CRIT.length],
  ).then(() => {
    if (view !== "map") return;
    const pend = pending();
    if (pend === "avatar") return chooseAvatar();
    if (pend === "pet") return adopt(); // Z-160 mazlíček po kap. 1 L2 (den 1 končí jeho pojmenováním)
    storyModal(c.lv);
  });
}

// Z-170 c: po testu poslední kapitoly – co dělat dál (opakování, hry u truhly, nakupování, zvířata)
function a1Card() {
  const c = C();
  c.a1Seen = 1;
  save();
  const jaz = L() === "es" ? "španělštiny" : "angličtiny",
    pr = P().g === "f" ? "Prošla jsi" : "Prošel jsi";
  openModal(
    `<div class="a1c"><h2>🎉 A1 hotovo – co teď?</h2><p class="pokyn">${pr} celou úroveň A1 ${jaz}: všech ${CHEND.length} kapitol hlavní budovy. Teď si to, co umíš, upevni – hra pokračuje každý den.</p>
<div class="aftr a1l"><button class="fgb" data-go="srs"><i>🔁</i><b>Opakování</b><small>každý den pár slov a vět, ať nic nezapomeneš</small></button><button class="fgb" data-go="games"><i>🎮</i><b>Hry u truhly</b><small>minihry se slovy, která umíš</small></button><button class="fgb" data-go="shop"><i>🛍️</i><b>Nakupování</b><small>za mince vybav obývák, mazlíčka a postavu</small></button><button class="fgb" data-go="zoo"><i>🦁</i><b>Zvířata</b><small>krm zvířata v zoo a kupuj nová</small></button></div>
<button class="btn wide" data-close>Na mapu</button></div>`,
    (b) =>
      b.querySelectorAll("[data-go]").forEach(
        (x) =>
          (x.onclick = () => {
            closeModal();
            const g = x.dataset.go;
            if (g === "srs") return srsReview(10, null, 10);
            if (g === "games") return afterGames();
            if (g === "shop") {
              view = "store";
              return render();
            }
            view = "zoo";
            render();
          }),
      ),
  );
}
