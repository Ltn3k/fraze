// 6. 12. (Jakub): dva mezikroky učení vět navíc (5 → 7 kroků), ať se věty, množné číslo a tvary slovesa
// pořádně usadí, než se píše:  3 👂 Poznej větu (poslech / česky → vyber správnou větu, mezi možnostmi
// jsou i „skoro stejné“ věty s jiným tvarem slovesa či členu)  ·  4 ↔️ Doplň (ve větě chybí slovo – vyber tvar).

// skupiny tvarů, které se snadno spletou – z nich se dělají chytáky a mezery
const SWAP = {
  es: [
    ["soy", "eres", "es", "somos", "sois", "son"],
    ["estoy", "estás", "está", "estamos", "estáis", "están"],
    ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"],
    ["yo", "tú", "él", "ella", "nosotros", "nosotras", "vosotros", "ellos", "ellas"],
    ["un", "una", "unos", "unas"],
    ["el", "la", "los", "las"],
    ["mi", "tu", "su", "mis", "tus", "sus"],
    ["este", "esta", "estos", "estas", "esto", "eso"],
  ],
  en: [
    ["am", "is", "are"],
    ["was", "were"],
    ["have", "has"],
    ["do", "does"],
    ["i", "you", "he", "she", "it", "we", "they"],
    ["a", "an", "the"],
    ["this", "that", "these", "those"],
    ["my", "your", "his", "her", "our", "their"],
  ],
};
const swGroup = (w, Lg) => (SWAP[Lg] || []).find((g) => g.includes(w.toLowerCase()));
const sToks = (s) => s.split(/\s+/).filter(Boolean);
const sBare = (t) => t.replace(/[¿¡?.!,]/g, "");
const sNorm = (s) => s.toLowerCase().replace(/[¿¡?.!,]/g, "").replace(/\s+/g, " ").trim();
// zachová velké písmeno na začátku
const sCase = (from, to) => (from[0] && from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to);

// „skoro stejné“ věty: jeden tvar ze skupiny vyměněný za jiný (Soy un niño → Es un niño), nebo bez -s v množném
function nearMiss(s, Lg) {
  const toks = sToks(s),
    out = [];
  toks.forEach((t, i) => {
    const b = sBare(t),
      g = swGroup(b, Lg);
    if (!g) return;
    shuffle(g.filter((x) => x !== b.toLowerCase()))
      .slice(0, 2)
      .forEach((x) => {
        const n = toks.slice();
        n[i] = t.replace(b, sCase(b, x));
        out.push(n.join(" "));
      });
  });
  if (!out.length)
    toks.forEach((t, i) => {
      const b = sBare(t);
      if (b.length > 3 && /s$/i.test(b)) {
        const n = toks.slice();
        n[i] = t.replace(b, b.replace(/(es|s)$/i, ""));
        out.push(n.join(" "));
      }
    });
  return shuffle(out);
}

// 👂 Poznej větu – střídá: a) slyšíš → vyber napsanou větu, b) česky → vyber správný překlad
function drillHearSent(root, top, items, onDone) {
  const Lg = L();
  if (!items.length) return onDone();
  const qs = shuffle(items.slice())
    .slice(0, 8)
    .map((it, i) => ({ it, m: i % 2 ? "b" : "a" }));
  let k = 0;
  const one = () => {
    const q = qs[k];
    if (!q) {
      save();
      return onDone();
    }
    const it = q.it,
      right = it.w[0],
      all = new Set(it.w.map(sNorm)),
      near = nearMiss(right, Lg).filter((s) => !all.has(sNorm(s))),
      other = shuffle(items.filter((x) => x !== it).map((x) => x.w[0])).filter((s) => !all.has(sNorm(s))),
      wrong = [];
    for (const s of near.slice(0, 2).concat(other, near.slice(2)))
      if (wrong.length < 3 && !wrong.some((w) => sNorm(w) === sNorm(s))) wrong.push(s);
    const o = shuffle([right].concat(wrong));
    root.innerHTML =
      top +
      `<p class="small dhint">${q.m === "a" ? (NOHEAR ? "Přečti si, co věta znamená, a klepni na správnou větu." : "Poslouchej a klepni na větu, kterou slyšíš.") : `Která věta je správně ${Lg === "es" ? "španělsky" : "anglicky"}? Pozor na tvary!`} <b>${k + 1}/${qs.length}</b></p>
<div class="dq">${
        q.m === "a"
          ? `<button class="btn ghost dqs" id="dqs" aria-label="Přehrát znovu">${uic("sound-on", "dqsi")}</button>${NOHEAR ? `<b class="dqcs">${esc(it.cs)}</b>` : ""}` // bez zvuku: český význam (stejná věta by byla jen opsání)
          : `${it.pic ? dPic(it, "dqpic") : ""}<b class="dqcs">${esc(it.cs)}</b>`
      }</div>
<p class="dhrow"><button class="hintb3" type="button" id="dHint">💡 Nápověda</button>${q.m === "a" ? noHearBtn() : ""}</p>
<div class="dopts sent">${o.map((x, j) => `<button class="dopt" data-j="${j}">${esc(x)}</button>`).join("")}</div>`;
    root._bind && root._bind();
    if (q.m === "a") {
      if (!NOHEAR) A.say(it.say || right);
      root.querySelector("#dqs").onclick = () => A.say(it.say || right);
    }
    noHearBind(root, one);
    root.querySelector("#dHint").onclick = () => {
      const r = root.querySelectorAll(".dopt")[o.indexOf(right)];
      if (r) r.classList.add("hint");
      A.say(it.say || right);
    };
    root.querySelectorAll(".dopt").forEach(
      (b) =>
        (b.onclick = () => {
          if (o[+b.dataset.j] === right) {
            b.classList.add("ok");
            okFlash();
            if (q.m === "b") A.say(it.say || right);
            root.querySelectorAll(".dopt").forEach((z) => (z.disabled = true));
            setTimeout(() => {
              k++;
              one();
            }, 750);
          } else {
            SND.play("wrong");
            b.classList.add("no");
            b.disabled = true;
            const r = root.querySelectorAll(".dopt")[o.indexOf(right)];
            if (r) r.classList.add("hint");
            if (!q.again) qs.push({ it, m: q.m === "a" ? "b" : "a", again: 1 }); // spletená věta přijde znovu
          }
        }),
    );
  };
  one();
}

// ↔️ Doplň – ve větě chybí jedno slovo (přednostně tvar slovesa / člen / zájmeno), vyber správný tvar
function drillGap(root, top, items, onDone) {
  const Lg = L();
  if (!items.length) return onDone();
  const pickGap = (s) => {
    const toks = sToks(s),
      idx = toks.map((t, i) => i),
      gram = idx.filter((i) => swGroup(sBare(toks[i]), Lg) && sBare(toks[i]).length),
      verb = gram.filter((i) => (SWAP[Lg] || []).slice(0, 3).includes(swGroup(sBare(toks[i]), Lg)));
      longw = idx.filter((i) => sBare(toks[i]).length > 2);
    const i = verb.length && Math.random() < 0.7 ? verb[(Math.random() * verb.length) | 0] : gram.length ? gram[(Math.random() * gram.length) | 0] : longw.length ? longw[(Math.random() * longw.length) | 0] : 0;
    return { toks, i, a: sBare(toks[i]) };
  };
  const qs = shuffle(items.filter((it) => sToks(it.w[0]).length >= 2)).slice(0, 8);
  if (!qs.length) return onDone();
  let k = 0;
  const one = () => {
    const it = qs[k];
    if (!it) {
      save();
      return onDone();
    }
    const g = pickGap(it.w[0]),
      a = g.a,
      grp = swGroup(a, Lg),
      fromGrp = grp ? shuffle(grp.filter((x) => x !== a.toLowerCase())).map((x) => sCase(a, x)) : [],
      fromOther = shuffle(
        items
          .filter((x) => x !== it)
          .flatMap((x) => sToks(x.w[0]).map(sBare))
          .filter((x) => x.length > 1 && x.toLowerCase() !== a.toLowerCase()),
      ),
      wrong = [];
    // možnost, se kterou by věta byla taky správně (Esto / Eso es un perro), se nenabízí
    const okAlso = (x) => {
      const n = g.toks.slice();
      n[g.i] = n[g.i].replace(a, x);
      return it.w.some((v) => sNorm(v) === sNorm(n.join(" ")));
    };
    for (const x of fromGrp.concat(fromOther))
      if (wrong.length < 3 && !okAlso(x) && !wrong.some((w) => w.toLowerCase() === x.toLowerCase())) wrong.push(x);
    const o = shuffle([a].concat(wrong)),
      line = (fill) =>
        g.toks
          .map((t, i) =>
            i === g.i
              ? t.replace(a, fill ? `<span class="gap ok">${esc(a)}</span>` : `<span class="gap">?</span>`)
              : esc(t),
          )
          .join(" ");
    root.innerHTML =
      top +
      `<p class="small dhint">Doplň chybějící slovo. <b>${k + 1}/${qs.length}</b></p>
<div class="dq">${it.pic ? dPic(it, "dqpic") : ""}<b class="dqcs">${esc(it.cs)}</b></div>
<div class="xqw dgap" id="dgw">${line(false)}</div>
<div class="dopts gapo">${o.map((x, j) => `<button class="dopt" data-j="${j}">${esc(x)}</button>`).join("")}</div>`;
    root._bind && root._bind();
    root.querySelectorAll(".dopt").forEach(
      (b) =>
        (b.onclick = () => {
          if (o[+b.dataset.j] === a) {
            b.classList.add("ok");
            root.querySelector("#dgw").innerHTML = line(true);
            okFlash();
            A.say(it.say || it.w[0]);
            root.querySelectorAll(".dopt").forEach((z) => (z.disabled = true));
            setTimeout(() => {
              k++;
              one();
            }, 1000);
          } else {
            SND.play("wrong");
            b.classList.add("no");
            b.disabled = true;
          }
        }),
    );
  };
  one();
}
