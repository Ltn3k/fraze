// Karta gramatiky (Z-81): vzor, příklady, všimni si, procvičení.

// ── Z-81 karta gramatiky: Vzor → Příklady → Všimni si / Pozor → Procvičení (4× vyber, 3× slož, 2× napiš) ──
const gKey = (lv) => {
  const m = String(lv.w[0].id).match(/^a(\d+)_([^_]+)_/);
  return m ? m[1] + "_" + m[2] : "";
};
const gData = (lv) => {
  const g = (window.GRAM || {})[gKey(lv)];
  return g && g[L()] ? g[L()] : null;
};
const PRON =
  /(?<![\p{L}])(I|you|he|she|it|we|they|You|He|She|It|We|They|yo|tú|él|ella|nosotros|vosotros|ellos|Yo|Tú|Él|Ella)(?![\p{L}])/gu;
function gHL(text, g) {
  let h = esc(text);
  const terms = g.hl
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(?<![\\p{L}'’])(${terms.join("|")})(?![\\p{L}'’])`, "giu");
  h = h
    .replace(re, "\u0001$1\u0002")
    .replace(PRON, (m) => `<i class="gp">${m}</i>`)
    .replace(/\u0001/g, '<b class="gh">')
    .replace(/\u0002/g, "</b>");
  return h;
}
function gExamples(lv, g) {
  const Lg = L(),
    own = lv.w.map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it }));
  const terms = g.hl.map((t) => t.toLowerCase()),
    has = (s) =>
      terms.some((t) =>
        new RegExp(
          `(?<![\\p{L}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`,
          "iu",
        ).test(s),
      );
  const more = shuffle(
    LV.filter((l) => l !== lv && l.ch <= lv.ch && l.w[0].t === "s")
      .flatMap((l) => l.w)
      .map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it }))
      .filter((x) => has(x.t)),
  );
  const qm = shuffle(
    LV.filter((l) => l !== lv && l.ch <= lv.ch && l.w[0].t === "s")
      .flatMap((l) => l.w)
      .map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it }))
      .filter((x) => /[?¿]/.test(x.t) && own.some((o) => /[?¿]/.test(o.t))),
  );
  const pad = shuffle(
    LV.filter((l) => l !== lv && l.ch === lv.ch && l.w[0].t === "s")
      .flatMap((l) => l.w)
      .map((it) => ({ t: tx(it, Lg)[0], cs: tx(it, "cs"), it })),
  );
  const out = own.concat(more, qm, pad).filter((x, i, a) => a.findIndex((y) => y.t === x.t) === i);
  return out.slice(0, Math.min(10, out.length));
}
// malý obrázek k příkladu: první slovo věty, které má kartičku
function gIcon(t) {
  const w = String(t)
    .toLowerCase()
    .replace(/[¿¡?.!,]/g, "")
    .split(/\s+/)
    .reverse();
  for (const x of w) {
    const s = cardSrc(x) || cardSrc(x.replace(/s$/, ""));
    if (s) return `<img class="gico" src="${s}" alt="">`;
  }
  return `<span class="gico e">💬</span>`;
}
function gramCard(root, lv, { practice, onDone, top = "" }) {
  const g = gData(lv);
  if (!g) return onDone && onDone();
  const Lg = L(),
    ex = gExamples(lv, g),
    P_ = practice ? 4 : 3;
  let pg = 0;
  const nav = (extra = "") =>
    `<div class="gnav"><button class="btn ghost" id="gpv" ${pg ? "" : "disabled"}>←</button><span class="ddots">${[...Array(P_)].map((_, k) => `<i class="${k === pg ? "on" : k < pg ? "ok" : ""}"></i>`).join("")}</span>${extra || (pg < P_ - 1 ? `<button class="btn" id="gnx">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>` : `<button class="btn" id="gend">${bi({ en: "Back to the level", es: "Volver", cs: "Zpět do levelu" })}</button>`)}</div>`;
  const box = (h, inner) =>
    `<div class="gcard"><div class="gch"><span>💡</span><b>${esc(h)}</b><small>${esc(lv.t[Lg])} · ${esc(lv.t.cs)}</small></div>${inner}</div>`;
  const pages = [
    () =>
      box(
        "Jak se to tvoří",
        `<p class="gsub">Vzor:</p><table class="gpat">${g.pat.map((r) => `<tr><td class="gp">${esc(r[0])}</td><td class="gh">${esc(r[1])}</td><td class="gcs">${esc(r[2])}</td></tr>`).join("")}</table>${((q) => `<p class="gleg"><i class="gp">${q ? "otázka / kdo, co" : "kdo"}</i> · <b class="gh">${q ? "sloveso a zbytek věty" : "tvar"}</b> · česky</p>`)(g.pat.some((r) => /[?¿]/.test(r.join(" "))))}`,
      ),
    () =>
      box(
        "Příklady",
        `<ul class="gex">${ex.map((x) => `<li><button class="gsay" data-say="${esc(x.t)}" aria-label="Přehrát">${gIcon(tx(x.it, "en")[0])}</button><div><b>${gHL(x.t, g)}</b><small>${esc(x.cs)}</small></div></li>`).join("")}</ul>`,
      ),
    () =>
      box(
        "Všimni si",
        `<div class="gnote">👀 ${esc(g.note)}</div><div class="gbad"><b>⚠️ Pozor</b><p>❌ <s>${esc(g.bad[0])}</s></p><p>✅ <b>${esc(g.bad[1])}</b></p><small>${esc(g.bad[2])}</small></div>`,
      ),
  ];
  const draw = () => {
    if (pg === 3) return drill();
    root.innerHTML =
      top +
      pages[pg]() +
      nav(
        pg === 2 && practice
          ? `<button class="btn" id="gnx">${bi({ en: "Practise", es: "Practicar", cs: "Procvičit" })} →</button>`
          : "",
      );
    root.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => A.say(b.dataset.say)));
    const pv = root.querySelector("#gpv"),
      nx = root.querySelector("#gnx"),
      en = root.querySelector("#gend");
    if (pv)
      pv.onclick = () => {
        pg--;
        draw();
      };
    if (nx)
      nx.onclick = () => {
        pg++;
        draw();
        toTop();
      };
    if (en) en.onclick = () => onDone && onDone();
    root._bind && root._bind();
  };
  // procvičení
  const drill = () => {
    const terms = g.hl,
      reT = (t) =>
        new RegExp(`(?<![\\p{L}'’])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}'’])`, "u");
    const ch = shuffle(ex.filter((x) => terms.some((t) => reT(t).test(x.t))))
      .slice(0, 4)
      .map((x) => {
        const t = terms.filter((t) => reT(t).test(x.t)).sort((a, b) => b.length - a.length)[0];
        const others = shuffle(
          terms.filter(
            (o) => o.toLowerCase() !== t.toLowerCase() && !reT(o).test(x.t.replace(reT(t), "___")),
          ),
        ).slice(0, 2);
        return {
          k: "c",
          x,
          t,
          opts: shuffle(
            [t].concat(others.length ? others : shuffle(terms.filter((o) => o !== t)).slice(0, 2)),
          ),
        };
      });
    const bl = shuffle(ex.slice())
        .slice(0, 3)
        .map((x) => ({ k: "b", x })),
      wr = shuffle(ex.slice())
        .slice(0, 2)
        .map((x) => ({ k: "w", x }));
    const Q = ch.concat(bl, wr);
    let i = 0;
    const head = () =>
      `${top}<div class="gcard"><div class="gch"><span>✏️</span><b>Procvičení</b><small>${i + 1}/${Q.length} · chyby hned vysvětlím</small></div>`;
    const fb = (ok, right) =>
      `<div class="gfb ${ok ? "ok" : "no"}">${ok ? "✓ Správně!" : `✗ Správně je: <b>${esc(right)}</b><br><small>👀 ${esc(g.note)}</small>`}</div>`;
    const nextQ = () => {
      i++;
      if (i >= Q.length) {
        root.innerHTML =
          top +
          box(
            "Hotovo",
            `<p class="gnote">🎉 Pravidlo máš v ruce. Teď ho použiješ v levelu. Kartu najdeš kdykoli pod 💡.</p>`,
          ) +
          `<button class="btn wide" id="gstart">${bi({ en: "Start the level", es: "Empezar el nivel", cs: "Začít level" })} →</button>`;
        root._bind && root._bind();
        root.querySelector("#gstart").onclick = () => onDone && onDone();
        return;
      }
      paint();
    };
    const cont = `<button class="btn wide" id="gcont" style="margin-top:10px">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>`;
    const paint = () => {
      const q = Q[i],
        x = q.x;
      if (q.k === "c") {
        const blank = esc(x.t).replace(
          new RegExp(
            `(?<![\\p{L}'’])${esc(q.t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}'’])`,
            "u",
          ),
          '<span class="gblank">___</span>',
        );
        root.innerHTML =
          head() +
          `<p class="gsub">Vyber správný tvar:</p><p class="gq2"><b>${blank}</b></p><p class="qtext">${esc(x.cs)}</p><div class="gopts">${q.opts.map((o, j) => `<button class="gopt" data-j="${j}">${esc(o)}</button>`).join("")}</div><div id="gfb"></div></div>`;
        root.querySelectorAll(".gopt").forEach(
          (b) =>
            (b.onclick = () => {
              const o = q.opts[+b.dataset.j],
                ok = o === q.t;
              root.querySelectorAll(".gopt").forEach((z) => {
                z.disabled = true;
                if (q.opts[+z.dataset.j] === q.t) z.classList.add("ok");
              });
              if (!ok) {
                b.classList.add("no");
                SND.play("wrong");
              } else {
                okFlash();
                A.say(x.t);
              }
              root.querySelector("#gfb").innerHTML = fb(ok, x.t) + (ok ? "" : cont);
              if (ok) setTimeout(nextQ, 800);
              else root.querySelector("#gcont").onclick = nextQ;
            }),
        );
      } else if (q.k === "b") {
        const toks = x.t
            .replace(/[¿¡?.!,]/g, "")
            .split(/\s+/)
            .filter(Boolean),
          pool = shuffle(toks.map((t, j) => ({ t, j })));
        // 5. 12. (Jakub): 1–2 slova = Poskládej po písmenkách místo dvou dlaždic
        if (toks.length <= 2)
          return drillSpell(root, head(), [{ w: [toks.join(" ")], cs: x.cs, say: x.t }], nextQ);
        let built = [];
        const pb = () => {
          root.innerHTML =
            head() +
            `<p class="gsub">Slož větu z dlaždic:</p><p class="qtext">${esc(x.cs)}</p><div class="cmpline">${built.map((b, j) => `<button class="dchip on" data-b="${j}">${esc(b.t)}</button>`).join("") || `<span class="small">Klepni na slova dole…</span>`}</div><div class="dtray cmptray">${pool
              .filter((p) => !built.includes(p))
              .map((p) => `<button class="dchip" data-p="${p.j}">${esc(p.t)}</button>`)
              .join("")}</div><div id="gfb"></div></div>`;
          root.querySelectorAll("[data-p]").forEach(
            (b) =>
              (b.onclick = () => {
                built.push(pool.find((p) => p.j === +b.dataset.p));
                if (built.length === toks.length) {
                  const ok =
                    built.map((p) => p.t.toLowerCase()).join(" ") ===
                    toks.map((t) => t.toLowerCase()).join(" ");
                  pb();
                  if (ok) {
                    okFlash();
                    A.say(x.t);
                    root.querySelector("#gfb").innerHTML = fb(true);
                    setTimeout(nextQ, 800);
                  } else {
                    SND.play("wrong");
                    root.querySelector("#gfb").innerHTML =
                      fb(false, x.t) +
                      `<button class="btn ghost wide" id="gre" style="margin-top:8px">↺ Zkusit znovu</button>` +
                      cont;
                    root.querySelector("#gre").onclick = () => {
                      built = [];
                      pb();
                    };
                    root.querySelector("#gcont").onclick = nextQ;
                  }
                  return;
                }
                pb();
              }),
          );
          root.querySelectorAll("[data-b]").forEach(
            (b) =>
              (b.onclick = () => {
                built.splice(+b.dataset.b, 1);
                pb();
              }),
          );
          root._bind && root._bind();
        };
        return pb();
      } else {
        const ans = tx(x.it, Lg);
        root.innerHTML =
          head() +
          `<p class="gsub">Napiš ${Lg === "es" ? "španělsky" : "anglicky"}:</p><p class="gq2"><b>${esc(x.cs)}</b></p><textarea class="tin gin" rows="1" lang="${Lg}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><button class="btn wide" id="gok" style="margin-top:8px">${ui("ok")}</button><div id="gfb"></div></div>`;
        const inp = root.querySelector(".gin");
        let tries = 0;
        const sub = () => {
          const r = check(inp.value, ans, false);
          if (r.s === "empty") return;
          const ok = r.s === "ok" || r.s === "accent";
          if (ok) {
            okFlash();
            A.say(ans[0]);
            root.querySelector("#gfb").innerHTML = fb(true);
            inp.readOnly = true;
            setTimeout(nextQ, 800);
          } else {
            tries++;
            SND.play("wrong");
            inp.classList.remove("shake");
            void inp.offsetWidth;
            inp.classList.add("shake");
            root.querySelector("#gfb").innerHTML =
              tries >= 2
                ? fb(false, ans[0]) + cont
                : `<div class="gfb no">Ještě ne – zkus to znovu. <small>👀 ${esc(g.note)}</small></div>`;
            const c2 = root.querySelector("#gcont");
            if (c2) c2.onclick = nextQ;
          }
        };
        root.querySelector("#gok").onclick = sub;
        autoOk(inp, (v) => check(v, ans, false).s === "ok", sub, ans);
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            sub();
          }
        });
        setTimeout(() => inp.focus({ preventScroll: true }), 60);
      }
      root._bind && root._bind();
    };
    paint();
  };
  draw();
}
function gramOpen(lv) {
  openModal(
    `<div id="gmod"></div><button class="btn ghost wide" data-close style="margin-top:8px">${ui("close")}</button>`,
    (b) => gramCard(b.querySelector("#gmod"), lv, { practice: false, onDone: () => closeModal() }),
  );
}
