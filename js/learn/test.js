// Test kapitoly, opakovaný pokus, konec levelu a kapitoly (oslava, odměna).

// ── test kapitoly ──
let TS = null;
const TCFG = (ch) =>
  ch >= NCH
    ? { n: 30, choice: 6, pass: 0.8, old: 0.6 }
    : ch <= 3
      ? { n: 10, choice: 6, pass: 0.7, old: 0.2 }
      : ch <= 7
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
  if (bTodo().length)
    return openModal(
      `<h2>🔒 ${bi({ en: `Chapter ${ch} test`, es: `Examen del capítulo ${ch}`, cs: `Test kapitoly ${ch}` })}</h2><p>Než půjdeš na test, dokonči otevřené levely v budovách. Procvičíš v nich slovíčka, která budeš v další kapitole potřebovat.</p><div class="tdchips">${todoChips()}</div><button class="btn ghost wide" data-close style="margin-top:12px">OK</button>`,
      (b) =>
        b
          .querySelectorAll("[data-go]")
          .forEach((x) => x.addEventListener("click", () => closeModal())),
    );
  openModal(
    `<h2>${bi({ en: `Chapter ${ch} test`, es: `Examen del capítulo ${ch}`, cs: `Test kapitoly ${ch}` })}</h2><p>${esc(CHS[ch - 1].t.cs)}: ${((R) => (R && R.ch === ch && R.left.length ? `máš už ${R.ok} z ${R.N} správně, zbývají jen ${R.left.length} – ty, ve kterých se to minule spletlo.` : `${testCount(ch)} otázek, nejdřív výběr, pak psaní. Na postup potřebuješ ${Math.round(g.pass * 100)} %.`))(C().tret)}</p><p class="small">V testu není nápověda a každá odpověď se píše jen jednou, rovnou přesně${L() === "es" ? " (i s diakritikou)" : ""}. Když to nevyjde, ukážu ti chyby a můžeš to zkusit znovu.</p><button class="btn wide" id="tgo">${bi(C().tret && C().tret.ch === ch ? { en: "Continue", es: "Continuar", cs: "Pokračovat" } : { en: "Start the test", es: "Empezar", cs: "Začít test" })}</button>`,
    (b) =>
      (b.querySelector("#tgo").onclick = () => {
        closeModal();
        startTest();
      }),
  );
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
        const pool = ALL.filter(
          (x) => x.t === it.t && x.lv < C().lv && tx(x, L())[0] !== tx(it, L())[0],
        );
        q.opts = shuffle(
          [tx(it, L())[0]].concat(
            shuffle(pool.slice())
              .slice(0, 3)
              .map((x) => tx(x, L())[0]),
          ),
        );
      }
      q.learn = (R.fails[o.id] || 0) >= 2;
      return q;
    })
    .filter(Boolean);
  TS = { ch: R.ch, qs, i: 0, ok: 0, wrong: [], ans: null, retry: { N: R.N, okBefore: R.ok } };
  view = "test";
  render();
  window.scrollTo({ top: 0 });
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
      const pool = ALL.filter(
        (x) => x.t === q.it.t && x.lv < C().lv && tx(x, L())[0] !== tx(q.it, L())[0],
      );
      q.opts = shuffle(
        [tx(q.it, L())[0]].concat(
          shuffle(pool.slice())
            .slice(0, 3)
            .map((x) => tx(x, L())[0]),
        ),
      );
    }
  });
  TS = { ch, qs, i: 0, ok: 0, wrong: [], ans: null };
  view = "test";
  render();
  window.scrollTo({ top: 0 });
}
function renderTest() {
  const q = TS.qs[TS.i],
    Lg = L(),
    it = q.it,
    N = TS.qs.length,
    ans = tx(it, Lg);
  const head = `<div class="thead"><button class="ib" id="tBack" aria-label="Mapa">←</button><div class="tt"><b>${bi({ en: `Test ${TS.ch}`, es: `Examen ${TS.ch}`, cs: `Test ${TS.ch}` })}</b><small>${esc(CHS[TS.ch - 1].t.cs)}</small></div></div>
 <div class="stepbar"><div class="tprog"><i style="width:${(TS.i / N) * 100}%"></i></div><span>${TS.retry ? `Zbývají <b>${N - TS.i}</b> z ${TS.retry.N}` : `<b>${TS.i + 1}/${N}</b> ✓ ${TS.ok}`}</span></div>`;
  // Z-82 po 2. neúspěchu u stejné položky nejdřív kartička (učení), pak otázka
  if (q.learn && !q.seen) {
    body().innerHTML =
      head +
      `<div class="ccard tq tlearn"><p class="small">Tohle slovo ti zatím nejde – podívej se na něj ještě jednou.</p><div class="tlc">${it.pic ? `<span class="cpic">${pic(it.pic, tx(it, "en")[0], tx(it, "cs"))}</span>` : ""}<b class="tlw">${esc(ans[0])}</b><span>${esc(tx(it, "cs"))}</span><button class="say" id="tsay" aria-label="Přehrát">${A.SPK}</button></div><button class="btn wide" id="tlgo">${bi({ en: "Got it – ask me", es: "Entendido – pregúntame", cs: "Rozumím – zeptej se mě" })}</button></div>`;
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
    main = `<p class="small">${bi({ en: "Choose the translation.", es: "Elige la traducción.", cs: "Vyber překlad." })}</p><div class="topts">${q.opts.map((o, k) => `<button class="topt${TS.ans ? (o === ans[0] ? " ok" : TS.ans.pick === k ? " no" : "") : ""}" data-o="${k}" ${TS.ans ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
  else
    main = `<p class="small">${bi({ en: "Write it.", es: "Escríbelo.", cs: "Napiš překlad." })} <span class="tag st">${Lg === "es" ? "přesně, s diakritikou" : "přesně"}</span></p><textarea class="tin tta" rows="1" autocomplete="off" autocapitalize="off" spellcheck="false" ${TS.ans ? "readonly" : ""}>${TS.ans ? esc(TS.ans.val) : ""}</textarea>${TS.ans ? "" : `<button class="btn wide" id="tok" style="margin-top:8px">${bi({ en: "Check", es: "Comprobar", cs: "Zkontrolovat" })}</button>`}`;
  body().innerHTML =
    head +
    `<div class="ccard tq"><div class="tqcz">${it.t === "w" && it.pic ? `<span class="cpic sm">${pic(it.pic, tx(it, "en")[0], it.t === "w" ? tx(it, "cs") : "")}</span>` : ""}<b>${esc(tx(it, "cs"))}</b></div>${main}${fb}</div>`;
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
    const strict = (v) => check(v, ans, it.t === "w", true).s === "ok";
    inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/\s*\n\s*/g, " ");
      if (strict(inp.value)) answer(true, { val: inp.value });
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
  const g = TCFG(TS.ch),
    c = C(),
    N0 = TS.retry ? TS.retry.N : TS.qs.length,
    okAll = (TS.retry ? TS.retry.okBefore : 0) + TS.ok,
    sc = okAll / N0,
    pct = Math.round(sc * 100);
  if (sc >= g.pass) {
    delete c.tret;
    if (TS.ch === 1 && c.onb && c.onb < 3 && !tDone("body", 0)) {
      c.onb = 2;
      c.t1pct = pct;
      TS = null;
      view = "map";
      save();
      render();
      return setTimeout(meIntro, 300);
    }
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
  body().innerHTML = `<div class="thead"><button class="ib" id="tBack" aria-label="Mapa">←</button><div class="tt"><b>${pct} %</b><small>na postup je potřeba ${Math.round(g.pass * 100)} %</small></div></div>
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
  save();
  TS = null;
  view = "map";
  render();
  window.scrollTo({ top: 0 });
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
    if (ch === 6 && !c.nocsInfo) {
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
    const pend = pending();
    if (pend === "avatar") return chooseAvatar();
    if (pend === "pet") return adopt();
    if (pendingPick()) return render();
    storyModal(c.lv);
  });
}
function levelDone() {
  const c = C(),
    n = c.lv,
    lv = LV[n - 1];
  c.lv++;
  c.part = "w";
  earn(BONUS, "main");
  c.walkPend = 1;
  SND.play("level", 0.45, { fade: 2 });
  dailyMark("lesson");
  save();
  view = "map";
  LS = null;
  render();
  window.scrollTo({ top: 0 });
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
    storyModal(c.lv);
  });
}
