// Farma: změna plodiny, zvířata, sklizeň, scéna a obrazovka farmy.

const REFUND_MS = 10 * 6e4;
// Z-46 ✕ na osetém poli: odstranit plodinu (do 10 min se semínka vrátí) a vybrat jinou
function fieldChange(i) {
  const c = C(),
    f = farm2(),
    fd = f.fields[i],
    inf = fieldInfo(fd);
  if (!fd || !fd.crop) return fieldTap(i);
  const cr = inf.cr,
    T = cropT(cr),
    Lg = L(),
    back = CLOCK.now() - fd.t < REFUND_MS && !fd.rare;
  openModal(
    `<h2>✕ ${bi({ en: "Change crop", es: "Cambiar cultivo", cs: "Změnit plodinu" })}</h2><p>Odstranit <b>${esc(cr[Lg].split("|")[0])}</b> (${esc(cr.cs)}) a zasít něco jiného?</p><p class="small">${back ? `Zaseto před méně než 10 minutami – semínka (${T.seed} 🪙) se vrátí.` : `Zaseto před víc než 10 minutami – semínka se už nevrátí.`}</p><div class="row2"><button class="btn ghost" data-close>Nechat</button><button class="btn" id="fx">Odstranit</button></div>`,
    (b) =>
      (b.querySelector("#fx").onclick = () => {
        if (back) c.coins += T.seed;
        f.fields[i] = { last: fd.last, rep: Math.max(0, (fd.rep || 0) - 1) };
        save();
        closeModal();
        render();
        fieldTap(i);
      }),
  );
}
function animStop(k) {
  const c = C(),
    f = farm2(),
    a = f.anim[k],
    A_ = ECO.FARM.ANIM[k];
  if (!a || !a.t) return;
  const back = CLOCK.now() - a.t < REFUND_MS;
  openModal(
    `<h2>✕ ${A_.e} Přestat krmit?</h2><p>Zvíře přestane dávat ${A_.p.e} ${esc(A_.p.cs)} a po sběru se už samo nenakrmí. Nakrmit ho můžeš zase klepnutím.</p><p class="small">${back ? `Krmeno před méně než 10 minutami – krmivo (${A_.feed} 🪙) se vrátí.` : "Krmivo se už nevrátí."}</p><div class="row2"><button class="btn ghost" data-close>Nechat</button><button class="btn" id="ax">Přestat krmit</button></div>`,
    (b) =>
      (b.querySelector("#ax").onclick = () => {
        if (back) c.coins += A_.feed;
        a.t = 0;
        a.stop = 1;
        save();
        closeModal();
        render();
      }),
  );
}
function harvestField(i) {
  const f = farm2(),
    inf = fieldInfo(f.fields[i]),
    cr = inf.cr;
  const go = () =>
    askProduct(`🧺 ${cr.e}`, cr, () => {
      const e = eco(),
        c = C(),
        Lg = L();
      dailyMark("harvest");
      SND.play("harvest");
      const pcs = inf.y; // Z-180 a, Z-181: výnos pole je v kusech
      invAdd(cr.id, pcs);
      e.food.prod = (e.food.prod || 0) + inf.y * INV_P;
      f.seen[cr.id] = 1;
      // Z-174 g: ⭐ za farmu jen po krmení i sklizni (🍖 Nakrmit zvířata) – samotná sklizeň hvězdu nedává
      // Z-46 automaticky znovu zasít stejnou plodinou
      const T = cropT(cr),
        rep = (f.fields[i].rep || 0) + 1;
      let msg;
      if (c.coins >= T.seed) {
        c.coins -= T.seed;
        f.fields[i] = { crop: cr.id, t: CLOCK.now(), rep, last: cr.id, auto: 1 };
        msg = `🌱 Znovu zaseto: ${cr[Lg].split("|")[0]} (${cr.cs}) −${T.seed} 🪙`;
      } else {
        f.fields[i] = { last: cr.id, rep: f.fields[i].rep };
        msg = "Na semínka nemáš dost mincí – pole zůstalo prázdné.";
      }
      save();
      closeModal();
      render();
      A.toast(`+${pcs} ${cr.e} do skladu${inf.spoiled ? " (polovina se zkazila)" : ""} · ${msg}`); // Z-180 f
      invFly(cr.e, pcs);
    });
  if (!f.seen[cr.id])
    return openModal(
      `<h2>✨ ${bi({ en: "New word!", es: "¡Palabra nueva!", cs: "Nové slovo!" })}</h2>${cropCard(cr)}<button class="btn wide" id="cc">Dál – napiš ho</button>`,
      (b) => (b.querySelector("#cc").onclick = go),
    );
  go();
}
// Z-76 zvíře se při zvuku zavrtí (obrázek ve scéně)
function wiggle(el) {
  if (!el) return;
  el.querySelectorAll("image").forEach((im) => {
    const g = im.parentNode;
    if (!g || g === el) return;
    g.classList.remove("wig");
    void g.getBoundingClientRect();
    g.classList.add("wig");
  });
}
function animTap(k) {
  const c = C(),
    f = farm2(),
    A_ = ECO.FARM.ANIM[k],
    a = f.anim[k],
    inf = animInfo(k),
    Lg = L();
  if (inf.st !== "none") {
    SND.animal(k);
    wiggle(document.querySelector(`[data-anim="${k}"]`));
  }
  if (FARMDONE() < 2) return A.toast("🔒 Zvířata přijdou s 2. levelem farmy (Zvířata).");
  if (inf.st === "none")
    return openModal(
      `<h2>${cpic(k, A_.e, "hico")} ${Lg === "es" ? { cow: "la vaca", sheep: "la oveja", hen: "la gallina" }[k] : { cow: "cow", sheep: "sheep", hen: "hen" }[k]} <small>${esc(A_.cs)}</small></h2>${animize(cpic(k, A_.e, "mpic"))}<p>Koupit za <b>${A_.price} 🪙</b>? Pak ji krmíš (krmivo ${A_.feed} 🪙) a každých ${hrsTxt(animH(k) * 36e5)} dá ${A_.y}× ${A_.p.e} ${A_.p.cs}${A_.food ? " (jídlo)" : " – prodáš do obchodu za mince"}.</p><div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn" id="ab">Koupit</button></div>`,
      (b) =>
        (b.querySelector("#ab").onclick = () => {
          if (c.coins < A_.price) return A.toast(`${A_.price} 🪙 · ${shortTxt(A_.price)}`);
          c.coins -= A_.price;
          f.anim[k] = { own: 1 };
          save();
          closeModal();
          render();
        }),
    );
  if (inf.st === "hungry")
    return openModal(
      `<h2>${cpic(k, A_.e, "hico")} Krmení</h2><p>Nakrmit za <b>${A_.feed} 🪙</b>? Za ${hrsTxt(animH(k) * 36e5)} bude ${A_.y}× ${A_.p.e} ${A_.p.cs}.</p><button class="btn ghost wide" id="fcard">📋 Karta zvířete${rowsToFill(animRec(k)) ? " ✏️" : ""}</button><div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn" id="fb">🌾 Nakrmit</button></div>`,
      (b) =>
        (((b.querySelector("#fcard").onclick = () => showCard(k)), b.querySelector("#fb")).onclick =
          () => {
            if (c.coins < A_.feed) return A.toast(shortTxt(A_.feed));
            SND.play("sow");
            SND.animal(k);
            c.coins -= A_.feed;
            a.t = CLOCK.now();
            a.stop = 0;
            save();
            closeModal();
            render();
          }),
    );
  if (inf.st === "grow") {
    const Lg = L();
    return openModal(
      `<h2>${cpic(k, A_.e, "hico")} ${esc(k)} · ${esc(A_.cs)}</h2>${cpic(k, A_.e, "mpic")}<p>${A_.p.e} ${esc(A_.p.cs)} bude za <b>${hrsTxt(inf.left)}</b>.</p>
<button class="btn ghost wide" id="acard">📋 Karta zvířete${rowsToFill(animRec(k)) ? " ✏️" : ""}</button><div class="row2"><button class="btn ghost" id="astop">✕ Přestat krmit</button><button class="btn" data-close>OK</button></div>`,
      (b) => {
        b.querySelector("#acard").onclick = () => showCard(k);
        b.querySelector("#astop").onclick = () => animStop(k);
      },
    );
  }
  const P_ = { e: A_.p.e, cs: A_.p.cs, en: A_.p.en, es: A_.p.es, en1: "", es1: "" };
  // Z-177 d3: produkt sám jen s šancí FP_PRODUCT, jinak jiné známé slovo ze světa zvířete (banka FEEDPOOL[k])
  const q =
    Math.random() < FP_PRODUCT
      ? null
      : fpPick(FEEDPOOL[k] || [], new Set([k, A_.p.en, String(A_.p.en).replace(/s$/, "")]));
  const ask = (title, P, done) =>
    q
      ? askWord({
          title,
          top: cpic(q.k, q.e, "mpic"),
          cs: q.cs,
          answers: q.a,
          onOk: () => done(),
        })
      : askProduct(title, P, done);
  ask(`${A_.e} → ${q ? q.e || "🧺" : A_.p.e}`, P_, () => {
    const e = eco();
    const pk = PROD_ID[k],
      pcs = Math.max(1, Math.round(A_.y * upgAnimMult() * starFx("farm"))); // Z-196 ⭐ ±10 %; Z-180 a, Z-181 b: kusy produktu (vejce, mléko, vlna) do skladu; Z-182 větší stodola
    if (A_.food) {
      invAdd(pk, pcs);
      e.food.prod = (e.food.prod || 0) + pcs * INV_P;
    } else {
      const v = slots().shop != null && c.b.shop ? pcs * A_.coin : 0;
      if (v) c.coins += v;
      else invAdd(pk, pcs);
    }
    let fed = "";
    if (!a.stop && c.coins >= A_.feed) {
      c.coins -= A_.feed;
      a.t = CLOCK.now();
      fed = ` · 🌾 znovu nakrmeno −${A_.feed} 🪙`;
    } else {
      a.t = 0;
      if (!a.stop) fed = " · na krmivo nemáš dost mincí";
    }
    save();
    closeModal();
    render();
    A.toast(
      (A_.food
        ? `+${pcs} ${A_.p.e} do skladu`
        : slots().shop != null && c.b.shop
          ? `🧶 prodáno do obchodu: +${pcs * A_.coin} 🪙`
          : `+${pcs} 🧶 do skladu (prodáš, až bude obchod)`) + fed,
    );
  });
}
const farmOri = () => (isPort() ? "port" : "land");
// 13. 12. (Jakub): štítek pole (plodina · čas) – text se zmenší podle délky, aby se vešel do políčka; vzhled v CSS (.flab)
const FLAB = "b";
function flab(nm, sub, ready, spoiled, w, h, fs) {
  const V = window.__flab || FLAB,
    L_ = Math.max(nm.length, sub.length * 0.8),
    f = Math.min(fs * 0.6, (w * 0.8) / (L_ * 0.56)),
    bw = Math.min(w * 0.9, L_ * f * 0.56 + f * 1.8),
    bh = f * 2.6;
  return `<g class="flab fl-${V}${ready ? " rdy" : ""}${spoiled ? " spo" : ""}" transform="translate(0,${h / 2 - bh / 2 - h * 0.06})"><rect class="flb" x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="${V === "a" ? f * 0.3 : f * 0.7}"/>${V === "a" ? `<circle class="fln" cx="${-bw / 2 + f * 0.45}" cy="${-bh / 2 + f * 0.45}" r="${f * 0.12}"/><circle class="fln" cx="${bw / 2 - f * 0.45}" cy="${-bh / 2 + f * 0.45}" r="${f * 0.12}"/>` : ""}<text class="flt" y="${-f * 0.12}" font-size="${f}" text-anchor="middle" font-weight="800">${esc(nm)}</text><text class="flt fls" y="${f * 0.95}" font-size="${f * 0.8}" text-anchor="middle" font-weight="700">${esc(sub)}</text></g>`;
}
const PLANT_OF = {
  apple: "tree",
  banana: "tree",
  tomato: "tall",
  bean: "tall",
  grapes: "tall",
  strawberry: "low",
  potato: "low",
  pineapple: "low",
  corn: "corn",
  carrot: "tops",
  onion: "tops",
  pumpkin: "vine",
  cabbage: "vine",
};
// [poměr šířka / výška, výška vůči listu] z img/plants/<druh>-<1 mladá | 2 vzrostlá>.webp
const PLANT_M = {
  "tree-2": [0.836, 0.429],
  "tall-2": [0.636, 0.522],
  "low-2": [1.278, 0.278],
  "corn-2": [0.531, 0.603],
  "tops-2": [1.1, 0.324],
  "vine-2": [1.787, 0.285],
  "tree-1": [0.756, 0.407],
  "tall-1": [0.797, 0.385],
  "low-1": [1.231, 0.214],
  "corn-1": [0.917, 0.362],
  "tops-1": [1.143, 0.261],
  "vine-1": [1.421, 0.26],
};
function fPlants(id, ready, w, h) {
  const kind = PLANT_OF[id] || "low",
    // 13. 12. (Jakub): strom i během růstu jako strom (menší), mladý stromek vypadal jako keřík
    k = `${kind}-${ready || kind === "tree" ? 2 : 1}`,
    [ar, rh] = PLANT_M[k],
    ph = Math.min(h * 0.95, rh * h * 2.1 * (ready ? 1 : kind === "tree" ? 0.72 : 0.8)),
    pw = Math.min(ph * ar, w * 0.32),
    ph2 = pw / ar,
    base = h * 0.06;
  return [-0.31, 0, 0.31]
    .map(
      (x) =>
        `<image href="img/plants/${k}.webp?v=${VER}" x="${x * w - pw / 2}" y="${base - ph2}" width="${pw}" height="${ph2}" class="fplant"/>`,
    )
    .join("");
}
function farmScene() {
  const P_ = FPOS[farmOri()],
    f = farm2(),
    Lg = L(),
    open = fieldsOpen(),
    fs = Math.round(P_.fh * 0.24);
  const flds = P_.f
    .map(([x, y], i) => {
      if (i >= 8 && open < 8) return ""; // Z-183 d: pole 9 a 10 se ukážou, až je otevřených všech 8
      const fd = f.fields[i],
        inf = i < open ? fieldInfo(fd) : { st: "lock" },
        w = P_.fw,
        h = P_.fh;
      let inner = "";
      if (inf.st === "lock") {
        // Z-183 d: zámek s levelem farmy, pole 9 a 10 s cenovkou (jako traktor)
        const lk = fieldLock(i);
        inner = lk.buy
          ? `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="rgba(110,70,30,.55)" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="10 8"/><g class="flab fl-b rdy ftrp"><rect class="flb" x="${-w * 0.36}" y="${-fs * 0.85}" width="${w * 0.72}" height="${fs * 1.6}" rx="${fs * 0.8}"/><text class="flt" y="${fs * 0.3}" font-size="${fs * 0.85}" text-anchor="middle" font-weight="800">🟫 ${lk.t}</text></g>`
          : `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="rgba(60,60,60,.45)"/><text y="6" font-size="${Math.min(fs, (w * 0.9) / (15 * 0.56))}" text-anchor="middle" fill="#fff" font-weight="700">${lk.t}</text>`;
      } else if (inf.st === "empty")
        inner = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="10 8"/><text y="8" font-size="${fs * 1.1}" text-anchor="middle" fill="#fff" font-weight="800" stroke="rgba(60,30,10,.5)" stroke-width="3" paint-order="stroke">＋ ${Lg === "es" ? "Sembrar" : "Sow"} · zasít</text>`;
      else {
        const ready = inf.st === "ready",
          n = ready ? 5 : 2;
        inner =
          // 13. 12. (Jakub): na poli rostliny podle druhu (strom, vyšší keř, nízký keřík, kukuřice, natě, listy při zemi),
          // mladé při růstu, vzrostlé při sklizni; kartička plodiny jako odznak (zralé: velká uprostřed)
          fPlants(inf.cr.id, ready, w, h) +
          (cardSrc(inf.cr.en)
            ? // 13. 12. (Jakub): odznak plodiny se zlatým lemem a stínem jako štítek pole
              `<g class="fbadge">${cpicS(inf.cr.en, inf.cr.e, w * 0.385, -h * 0.3, h * 0.36)}<rect class="fbrim" x="${w * 0.385 - h * 0.18}" y="${-h * 0.3 - h * 0.18}" width="${h * 0.36}" height="${h * 0.36}" rx="${h * 0.36 * 0.18}"/></g>`
            : `<text x="${w * 0.36}" y="${-h * 0.2}" font-size="${fs * 1.1}" text-anchor="middle">${inf.cr.e}</text>`) +
          flab(
            inf.cr[Lg].split("|")[0],
            ready ? (inf.spoiled ? "½ zkažené!" : "Sklidit!") : `⏳ ${hrsTxt(inf.left)}`,
            ready,
            inf.spoiled,
            w,
            h,
            fs,
          );
      }
      const xb = false
        ? `<g class="fx" data-fx="${i}" transform="translate(${w / 2 - fs * 0.75},${-h / 2 + fs * 0.75})"><circle r="${fs * 1.7}" fill="transparent"/><circle r="${fs * 0.62}" fill="rgba(255,255,255,.95)" stroke="#2a1d14" stroke-width="2"/><text y="${fs * 0.27}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">✕</text></g>`
        : "";
      const rot = false
        ? `<g transform="translate(0,${-h / 2 - fs * 0.55})"><rect x="${-w * 0.5}" y="${-fs * 0.62}" width="${w}" height="${fs * 1.1}" rx="${fs * 0.5}" fill="rgba(224,97,79,.92)"/><text y="${fs * 0.24}" font-size="${fs * 0.72}" text-anchor="middle" font-weight="800" fill="#fff">−${Math.round((1 - inf.mult) * 100)} % stejná plodina · ✕ jiná</text></g>`
        : "";
      return `<g class="tap fld" data-fld="${i}" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/>${inner}${rot}${xb}</g>`;
    })
    .join("");
  const anim = Object.keys(ECO.FARM.ANIM)
    .map((k) => {
      const [x, y] = P_.a[k],
        A_ = ECO.FARM.ANIM[k],
        inf = animInfo(k);
      const nm = { cow: "cow", sheep: "sheep", hen: "hen" }[k],
        lab =
          FARMDONE() < 2
            ? "🔒 2. level farmy" // Z-126 b
            : inf.st === "none"
              ? `＋ ${Lg === "es" ? { cow: "vaca", sheep: "oveja", hen: "gallina" }[k] : nm} · ${A_.cs}`
              : inf.st === "hungry"
                ? `🌾 nakrmit`
                : inf.st === "ready"
                  ? `${A_.p.e} ${Lg === "es" ? A_.p.es.split("|")[0] : A_.p.en.split("|")[0]}!`
                  : hrsTxt(inf.left);
      return `<g class="tap" data-anim="${k}" transform="translate(${x},${y})"><rect x="-70" y="-50" width="140" height="100" fill="transparent"/>${inf.st !== "none" && FARMDONE() >= 2 ? animize(cpicS(k, A_.e, 0, -fs * 0.7, fs * 2.4)) : ""}<g transform="translate(0,34)"><rect x="-62" y="-${fs}" width="124" height="${fs * 1.35}" rx="${fs * 0.6}" fill="${inf.st === "ready" ? "#ffd23f" : "rgba(255,255,255,.92)"}"/><text y="-${fs * 0.1}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">${lab}</text></g>${inf.st !== "none" && FARMDONE() >= 2 && rowsToFill(animRec(k)) ? `<g class="pulseb" transform="translate(-52,-30)"><circle r="${fs * 0.75}" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="${fs * 0.28}" font-size="${fs * 0.8}" text-anchor="middle">✏️</text></g>` : ""}${false ? `<g class="fx" data-ax="${k}" transform="translate(56,-38)"><circle r="${fs * 1.7}" fill="transparent"/><circle r="${fs * 0.62}" fill="rgba(255,255,255,.95)" stroke="#2a1d14" stroke-width="2"/><text y="${fs * 0.27}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14">✕</text></g>` : ""}</g>`;
    })
    .join("");
  return `<div class="farmscene"><svg viewBox="0 0 ${P_.w} ${P_.h}" class="fsvg" preserveAspectRatio="xMidYMid slice"><image href="${P_.img}?v=11300200" width="${P_.w}" height="${P_.h}"/>${flds}${anim}${tractorSVG(fs)}</svg></div>`;
}
function farmArt() {
  return `<g><ellipse cx="0" cy="16" rx="40" ry="10" fill="rgba(40,60,20,.25)"/>${[-30, -18, -6].map((x, k) => `<path d="M${x} 14 l22 -14" stroke="#7a5530" stroke-width="5" stroke-linecap="round"/><path d="M${x} 14 l22 -14" stroke="#9b6b3c" stroke-width="2.5"/>${[0, 1, 2].map((j) => `<circle cx="${x + 4 + j * 7}" cy="${11 - j * 4.6}" r="2.6" fill="${["#4caf50", "#e0614f", "#ff9f0a"][k]}"/>`).join("")}`).join("")}<g transform="translate(14,-18)"><path d="M0 22 V2 L14 -10 L28 2 V22Z" fill="#c0392b" stroke="#7a1f14" stroke-width="1.5"/><path d="M-3 4 L14 -12 L31 4" stroke="#f4efe6" stroke-width="3" fill="none"/><rect x="8" y="8" width="12" height="14" fill="#f4efe6"/><path d="M8 8 l12 14 M20 8 l-12 14" stroke="#c0392b" stroke-width="1.5"/></g></g>`;
}
function renderFarm() {
  const c = C(),
    Lg = L(),
    i = tCur("farm"),
    T = TOPIC.farm[i];
  body().innerHTML = `${bhead("farm", Lg === "es" ? "La granja" : "The farm", "Farma")}${bfBar("farm")}${farmScene().replace('<div class="farmscene">', `<div class="farmscene bscene ${farmOri()}" style="--ar:${FPOS[farmOri()].w / FPOS[farmOri()].h}">` + upgBar("farm") + slab("farm", "farm", `Pole ${fieldsOpen()}/${fieldsOpen() >= 8 ? 10 : 8}${farm2().wool ? ` · 🧶 ${farm2().wool}` : ""}`))}${learnFS("farm", Lg === "es" ? "La granja" : "The farm")}`;
  document.body.classList.toggle("lfs", LFS === "farm");
  body()
    .querySelectorAll("[data-fld]")
    .forEach(
      (g) =>
        (g.onclick = (e) => {
          if (e.target.closest("[data-fx]")) return fieldChange(+g.dataset.fld);
          fieldTap(+g.dataset.fld);
        }),
    );
  body()
    .querySelectorAll("[data-anim]")
    .forEach(
      (g) =>
        (g.onclick = (e) => {
          if (e.target.closest("[data-ax]")) return animStop(g.dataset.anim);
          animTap(g.dataset.anim);
        }),
    );
  const locked = lockCard("farm"); // Z-155 zamčený level: zešedlá scéna s důvodem
  topicGame($("#game"), {
    locked,
    gb: "farm",
    key: tKey("farm", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 400, 300],
    targets: withLabel(T.targets),
    svg: () => zooSVG(i, "farm"),
    onDone: () => {
      topicDone(
        "farm",
        i,
        `${ui("level")} ${i + 1} ✓`,
        bi(
          i === 0
            ? {
                en: "New crops for your field!",
                es: "¡Nuevos cultivos para tu campo!",
                cs: "Nové plodiny na pole!",
              }
            : i < 7 // Z-183 d: po L2–L7 jedno nové pole
              ? {
                  en: "One more field!",
                  es: "¡Un campo más!",
                  cs: "Nové pole na farmě!",
                }
              : {
                  en: "Well done, farmer!",
                  es: "¡Muy bien, granjero!",
                  cs: "Výborně, farmáři!",
                },
        ),
        `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="62" font-size="60" text-anchor="middle">🚜</text></svg>`,
      );
    },
  });
}

// 13. 12. (Jakub): traktor = velký cíl na farmě – stojí vedle slepic s velkou cenovkou, ať je pořád na očích.
// Po koupi (farm2().tractor = 1) zrychlí pěstování i produkci zvířat o 50 % (efekt počítá Z-181 h).
const TRACTOR_PRICE = upgPrice("tractor"); // Z-182 tabulka content/economy.js
const TRP = { land: [1228, 268, 120], port: [665, 285, 110] };
function tractorSVG(fs) {
  if (FARMDONE() < 1) return "";
  const [x, y, w] = TRP[farmOri()],
    own = farm2().tractor,
    tw = w * 1.7,
    th = fs * 1.5;
  return `<g class="tap ftr" data-tractor="1" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-w}" width="${w}" height="${w + th}" fill="transparent"/><image href="img/map/tractor-farm.webp?v=${VER}" x="${-w / 2}" y="${-w}" width="${w}" height="${w}" class="fplant"/><g class="flab ${own ? "fl-b" : "fl-b rdy ftrp"}" transform="translate(0,${th * 0.45})"><rect class="flb" x="${-tw / 2}" y="${-th / 2}" width="${tw}" height="${th}" rx="${th / 2}"/><text class="flt" y="${fs * 0.26}" font-size="${fs * 0.72}" text-anchor="middle" font-weight="800">${own ? "🚜 +50 %" : `${TRACTOR_PRICE} 🪙 · +50 %`}</text></g></g>`;
}
function tractorModal() {
  const c = C(),
    own = farm2().tractor,
    miss = Math.max(0, TRACTOR_PRICE - Math.floor(c.coins));
  openModal(
    `<h2>🚜 Traktor</h2><img src="img/map/tractor-farm.webp?v=${VER}" alt="" style="display:block;width:150px;margin:0 auto 8px"><p class="pokyn">${own ? "Traktor už máš – pěstování i zvířata na farmě jsou o <b>50 % rychlejší</b>." : `Zrychlí pěstování i produkci zvířat na farmě o <b>50 %</b>. Cena <b>${TRACTOR_PRICE} 🪙</b>.`}</p>${own ? "" : `<p class="pokyn">${miss ? `Máš ${Math.floor(c.coins)} 🪙 – chybí ještě <b>${miss} 🪙</b>. Učením a úkoly vyděláš víc.` : "Máš dost mincí!"}</p>`}<div class="row2"><button class="btn ghost" data-close>Zavřít</button>${own ? "" : `<button class="btn ${miss ? "ghost off" : "gold"}" id="trbuy"${miss ? " disabled" : ""}>${miss ? `Chybí ${miss} 🪙` : "Koupit"}</button>`}</div>`,
    (b) => {
      const k = b.querySelector("#trbuy");
      if (k)
        k.onclick = () => {
          if (C().coins < TRACTOR_PRICE) return;
          C().coins -= TRACTOR_PRICE;
          farm2().tractor = 1;
          save();
          closeModal();
          SND.play("level");
          render();
          A.toast("🚜 Traktor je tvůj! Farma pracuje o 50 % rychleji.");
        };
    },
  );
}
document.addEventListener("click", (e) => {
  if (e.target.closest && e.target.closest("[data-tractor]")) tractorModal();
});
