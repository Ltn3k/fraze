// Level budovy (dům, postava, mazlíček, zoo, trh, farma): štítky na obrázku, věty, kvíz.

// levely, které učí přídavná jména / barvy – tam ve španělštině vysvětlit shodu s rodem
const TIP_AGREE = { pet: [1], market: [1, 7], body: [2] };
const TIP_AG_ES = `<b>Barva nebo vlastnost se mění podle slova:</b> <span><b>el</b> perro → negr<b>o</b></span> · <span><b>la</b> nariz → negr<b>a</b></span><small>Tak i blanco/blanca, rojo/roja, pequeño/pequeña. Slova jako rosa, naranja, marrón, azul, verde, grande se nemění.</small>`;
function lvFind(key) {
  for (const k in TOPIC)
    for (let i = 0; i < TOPIC[k].length; i++) if (tKey(k, i) === key) return TOPIC[k][i];
  return null;
}
function lvTipHTML(key, Lg, sent) {
  let k0 = null,
    i0 = -1;
  for (const k in TOPIC)
    TOPIC[k].forEach((T, i) => {
      if (k0 == null && tKey(k, i) === key) {
        k0 = k;
        i0 = i;
      }
    });
  if (k0 == null) return "";
  const T = TOPIC[k0][i0];
  let h = "";
  // 16. 12. (beta): v kroku Věty jen tipS (pravidla bez hotových vět) – poznámky k větám by prozradily odpověď
  if (sent) h = (T.tipS && T.tipS[Lg]) || "";
  else if (T.tip && T.tip[Lg]) h = T.tip[Lg];
  else if (sent) h = "";
  else if (Lg === "es" && (TIP_AGREE[k0] || []).includes(i0)) h = TIP_AG_ES;
  else {
    const ns = [...new Set((T.sents || []).map((x) => x.n && x.n[Lg]).filter(Boolean))].slice(0, 2);
    if (ns.length)
      h = `<b>V tomto levelu:</b><small>${ns.map((x) => "• " + esc(x)).join("<br>")}</small>`;
  }
  return h ? `<div class="agtip">💡 ${h}</div>` : "";
}
function topicGame(
  el,
  { key, svg, vb, targets, sents, onDone, qa, tap, parts, areas, locked, gb, xp, dlg, dli },
) {
  const IMG = () => (typeof areas === "function" ? areas() : areas),
    hotK = () =>
      parts && parts.length
        ? parts.map((q) => ({ k: q.en, word: Lg === "es" ? q.es : q.en, cs: q.cs }))
        : targets.map((t) => ({ k: akey(t.ar || t.k), word: t.label, cs: t.cs }));
  firstHelp();
  const c = C(),
    qs = c.qs || (c.qs = {}),
    stt = qs[key] || (qs[key] = { step: 1 }),
    spk = (speakReset("T" + key), "T" + key), // Z-140 kvóta mluvení na průchod levelem
    q = c.quiz || (c.quiz = {}),
    Lg = L();
  const done = !!q[key],
    [x0, y0, w, h] = vb,
    sw = w / 400;
  let step = done ? 0 : stt.step,
    practice = false;
  const lab = (t) => `<b>${esc(t.label)}</b><small>${esc(t.cs)}</small>`;
  // 17. 12. (Jakub): když se dá říct i jiným slovem (el plátano / la banana), ukázat ho v kroku Uč se
  const altOf = (t) => {
    const s0 = (x) =>
      String(x || "")
        .toLowerCase()
        .replace(/^(el|la|los|las|un|una|a|an|the)\s+/, "")
        .slice(0, 3);
    return (t.alts || []).slice(1).find((a) => s0(a) !== s0(t.label) && a.length < 22) || "";
  };
  const labS = (t) => {
    const a = targets.length >= 6 ? "" : altOf(t); // 18. 12. / Z-205: v plné scéně (6+ slov) by se dlouhé štítky překrývaly
    return a ? `<b>${esc(t.label)}</b><small>${esc(t.cs)} · i ${esc(a)}</small>` : lab(t);
  };
  const SN = [
    { en: "Learn", es: "Aprende", cs: "Uč se" },
    tap ? { en: "Tap", es: "Toca", cs: "Ukaž" } : { en: "Drag", es: "Arrastra", cs: "Přetáhni" },
    { en: "Write", es: "Escribe", cs: "Napiš" },
    { en: "Fill in", es: "Completa", cs: "Doplň" },
    { en: "Sentences", es: "Frases", cs: "Věty" },
  ];
  // Z-202: slova ve skupině (n > 1) se v Uč se učí v základním tvaru, pak mezikrok „Jeden → víc“ (krok 1.5)
  const sgOf = (t) => {
    const v = String(t.one[Lg] || "").split("|");
    return { ...t, label: v[0], alts: v, cs: t.one.cs, n: 1, one: null };
  };
  const omWords = targets
    .filter((t) => t.n > 1 && t.one && omNoun(t.one[Lg]).split("|")[0] !== omNoun(t.label))
    .map((t) => ({ t, sg: String(t.one[Lg]).split("|")[0], pl: t.alts || [t.label] }));
  const hasPl = !done && omWords.length > 0,
    inSg = () => hasPl && step <= 1 && !practice;
  if (hasPl) SN.splice(1, 0, { en: "One → many", es: "Uno → varios", cs: "Jeden → víc" });
  // Z-190 kavárna: po větách ještě krok Rozhovor (js/learn/dialog.js), level je hotový až po něm
  if (dlg && dlg.length) SN.push({ en: "Talk", es: "Conversa", cs: "Rozhovor" });
  // 15. 12. (Jakub): nápověda nahoře vždy k tomu, co se učí TENTO level – vlastní tip levelu (T.tip), jinak
  // poznámky z jeho vět (n); shoda přídavných jmen ve španělštině jen u levelů, které je učí (TIP_AGREE)
  // 16. 12. (Jakub): při psaní (krok 3) a doplňování (krok 4) bez nápovědy – šla by opsat; u vět (krok 5) tip k větám (T.tipS)
  const agTip = () =>
    step === 1.5 || step === 3 || step === 4 || step >= 6 ? "" : lvTipHTML(key, Lg, step === 5); // Z-194 b: v Rozhovoru bez 💡
  // 18. 12. (Jakub): v kroku Uč se jsou tři části (Kartičky, Poznej, Poskládej) – lišta ukáže, ve které hráč je
  const bar = (sub) => {
    if (done) return "";
    const k = hasPl ? (step <= 1 ? 0 : step === 1.5 ? 1 : step) : Math.max(1, step) - 1,
      s0 = SN[k],
      prev = hasPl ? (step === 2 ? 1.5 : step === 1.5 ? 1 : step - 1) : k;
    // 6. 12. (Jakub): z každého kroku jde zpět na předchozí (znovu si projít slova)
    return `<div class="stepbar">${k > 0 ? `<button class="stback" type="button" data-stback="${prev}" aria-label="Předchozí krok">‹ Zpět</button>` : ""}<div class="segs">${SN.map((_, i) => `<i class="${i < k ? "ok" : i === k ? "on" : ""}"></i>`).join("")}</div><span><b>${k + 1}/${SN.length}</b> ${esc(s0[Lg])} <small>${esc(s0.cs)}${sub ? ` · ${esc(sub)}` : ""}</small></span></div>${agTip()}`;
  };
  const lines = targets
    .map(
      (t, i) =>
        `<line data-i="${i}" x1="${t.ax}" y1="${t.ay}" x2="${t.lx}" y2="${t.ly}" stroke="#2a1d14" stroke-width="${1.3 * sw}" stroke-dasharray="${4 * sw} ${3 * sw}" opacity=".5"/><circle cx="${t.ax}" cy="${t.ay}" r="${3.4 * sw}" fill="#fff" stroke="#2a1d14" stroke-width="${1.2 * sw}"/>`,
    )
    .join("");
  // Z-124 b: štítky blízko pod sebou (čísla 1–10) = jednořádkové, ať se nepřekrývají
  const ly = targets.map((t) => t.ly).sort((a, b) => a - b),
    dense =
      targets.some((t) => t.dn) || // Z-205 b: hodiny – štítek na jeden řádek, ať nezakryje ciferník
      (ly.length > 4 &&
        Math.min(
          ...ly
            .slice(1)
            .map((v, i) => v - ly[i])
            .filter((d) => d > 0),
        ) <
          h * 0.11);
  const scene = (ghost, frame, noLines) =>
    `<div class="scene${dense ? " dense" : ""}${targets.length >= 8 ? " crowd" : ""}" style="aspect-ratio:${w}/${h}${h > w ? `;max-width:min(640px,calc((100dvh - 180px)*${(w / h).toFixed(3)}))` : ""}"><svg viewBox="${vb.join(" ")}">${svg(ghost)}${noLines ? "" : lines}</svg>${targets
      .map((t, i) => {
        const f = frame(t, i);
        return `<div class="frame ${f[0]}" data-i="${i}" style="left:${((t.lx - x0) / w) * 100}%;top:${((t.ly - y0) / h) * 100}%">${f[1]}</div>`;
      })
      .join("")}</div>`;
  // Z-155 zamčený level: scéna zůstane, zešedne, přes ni důvod; pod ní jen Procvičovat a Hry
  if (locked) {
    const rk = { house: "living", me: "body" }[gb] || gb;
    el.innerHTML = `<div class="lockv">${scene(false, () => ["lk", "?"], true)}<div class="lockov"><b>${locked.ic} ${esc(locked.t)}</b>${locked.s ? `<span>${esc(locked.s)}</span>` : ""}</div></div><div class="gbtns lockbtns"><button class="btn ghost" id="lkrev">${uic("repeat")} Procvičovat</button><button class="btn gold" data-act="games-${gb}">${uic("games")} Hry</button></div>`;
    el.querySelector("#lkrev").onclick = () =>
      reviewWords(rk).length >= 3 ? review(rk) : srsReview();
    return;
  }
  // Z-116 c level hotový: zapsat a uložit hned, odměna a oslava přijdou v onDone
  const markDone = () => {
    if (!q[key]) {
      dayCount("b"); // Z-132 / Z-160 nový level budovy
      const d = dayS(),
        bk = Object.keys(TOPIC).find((t) => TOPIC[t].some((_, j) => tKey(t, j) === key));
      if (bk) (d.bk || (d.bk = [])).includes(bk) || d.bk.push(bk); // 8. 12. střídání budov
    }
    q[key] = true;
    delete qs[key];
    save();
  };
  if (!el._stback) {
    el._stback = 1;
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-stback]");
      if (!b || !el._goBack) return;
      e.stopPropagation();
      el._goBack(+b.dataset.stback);
    });
  }
  el._goBack = (n) => go(Math.max(1, n));
  const go = (n) => {
    step = n;
    if (!done) {
      stt.step = n;
      stt.sub = 0;
      save();
    }
    practice = false;
    draw();
  };
  const btn = (id, cls, html) => `<button class="btn ${cls}" id="${id}">${html}</button>`;
  // kompaktní zadání pro otevřenou klávesnici: malý obrázek vedle českého slova
  // n > 1: kartička množného čísla ukáže víc kusů (Z-200 „cardN“)
  const ktask = (t, cs, n = 1) => {
    const pc = picFor({
      cs: t.cs,
      en: (t.pk && cardSrc(t.pk) && t.pk) || (t.sg && t.sg.en) || t.en || t.k,
      es: t.es,
      emo: tEmo(t),
    });
    const one = picHTML(pc, "kpic");
    return `<div class="ktask">${n > 1 && one && !pc.num && !pc.clock && !pc.color ? kmulti(one, n) : one}<b>${esc(cs || t.cs)}</b></div>`;
  };
  const draw = () => {
    // 13. 12. (Jakub): během cvičení (od kroku 2) bez lišty levelu – víc místa, obrázek co největší a bez posouvání
    document.body.dataset.tex = step >= 2 || practice ? "1" : "";
    el.classList.remove("dlgon");
    if (el._dlgStop) (el._dlgStop(), (el._dlgStop = null)); // Z-194 c
    const r =
      dlg && dlg.length && step >= 6 && !done
        ? talk()
        : step === 1.5 && hasPl
          ? oneMany()
          : [study, study, tap ? tapWhere : drag, write, fill, sentences][
              Math.min(Math.floor(step), 5)
            ]();
    requestAnimationFrame(() => (fitScene(el), fitLearn(el)));
    return r;
  };
  // Z-80 položky pro kartičky / poznej / doplň druhou stranu
  const dIt = (t) => ({
    id: key + ":" + t.k,
    w: t.alts || [t.label],
    cs: t.cs,
    say: t.label,
    pic: picOK(
      picHTML(
        picFor({
          cs: t.cs,
          en: (t.pk && cardSrc(t.pk) && t.pk) || (t.sg && t.sg.en) || t.en || t.k,
          es: t.es,
          emo: tEmo(t),
        }),
        "kpic",
      ),
    ),
  });
  const dItems = () => targets.map(dIt);
  const dOlder = () => {
    const m = String(key).match(/^([a-z]+?)(\d*)$/),
      k0 = m && m[1],
      i0 = m && m[2] ? +m[2] - 1 : 0;
    if (!k0 || !TOPIC[k0] || !i0) return [];
    return shuffle(
      TOPIC[k0].slice(0, i0).flatMap((T) =>
        // 9. 12. (Jakub, chyba „Další nereaguje“): cíle mazlíčka a postavy jsou funkce (pes/kočka, kluk/holka)
        (typeof T.targets === "function"
          ? T.targets(k0 === "pet" ? (C().pet && C().pet.kind) || "dog" : P().g) || []
          : T.targets || []
        ).map((t) => ({
          id: k0 + ":" + t.k,
          w: [Lg === "es" ? String(t.es || "").split("|")[0] : t.en || t.k].filter(Boolean),
          cs: t.cs,
          say: Lg === "es" ? String(t.es || "").split("|")[0] : t.en,
          pic: picOK(
            picHTML(
              picFor({
                cs: t.cs,
                en: (t.pk && cardSrc(t.pk) && t.pk) || t.en || t.k,
                es: t.es,
                emo: tEmo(t),
              }),
              "kpic",
            ),
          ),
        })),
      ),
    )
      .filter((x) => x.w[0])
      .slice(0, 2);
  };
  // bod v obrázku → souřadnice SVG
  const svgPt = (sv, e) => {
    const pt = sv.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = sv.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  };
  // štítek s čárkou ukazující na místo (EN + CZ)
  const popLabel = (sv, x, y, word, cs, ok = true) => {
    sv.querySelectorAll(".pop").forEach((n) => n.remove());
    const fs = (13 * w) / 300,
      tw = Math.max(word.length, cs.length) * fs * 0.58 + (16 * w) / 300,
      th = fs * 2.6;
    let lx = x < x0 + w / 2 ? x + tw * 0.45 + (18 * w) / 300 : x - tw * 0.45 - (18 * w) / 300;
    lx = Math.max(x0 + tw / 2 + 4, Math.min(x0 + w - tw / 2 - 4, lx));
    let ly = y < y0 + th * 1.6 ? y + th * 1.2 : y - th * 1.1;
    sv.insertAdjacentHTML(
      "beforeend",
      `<g class="pop"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${ok ? "#2f9e6a" : "#e0614f"}" stroke-width="${(2.2 * w) / 300}"/><circle cx="${x}" cy="${y}" r="${(4 * w) / 300}" fill="${ok ? "#2f9e6a" : "#e0614f"}"/><rect x="${lx - tw / 2}" y="${ly - th / 2}" width="${tw}" height="${th}" rx="${(8 * w) / 300}" fill="#fff" stroke="${ok ? "#2f9e6a" : "#e0614f"}" stroke-width="${(2 * w) / 300}"/><text x="${lx}" y="${ly - fs * 0.15}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#2a1d14">${esc(word)}</text><text x="${lx}" y="${ly + fs * 0.95}" font-size="${fs * 0.8}" text-anchor="middle" fill="#6b6259">${esc(cs)}</text></g>`,
    );
  };
  const hotList = () =>
    parts && parts.length
      ? parts.map((q) => ({ x: q.x, y: q.y, r: q.r, word: Lg === "es" ? q.es : q.en, cs: q.cs }))
      : targets.map((t) => ({ x: t.ax, y: t.ay, r: 26 * sw, word: t.label, cs: t.cs }));
  const nearest = (list, p) => {
    let best = null,
      bd = 1e9;
    list.forEach((q, i) => {
      const d = Math.hypot(q.x - p.x, q.y - p.y) - q.r;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return bd <= (14 * w) / 300 ? best : null;
  };
  function tapWhere() {
    const order = shuffle(targets.map((_, i) => i));
    let k = 0,
      miss = 0;
    const ask = (t) => {
      const pl = /s$/.test(t.label) && !/(glasses|shorts)$/.test(t.label) && t.k !== "hair",
        pl2 = /^(los|las) /i.test(String(t.es || ""));
      return Lg === "es"
        ? `¿Dónde está${pl2 ? "n" : ""} <span class="hl">${esc(String(t.es).split("|")[0])}</span>?`
        : `Where ${pl ? "are" : "is"} the <span class="hl">${esc(t.label)}</span>?`;
    };
    const paint = () => {
      const t = targets[order[k]];
      el.innerHTML =
        bar() +
        `<div class="whereq"><button class="ib" id="wsay" aria-label="Přehrát">🔊</button><div><b>${ask(t)}</b><small>Kde ${/^(oči|uši|ruce|nohy|prsty|tlapky|boty|kraťasy|brýle|vlasy)$/.test(t.cs) ? "jsou" : "je"} ${esc(t.cs)}? Klepni na obrázek.</small></div><span class="wk">${k + 1}/${targets.length}</span>${IMG() ? devAreaBtn() : ""}</div>` +
        scene(false, () => ["hide", ""], true) +
        `<p class="pokyn" style="text-align:center">Klepni přímo na místo v obrázku.</p>`;
      A.say &&
        A.say(
          Lg === "es"
            ? String(t.es).split("|")[0]
            : `Where ${/s$/.test(t.label) && t.k !== "hair" && !/(glasses|shorts)$/.test(t.label) ? "are" : "is"} the ${t.label}?`,
        );
      el.querySelector("#wsay").onclick = () => A.say(t.label);
      const sv = el.querySelector(".scene svg");
      sv.style.cursor = "pointer";
      const img = IMG();
      if (img) devAreaWire(el, sv, img);
      sv.onclick = (e) => {
        const p = svgPt(sv, e),
          tt = targets[order[k]],
          tl = svTol(sv);
        let hit = img ? areaHit(img, tt.ar || tt.k, p.x, p.y, tl) : null;
        if (hit == null) hit = Math.hypot(tt.ax - p.x, tt.ay - p.y) <= (34 * w) / 300;
        if (hit) {
          expSee(dIt(tt));
          sv.querySelectorAll(".amk").forEach((n) => n.remove());
          popLabel(
            sv,
            img && AREAS[img][akey(tt.ar || tt.k)] ? p.x : tt.ax,
            img && AREAS[img][akey(tt.ar || tt.k)] ? p.y : tt.ay,
            tt.label,
            tt.cs,
            true,
          );
          A.say(tt.label);
          SR.res(tt.cs, tt.alts || [tt.label], !miss, tEmo(tt));
          sv.onclick = null;
          setTimeout(() => {
            k++;
            miss = 0;
            if (k < targets.length) return paint();
            if (practice) {
              const v = pay(8, key);
              A.toast(`+${fmt(v)} 🪙${WAIT}`);
              step = 4;
              draw();
            } else go(3);
          }, 900);
        } else {
          miss++;
          SND.play("wrong");
          const hk = hotK(),
            h = img
              ? areaAt(
                  img,
                  p.x,
                  p.y,
                  0,
                  hk.map((x) => x.k),
                )
              : null,
            hq = h && hk.find((x) => x.k === h.k);
          if (hq) popLabel(sv, p.x, p.y, hq.word, hq.cs, false);
          else if (!img) {
            const hl = hotList(),
              j = nearest(hl, p);
            if (j != null) popLabel(sv, hl[j].x, hl[j].y, hl[j].word, hl[j].cs, false);
            else sv.querySelectorAll(".pop").forEach((n) => n.remove());
          } else sv.querySelectorAll(".pop").forEach((n) => n.remove());
          const shown = img && areaMark(sv, img, tt.ar || tt.k);
          A.toast(
            shown
              ? "Tady to není – správná místa svítí zeleně."
              : miss >= 2
                ? "Ukážu ti to – podívej se na zelenou čárku."
                : "Tady to není, zkus to znovu",
          );
          if (!shown && miss >= 2)
            setTimeout(() => popLabel(sv, tt.ax, tt.ay, tt.label, tt.cs, true), 700);
        }
      };
    };
    paint();
  }
  function study() {
    // Z-123; Z-169 b level může výklad určit sám (xp: "none" = žádné množné číslo, jen nabídka témat)
    const pls = plTaught() && xp !== "none" ? levelPlurals({ targets, sents }, Lg) : [];
    const sg = inSg(),
      tg = sg ? targets.map((t) => (t.one && t.n > 1 ? sgOf(t) : t)) : targets;
    ZSV_ONE = sg;
    const scn = scene(done, (t, i) => ["ok", `${labS(tg[i])} <span class="spk">🔊</span>`]);
    ZSV_ONE = false;
    el.innerHTML =
      bar() +
      scn +
      // Z-152 místo malého rámečku „Jeden → víc“ tlačítko na velký výklad (jinak nabídka témat)
      (pls.length && xT("plural")
        ? `<button class="btn ghost xbtn" data-xp="plural" aria-label="${esc(EXPLAIN.plural.btn)}" title="${esc(EXPLAIN.plural.btn)}">💡<span class="xbl"> ${esc(EXPLAIN.plural.btn)}</span></button>`
        : xTopics().length
          ? `<button class="btn ghost xbtn" data-xp="" aria-label="Jak se to tvoří" title="Jak se to tvoří">💡<span class="xbl"> Jak se to tvoří</span></button>`
          : "") +
      `<p class="pokyn" style="text-align:center">${done ? `Hotovo ✓ · procvičení: přetáhni, doplň a napiš věty (každé další opakování dává méně 🪙).` : "Klepni na štítek a poslechni si výslovnost. Pak pokračuj."}</p><div class="gbtns">${done ? btn("gP", "ghost", `🙈 ${ui("practice")}`) : btn("gN", "", `${ui("next")} →`)}</div>`;
    el.querySelectorAll(".frame").forEach((f) => (f.onclick = () => A.say(tg[+f.dataset.i].label)));
    el.querySelectorAll("[data-xp]").forEach(
      (b) => (b.onclick = () => (b.dataset.xp ? explainOpen(b.dataset.xp) : explainMenu())),
    );
    {
      const sv = el.querySelector(".scene svg"),
        img = IMG();
      if (sv && img) {
        const hk = hotK();
        sv.addEventListener("click", (e) => {
          if (e.target.closest(".frame")) return;
          const p = svgPt(sv, e),
            h = areaAt(
              img,
              p.x,
              p.y,
              svTol(sv),
              hk.map((x) => x.k),
            ),
            hq = h && hk.find((x) => x.k === h.k);
          if (!hq) return;
          popLabel(sv, p.x, p.y, hq.word, hq.cs, true);
          A.say(hq.word);
        });
      } else if (sv) {
        const hl = hotList();
        sv.addEventListener("click", (e) => {
          if (e.target.closest(".frame")) return;
          const j = nearest(hl, svgPt(sv, e));
          if (j == null) return;
          popLabel(sv, hl[j].x, hl[j].y, hl[j].word, hl[j].cs, true);
          A.say(hl[j].word);
        });
      }
    }
    const n = el.querySelector("#gN");
    if (n)
      n.onclick = () => {
        const it = tg.map(dIt); // Z-202: u slov ve skupině základní tvar (do sbírky v jednotném čísle)
        // Z-149 kartičky → Poznej → Poskládej → (dál) Napiš
        // 18. 12. (Jakub): rozdělaná část se uloží (stt.sub) – po znovunačtení stránky (telefon tab uspí)
        // se nezačíná znovu od kartiček, ale od části, kde hráč skončil
        const sub0 = done ? 0 : stt.sub || 0,
          mark = (n) => {
            if (!done) ((stt.sub = n), save());
          },
          toSpell = () => {
            mark(2);
            drillSpell(el, bar("Poskládej"), spellSel(it, C().ch || 1), () => go(sg ? 1.5 : 2));
          },
          toRecog = () => {
            mark(1);
            drillRecog(el, bar("Poznej"), it, dOlder(), toSpell);
          };
        if (sub0 >= 2) toSpell();
        else if (sub0 >= 1) toRecog();
        else drillCards(el, bar("Kartičky"), it, toRecog);
      };
    const p = el.querySelector("#gP");
    if (p)
      p.onclick = () => {
        practice = true;
        step = 2;
        draw();
      };
  }
  // Z-202 mezikrok „Jeden → víc“: 1 kus + základní tvar → skupina, hráč tvoří množné číslo
  function oneMany() {
    const pic = (t, n) => {
      const pc = picFor({ cs: t.cs, en: t.k, es: t.es, emo: tEmo(t) }),
        o = picHTML(pc, "kpic");
      return n > 1 ? `<span class="kmulti">${o.repeat(n)}</span>` : o;
    };
    const xb = xT("plural")
      ? `<button class="btn ghost xbtn" data-xp="plural" aria-label="${esc(EXPLAIN.plural.btn)}" title="${esc(EXPLAIN.plural.btn)}">💡<span class="xbl"> ${esc(EXPLAIN.plural.btn)}</span></button>`
      : "";
    drillOneMany(
      el,
      bar(),
      omWords.map(({ t, sg, pl }) => ({
        sg,
        pl,
        cs1: t.one.cs,
        csP: t.cs,
        emo: tEmo(t),
        pic: pic(t, 1),
        picN: pic(t, Math.min(3, Math.max(2, t.n))),
      })),
      () => go(2),
      {
        xbtn: xb,
        bind: (r) =>
          r.querySelectorAll("[data-xp]").forEach((b) => (b.onclick = () => explainOpen("plural"))),
      },
    );
  }
  function drag() {
    let placed = 0,
      sel = null;
    el.innerHTML =
      bar() +
      scene(false, () => ["", "&nbsp;"]) +
      `<div class="tray">${shuffle(targets.map((_, i) => i))
        .map((i) => `<button class="chipl" data-i="${i}">${esc(targets[i].label)}</button>`)
        .join(
          "",
        )}</div><p class="pokyn" style="text-align:center">Přetáhni štítek na správné místo (nebo klepni na štítek a pak na rámeček).</p>`;
    const attempt = (i, fr, ch) => {
      sel = null;
      el.querySelectorAll(".chipl").forEach((x) => x.classList.remove("sel"));
      if (+fr.dataset.i === i) {
        expSee(dIt(targets[i]));
        fr.classList.add("ok");
        fr.innerHTML = lab(targets[i]);
        ch.remove();
        A.say(targets[i].label);
        SR.res(targets[i].cs, targets[i].alts || [targets[i].label], true, tEmo(targets[i]));
        if (++placed === targets.length)
          setTimeout(() => {
            if (practice) {
              const v = pay(8, key);
              A.toast(`+${fmt(v)} 🪙${WAIT}`);
              step = 4;
              draw();
            } else go(3);
          }, 700);
      } else {
        fr.classList.remove("no");
        void fr.offsetWidth;
        fr.classList.add("no");
        A.toast("Tam to nepatří");
      }
    };
    el.querySelectorAll(".frame").forEach(
      (f) =>
        (f.onclick = () => {
          if (sel && !f.classList.contains("ok")) attempt(+sel.dataset.i, f, sel);
        }),
    );
    el.querySelectorAll(".chipl").forEach((ch) =>
      ch.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const i = +ch.dataset.i,
          g = ch.cloneNode(true);
        g.classList.add("drag");
        document.body.appendChild(g);
        const sx = e.clientX,
          sy = e.clientY;
        let moved = false;
        const mv = (ev) => {
          if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) moved = true;
          g.style.left = ev.clientX + "px";
          g.style.top = ev.clientY + "px";
        };
        mv(e);
        const up = (ev) => {
          document.removeEventListener("pointermove", mv);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", up);
          g.remove();
          if (!moved) {
            const was = ch.classList.contains("sel");
            el.querySelectorAll(".chipl").forEach((x) => x.classList.remove("sel"));
            if (!was) {
              ch.classList.add("sel");
              sel = ch;
            } else sel = null;
            return;
          }
          const fr = [...el.querySelectorAll(".frame:not(.ok)")].find((f) => {
            const r = f.getBoundingClientRect();
            return (
              ev.clientX >= r.left - 10 &&
              ev.clientX <= r.right + 10 &&
              ev.clientY >= r.top - 10 &&
              ev.clientY <= r.bottom + 10
            );
          });
          if (fr) attempt(i, fr, ch);
        };
        document.addEventListener("pointermove", mv);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", up);
      }),
    );
  }
  // jedno pole s textem + kontrola; použito pro krok 3 a 4
  // Z-89 💡 Nápověda: první písmena, pak celé slovo; kolo s nápovědou se nepočítá (položka se vrátí na konec fronty, SR ji nehodnotí)
  function askBox(html, answers, onOk, hint, peek, scs, spic) {
    let tries = 0,
      hinted = false,
      hl = 0;
    const sr = (r) => {
      if (scs && !hinted) SR.res(scs, answers, !tries, spic);
    };
    el.insertAdjacentHTML(
      "beforeend",
      `<div class="wbox">${html}<div class="ainw"><textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><p class="hintv" hidden></p><button type="button" class="hbi" aria-label="Nápověda">💡</button></div><p class="amsg"></p><div class="hrow2">${btn("wOk", "", ui("ok"))}<button class="btn ghost hintb" id="wHint" type="button">💡 Nápověda</button></div></div>`,
    );
    const wb = el.querySelector(".wbox");
    wb.addEventListener("peek", () => {
      hinted = true;
      wb.classList.add("hinted");
    });
    // klepnutí na 💡 nesmí vzít fokus políčku (klávesnice zůstane otevřená, obrazovka neposkočí)
    const whb = wb.querySelector("#wHint");
    whb.innerHTML = "💡 Podrž";
    holdBulb(
      [whb, wb.querySelector(".hbi")],
      wb.querySelector(".gap span") ? wb : el,
      String(answers[0]),
      (lv) => {
        hinted = true;
        wb.classList.add("hinted");
        hl = lv;
        whb.innerHTML = "💡 Podrž";
      },
    );
    setTimeout(() => hintTip(wb.querySelector(".hbi")), 400);
    const inp = el.querySelector(".wbox .ain"),
      msg = el.querySelector(".wbox .amsg");
    const ok = () => {
      const r = check(inp.value, answers, true);
      if (r.s === "empty") return;
      if (r.s === "ok" || r.s === "accent") {
        if (r.s === "accent") A.toast(`Pozor na diakritiku: ${r.a}`);
        sr(r);
        onOk(r, hinted);
      } else {
        tries++;
        inp.classList.remove("shake");
        void inp.offsetWidth;
        (inp.classList.add("shake"), SND.play("wrong"));
        msg.innerHTML =
          tries >= 2
            ? `Správně: <b>${esc(answers[0])}</b>${hint ? ` (${esc(hint)})` : ""}`
            : "Zkus to znovu.";
      }
    };
    el.querySelector("#wOk").onclick = ok;
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        ok();
      }
    });
    let fired = false;
    inp.addEventListener("input", () => {
      if (fired) return;
      const r = check(inp.value, answers, true);
      if (r.s === "ok")
        autoLater(inp, inp.value, answers, () => {
          if (fired) return;
          fired = true;
          inp.readOnly = true;
          inp.classList.add("good");
          okFlash();
          sr(r);
          setTimeout(() => onOk(r, hinted), 380);
        });
      else clearTimeout(inp._alT);
    });
    holdPeek(el.querySelector(".wbox"), peek || answers[0]);
    // 6. 12. (Jakub): napiš NEBO řekni – zelený 🎤 vedle pole (jednotný vzhled místo velkého mikrofonu místo pole)
    micField(el.querySelector(".wbox .ainw"), inp, answers, true);
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
  }
  function write() {
    if (!practice && !done && !stt.ts)
      return drillTwoSide(el, bar(), dItems(), () => {
        stt.ts = 1;
        save();
        write();
      });
    const order = shuffle(targets.map((_, i) => i)),
      filled = {};
    let k = 0;
    const paint = () => {
      const cur = order[k],
        t = targets[cur];
      el.innerHTML =
        bar() +
        scene(false, (t, i) =>
          filled[i] ? ["ok", lab(t)] : i === cur ? ["cur", "?"] : ["", "&nbsp;"],
        );
      askBox(
        `${ktask(t)}<p>${bi({ en: "What is it? Write it.", es: "¿Qué es? Escríbelo.", cs: "Co to je? Napiš to." })} <span class="small">(${k + 1}/${order.length})</span></p>`,
        t.alts || [t.label],
        (r, hn) => {
          A.say(t.label);
          if (hn) {
            order.push(cur);
            A.toast("💡 S nápovědou se nepočítá – slovo přijde ještě jednou na konci.");
          } else filled[cur] = 1;
          k++;
          if (k === order.length) setTimeout(() => go(4), 600);
          else paint();
        },
        t.cs,
        null,
        t.cs,
        tEmo(t),
      );
    };
    paint();
  }
  function fill() {
    // Z-205 e: tests/quiz_sheet.py fotí kartičku konkrétního řádku (window.QS_ROW = index ve sents)
    const order = sents[window.QS_ROW] ? [sents[window.QS_ROW]] : shuffle(sents.slice()),
      dn = new Set();
    let k = 0;
    const paint = () => {
      const s = order[k],
        g = typeof s.g[Lg] === "function" ? s.g[Lg](ctx()) : s.g[Lg],
        [pre, post] = g[0].split("_"),
        own0 =
          !(typeof s.np === "function" ? s.np(ctx()) : s.np) && gapOwn(targets[s.ti], g[1], Lg), // Z-195 a, Z-200: fráze bez vlastního slova / NP – bez obrázku a rámečku
        many = own0 ? gapCount(targets[s.ti], g, Lg, s.cn) : 1,
        own = own0 && many > 0; // Z-205 c: počet, který nejde ukázat (deset…) → bez kartičky
      el.innerHTML =
        bar() +
        scene(false, (t, i) =>
          // Z-199 a: v Doplň jen rámeček doplňovaného slova, ostatní jen tečka (nepřekrývají ho)
          i === s.ti && own ? ["cur", "?"] : [dn.has(i) ? "fdot ok" : "fdot", ""],
        );
      askBox(
        `${own ? ktask(targets[s.ti] || {}, tx(s, "cs"), many) : `<div class="ktask nopic"><b>${esc(tx(s, "cs"))}</b></div>`}<p>${bi({ en: "Fill in the missing word.", es: "Completa la palabra.", cs: "Doplň chybějící slovo." })} <span class="small">(${k + 1}/${order.length})</span></p><p class="gcs hold crow" data-alt="${esc(tx(s, Lg).slice(0, 3).join("  ·  "))}"><span>${esc(tx(s, "cs"))}</span>${HOLDL}</p><p class="gap">${esc(pre)}<span>?</span>${esc(post)}</p>`,
        g[1],
        (r, hn) => {
          A.say(tx(s, Lg)[0]);
          if (hn) {
            order.push(s);
            A.toast("💡 S nápovědou se nepočítá – věta přijde ještě jednou na konci.");
          } else if (own) dn.add(s.ti);
          k++;
          if (k === order.length) setTimeout(() => go(5), 600);
          else paint();
        },
        null,
        null,
        own ? (targets[s.ti] || {}).cs : null,
        own ? tEmo(targets[s.ti] || {}) : null,
      );
    };
    paint();
  }
  function sentences() {
    el.innerHTML =
      bar() +
      // 6. 12. (Jakub): při psaní vět jen čistý obrázek – popisky v cizím jazyce by šly opsat
      // 16. 12. (Jakub): u čísel je tabulka čísel ve větách zbytečná – bez obrázku
      ((lvFind(key) || {}).num ? "" : scene(false, () => ["hid", ""], true)) +
      `<p class="pokyn" style="text-align:center;margin-top:10px">${bi({ en: "Now write the whole sentence. Each one 2× correct.", es: "Ahora escribe la frase entera. Cada una 2× bien.", cs: "Teď napiš celou větu. Každou 2× správně." })}</p><div id="sl"></div>`;
    const list = el.querySelector("#sl"),
      cards = [];
    shuffle(sents.slice()).forEach((it) => {
      const ans = tx(it, Lg),
        s0 = st(it.id),
        cel = document.createElement("div");
      cel.className = "card cc";
      cel.innerHTML = `<div class="cs crow">${esc(tx(it, "cs"))}${HOLDL}</div><div class="meta"><span class="dots">${[...Array(NEED).keys()].map((j) => `<i class="${j < s0.c ? "on" : ""}"></i>`).join("")}</span>${s0.c >= 1 ? NOMIC : ""}${s0.c >= 1 && (Lg === "es" || ans.some((a) => /[?？]/.test(a))) ? `<span class="tag st">${Lg === "es" ? "přesně s diakritikou" : "s otazníkem"}</span>` : ""}</div>
  <div class="field"><textarea rows="1" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"></textarea><div class="reveal">${revHTML(ans)}</div><button class="say" aria-label="Play">${A.SPK}</button></div><div class="msg"></div><div class="mini"></div><div class="info"></div>`;
      list.appendChild(cel);
      const inp = cel.querySelector("textarea"),
        cs = cel.querySelector(".cs"),
        msg = cel.querySelector(".msg"),
        S2 = { done: false, peek: false, wrong: false };
      cards.push({ inp, S2 });
      if (s0.c < 1) micField(cel.querySelector(".field"), inp, ans, false); // 6. 12. 1. kolo napiš nebo řekni, 2. kolo jen psát
      holdHint(
        cs,
        cs,
        () => revHTML(ans),
        () => {
          S2.peek = true;
          cel.classList.add("peeked");
        },
        () => !S2.done,
      );
      cel
        .querySelector(".meta")
        .insertAdjacentHTML(
          "beforeend",
          `<button class="hintb2" type="button" aria-label="Nápověda">💡 Nápověda</button>`,
        );
      cel.querySelector(".hintb2").onclick = () => {
        if (S2.done) return;
        S2.peek = true;
        cel.classList.add("peeked");
        hintShow(
          cs,
          revHTML(ans) + `<small class="hs">s nápovědou se kolo nepočítá – zopakuješ ho</small>`,
        );
        hintHide(3000);
      };
      const strict = () => Lg === "es" && st(it.id).c >= 1,
        sq = () => st(it.id).c >= 1;
      const win = (r) => {
        okFlash();
        S2.done = true;
        inp.readOnly = true;
        cel.classList.remove("bad");
        cel.classList.add("ok");
        const s = st(it.id);
        if (!S2.peek) {
          s.c++;
          fly(cel, `+${fmt(pay(RW.s, key))} 🪙`);
          $("#cRes").innerHTML = resHTML();
        }
        save();
        cel.querySelector(".dots").innerHTML = [...Array(NEED).keys()]
          .map((j) => `<i class="${j < s.c ? "on" : ""}"></i>`)
          .join("");
        const nn = it.n && it.n[Lg];
        cel.querySelector(".info").innerHTML =
          (r.s === "accent" ? `<div class="warn">Pozor na diakritiku: ${esc(r.a)}</div>` : "") +
          (ans.length > 1
            ? `<div class="vars">Dá se říct i: ${ans.map((v) => `<b>${esc(v)}</b>`).join(" / ")}</div>`
            : "") +
          (nn ? `<div>💡 ${esc(nn)}</div>` : "");
        cel.querySelector(".mini").innerHTML =
          `<span class="mcs">${esc(tx(it, "cs"))}</span><span class="man">${esc(r.a)}</span><button class="say" aria-label="Play">${A.SPK}</button>`;
        cel.querySelector(".mini").onclick = (e) => {
          if (e.target.closest(".say")) A.say(r.a);
          else cel.classList.toggle("open");
        };
        const next = cards.find((x) => !x.S2.done);
        if (next && document.activeElement === inp) next.inp.focus({ preventScroll: true });
        setTimeout(() => {
          cel.classList.add("compact");
          if (next) cardTo(next.inp);
        }, 600);
        if (cards.every((x) => x.S2.done)) {
          // Z-116 c hotový level se uloží hned (ne až po animaci) – odchod ani zavření hry ho neztratí
          const fin = !done && sents.every((x) => st(x.id).c >= NEED),
            talkNext = fin && dlg && dlg.length; // Z-190 ještě rozhovor
          if (fin && !talkNext) markDone();
          setTimeout(() => {
            if (done) {
              finishRun(key);
              A.toast("Hotovo ✓");
              step = 0;
              return render();
            }
            if (talkNext) return go(6);
            if (fin) {
              onDone(true);
            } else {
              A.toast(Lg === "es" ? "Otra ronda" : "Next round");
              sentences();
              toTop(el.offsetTop);
            }
          }, 900);
        }
      };
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/\s*\n\s*/g, " ");
        inp.style.height = "auto";
        inp.style.height = inp.scrollHeight + "px";
        if (S2.done) return;
        cel.classList.remove("bad");
        msg.textContent = "";
        msg.classList.remove("strict");
        const r = check(inp.value, ans, false, sq());
        clearTimeout(inp._alT);
        if (r.s === "ok" || (r.s === "accent" && !strict()))
          autoLater(inp, inp.value, ans, () => !S2.done && win(r));
      });
      const judge = () => {
        if (S2.done) return;
        const r = check(inp.value, ans, false, sq());
        if (r.s === "empty") return;
        if (r.s === "noq") msg.textContent = "Chybí otazník.";
        const sa = r.s === "accent" && strict();
        if (r.s === "ok" || (r.s === "accent" && !sa)) return win(r);
        cel.classList.remove("bad");
        void cel.offsetWidth;
        cel.classList.add("bad");
        SND.play("wrong");
        msg.classList.toggle("strict", sa);
        if (sa)
          msg.innerHTML = `Oprav diakritiku: ${[...r.a].map((ch) => (noAcc(ch) !== ch ? `<u>${esc(ch)}</u>` : esc(ch))).join("")}`;
        if (!S2.wrong) {
          S2.wrong = true;
          st(it.id).w++;
          save();
        }
      };
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          judge();
        }
      });
      inp.addEventListener("blur", judge);
      cel.querySelector(".say").onclick = () => A.say(ans[0]);
    });
  }
  // ── Z-190 rozhovor: poslech, tvoje repliky, celý rozhovor; pak je level hotový ──
  function talk() {
    document.body.dataset.tex = "1";
    return dialogStep(el, {
      dlgs: dlg,
      li: dli || 0,
      top: bar(),
      onEnd: () => {
        markDone();
        el.classList.remove("dlgon");
        onDone(true);
      },
    });
  }
  // ── kvíz: otázky a odpovědi v cizím jazyce ──
  function qaRun() {
    let order = qa[window.QS_ROW] ? [qa[window.QS_ROW]] : shuffle(qa.slice()),
      k = 0,
      tries = 0,
      shown = false;
    const paint = () => {
      const it = order[k],
        q = typeof it.q === "function" ? it.q(ctx()) : it.q,
        ans = typeof it.a[Lg] === "function" ? it.a[Lg](ctx()) : it.a[Lg];
      const t = it.ti != null ? targets[it.ti] : null;
      el.innerHTML = `<div class="scene" style="aspect-ratio:${w}/${h}"><svg viewBox="${vb.join(" ")}">${svg(false)}${t ? `<line x1="${t.ax}" y1="${t.ay}" x2="${t.lx}" y2="${t.ly}" stroke="#2a1d14" stroke-width="${1.3 * sw}" stroke-dasharray="${4 * sw} ${3 * sw}" opacity=".6"/><circle cx="${t.ax}" cy="${t.ay}" r="${3.6 * sw}" fill="#fff" stroke="#2a1d14" stroke-width="${1.2 * sw}"/>` : ""}</svg>${t ? `<div class="frame cur" style="left:${((t.lx - x0) / w) * 100}%;top:${((t.ly - y0) / h) * 100}%">?</div>` : ""}</div>
  <div class="wbox">${t ? ktask(t, q.lb ? `${t.cs} · ${q.lb}` : undefined, t.n > 1 && t.sg ? t.n : t.n > 1 && t.one ? Math.min(3, t.n) : 1) : ""}<p class="pokyn">${bi({ en: "Answer the question.", es: "Responde a la pregunta.", cs: "Odpověz na otázku." })} · ${k + 1}/${order.length} · <span class="dots">${[...Array(NEED).keys()].map((j) => `<i class="${j < st(it.id).c ? "on" : ""}"></i>`).join("")}</span></p>
   <p class="qq">${esc(q[Lg])} <button class="say" id="qSay" aria-label="Play">${A.SPK}</button></p><p class="small" id="qcs"><a href="#" id="qShow">💡 Co to znamená?</a></p>
   <textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><p class="amsg"></p>${btn("qOk", "wide", ui("ok"))}</div>`;
      const inp = el.querySelector(".ain"),
        msg = el.querySelector(".amsg");
      requestAnimationFrame(() => fitLearn(el)); // Z-201 b: kvíz – otázka a políčko vidět
      el.querySelector("#qSay").onclick = () => A.say(q[Lg]);
      el.querySelector("#qShow").onclick = (e) => {
        e.preventDefault();
        el.querySelector("#qcs").textContent = "💡 " + q.cs;
      };
      const ok = () => {
        const r = check(inp.value, ans, false);
        if (r.s === "empty") return;
        if (r.s === "ok" || r.s === "accent") {
          if (!shown) {
            const s = st(it.id);
            s.c++;
            fly(inp, `+${fmt(pay(RW.s, key))} 🪙`);
            $("#cRes").innerHTML = resHTML();
            save();
          }
          A.say(r.a);
          if (r.s === "accent") A.toast(`Pozor na diakritiku: ${r.a}`);
          k++;
          tries = 0;
          shown = false;
          if (k < order.length) return setTimeout(paint, 500);
          if (qa.every((x) => st(x.id).c >= NEED)) {
            if (!done) markDone();
            delete qs[key];
            save();
            if (done) {
              finishRun(key);
              A.toast("Hotovo ✓");
              return setTimeout(render, 500);
            }
            return setTimeout(() => onDone(true), 500);
          }
          A.toast(Lg === "es" ? "Otra ronda" : "Next round");
          order = shuffle(qa.slice());
          k = 0;
          return setTimeout(paint, 700);
        }
        tries++;
        inp.classList.remove("shake");
        void inp.offsetWidth;
        (inp.classList.add("shake"), SND.play("wrong"));
        if (tries >= 2) {
          shown = true;
          msg.innerHTML = `Například: <b>${esc(ans[0])}</b> (napiš to a pokračuj, bez odměny)`;
        } else msg.textContent = "Zkus to znovu.";
        st(it.id).w++;
        save();
      };
      el.querySelector("#qOk").onclick = ok;
      autoOk(inp, (v) => check(v, ans, false).s === "ok", ok, ans);
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          ok();
        }
      });
      // 6. 12. (Jakub): repliky napiš NEBO řekni – zelený 🎤 vedle pole
      micField(inp.closest(".ainw") || inp, inp, ans, false);
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
    };
    paint();
  }
  if (qa) {
    if (done) {
      el.innerHTML = `<p class="small" style="text-align:center">Hotovo ✓ · opakování: ${fmt(RW.s * mult(key))} 🪙 za odpověď (každé další opakování méně).</p><div class="gbtns">${btn("qAgain", "", `🔁 ${ui("practice")}`)}</div>`;
      el.querySelector("#qAgain").onclick = qaRun;
      return;
    }
    return qaRun();
  }

  draw();
}
const withLabel = (arr) =>
  arr.map((t) => {
    const v = String(t[L()]).split("|");
    return { ...t, label: v[0], alts: v };
  });

// 13. 12. (Jakub): obrázek cvičení co největší, ale tak, aby se celé cvičení vešlo na obrazovku bez posouvání (telefon, scéna na výšku)
// Z-195 a: doplňované slovo patří ke slovu levelu (target), nebo je to jiné slovo fráze („Of _“ → course)?
// Z-205 c: víc kusů na kartičce – mřížka ve velikosti asi 1,6 kartičky (2–3 v řadě, 4 = 2×2, 6 = 3×2), nic nepřeteče
function kmulti(one, n) {
  const c = n <= 3 ? n : Math.ceil(n / 2),
    r = Math.ceil(n / c);
  return `<span class="kmulti" style="--kc:${c};--kr:${r}">${one.repeat(n)}</span>`;
}
function gapOwn(t, ans, Lg) {
  if (!t) return false;
  const norm = (x) =>
    String(x || "")
      .toLowerCase()
      .replace(/^(el|la|los|las|un|una|a|an|the)\s+/, "")
      .trim();
  const forms = [t.label, t.en, t.es, t[Lg]]
    .concat(t.alts || [])
    .flatMap((x) => String(x || "").split("|"))
    .map(norm)
    .filter(Boolean);
  return [].concat(ans || []).some((a) => {
    const w = norm(a);
    return (
      w && forms.some((f) => f === w || (f.length > 2 && (w.startsWith(f) || f.startsWith(w))))
    );
  });
}
// Z-200: doplňované slovo je množné číslo slova levelu (pillow → pillows, almohada → almohadas)
function gapPlural(t, ans, Lg) {
  if (!t) return false;
  const norm = (x) =>
    String(x || "")
      .toLowerCase()
      .replace(/^(el|la|los|las|un|una|a|an|the)\s+/, "")
      .trim();
  const forms = [t.label, t.en, t.es, t[Lg]]
    .flatMap((x) => String(x || "").split("|"))
    .map(norm)
    .filter(Boolean);
  return [].concat(ans || []).some((a) => {
    const w = norm(a);
    return forms.some(
      (f) =>
        w !== f && f.length > 2 && w.startsWith(f) && /(s|es)$/.test(w) && w.length - f.length <= 2,
    );
  });
}
// Z-205 c: kolik kusů ukázat na kartičce v Doplň. s.cn = ruční počet (Já L4 deset prstů = 2 ruce);
// číslovka v odpovědi nebo těsně před mezerou (two / dos … six / seis); slovo levelu s počtem (ZN: two dolphins);
// množné číslo bez číslovky (pillows, slova učená ve skupině) = 3; číslovka, kterou nejde ukázat (seven, ten…) = 0 → bez kartičky
function gapCount(t, g, Lg, cn) {
  if (cn) return cn;
  if (!t) return 1;
  const W =
      /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/i,
    V = {
      one: 1,
      uno: 1,
      una: 1,
      two: 2,
      dos: 2,
      three: 3,
      tres: 3,
      four: 4,
      cuatro: 4,
      five: 5,
      cinco: 5,
      six: 6,
      seis: 6,
    };
  const ans = [].concat(g[1] || []).map(String),
    pre =
      String(g[0] || "")
        .split("_")[0]
        .trim()
        .split(/\s+/)
        .pop() || "",
    m = (ans.find((a) => W.test(a)) || "").match(W) || pre.match(W);
  const num = m ? V[m[1].toLowerCase()] || 0 : null;
  if (t.sg && t.n > 1) return num === null || num === t.n ? t.n : num; // ZN: two dolphins
  // číslo je samo slovem levelu (seven, las tres, two kilos…) – kartička ukazuje číslici / hodiny / věc jednou
  if (
    m &&
    (W.test(String(t.label || "")) ||
      ans.every((a) => new RegExp("^" + W.source + "$", "i").test(a.trim())))
  )
    return 1;
  if (num !== null) return num; // 0 = nejde ukázat
  const nz = (x) =>
      String(x || "")
        .toLowerCase()
        .replace(/^(el|la|los|las|un|una|a|an|the)\s+/, "")
        .trim(),
    pl = [t.label, ...(t.alts || []), ...String(t[Lg] || "").split("|")].map(nz),
    grp =
      t.n > 1 &&
      t.one &&
      nz(String(t.one[Lg] || "").split("|")[0]) !== nz(t.label) && // kukuřice / el maíz nemá množné číslo
      ans.some((a) => pl.includes(nz(a)));
  if (grp || gapPlural(t, ans, Lg)) {
    // „How many jars…? I have six.“ – jediná číslovka ve větě patří k množnému číslu
    const all = [
      ...new Set(
        (String(g[0] || "").match(new RegExp(W.source, "gi")) || []).map((x) => x.toLowerCase()),
      ),
    ];
    if (all.length === 1 && V[all[0]]) return V[all[0]];
    return t.n > 1 && t.n <= 3 ? t.n : 3;
  }
  return 1;
}
function fitScene(el) {
  const sc = el && el.querySelector(".scene");
  if (!sc || innerWidth >= 760 || !document.body.contains(sc)) return;
  const R = sc.getBoundingClientRect();
  if (!R.width || R.height <= R.width) return;
  const ar = R.width / R.height,
    box = document.getElementById("cityBody") || document.scrollingElement,
    sc0 = box.scrollTop;
  sc.style.maxWidth = "none";
  sc.style.width = "100%";
  const full = sc.getBoundingClientRect(),
    over = box.scrollHeight - box.clientHeight; // o kolik je obsah delší než obrazovka při plné šířce
  const h = Math.max(240, full.height - Math.max(0, over) - 6);
  sc.style.maxWidth = Math.min(full.width, h * ar) + "px";
  box.scrollTop = sc0;
}
// Z-194 e, f: v učení přes celou obrazovku (learnFS) se scéna zmenší, aby se vešla nad připnuté „Další“ (Uč se)
// a aby po otevření kroku bylo vidět políčko / první odpověď (Doplň, Napiš, Věty); když ani tak, posune se k němu
function fitLearn(el) {
  const sc = el && el.querySelector(":scope > .scene"),
    box = el && el.closest && el.closest(".learnfs");
  if (!sc || !box || box.hidden || !document.body.contains(sc) || el.classList.contains("dlgon"))
    return;
  sc.style.removeProperty("--fitw");
  sc.style.removeProperty("--fz");
  sc.classList.remove("fitl");
  const R = sc.getBoundingClientRect(),
    B = box.getBoundingClientRect(),
    bot = Math.min(innerHeight, B.bottom) - 10;
  if (!R.width || !R.height) return;
  const pin = el.querySelector(":scope > .gbtns"), // připnuté tlačítko dole (Uč se)
    tgt = el.querySelector(
      ".wbox .ain, .wbox .fmic, :scope > div > .card.cc, .gin .ain, .fmic, .tiles, .opts, :scope > .tray",
    );
  let need = 0;
  if (pin && getComputedStyle(pin).position === "sticky")
    need = pin.getBoundingClientRect().height + 8;
  else if (tgt) {
    const T = tgt.getBoundingClientRect();
    if (T.top > R.bottom) need = T.bottom - R.bottom + 8;
  }
  if (!need || R.bottom + need <= bot) return;
  const h = Math.max(Math.min(R.height, 200), bot - R.top - need),
    w = Math.floor((h * R.width) / R.height);
  if (w < R.width - 4) {
    sc.style.setProperty("--fitw", w + "px");
    sc.style.setProperty("--fz", (w / R.width).toFixed(3)); // Z-199 a: štítky a rámečky ve stejném měřítku jako scéna
    sc.classList.add("fitl");
  }
  if (tgt && !pin) {
    const T = tgt.getBoundingClientRect();
    if (T.bottom > bot) box.scrollTop += T.bottom - bot + 8;
  }
}
addEventListener("resize", () => {
  const g = document.getElementById("game");
  if (g) requestAnimationFrame(() => (fitScene(g), fitLearn(g)));
});
