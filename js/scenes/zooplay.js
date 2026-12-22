// Zoo jako scéna: výběhy, nákup zvířete, karta zvířete, doplnění řádku, obrazovka zoo.

function zooScene() {
  const P_ = ZPOS[farmOri()],
    Lg = L(),
    fs = Math.round(P_.eh * 0.15);
  const g = P_.e
    .map(([x, y], i) => {
      const w = P_.ew,
        h = P_.eh,
        an = ZA.filter((a) => a.encl === i),
        own = an.filter((a) => zoo2().own[a.id] && zArrived(a.id)); // Z-132 objednané přijede zítra
      let inner = "";
      if (!enclOpen(i)) {
        // Z-206 c: nejbližší zamčený výběh (na začátku les) ukáže zvířata s cenami – ať je jasné, na co šetřit
        const nx =
            ECO.ZOO.ENCL_NEED[i] === Math.min(...ECO.ZOO.ENCL_NEED.filter((_, j) => !enclOpen(j))),
          srt = an.slice().sort((x, y) => ECO.ZOO.SIZE[x.sz].price - ECO.ZOO.SIZE[y.sz].price),
          sw = (w * 0.9) / Math.max(1, srt.length),
          im = Math.min(fs * 1.5, sw * 0.48),
          // obrázek zvířete (karta, ne emoji) + cena vedle
          pr = srt
            .map((a, j) => {
              const x0 = -w * 0.45 + sw * j + sw * 0.04,
                src = cardSrc(a.en1),
                pic = src
                  ? `<image href="${src}" x="${x0}" y="${fs * 1.05 - im * 0.78}" width="${im}" height="${im}"/>`
                  : "";
              return `${pic}<text x="${x0 + (src ? im + fs * 0.12 : 0)}" y="${fs * 1.05}" font-size="${fs * 0.8}" fill="white" font-weight="800">${ECO.ZOO.SIZE[a.sz].price}</text>`;
            })
            .join("");
        inner = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="rgba(60,60,60,.45)"/><text y="${nx ? -fs * 0.35 : 6}" font-size="${fs}" text-anchor="middle" fill="#fff" font-weight="800">🔒 ${ECO.ZOO.ENCL_NEED[i]}. level zoo</text>${nx ? pr : ""}`;
      } else {
        const pen = own.some((a) => rowsToFill(a)),
          board = own.some(cardDone);
        inner =
          own
            .map((a, k) => {
              const s = fs * (a.sz === "L" ? 2.3 : a.sz === "M" ? 1.8 : 1.4) * 1.7;
              return cpicS(
                a.en1,
                a.e,
                ((k - (own.length - 1) / 2) * w) / (own.length + 0.6),
                -h * 0.05 - s * 0.35,
                s,
              );
            })
            .join("") +
          `<g transform="translate(0,${h / 2 - fs * 0.6})"><rect x="${-w * 0.44}" y="-${fs * 1.05}" width="${w * 0.88}" height="${fs * 1.4}" rx="${fs * 0.6}" fill="${pen ? "#ffd23f" : "rgba(255,255,255,.92)"}"/><text y="-${fs * 0.08}" font-size="${fs * 0.8}" text-anchor="middle" font-weight="800" fill="#2a1d14"${own.length ? "" : fitTL(`＋ ${Lg === "es" ? "Comprar" : "Buy an animal"} · kup zvíře`, fs * 0.8, w * 0.84)}>${own.length ? `${own.length}/${an.length} ${pen ? "· ✏️ nový řádek" : ""}` : `＋ ${Lg === "es" ? "Comprar" : "Buy an animal"} · kup zvíře`}</text></g>${board ? `<text x="${w / 2 - fs}" y="${-h / 2 + fs * 1.2}" font-size="${fs * 1.2}">📋</text>` : ""}${pen ? `<g class="pulseb" transform="translate(${-w / 2 + fs * 1.2},${-h / 2 + fs * 1.3})"><circle r="${fs * 0.95}" fill="#ffd23f" stroke="#fff" stroke-width="3"/><text y="${fs * 0.38}" font-size="${fs * 1.05}" text-anchor="middle">✏️</text></g>` : ""}`;
      }
      return `<g class="tap" data-encl="${i}" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/>${inner}</g>`;
    })
    .join("");
  return `<div class="farmscene"><svg viewBox="0 0 ${P_.w} ${P_.h}" class="fsvg" preserveAspectRatio="xMidYMid slice"><image href="${P_.img}?v=11300800" width="${P_.w}" height="${P_.h}"/>${g}</svg></div>`;
}
function enclTap(i) {
  const Lg = L(),
    c = C();
  {
    const own = owned().filter((a) => a.encl === i);
    if (own.length && enclOpen(i)) {
      SND.animal(pick(own).id);
      wiggle(document.querySelector(`[data-encl="${i}"]`));
    }
  }
  if (!enclOpen(i))
    return A.toast(`🔒 Výběh ${ENCL[i].cs} se otevře s ${ECO.ZOO.ENCL_NEED[i]}. levelem zoo.`);
  const an = ZA.filter((a) => a.encl === i);
  openModal(
    `<h2>${cpic(an[0].en1, an[0].e, "hico")} ${esc(ENCL[i][Lg] || ENCL[i].en)} <small>${esc(ENCL[i].cs)}</small></h2>${haveCoins()}${an
      .map((a) => {
        const o = zoo2().own[a.id],
          S = ECO.ZOO.SIZE[a.sz],
          tf = o ? rowsToFill(a) : 0;
        return `<div class="ccard ordc">${animize(cpic(a.en1, a.e, "oimg"))}<div><b>${o || knownAnimal(a) ? esc(a[Lg + "1"]) : "?"}</b><span>${esc(a.cs)} · ${{ S: "malé", M: "střední", L: "velké" }[a.sz]}</span><small>${o ? `👥 +${S.vis}/h · jí ${S.food} porce za 4 h${cardDone(a) ? " · 📋 karta hotová (+10 %)" : ""}` : `cena ${S.price} 🪙 · návštěvníci +${S.vis}/h · jí ${S.food} porce za 4 h`}</small></div>${o ? `<button class="btn sm${tf ? "" : " ghost"}" data-card="${a.id}">${tf ? "✏️ Karta" : "📋 Karta"}</button>` : `<button class="btn sm" data-buy="${a.id}">${a.sz === "S" && (zoo2().free || 0) > 0 ? "🎁 Zdarma" : `Koupit ${S.price} 🪙`}</button>`}</div>`;
      })
      .join("")}<button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) => {
      b.querySelectorAll("[data-buy]").forEach((x) => (x.onclick = () => buyAnimal(x.dataset.buy)));
      b.querySelectorAll("[data-card]").forEach(
        (x) => (x.onclick = () => showCard(x.dataset.card)),
      );
    },
  );
}
function buyAnimal(id) {
  const c = C(),
    a = ZA.find((x) => x.id === id),
    S = ECO.ZOO.SIZE[a.sz],
    Lg = L(),
    z = zoo2(),
    free = a.sz === "S" && (z.free || 0) > 0,
    price = free ? 0 : S.price;
  if (c.coins < price) return A.toast(`${S.price} 🪙 · ${shortTxt(price)}`); // Z-175 g
  const r = cardRows(a)[0];
  const ask = () =>
    askWord({
      title: `${cpic(a.en1, a.e, "hico")} ${Lg === "es" ? "Comprar" : "Buy"}`,
      top: `<p class="pokyn">Napiš název zvířete ${Lg === "es" ? "španělsky" : "anglicky"}.</p>`,
      cs: a.cs,
      answers: [a[Lg + "1"], a[Lg]],
      onOk: () => {
        SND.animal(a.id);
        c.coins -= price;
        if (free) z.free--;
        z.own[id] = 1;
        z.seen[id] = 1;
        (z.bought || (z.bought = {}))[id] = CLOCK.now();
        save();
        closeModal();
        render();
        party(
          bi({ en: "NEW ANIMAL", es: "NUEVO ANIMAL", cs: "NOVÉ ZVÍŘE" }),
          cardSrc(a.en1)
            ? `<img src="${cardSrc(a.en1)}" alt="" style="width:clamp(90px,26vw,130px);height:clamp(90px,26vw,130px);border-radius:20px;object-fit:cover;background:#FFF8EC">`
            : a.e,
          `${a[Lg + "1"]} · ${a.cs} – je na cestě, přijede zítra ráno 🚚`, // Z-132
          A.CRIT[2],
          2200,
        ).then?.(() => {});
      },
    });
  if (z.seen[id]) return ask();
  openModal(
    `<h2>✨ ${bi({ en: "New animal", es: "Animal nuevo", cs: "Nové zvíře" })}</h2><div class="wcard">${animize(cpic(a.en1, a.e, "we"))}<div><b>${esc(a[Lg + "1"])}</b> · <b>${esc(a[Lg])}</b><small>${esc(a.cs)} (jedno · víc)</small><i>${esc(r[Lg])} – ${esc(r.cs)}</i></div></div><button class="btn wide" id="nb">Dál – napiš ho</button>`,
    (b) =>
      (b.querySelector("#nb").onclick = () => {
        z.seen[id] = 1;
        save();
        ask();
      }),
  );
}
// Z-47 karta: velký obrázek, název, popis = doplněné věty v jednom odstavci, zamčené řádky se neukazují
function showCard(id) {
  const a = animRec(id),
    Lg = L(),
    rows = cardRows(a),
    f = cardStore(a)[id] || (cardStore(a)[id] = []),
    n = rowsOpen();
  const done = rows.map((r, i) => (i < n && f[i] ? r : null)).filter(Boolean),
    next = rows.findIndex((r, i) => i < n && !f[i]),
    tag = n >= 6 && f[5] ? rows[5].tag : null,
    nm = animName(a), // Z-197 a jméno nahoře na kartě
    nr = nameRow(a);
  if (nr) done.unshift(nr);
  openModal(
    `<div class="zcard2">${nm ? `<p class="zpet">${a.e} <b>${esc(nm)}</b> <button class="btn sm ghost" type="button" data-rn aria-label="Změnit jméno">✏️</button></p>` : `<p class="zpet"><button class="btn sm ghost" type="button" data-rn>🐾 Pojmenovat</button></p>`}${animize(cpic(a.en1, a.e, "zbig"))}<div class="zname"><b>${esc(a[Lg + "1"])}</b><small>${esc(a.cs)}${tag ? ` · <span class="ztag">${esc(tag[Lg])} · ${esc(tag.cs)}</span>` : ""}</small>${cardDone(a) ? `<span class="zbd">📋</span>` : ""}</div>
 ${done.length ? `<p class="zdesc">${done.map((r) => esc(r[Lg])).join(" ")}</p><p class="zdesc cs">${done.map((r) => esc(r.cs)).join(" ")}</p>` : `<p class="pokyn">Karta je zatím prázdná – doplň první větu.</p>`}
 ${next >= 0 ? `<button class="btn wide gbtn" data-fill="${next}">${uic("edit")} Doplnit novou větu</button>` : cardDone(a) ? `<p class="pokyn">📋 Karta je hotová${a.farm ? "" : " – +10 % návštěvníků tohoto zvířete"}.</p>` : `<p class="small">Další věta přibude po další kapitole v hlavní budově.</p>`}
 <p class="zprog">${esc(cardProg(a))}</p>
 <button class="btn ghost wide" data-close>Zavřít</button></div>`,
    (b) => {
      const rn = b.querySelector("[data-rn]");
      if (rn) rn.onclick = () => namePrompt(a, () => showCard(id), true);
      b.querySelectorAll("[data-fill]").forEach(
        (x) => (x.onclick = () => fillRow(id, +x.dataset.fill)),
      );
      const im = b.querySelector(".zbig");
      if (im)
        im.onclick = () => {
          SND.animal(a.id);
          im.classList.remove("wig");
          void im.offsetWidth;
          im.classList.add("wig");
        };
    },
  );
}
function fillRow(id, i) {
  const a = animRec(id),
    Lg = L(),
    r = cardRows(a)[i],
    store = cardStore(a),
    ans = [r.b[Lg]];
  const done = () => {
    (store[id] || (store[id] = []))[i] = 1;
    earn(2, a.farm ? "farm" : "zoo");
    dailyMark("card");
    if (cardDone(a)) {
      A.toast(`📋 Karta ${a.en1} je hotová${a.farm ? "!" : ": +10 % návštěvníků!"}`);
    }
    save();
    showCard(id);
    render();
  };
  const firstRow = !(store[id] || []).some(Boolean);
  if (firstRow) {
    const pool = [...new Set([...ZA, ...FA].map((x) => cardRows(x)[i].b[Lg]))].filter(
        (w) => w !== ans[0],
      ),
      opts = shuffle([ans[0], ...shuffle(pool).slice(0, 2)]);
    return openModal(
      `<h2>${cpic(a.en1, a.e, "hico")} ${uic("edit")} Doplň chybějící slovo</h2><p class="zq"><b>${blankIn(r[Lg], ans[0])}</b></p><p class="qtext">${markIn(r.cs, r.b.cs)}</p><div class="sowlist">${opts.map((o) => `<button class="sowb" data-o="${esc(o)}"><b>${esc(o)}</b></button>`).join("")}</div>`,
      (b) => {
        let miss = false;
        b.querySelectorAll("[data-o]").forEach(
          (x) =>
            (x.onclick = () => {
              if (x.dataset.o === ans[0]) {
                A.say && A.say(r[Lg]);
                SR.res(r.b.cs, ans, !miss);
                done();
              } else {
                miss = true;
                x.classList.add("bad");
                A.toast("Zkus to znovu");
              }
            }),
        );
      },
    );
  }
  askWord({
    title: `${cpic(a.en1, a.e, "hico")} ${uic("edit")} Doplň chybějící slovo`,
    top: `<p class="zq"><b>${blankIn(r[Lg], ans[0])}</b></p><p class="qtext">${markIn(r.cs, r.b.cs)}</p>`,
    cs: r.b.cs,
    answers: ans,
    onOk: done,
  });
}
function renderZoo() {
  const c = C(),
    Lg = L(),
    i = tCur("zoo"),
    T = TOPIC.zoo[i];
  const fo = [0, 1, 2, 3, 4, 5, 6, 7].filter(enclOpen),
    fa =
      fo.length && !owned().length && !onWay().length
        ? ZA.find((x) => x.encl === fo[0] && x.sz === "S") || ZA.find((x) => x.encl === fo[0])
        : null;
  // 8. 12. (Jakub): koupené zvíře je na cestě – výrazné zlaté oznámení s obrázkem (u některých animace), ať se dítě těší
  const ow = onWay(),
    owH = ow.length
      ? `<div class="onway"><span class="owpic">${animize(cpic(ow[0].en1, ow[0].e, "e"))}</span><div><b>🚚 ${ow.length > 1 ? `Na cestě jsou ${ow.map((a) => esc(a.cs)).join(", ")}!` : `${esc(ow[0].cs[0].toUpperCase() + ow[0].cs.slice(1))} (${esc(ow[0][Lg + "1"])}) je na cestě!`}</b><span>Přijede zítra ráno – už se těš! 🎉</span></div></div>`
      : "";
  body().innerHTML = `${bhead("zoo", "Zoo", "")}${bfBar("zoo")}${owH}${fa ? `<div class="buildhint">${cpic(fa.en1, fa.e, "e")}<div><b>Kup první zvíře – ${esc(fa.cs)} (${esc(fa[L() + "1"])}) za ${ECO.ZOO.SIZE[fa.sz].price} 🪙</b>Klepni na výběh ${esc(ENCL[fa.encl].cs)}. Zvířata přivádějí návštěvníky a ti platí vstupné.</div></div>` : ""}${zooScene().replace('<div class="farmscene">', `<div class="farmscene bscene ${farmOri()}" style="--ar:${ZPOS[farmOri()].w / ZPOS[farmOri()].h}">` + slab("zoo", "zoo", zooHungry() ? "⚠️ zvířata mají hlad" : `🐾 ${owned().length} · ${Math.floor(zooVisitorsH())} návštěvníků/h`))}${learnFS("zoo", "Zoo")}`;
  document.body.classList.toggle("lfs", LFS === "zoo");
  body()
    .querySelectorAll("[data-encl]")
    .forEach((g) => (g.onclick = () => enclTap(+g.dataset.encl)));
  const locked = lockCard("zoo"); // Z-155 zamčený level: zešedlá scéna s důvodem
  topicGame($("#game"), {
    locked,
    gb: "zoo",
    key: tKey("zoo", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 400, 300],
    targets: withLabel(T.targets),
    svg: () => zooSVG(i),
    onDone: () =>
      topicDone(
        "zoo",
        i,
        `${ui("level")} ${i + 1} ✓`,
        bi({
          en: "A new enclosure may be open!",
          es: "¡Quizá se abre un nuevo recinto!",
          cs: "Možná se otevřel nový výběh!",
        }),
        `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="55" font-size="70" text-anchor="middle" dominant-baseline="central">${T.targets[0].emo}</text></svg>`,
      ),
  });
}

// Z-205 f: nápis ve výběhu se na úzkém telefonu stáhne na šířku štítku (jinak přetekl)
function fitTL(txt, size, max) {
  return txt.length * size * 0.56 > max
    ? ` textLength="${max.toFixed(1)}" lengthAdjust="spacingAndGlyphs"`
    : "";
}
