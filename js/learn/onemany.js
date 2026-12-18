// Z-202: mezikrok „Jeden → víc“ – slovo levelu, které se učí ve skupině (n > 1), se nejdřív učí v základním
// tvaru (krok Uč se) a tady z něj hráč tvoří množné číslo: první slova výběrem ze tří, další z dlaždic,
// poslední napíše. Po odpovědi krátké „proč“ (+s, +es, -y → -ies, el → los / la → las).

const OM_ART = /^(el|la|los|las|the|a|an)\s+/i;
const omNoun = (s) => String(s || "").replace(OM_ART, "");
const omArt = (s) => (String(s || "").match(OM_ART) || ["", ""])[1].toLowerCase();

// pravidlo pro tvar „sg → pl“ (česky, krátce)
function omRule(sg, pl, Lg) {
  const a = omNoun(sg),
    b = omNoun(pl);
  let r;
  if (b === a + "s") r = Lg === "es" ? "+s (slovo končí samohláskou)" : "+s";
  else if (b === a + "es")
    r = Lg === "es" ? "+es (slovo končí souhláskou)" : "+es (po -o, -s, -x, -ch, -sh)";
  else if (/y$/.test(a) && b === a.slice(0, -1) + "ies") r = "-y → -ies (před -y je souhláska)";
  else r = "nepravidelné – zapamatuj si celé slovo";
  if (Lg === "es") r = `${omArt(sg)} → ${omArt(pl)}, ${r}`;
  return `${r} · ${sg} → ${pl}`;
}

// tři možnosti: správná + dvě typické chyby (en: apples / appleses / apple; es: las manzanas / los manzanas / las manzana)
function omOpts(sg, pl, Lg) {
  const a = omNoun(sg),
    b = omNoun(pl);
  let w;
  if (Lg === "es") {
    const pa = omArt(pl),
      other = { los: "las", las: "los" }[pa] || "los";
    w = [`${other} ${b}`, `${pa} ${a}`];
  } else if (b === a + "s") w = [b + "es", a];
  else w = [a + "s", a];
  return shuffle([...new Set([pl, ...w])].slice(0, 3));
}

// dlaždice: es = člen + podstatné jméno, en = základ + koncovka
function omTiles(sg, pl, Lg) {
  const a = omNoun(sg),
    b = omNoun(pl);
  if (Lg === "es") {
    const parts = [omArt(pl), b];
    return { parts, sep: " ", tiles: shuffle(["el", "la", "los", "las", a, b].map((p) => p)) };
  }
  let k = 0;
  while (k < a.length && a[k] === b[k]) k++;
  const base = b.slice(0, k),
    suf = b.slice(k);
  const sufs = [...new Set([suf, "s", "es", "ies", a.slice(k)].filter(Boolean))].slice(0, 4);
  return { parts: [base, suf], sep: "", tiles: shuffle([base, ...sufs]) };
}

function drillOneMany(root, top, words, done, opt = {}) {
  const Lg = L();
  if (!words.length) return done();
  let k = 0;
  const N = words.length,
    mode = (j) => (j < Math.ceil(N / 3) ? "pick" : j < Math.ceil((2 * N) / 3) ? "tile" : "write");
  const one = () => {
    const w = words[k];
    if (!w) return done();
    const m = mode(k),
      pl = w.pl[0];
    let miss = 0;
    const head = `<p class="pokyn dhint">Jeden → víc: ${m === "write" ? "napiš" : m === "tile" ? "poskládej" : "vyber"} množné číslo. <b>${k + 1}/${N}</b></p><div class="omrow"><div class="omc"><span class="ompic">${w.pic}</span><b>${esc(w.sg)}</b><small>${esc(w.cs1)}</small></div><span class="omar">→</span><div class="omc many"><span class="ompic">${w.picN}</span><b class="omq">?</b><small>${esc(w.csP)}</small></div></div>`;
    const finish = (good) => {
      SR.res(w.csP, w.pl, good && !miss, w.emo);
      A.say && A.say(pl);
      const q = root.querySelector(".omq");
      if (q) ((q.textContent = pl), q.classList.add("ok"));
      root.querySelector(".omwork").innerHTML =
        `<p class="omwhy">💡 ${esc(omRule(w.sg, pl, Lg))}</p><div class="gbtns"><button class="btn" id="omN" type="button">${ui("next")} →</button></div>`;
      const n = root.querySelector("#omN");
      n.onclick = () => {
        k++;
        one();
      };
      n.focus && n.focus({ preventScroll: true });
    };
    root.innerHTML =
      top +
      head +
      `<div class="omwork"></div>` +
      (opt.xbtn ? `<div class="omx">${opt.xbtn}</div>` : "");
    const wk = root.querySelector(".omwork");
    if (m === "pick") {
      const o = omOpts(w.sg, pl, Lg);
      wk.innerHTML = `<div class="omopts">${o.map((x, i) => `<button class="omopt" type="button" data-o="${i}">${esc(x)}</button>`).join("")}</div>`;
      wk.querySelectorAll("[data-o]").forEach(
        (b) =>
          (b.onclick = () => {
            if (o[+b.dataset.o] === pl) {
              b.classList.add("ok");
              setTimeout(() => finish(true), 350);
            } else {
              miss++;
              b.classList.add("no");
              b.disabled = true;
            }
          }),
      );
    } else if (m === "tile") {
      const T = omTiles(w.sg, pl, Lg);
      let pos = 0;
      wk.innerHTML = `<div class="slots omsl">${T.parts.map((p, i) => `<span class="slot wide" data-s="${i}"></span>`).join(T.sep ? `<i class="omsp"></i>` : "")}</div><div class="tiles">${T.tiles.map((t, i) => `<button class="tile wide" data-t="${i}" type="button">${esc(t)}</button>`).join("")}</div>`;
      wk.querySelectorAll("[data-t]").forEach(
        (b) =>
          (b.onclick = () => {
            const t = T.tiles[+b.dataset.t];
            if (t === T.parts[pos]) {
              wk.querySelector(`[data-s="${pos}"]`).textContent = t;
              b.classList.add("used");
              wk.querySelectorAll(".tile.glow").forEach((x) => x.classList.remove("glow"));
              if (++pos === T.parts.length) {
                wk.querySelector(".slots").classList.add("ok");
                setTimeout(() => finish(true), 400);
              }
            } else {
              miss++;
              b.classList.remove("no");
              void b.offsetWidth;
              b.classList.add("no");
              if (miss >= 2) {
                const g = [...wk.querySelectorAll(".tile:not(.used)")].find(
                  (x) => T.tiles[+x.dataset.t] === T.parts[pos],
                );
                if (g) g.classList.add("glow");
              }
            }
          }),
      );
    } else {
      wk.innerHTML = `<div class="omin"><input class="tin" id="omI" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Množné číslo"><button class="btn" id="omOk" type="button">OK</button></div><p class="small omfb" aria-live="polite"></p>`;
      const inp = wk.querySelector("#omI"),
        fb = wk.querySelector(".omfb"),
        go = () => {
          const r = check(inp.value, w.pl);
          if (r.s === "ok") return finish(true);
          if (r.s === "empty") return;
          miss++;
          fb.textContent =
            r.s === "accent"
              ? `Skoro – pozor na čárky: ${r.a}`
              : miss >= 2
                ? `Správně je: ${pl}`
                : "Zkus to znovu.";
          if (r.s === "accent" || miss >= 2) setTimeout(() => finish(false), 1200);
        };
      wk.querySelector("#omOk").onclick = go;
      inp.addEventListener("keydown", (e) => e.key === "Enter" && go());
      autoOk(inp, (v) => check(v, w.pl).s === "ok", go, w.pl);
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
    }
    if (opt.bind) opt.bind(root);
  };
  one();
}
