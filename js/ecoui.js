// Ekonomika na obrazovce: přelet mincí, panel příjmu, opakování slov za ⭐, uvítání po návratu, doprava.

// Z-75 mince přeletí z bubliny do počítadla vpravo nahoře, počítadlo naskakuje, cinká
function coinFly(from, old, sum, done) {
  const to = document.getElementById("hudcoin"),
    cn = document.getElementById("hudcn");
  if (
    !from ||
    !to ||
    !from.getBoundingClientRect ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    SND.play("coin");
    A.toast(`+${sum} 🪙`);
    return done();
  }
  const a = from.getBoundingClientRect(),
    b = to.getBoundingClientRect(),
    n = Math.min(10, Math.max(3, Math.ceil(sum / 5)));
  from.style.visibility = "hidden";
  for (let i = 0; i < n; i++) {
    const d = document.createElement("img");
    d.src = `img/ui/coin.webp?v=${UIV}`;
    d.className = "cfly";
    d.style.left = a.left + a.width / 2 - 12 + "px";
    d.style.top = a.top + a.height / 2 - 12 + "px";
    document.body.appendChild(d);
    const dx = b.left + 18 - (a.left + a.width / 2),
      dy = b.top + b.height / 2 - (a.top + a.height / 2),
      k = d.animate(
        [
          { transform: "translate(0,0) scale(1)" },
          {
            transform: `translate(${dx * 0.4 + ((i % 3) - 1) * 30}px,${dy * 0.4 - 40}px) scale(1.2)`,
            offset: 0.4,
          },
          { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 0.9 },
        ],
        { duration: 650, delay: i * 70, easing: "ease-in" },
      );
    k.onfinish = () => {
      d.remove();
      SND.play("coin", 0.5);
      to.classList.remove("bump");
      void to.offsetWidth;
      to.classList.add("bump");
    };
  }
  const T0 = performance.now(),
    dur = 650 + n * 70;
  const tick = (t) => {
    const f = Math.min(1, (t - T0 - 350) / (dur - 350));
    if (cn) cn.textContent = old + Math.max(0, Math.round(sum * f));
    if (f < 1) requestAnimationFrame(tick);
    else setTimeout(done, 150);
  };
  requestAnimationFrame(tick);
}
const starTxt = (n) => "★".repeat(n) + "☆".repeat(5 - n);
function ecoPanel() {
  const e = ecoTick(),
    Lg = L(),
    P = population(),
    m = foodMult(),
    tr = ECO.TRANS[e.tr || 0];
  const rows = ecoBuilt()
    .map((id) => {
      const pl = PLOTS.find((p) => p.id === id);
      return `<tr><td>${PIC[id]} ${esc(pl[Lg])}${ECO.SPEND_UP && bLevel(id) > 1 ? ` <small>úr. ${bLevel(id)}</small>` : ""}</td><td>+${Math.floor(rateH(id, m))}/h</td><td class="st">${id === "zoo" ? starTxt(stars(id)) : "–"}</td><td>${id === "zoo" ? `−${Math.round(owned().length * ECO.ZOO.CARE * ECO.PASSIVE)}/den` : `−${Math.floor(ECO.BASE[id] * 24 * ECO.MAINT * ECO.PASSIVE)}/den`}</td><td>${ECO.STAFF[id] || 0}</td></tr>${id === "zoo" ? `<tr class="sub"><td colspan="5">🐾 ${owned().length} zvířat · 👥 ${Math.floor(zooVisitorsH())} návštěvníků/h · ${zooHungry() ? "🍖 ráno nakrmit (opakování slov)" : "nakrmeno"}</td></tr>` : ""}`;
    })
    .join("");
  const fs = farmState(),
    f2 = farm2(),
    prodD = fs.built
      ? Math.round(
          f2.fields.slice(0, fieldsOpen()).reduce((a, x) => {
            const i = fieldInfo(x);
            return a + (i.cr ? (i.y * INV_P * 24) / cropT(i.cr).h : 0); // Z-181 porce za den
          }, 0) +
            Object.keys(ECO.FARM.ANIM).reduce((a, k) => {
              const A_ = ECO.FARM.ANIM[k];
              return (
                a + (f2.anim[k] && f2.anim[k].own && A_.food ? (A_.y * INV_P * 24) / animH(k) : 0)
              );
            }, 0),
        )
      : 0,
    needD = P * ECO.PORTION_DAY;
  openModal(
    `<h2>🪙 Příjem města: +${Math.floor(incomeH())}/h</h2>
 <table class="ecot"><tr><th>Budova</th><th>Příjem</th><th>⭐</th><th>Údržba</th><th>👥</th></tr>${rows || `<tr><td colspan="5">Zatím žádná budova nevydělává. Postav zoo nebo obchod.</td></tr>`}
 <tr><td>🏠 Dům</td><td>–</td><td></td><td></td><td>${ECO.HOME}</td></tr>${fs.built ? `<tr><td>🚜 Farma</td><td>jídlo</td><td class="st">${starTxt(stars("farm"))}</td><td>semínka, krmivo</td><td>${ECO.STAFF.farm}</td></tr>` : ""}<tr><td><b>👥 Obyvatel</b></td><td></td><td></td><td></td><td><b>${P}</b></td></tr></table>
 <div class="ecof"><b>🥕 Jídlo (porce)</b> · potřeba ${Math.round(needD / 6)} za 4 h / ${needD} za den (lidé) · farma teď dá až ${Math.round(prodD / 6)} za 4 h / ${prodD} za den · na skladě ${Math.floor(e.food.stock)}${fs.built ? ` · doručeno ${Math.round(e.food.del || 0)}/den` : " · do postavení farmy mají všichni dost"}<br>
 <b>🛒 Doprava</b> ${tr.e} ${tr.cs} – uveze ${tr.cap} porcí/den${
   ECO.TRANS[(e.tr || 0) + 1]
     ? (() => {
         const n = ECO.TRANS[(e.tr || 0) + 1];
         return n.need()
           ? ` · <button class="btn sm" id="trbuy">${n.e} ${n.cs} (${n.cap} porcí/den) za ${n.price} 🪙</button>`
           : ` · další: ${n.e} ${n.cs} – ${n.why}`;
       })()
     : ""
 }<br>
 <b>Jídlo pro příjem</b> ${Math.floor(m * 100 + 1e-9)} % ${m < 1 ? (fs.built ? (e.food.stock < 1 ? "– dojde jídlo, sklízej farmu" : "– brzdí doprava") : "– postav farmu (otevře se po kapitole 3)") : "– všichni mají dost"}</div>
 <p class="small">Mince se ve skladu budov hromadí nejvýš 24 hodin. Hvězdičky ⭐ mají jen farma a zoo: každý den s péčí (ranní krmení, včasná sklizeň) +1 ⭐, den bez péče −1 ⭐; 3 ⭐ = 100 % produkce, každá ⭐ ±10 %.</p>
 <button class="btn ghost wide" id="spend" style="margin-bottom:8px">🧑‍💼 Správce na dovolenou (když nebudeš hrát)</button><div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn" id="ecoall">🪙 Vybrat vše</button></div>`,
    (b) => {
      b.querySelector("#ecoall").onclick = () => {
        closeModal();
        collect("all");
      };
      b.querySelector("#spend").onclick = spendPanel;
      const t = b.querySelector("#trbuy");
      if (t) t.onclick = buyTransport;
    },
    "bottom",
  );
}
function ecoBar(id) {
  if (id === "farm" && slots().farm != null)
    return `<div class="ecobar"><span class="st" title="Péče o farmu: krm ráno a sklízej včas">${starTxt(stars("farm"))}</span><span>👥 ${population()} obyvatel · potřeba ${population()} porcí za 4 h</span><button class="btn sm ghost" data-act="review-farm">🍖 Nakrmit zvířata ${bfDone("farm") ? "(dnes hotovo)" : ""}</button></div>`;
  if ((!ECO.BASE[id] && id !== "market") || slots()[id] == null) return "";
  const e = ecoTick(),
    v = Math.floor(e.bank[id] || 0);
  return `<div class="ecobar">${id === "zoo" ? `<span class="st" title="Péče o zoo: ráno nakrmit">${starTxt(stars(id))}</span>` : ""}${ECO.BASE[id] ? `<span>🪙 +${Math.floor(rateH(id, foodMult()))}/h</span>` : `<span>🪙 jen ze zakázek</span>`}${v ? `<button class="btn sm" data-act="collect-${id}">Vybrat ${v} 🪙</button>` : ""}<button class="btn sm ghost" data-act="review-${id}">${id === "zoo" ? "🍖 Nakrmit zvířata" : "🔁 Opakovat slova"} ${(id === "zoo" ? bfDone(id) : (eco().revDay || {})[id] === CLOCK.dayStr()) ? "(dnes už bez odměny)" : ""}</button>${orderPool(id).length ? `<button class="btn sm ghost" data-act="orders-${id}"><i class="odot"></i> Zakázky (${ordersFor(id).length})</button>` : ""}</div>`;
}
// opakovací lekce budovy: 5 slov z hotových levelů
function reviewWords(id) {
  const Lg = L();
  if (id === "shop")
    return SHOPB.filter((_, i) => shopLv() > i)
      .flatMap((l) => (l.w || []).filter((x) => x.t !== "s"))
      .map((x) => ({ cs: x.cs, a: x[Lg] }));
  const k = id;
  if (!TOPIC[k]) return [];
  if (k === "zoo") {
    const z = zoo2();
    const own_ = owned().flatMap((a) => {
      const rs = cardRows(a),
        f = z.cards[a.id] || [];
      return [
        { cs: a.cs, a: [a[Lg + "1"], a[Lg]] },
        ...rs.filter((_, i) => f[i] && i > 0).map((r) => ({ cs: r.b.cs, a: [r.b[Lg]] })),
      ];
    });
    return [
      ...TOPIC.zoo
        .filter((T, i) => tDone("zoo", i) && T.targets)
        .flatMap((T) => T.targets)
        .map((t) => ({ cs: t.cs, a: String(t[Lg]).split("|") })),
      ...own_,
    ];
  }
  if (k === "farm") {
    const f = farm2();
    const extra = CROPS.filter((x) => f.seen[x.id]).map((x) => ({
      cs: x.cs,
      a: [...x[Lg].split("|"), ...x[Lg + "1"].split("|")],
    }));
    return [
      ...TOPIC.farm
        .filter((T, i) => tDone("farm", i))
        .flatMap((T) => T.targets)
        .map((t) => ({ cs: t.cs, a: String(t[Lg]).split("|") })),
      ...extra,
    ];
  }
  return TOPIC[k]
    .filter((T, i) => tDone(k, i) && T.targets)
    .flatMap((T) => {
      let t = T.targets;
      if (typeof t === "function")
        t = t(k === "pet" ? (C().pet ? C().pet.kind : "dog") : (P() && P().g) || "m");
      return t;
    })
    .map((t) => ({ cs: t.cs, a: String(t[Lg]).split("|") }));
}
function review(id) {
  if (id === "zoo" || id === "farm") return bFeed(id); // Z-174 f 🍖 Nakrmit zvířata
  let ws = reviewWords(id);
  if (ws.length < 3) return A.toast("Nejdřív dokonči aspoň jeden level této budovy.");
  ws = pickWords(5, ws);
  let i = 0,
    ok = 0;
  const next = () => {
    if (i >= ws.length) {
      const e = eco(),
        day = CLOCK.dayStr(),
        rd = e.revDay || (e.revDay = {});
      let extra = "";
      if (e.welcome) e.welcome = 0;
      if (rd[id] === day) {
        save();
        closeModal();
        render();
        return A.toast(
          `🔁 Hotovo ${ok}/${ws.length}. Dnes už odměna byla – opakovat ale můžeš dál.${extra}`,
        );
      }
      rd[id] = day;
      earnL(3, id); // Z-196: ⭐ jen za péči o farmu a zoo
      save();
      closeModal();
      render();
      return A.toast(`🔁 Hotovo ${ok}/${ws.length} · +3 🪙${WAIT}.${extra}`);
    }
    const w = ws[i];
    askWord({
      title: `🔁 ${i + 1}/${ws.length}`,
      cs: w.cs,
      answers: Array.isArray(w.a) ? w.a : [w.a],
      onOk: () => {
        ok++;
        i++;
        next();
      },
    });
  };
  next();
}
function welcomeBack() {
  const e = eco();
  // Z-172 a: po pauze žádné „Vítej zpět“ – návrat má být jako běžné ráno (ranní okno), bez zmínek o pauze.
  // Mince nasbírané ve skladech dál čekají u budov na mapě.
  if (e.welcome && !e.wbShown) {
    e.wbShown = 1;
    save();
  }
}
// doprava: nákup dalšího stupně = napsat jeho slovíčko + zaplatit
function buyTransport() {
  const c = C(),
    e = eco(),
    n = ECO.TRANS[(e.tr || 0) + 1],
    Lg = L();
  if (!n || !n.need()) return;
  if (c.coins < n.price) return A.toast(`${n.price} 🪙 · ${shortTxt(n.price)}`);
  askWord({
    title: `${n.e} ${Lg === "es" ? "Nuevo transporte" : "New transport"}`,
    top: `<p class="pokyn">Napiš, co kupuješ – ${Lg === "es" ? "španělsky" : "anglicky"}.</p>`,
    cs: n.cs,
    answers: n[Lg].split("|"),
    onOk: () => {
      c.coins -= n.price;
      e.tr = (e.tr || 0) + 1;
      save();
      closeModal();
      render();
      party(
        bi({ en: "NEW TRANSPORT", es: "NUEVO TRANSPORTE", cs: "NOVÁ DOPRAVA" }),
        n.e,
        `${n.cs}: ${n.cap} porcí za den`,
        A.CRIT[2],
        2600,
      );
    },
  });
}
// postavička s dopravou na okružní cestě (v prostoru budov: střed 194,198)
function transportSVG() {
  return ""; // 13. 12. (Jakub): zatím vypnuto – jeden obrázek jen poskakoval po okruhu a snižoval dojem ze hry; vrátit až s pořádnou animací chůze
  if (!slots().farm && !ecoBuilt().length) return "";
  const t = ECO.TRANS[eco().tr || 0];
  const path = PORT ? "M200 26 A196 156 0 1 1 199.9 26" : "M194 48 A196 150 0 1 1 193.9 48",
    img = ["porter", "wheelbarrow", "horsecart"][Math.min(2, eco().tr || 0)],
    w = [34, 40, 52][Math.min(2, eco().tr || 0)];
  return `<g pointer-events="none"><g><animateMotion dur="${70 - (eco().tr || 0) * 15}s" repeatCount="indefinite" path="${path}"/><g class="walkbob">${mimg(img, w, 8)}</g></g></g>`;
}

// Z-196 d: vysvětlení hvězdiček farmy a zoo
function starInfo(id) {
  const n = stars(id),
    nm = id === "farm" ? "Farma" : "Zoo",
    what = id === "farm" ? "sklizeň z polí a produkce zvířat" : "vstupné od návštěvníků",
    care =
      id === "farm"
        ? "Ráno nakrm zvířata (🍖) a sklízej včas – nic nesmí stát hotové déle než 12 hodin."
        : "Ráno nakrm zvířata (🍖 opakování slov).",
    today = bfDone(id);
  openModal(
    `<h2>${nm} ${starTxt(n)}</h2><p><b>Produkce ${Math.round(starFx(id) * 100)} %</b> – ${what}. 3 ⭐ = 100 %, každá hvězdička ±10 % (1 ⭐ = 80 %, 5 ⭐ = 120 %).</p><p>Starej se každý den: ${care} Za den s péčí přibude ⭐, za den bez péče ubude ⭐ (nejmíň 1 ⭐).</p><p class="small">${today ? "Dnes je o zvířata postaráno ✓ – hvězdička se připočte zítra ráno." : "Dnes ještě nakrmit 🍖."}</p><button class="btn wide" data-close>Rozumím</button>`,
  );
}
