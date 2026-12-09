// Z-152 „Jak se to tvoří“: velká výkladová obrazovka gramatiky (data content/explain.js) + hravé „Vyzkoušej si“.
// Sama se ukáže před první lekcí tématu (renderLearn), znovu kdykoli přes 💡 v lekci a v levelu budovy.

const xT = (id) => EXPLAIN[id] && EXPLAIN[id][L()] && EXPLAIN[id];
// téma, které se ukáže před tímhle levelem hlavní budovy
const xFor = (lv) =>
  (lv.xp && xT(lv.xp) ? lv.xp : "") ||
  Object.keys(EXPLAIN).find((id) => xT(id) && EXPLAIN[id].at && EXPLAIN[id].at === gKey(lv)) ||
  "";
const xSeen = (id) => !!(C().xpl || {})[id];
// témata, která už hráč potkal (podle kapitoly), v pořadí kapitol
const xTopics = (ch) =>
  Object.keys(EXPLAIN).filter((id) => xT(id) && EXPLAIN[id].ch <= (ch || C().ch || 1));
// značky: {x} zlatě, [x] škrtnuté
const xMk = (s) =>
  esc(s)
    .replace(/\{([^}]*)\}/g, '<span class="s">$1</span>')
    .replace(/\[([^\]]*)\]/g, '<span class="old">$1</span>');
const xPlain = (s) =>
  String(s)
    .replace(/\{([^}]*)\}/g, "$1")
    .replace(/\[[^\]]*\]/g, "");
// 9. 12. (Jakub): „!pes“ = přeškrtnutý obrázek – u záporu ukazujeme to, čím to NENÍ (dřív kočka u „není to pes“ mátla)
function xPic(p, cls = "xp") {
  const neg = /^!/.test(String(p || ""));
  if (neg) return xPic(String(p).slice(1), cls + " xneg");
  const [k, n0] = String(p || "").split("*"),
    n = +n0 || 1,
    src = cardSrc(k);
  if (src)
    return `<span class="${cls}${n > 1 ? " many" : ""}">${`<img src="${src}" alt="" draggable="false">`.repeat(n)}</span>`;
  return `<span class="${cls} emo">${esc(k).repeat(n)}</span>`;
}
const xEx = (e) =>
  `<div class="xex">${xPic(e[0])}<span class="w">${xMk(e[1])}<span class="cz">${esc(e[2])}</span></span><button class="xsay" data-say="${esc(e[3] || xPlain(e[1]).replace(/^.*→\s*/, ""))}" aria-label="Přehrát">🔊</button></div>`;
const KICK = { why: "Proč", rule: "Pravidlo", ex: "Příklady", warn: "Pozor", sum: "Shrnutí" };

function xStep(s, k) {
  const kick = `<span class="xkick">${k + 1} · ${KICK[s.k]}</span>`;
  if (s.k === "sum")
    return `${kick}<h2>${esc(s.h || "Všechno na jednom místě")}</h2><table class="xsum">${s.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${xMk(r[1])}</td></tr>`).join("")}</table>${s.tip ? `<div class="xwhy">${s.tip}</div>` : ""}`;
  return `${kick}<h2>${esc(s.h)}</h2>${(s.p || []).map((p) => `<p class="xlead">${p}</p>`).join("")}${s.letters ? `<div class="xlet">${s.letters.map((l) => `<span>${esc(l)}</span>`).join("")}</div>` : ""}${s.f ? `<div class="xrule"><div class="f">${xMk(s.f)}</div>${s.fs ? `<small>${esc(s.fs)}</small>` : ""}</div>` : ""}${(s.ex || []).map(xEx).join("")}${s.tip ? `<div class="xwhy">${s.tip}</div>` : ""}`;
}

// 5. 12. (Jakub): karta se má vejít na obrazovku – když přetéká, zmenší se o stupeň (.xs1, pak .xs2)
function xFit(root) {
  const pl = root.querySelector(".xpl"),
    st = root.querySelector(".xstage");
  if (!pl || !st) return;
  pl.classList.remove("xs1", "xs2");
  const over = () => st.scrollHeight - st.clientHeight > 2;
  if (over()) pl.classList.add("xs1");
  if (over()) pl.classList.add("xs2");
}
// root: kam kreslit (body() v levelu, jinak vlastní překryv). auto = před první lekcí (přeskočit až od Shrnutí)
function explainShow(root, id, { auto = false, onDone, sub = "", onBack } = {}) {
  const T = EXPLAIN[id],
    D = T && T[L()];
  if (!D) return onDone && onDone();
  const steps = D.steps,
    N = steps.length + 1,
    sumI = Math.max(
      0,
      steps.findIndex((s) => s.k === "sum"),
    );
  // 6. 12. (Jakub): rozpracovaný výklad (před levelem) si pamatuje krok – po návratu z mapy pokračuje tam, kde hráč skončil
  const xp0 = (C().xplPos || {})[id];
  let i = auto && xp0 ? Math.min(xp0, N - 1) : 0,
    qi = 0,
    res = [],
    fin = false;
  const xpSave = () => {
    if (!auto) return;
    const c = C(),
      m = c.xplPos || (c.xplPos = {});
    if (m[id] !== i) {
      m[id] = i;
      save();
    }
  };
  const finish = () => {
    const c = C();
    c.xpl = c.xpl || {};
    c.xpl[id] = 1;
    if (c.xplPos) delete c.xplPos[id];
    save();
    onDone && onDone();
  };
  const canSkip = () => !auto || i >= sumI;
  const draw = () => {
    xpSave();
    const last = i === N - 1;
    root.innerHTML = `<div class="xpl"><div class="xtop">${onBack ? `<button class="xback" id="xbk" aria-label="Zpět">←</button>` : ""}${canSkip() ? `<button class="xclose" id="xx" aria-label="${auto ? "Přeskočit" : "Zavřít"}">${auto ? "Přeskočit ›" : "✕"}</button>` : ""}<div class="tt"><b>💡 Jak se to tvoří</b><small>${esc(sub || `${T.t}`)}</small></div></div>
<div class="xdots">${[...Array(N)].map((_, k) => `<i class="${k === i ? "on" : k < i ? "ok" : ""}"></i>`).join("")}</div>
<div class="xstage"><section class="xcard">${last ? xPrac() : xStep(steps[i], i)}</section></div>
<div class="xnav"><button class="xprev" id="xprev" ${i ? "" : 'style="visibility:hidden"'}>← Zpět</button><button class="xnext" id="xnext">${last ? (fin ? (auto ? "Jdeme na level ✓" : "Hotovo ✓") : "Přeskočit") : i === N - 2 ? "Vyzkoušej si →" : "Dál →"}</button></div></div>`;
    root.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => A.say(b.dataset.say)));
    root.querySelector("#xprev").onclick = () => {
      if (i) i--;
      draw();
    };
    root.querySelector("#xnext").onclick = () => {
      if (last) return finish();
      i++;
      if (i === N - 1) {
        qi = 0;
        res = [];
        fin = false;
      }
      draw();
    };
    const xx = root.querySelector("#xx"),
      bk = root.querySelector("#xbk");
    if (xx) xx.onclick = finish;
    if (bk) bk.onclick = onBack;
    if (last) bindPrac();
    const st = root.querySelector(".xstage");
    if (st) st.scrollTop = 0;
    xFit(root);
    root._bind && root._bind();
  };
  const P = D.prac;
  const gapW = (q, fill) =>
    xMk(q.w.replace("{?}", "\u0001")).replace(
      "\u0001",
      fill === undefined
        ? '<span class="gap">?</span>'
        : `<span class="gap ok">${esc(fill)}</span>`,
    );
  const xPrac = () => {
    const q = P.q[qi];
    if (fin)
      return `<span class="xkick">${N} · Vyzkoušej si</span><h2>🎉 Hotovo!</h2><p class="xlead">Teď to umíš – ${auto ? "jdeme na level." : "můžeš pokračovat."}</p><div class="xprog">${P.q.map((_, k) => (res[k] ? "⭐" : "✔️")).join("")}</div>`;
    const opts = q.opts || P.opts;
    return `<span class="xkick">${N} · Vyzkoušej si</span><h2>${esc(P.h)}</h2><p class="xlead">${esc(P.lead)}</p>
<div class="xqpic">${xPic(q.p, "xq")}</div><div class="xqcz">${esc(q.cz)}</div><div class="xqw" id="xqw">${gapW(q)}</div>
<div class="xchips${opts.length > 4 || opts.some((o) => o.length > 6) ? " wide" : ""}">${opts.map((o, k) => `<button data-o="${k}"${o === "—" || o.length > 8 ? ' class="lg"' : ""}>${o === "—" ? "beze změny" : esc(o)}</button>`).join("")}</div>
<div class="xfb" id="xfb"></div><div class="xprog">${P.q.map((_, k) => (k < qi ? (res[k] ? "⭐" : "✔️") : k === qi ? "🔸" : "▫️")).join("")}</div>`;
  };
  const bindPrac = () => {
    if (fin) return;
    const q = P.q[qi],
      opts = q.opts || P.opts;
    root.querySelectorAll("[data-o]").forEach(
      (b) =>
        (b.onclick = () => {
          const o = opts[+b.dataset.o];
          if (root.querySelector(".xchips button.ok")) return;
          if (o === q.a) {
            b.classList.add("ok");
            if (res[qi] === undefined) res[qi] = 1;
            root.querySelector("#xqw").innerHTML = gapW(q, o === "—" ? "" : o);
            root.querySelector("#xfb").textContent = "✓ " + q.why;
            SND.correct();
            A.say(
              q.say ||
                xPlain(q.w)
                  .replace("{?}", o === "—" ? "" : o)
                  .replace("?", o === "—" ? "" : o),
            );
            setTimeout(() => {
              if (!root.isConnected) return;
              if (qi < P.q.length - 1) qi++;
              else fin = true;
              draw();
            }, 1400);
          } else {
            res[qi] = 0;
            b.classList.remove("no");
            void b.offsetWidth;
            b.classList.add("no");
            root.querySelector("#xfb").textContent = "Zkus to znovu 🙂";
          }
        }),
    );
  };
  draw();
}

// otevřít výklad přes hru (z 💡 v lekci nebo v budově)
function explainOpen(id, onDone) {
  let ov = document.getElementById("xov");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "xov";
    (document.getElementById("city") || document.body).appendChild(ov); // Z-151 na počítači uvnitř rámu hry
  }
  ov.hidden = false;
  explainShow(ov, id, {
    onDone: () => {
      ov.hidden = true;
      ov.innerHTML = "";
      onDone && onDone();
      partyFlush(); // Z-168 f
    },
  });
}
// 💡 nabídka témat, která hráč už potkal
function explainMenu(first) {
  const ids = xTopics();
  if (first && xT(first) && ids.length < 2) return explainOpen(first);
  if (!ids.length) return;
  openModal(
    `<h2>💡 Jak se to tvoří</h2><p class="pokyn">Vyber téma. Výklad krok po kroku a krátké vyzkoušení.</p><div class="xmenu">${ids
      .map(
        (id) =>
          `<button class="fgb${id === first ? " gold" : ""}" data-x="${id}"><i>${xSeen(id) ? "📗" : "📘"}</i><b>${esc(EXPLAIN[id].t)}</b><small>kapitola ${EXPLAIN[id].ch}</small></button>`,
      )
      .join("")}</div>`,
    (m) =>
      m.querySelectorAll("[data-x]").forEach(
        (b) =>
          (b.onclick = () => {
            closeModal();
            explainOpen(b.dataset.x);
          }),
      ),
  );
}

// Z-153 tip levelu (budovy i hlavní osnovy bez velkého výkladu) ve stejném stylu jako výklad:
// každá věta „pravidlo: příklady“ = řádek s pravidlem a příklady velkým písmem zlatě, 🔊
function explainTip(root, lv, { onDone, onBack, sub = "" } = {}) {
  const Lg = L(),
    sen = String(lv.tip[Lg])
      .split(/(?<=[.!?])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ¿¡])/)
      .map((x) => x.trim())
      .filter(Boolean);
  const row = (s) => {
    const k = s.indexOf(": ");
    if (k < 0) return `<p class="xlead">${esc(s)}</p>`;
    const rule = s.slice(0, k),
      ex = s.slice(k + 2).replace(/\.$/, "");
    const say = ex
      .replace(/\([^)]*\)/g, "")
      .replace(/…/g, "")
      .trim();
    const exH = esc(ex)
      .replace(/\(([^)]*)\)/g, '<small class="cz">($1)</small>')
      .replace(
        /(^|,\s*|\s–\s*)([^,(<–]+?)(?=\s*(?:<small|,|$|\s–))/g,
        (m, a, w) => `${a}<span class="s">${w}</span>`,
      );
    return `<div class="xtr"><b class="xtrr">${esc(rule)}</b><div class="xex"><span class="w">${exH}</span><button class="xsay" data-say="${esc(say)}" aria-label="Přehrát">🔊</button></div></div>`;
  };
  root.innerHTML = `<div class="xpl"><div class="xtop">${onBack ? `<button class="xback" id="xbk" aria-label="Zpět">←</button>` : ""}<div class="tt"><b>💡 Jak se to tvoří</b><small>${esc(sub || lv.t.cs)}</small></div></div>
<div class="xdots"><i class="on"></i></div>
<div class="xstage"><section class="xcard"><span class="xkick">Pravidlo</span><h2>${esc(lv.t.cs)}</h2><p class="xlead">Přečti si to, v levelu to budeš potřebovat.</p>${sen.map(row).join("")}</section></div>
<div class="xnav"><button class="xnext" id="xnext">Rozumím, jdu na to ✓</button></div></div>`;
  root.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => A.say(b.dataset.say)));
  root.querySelector("#xnext").onclick = () => onDone && onDone();
  xFit(root);
  const bk = root.querySelector("#xbk");
  if (bk) bk.onclick = onBack;
  root._bind && root._bind();
}
