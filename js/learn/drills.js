// 8. 12. (Jakub): „🔇 Nemůžu poslouchat“ – platí jen pro tuto lekci (při návratu na mapu se vypne).
// U úloh, kde je jen zvuk, se ukáže i text a zvuk se sám nepouští.
var NOHEAR = false;
const noHearBtn = () =>
  NOHEAR
    ? ""
    : `<button class="hintb3 nohear" type="button" id="dNoHear">🔇 Nemůžu poslouchat</button>`;
function noHearBind(root, redraw) {
  const b = root.querySelector("#dNoHear");
  if (b)
    b.onclick = () => {
      NOHEAR = true;
      redraw();
    };
}
// Z-143 d: české slovo, které existuje i v učeném jazyce (my, to…), dostane štítek „česky“
const CSAMB = {};
function csTag(cs) {
  const Lg = L();
  if (!CSAMB[Lg]) {
    const s = new Set();
    ALL.forEach((i) =>
      (i[Lg] || []).forEach((w) =>
        String(w)
          .toLowerCase()
          .split(/[\s,.?!¿¡]+/)
          .forEach((x) => x && s.add(x)),
      ),
    );
    STARTER.forEach((g) =>
      g.w.forEach((r) =>
        String(Lg === "es" ? r[1] : r[0])
          .toLowerCase()
          .split(/\s+/)
          .forEach((x) => s.add(x)),
      ),
    );
    CSAMB[Lg] = s;
  }
  const k = String(cs).toLowerCase().trim();
  return !/\s/.test(k) && CSAMB[Lg].has(k) ? ` <small class="cstag">česky</small>` : "";
}
// Cvičení nových slov: kartičky, poznej, doplň druhou stranu, spoj, napiš.

function drillCards(root, top, items, onDone) {
  let i = 0;
  const N = items.length;
  const paint = () => {
    const it = items[i];
    expSee(it);
    root.innerHTML =
      top +
      `<p class="small dhint">Prohlédni si slova. Listuj šipkou nebo tahem prstem – nic nepíšeš. <b>${i + 1}/${N}</b></p>
<div class="dcard" id="dcard">${expBadge(it)}${it.pic ? animize(dPic(it, "dcpic")) + `<b class="dcw">${esc(it.w[0])}</b>` : `<span class="dcpic dtxt txcard"><b class="dcw">${esc(it.w[0])}</b></span>`}<span class="dccs">${esc(it.cs)}${csTag(it.cs)}</span>${it.note ? `<span class="dnote">💡 ${esc(it.note)}</span>` : ""}<button class="say dsay" aria-label="Přehrát">${A.SPK}</button></div>
<div class="dnav"><button class="btn ghost" id="dprev" ${i ? "" : "disabled"} aria-label="Předchozí">←</button><span class="ddots">${items.map((_, k) => `<i class="${k === i ? "on" : k < i ? "ok" : ""}"></i>`).join("")}</span>${i < N - 1 ? `<button class="btn" id="dnext" aria-label="Další">→</button>` : `<button class="btn" id="dgo">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>`}</div>`;
    A.say(it.say || it.w[0]);
    root.querySelector(".dsay").onclick = () => A.say(it.say || it.w[0]);
    const mv = (d) => {
      const j = i + d;
      if (j < 0 || j >= N) return;
      i = j;
      paint();
    };
    const p = root.querySelector("#dprev"),
      n = root.querySelector("#dnext"),
      g = root.querySelector("#dgo");
    if (p) p.onclick = () => mv(-1);
    if (n) n.onclick = () => mv(1);
    if (g)
      g.onclick = () => {
        save();
        onDone();
      };
    root._bind && root._bind();
    const cd = root.querySelector("#dcard");
    let sx = null;
    cd.addEventListener("pointerdown", (e) => {
      sx = e.clientX;
    });
    cd.addEventListener("pointerup", (e) => {
      if (sx == null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) mv(dx < 0 ? 1 : -1);
    });
  };
  paint();
}
// možnosti jedné otázky Poznej: Z-98 nikdy dva stejné obrázky ani překlady, Z-114 nic zaměnitelného (muž/táta…)
function recogOpts(it, pool) {
  const o = [it];
  shuffle(pool.filter((x) => x !== it && x.w[0] !== it.w[0])).forEach((x) => {
    if (
      o.length < 4 &&
      !o.some((y) => (y.pic && y.pic === x.pic) || y.cs === x.cs || confuses(y, x))
    )
      o.push(x);
  });
  return shuffle(o);
}
function drillRecog(root, top, items, older, onDone, opt = {}) {
  const pool = items.concat(older || []),
    MD = opt.modes || ["a", "b", "c"],
    full = shuffle(items.concat((older || []).slice(0, 2)))
      .map((it) => ({ it, m: MD[0] }))
      .concat(...MD.slice(1).map((m) => shuffle(items.slice()).map((it) => ({ it, m })))),
    // 6. 12. (Jakub): max. 12 kol (dřív 3 kola × všechna slova, u 8 slov 26 kol). Každé slovo aspoň jednou,
    // druhy úloh se střídají (přečti / obrázek / poslech), zbytek doplní druhé setkání s jiným druhem.
    MAX = opt.max || 12,
    qs = full.length <= MAX ? full : recogCap(items, older, MD, MAX);
  function recogCap(its, old, md, max) {
    const first = shuffle(its.slice()).map((it, i) => ({ it, m: md[i % md.length] })),
      olds = (old || []).slice(0, 2).map((it) => ({ it, m: md[0] })),
      out = first.concat(olds).slice(0, Math.max(max, its.length)),
      rest = shuffle(
        its.flatMap((it) =>
          md.filter((m) => !first.some((q) => q.it === it && q.m === m)).map((m) => ({ it, m })),
        ),
      );
    while (out.length < max && rest.length) {
      const last = out[out.length - 1],
        j = rest.findIndex((q) => q.it !== last.it);
      out.push(rest.splice(j < 0 ? 0 : j, 1)[0]);
    }
    return out;
  }
  let k = 0;
  const opts = (it) => recogOpts(it, pool);
  const paint = () => {
    const q = qs[k],
      it = q.it,
      o = opts(it);
    expSee(it);
    root.innerHTML =
      top +
      `<p class="small dhint">${q.m === "a" ? `Přečti si slovo a klepni na ${it.pic ? "správný obrázek" : "správné slovo"}.` : q.m === "c" ? (it.pic ? (NOHEAR ? "Přečti si slovo a klepni na obrázek." : "Jen poslouchej: klepni na obrázek, který slyšíš.") : NOHEAR ? "Přečti si slovo a klepni na správné slovo." : "Jen poslouchej: klepni na slovo, které slyšíš.") : "Podívej se na obrázek a vyber správné slovo."} <b>${k + 1}/${qs.length}</b>${older && older.includes(it) ? ` <span class="tag">opakování</span>` : ""}</p>
<div class="dq">${
        q.m === "b"
          ? `${dPic(it, "dqpic")}<b class="dqcs">${esc(it.cs)}</b>`
          : q.m === "a"
            ? `<button class="btn ghost dqs dqs2" id="dqs" aria-label="Přehrát znovu">${uic("sound-on", "dqsi")}</button><b class="dqcs dqen">${esc(it.w[0])}</b>` // Z-126 a: slovo v zeleném štítku
            : opt.soft
              ? `<button class="btn ghost dqs dqs2" id="dqs" aria-label="Přehrát znovu">${uic("sound-on", "dqsi")}</button><b class="dqword">${esc(it.w[0])}</b>` // Z-121 první setkání: slovo vidět
              : NOHEAR
                ? `<button class="btn ghost dqs dqs2" id="dqs" aria-label="Přehrát znovu">${uic("sound-on", "dqsi")}</button><b class="dqword">${esc(it.w[0])}</b>`
                : `<button class="btn ghost dqs" id="dqs" aria-label="Přehrát znovu">${uic("sound-on", "dqsi")}</button>`
      }${expBadge(it)}</div>
<p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button>${q.m === "c" && !opt.soft ? noHearBtn() : ""}</p><div class="dopts ${q.m === "b" ? "b" : "a"}">${o.map((x, j) => `<button class="dopt" data-j="${j}">${q.m !== "b" ? dPic(x, "dopic") : `<b>${esc(x.w[0])}</b>`}</button>`).join("")}</div>`;
    if (q.m !== "b") {
      if (!NOHEAR) A.say(it.say || it.w[0]);
      root.querySelector("#dqs").onclick = () => A.say(it.say || it.w[0]);
    }
    noHearBind(root, paint);
    root._bind && root._bind();
    let miss = false,
      hn = false;
    root.querySelector("#dHint").onclick = () => {
      hn = true;
      const r = root.querySelectorAll(".dopt")[o.indexOf(it)];
      if (r) r.classList.add("hint");
      if (q.m !== "b") A.say(it.say || it.w[0]);
    };
    root.querySelectorAll(".dopt").forEach(
      (b) =>
        (b.onclick = () => {
          const x = o[+b.dataset.j];
          if (x === it) {
            b.classList.add("ok");
            okFlash();
            if (q.m === "b") A.say(it.say || it.w[0]);
            if (hn && !opt.soft) qs.push({ it, m: q.m });
            root.querySelectorAll(".dopt").forEach((z) => (z.disabled = true));
            setTimeout(() => {
              k++;
              if (k >= qs.length) {
                save();
                return onDone();
              }
              const th = Math.ceil(qs.length / 3);
              if (qs.length >= 9 && k % th === 0)
                A.toast(
                  pick(["Super", "Skvěle", "Výborně", "Jen tak dál"]) +
                    `, už jen ${qs.length - k}!`,
                );
              paint();
            }, 650);
          } else {
            SND.play("wrong");
            b.classList.add("no");
            b.disabled = true;
            if (!miss) {
              miss = true;
            }
            const r = root.querySelectorAll(".dopt")[o.indexOf(it)];
            if (r) r.classList.add(opt.soft ? "ok" : "hint");
            if (opt.soft) {
              root.querySelectorAll(".dopt").forEach((z) => (z.disabled = true));
              A.say(it.say || it.w[0]);
              setTimeout(() => {
                k++;
                if (k >= qs.length) {
                  save();
                  return onDone();
                }
                paint();
              }, 1300);
            }
          }
        }),
    );
  };
  paint();
}
function drillTwoSide(root, top, items, onDone) {
  const Lg = L(),
    rows = shuffle(
      items.flatMap((it) => [
        { it, side: "f", done: false },
        { it, side: "c", done: false },
      ]),
    );
  const paint = () => {
    const left = rows.filter((r) => !r.done).length;
    root.innerHTML =
      top +
      `<p class="small dhint">Doplň druhou stranu tabulky: u každého řádku chybí buď ${Lg === "es" ? "španělské" : "anglické"}, nebo české slovo.</p>
<div class="d2t"><div class="d2h"><b>${Lg === "es" ? "🇪🇸 Español" : "🇬🇧 English"}</b><b>🇨🇿 Česky</b></div>${rows
        .map((r, i) => {
          const it = r.it,
            blank = r.done
              ? ""
              : `<div class="d2o">${shuffle(
                  [it].concat(noConf([it, ...shuffle(items.filter((x) => x !== it))]).slice(1, 3)),
                )
                  .map(
                    (x) =>
                      `<button class="dchip" data-r="${i}" data-id="${esc(x.id)}">${esc(r.side === "f" ? x.w[0] : x.cs)}</button>`,
                  )
                  .join("")}</div>`;
          const F =
              r.side === "f" && !r.done
                ? blank
                : `<span class="${r.side === "f" ? "d2new" : ""}">${esc(it.w[0])}</span>`,
            Cc =
              r.side === "c" && !r.done
                ? blank
                : `<span class="${r.side === "c" ? "d2new" : ""}">${esc(it.cs)}</span>`;
          return `<div class="d2r${r.done ? " ok" : ""}"><div>${F}</div><div>${Cc}</div></div>`;
        })
        .join("")}</div>
${left ? `<p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button></p>` : `<button class="btn wide" id="d2go" style="margin-top:12px">${bi({ en: "Now write it", es: "Ahora escríbelo", cs: "Teď to napiš" })} →</button>`}`;
    root.querySelectorAll("[data-r]").forEach(
      (b) =>
        (b.onclick = () => {
          const r = rows[+b.dataset.r];
          if (b.dataset.id === String(r.it.id)) {
            r.done = true;
            if (r.hn) rows.push({ it: r.it, side: r.side, done: false });
            expSee(r.it);
            okFlash();
            A.say(r.it.say || r.it.w[0]);
            paint();
          } else {
            SND.play("wrong");
            b.classList.add("no");
            b.disabled = true;
          }
        }),
    );
    root._bind && root._bind();
    const hb = root.querySelector("#dHint");
    if (hb)
      hb.onclick = () => {
        const i = rows.findIndex((r) => !r.done);
        if (i < 0) return;
        rows[i].hn = true;
        const ch = [...root.querySelectorAll(`[data-r="${i}"]`)].find(
          (b) => b.dataset.id === String(rows[i].it.id),
        );
        if (ch) ch.classList.add("hint");
        ch && ch.scrollIntoView({ block: "center", behavior: "smooth" });
      };
    const g = root.querySelector("#d2go");
    if (g)
      g.onclick = () => {
        save();
        onDone();
      };
  };
  paint();
}
// položky pro drill z hlavní lekce a ze starších levelů
const dItemLV = (it) => ({
  id: it.id,
  note: (it.n && it.n[L()]) || "",
  w: tx(it, L()),
  cs: tx(it, "cs"),
  pic: it.pic ? picOK(pic(it.pic, tx(it, "en")[0], tx(it, "cs"))) : "",
  say: tx(it, L())[0],
});
const dOlderLV = (lvIdx) =>
  shuffle(
    LV.slice(0, Math.max(0, lvIdx - 1))
      .flatMap((l) => l.w)
      .filter((x) => x.t === "w"),
  )
    .slice(0, 2)
    .map(dItemLV);
// Z-99 a: 2 kola na slovo
// spoj (klepni na slovo a pak na překlad) a napiš (každé slovo 2× správně) pro samostatné balíčky
function drillMatch(root, top, items, onDone) {
  const solved = new Set();
  let sel = null;
  const order = shuffle(items.map((_, i) => i));
  const paint = () => {
    root.innerHTML =
      top +
      `<p class="small dhint">Klepni na ${L() === "es" ? "španělské" : "anglické"} slovo a pak na jeho český překlad.</p><div class="dlist">${items.map((it, i) => `<div class="drow drop${solved.has(i) ? " ok" : ""}" data-i="${i}">${it.pic ? `<div class="cpic sm">${it.pic}</div>` : ""}<span class="cz">${esc(it.cs)}${csTag(it.cs)}</span><span class="slot">${solved.has(i) ? esc(it.w[0]) : ""}</span></div>`).join("")}</div>
${solved.size < items.length ? `<p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button></p>` : ""}<div class="dtray">${
        order
          .filter((i) => !solved.has(i))
          .map(
            (i) =>
              `<button class="dchip${sel === i ? " sel" : ""}" data-c="${i}">${esc(items[i].w[0])}</button>`,
          )
          .join("") ||
        `<button class="btn" id="dmgo">${bi({ en: "Next", es: "Siguiente", cs: "Dál" })} →</button>`
      }</div>`;
    root._bind && root._bind();
    root.querySelectorAll("[data-c]").forEach(
      (b) =>
        (b.onclick = () => {
          sel = sel === +b.dataset.c ? null : +b.dataset.c;
          paint();
        }),
    );
    {
      const hb = root.querySelector("#dHint");
      if (hb)
        hb.onclick = () => {
          if (sel == null) sel = order.find((i) => !solved.has(i));
          paint();
          const r = root.querySelector(`.drop[data-i="${sel}"]`);
          if (r) {
            r.classList.add("hint");
            r.scrollIntoView({ block: "center", behavior: "smooth" });
          }
        };
    }
    root.querySelectorAll(".drop").forEach(
      (r) =>
        (r.onclick = () => {
          if (sel == null || r.classList.contains("ok")) return;
          const j = +r.dataset.i;
          if (items[j].w[0] === items[sel].w[0]) {
            solved.add(j);
            expSee(items[j]);
            okFlash();
            A.say(items[j].say || items[j].w[0]);
            sel = null;
            paint();
          } else {
            SND.play("wrong");
            r.classList.add("bad");
            setTimeout(() => r.classList.remove("bad"), 400);
            sel = null;
            setTimeout(paint, 420);
          }
        }),
    );
    const g = root.querySelector("#dmgo");
    if (g)
      g.onclick = () => {
        save();
        onDone();
      };
  };
  paint();
}
function drillWrite(root, top, items, onDone) {
  const Lg = L(),
    need = 2,
    cnt = {};
  const queue = shuffle(items.concat(items));
  let k = 0;
  const paint = () => {
    const it = queue[k];
    root.innerHTML =
      top +
      `<p class="small dhint">Napiš ${Lg === "es" ? "španělsky" : "anglicky"} – každé slovo 2× správně. <b>${k + 1}/${queue.length}</b></p><div class="dq">${it.pic ? `<span class="dqpic">${it.pic}</span>` : ""}<b class="dqcs">${esc(it.cs)}</b></div><div class="ainw"><textarea class="tin gin" rows="1" lang="${Lg}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><p class="hintv" hidden></p><button type="button" class="hbi" aria-label="Nápověda">💡</button></div><div class="hrow2"><button class="btn" id="dwok">${ui("ok")}</button><button class="btn ghost hintb" type="button" id="dHint">💡 Nápověda</button></div><p class="amsg"></p>`;
    root._bind && root._bind();
    const inp = root.querySelector(".gin"),
      msg = root.querySelector(".amsg");
    let tries = 0,
      hn = 0;
    const dhb = root.querySelector("#dHint");
    dhb.innerHTML = "💡 Podrž";
    holdBulb([dhb, root.querySelector(".hbi")], root, String(it.w[0]), (lv) => {
      hn = lv;
      dhb.innerHTML = "💡 Podrž";
    });
    setTimeout(() => hintTip(root.querySelector(".hbi")), 400);
    const sub = () => {
      const r = check(inp.value, it.w, true);
      if (r.s === "empty") return;
      if (r.s === "ok" || r.s === "accent") {
        expSee(it);
        okFlash();
        A.say(it.say || it.w[0]);
        inp.readOnly = true;
        if (hn) queue.push(it);
        setTimeout(() => {
          k++;
          if (k >= queue.length) {
            save();
            return onDone();
          }
          paint();
        }, 500);
      } else {
        tries++;
        SND.play("wrong");
        inp.classList.remove("shake");
        void inp.offsetWidth;
        inp.classList.add("shake");
        msg.innerHTML =
          tries >= 2 ? `Správně: <b>${esc(it.w[0])}</b> – napiš to a pokračuj.` : "Zkus to znovu.";
      }
    };
    root.querySelector("#dwok").onclick = sub;
    autoOk(inp, (v) => check(v, it.w, true).s === "ok", sub, it.w);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sub();
      }
    });
    setTimeout(() => inp.focus({ preventScroll: true }), 60);
  };
  paint();
}
function needLearn() {
  const c = C();
  if (c.lv > LV.length) return false;
  const k = c.lv + c.part,
    nw = LV[c.lv - 1][c.part];
  c.learned = c.learned || {};
  return !c.learned[k];
}

// ── Z-149 Poskládej: dlaždice v náhodném pořadí, klepat ve správném pořadí; most mezi Poznej a Napiš ──
const VOW = "aeiouyáéíóúüàèìòù";
function spellParts(w) {
  w = String(w).trim();
  if (/\s/.test(w)) {
    const ws = w.split(/\s+/);
    // 5. 12. (Jakub): krátká fráze (1–2 slova, např. „la mujer“) se skládá po písmenkách, mezera je pevná
    if (ws.length <= 2) return ws.flatMap((x, i) => (i ? [" ", ...spellParts(x)] : spellParts(x)));
    return ws; // delší fráze: po slovech
  }
  if (w.length <= SPELL_MAXCH) return [...w];
  const re = new RegExp(`[^${VOW}]*[${VOW}]+(?:[^${VOW}](?![${VOW}]))*`, "gi"),
    syl = w.match(re) || [];
  if (syl.join("") === w && syl.length > 1) return syl;
  return w.match(/.{1,3}/g); // nouzově po trojicích
}
// kolik nových slov skládat (content/spell.js)
function spellSel(items, ch) {
  const r = SPELL.find((x) => (ch || 1) <= x.to) || SPELL[SPELL.length - 1];
  if (r.part >= 1) return items.slice();
  return items.filter((_, i) => i % Math.round(1 / r.part) === 0);
}
function drillSpell(root, top, items, done) {
  const Lg = L();
  if (!items.length) return done();
  let k = 0;
  const one = () => {
    const it = items[k];
    if (!it) return done();
    const word = it.w[0],
      parts = spellParts(word),
      phrase = parts.length > 1 && parts.every((p) => p !== " ") && /\s/.test(word),
      tiles = shuffle(parts.map((p, i) => ({ p, i })).filter((t) => t.p !== " "));
    let pos = 0,
      err = 0;
    root.innerHTML =
      top +
      `<p class="pokyn dhint">Poskládej ${phrase ? "větu" : /\s/.test(word) ? "výraz" : "slovo"} ${Lg === "es" ? "španělsky" : "anglicky"}. <b>${k + 1}/${items.length}</b></p><div class="dq">${it.pic ? dPic(it, "dqpic") : ""}<b class="qtext">${esc(it.cs)}${csTag(it.cs)}</b></div>
<div class="slots spsl${phrase ? " ph" : ""}${parts.filter((p) => p !== " ").length > 7 ? " many" : ""}">${parts.includes(" ") ? `<span class="spw">${parts.map((p, i) => (p === " " ? `</span><span class="spw">` : `<span class="slot${p.length > 1 ? " wide" : ""}" data-s="${i}"></span>`)).join("")}</span>` : parts.map((p, i) => `<span class="slot${p.length > 1 ? " wide" : ""}" data-s="${i}"></span>`).join("")}</div>
<div class="tiles">${tiles.map((t, i) => `<button class="tile${t.p.length > 1 ? " wide" : ""}" data-t="${i}" type="button">${esc(t.p)}</button>`).join("")}</div>`;
    const glow = () => {
      root.querySelectorAll(".tile.glow").forEach((b) => b.classList.remove("glow"));
      const b = [...root.querySelectorAll(".tile:not(.used)")].find(
        (b) => tiles[+b.dataset.t].p === parts[pos],
      );
      if (b) b.classList.add("glow");
    };
    root.querySelectorAll("[data-t]").forEach(
      (b) =>
        (b.onclick = () => {
          const t = tiles[+b.dataset.t];
          if (t.p === parts[pos]) {
            root.querySelector(`[data-s="${pos}"]`).textContent = t.p;
            b.disabled = true;
            b.classList.add("used");
            b.classList.remove("glow");
            SND.play("tap", 0.25);
            pos++;
            while (parts[pos] === " ") pos++; // mezeru mezi slovy přeskočit
            if (err >= 2) glow();
            if (pos === parts.length) {
              const sl = root.querySelector(".slots");
              sl.classList.add("ok");
              sparkle(sl);
              SND.correct();
              A.say(it.say || word);
              setTimeout(() => {
                k++;
                one();
              }, 900);
            }
          } else {
            err++;
            b.classList.remove("no");
            void b.offsetWidth;
            b.classList.add("no");
            if (err >= 2) glow(); // po 2 chybách se správná dlaždice jemně rozsvítí
          }
        }),
    );
  };
  one();
}

// ── 5. 12. (Jakub): 🎤 Řekni – krok učení jen na mluvení (před psaním). Česky zadání, hráč řekne cizí slovo / větu.
// Bez mikrofonu nebo s „🙊 Teď nemůžu mluvit“ se krok přeskočí; po 3 chybách u položky jde na další.
function drillSpeak(root, top, items, strip, onDone) {
  if (typeof speakCan !== "function" || !speakCan()) return onDone();
  const Lg = L(),
    syl = (s) =>
      (
        String(s)
          .toLowerCase()
          .match(/[aeiouyáéíóú]+/g) || []
      ).length;
  // jednoslabičná slova („I“, „he“) rozpoznávání plete – když je z čeho vybírat, bere delší
  let cand = items.filter((it) => !strip || /\s/.test(it.w[0]) || syl(it.w[0]) >= 2);
  if (cand.length < 3)
    cand = cand.concat(shuffle(items.filter((x) => !cand.includes(x)))).slice(0, 3);
  const list = shuffle(cand.slice()).slice(0, 6); // 6. 12. (Jakub): víc mluvení – až 6 položek (dřív 4)
  let k = 0;
  const next = () => {
    k++;
    if (k >= list.length) return onDone();
    paint();
  };
  const paint = () => {
    const it = list[k];
    root.innerHTML =
      top +
      `<p class="small dhint">${MICI} Řekni to nahlas ${Lg === "es" ? "španělsky" : "anglicky"} – klepni na mikrofon. <b>${k + 1}/${list.length}</b></p><div class="dq">${it.pic ? `<span class="dqpic">${it.pic}</span>` : ""}<b class="dqcs">${esc(it.cs)}</b></div><div class="dspk"></div><p style="text-align:center;margin-top:8px"><button class="btn ghost sm" type="button" id="dsay">🔊 Poslechnout si to</button></p>`;
    root._bind && root._bind();
    root.querySelector("#dsay").onclick = () => A.say(it.say || it.w[0]);
    speakBox(
      root.querySelector(".dspk"),
      { answers: it.w, strip },
      () => {
        expSee(it);
        okFlash();
        setTimeout(next, 800);
      },
      () => (speakCan() ? next() : onDone()),
    );
  };
  paint();
}
