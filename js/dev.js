// Vývojářský režim: lišta pro přechod mezi levely, stavy pro testy, ukázky zvuků, ladění oblastí.

// ── vývojářský režim: lišta se šipkami pro rychlý přechod mezi levely ──
const DEV = () => !!A.S.dev;
function devStates() {
  const st = [];
  CHS.forEach((ch, k) => {
    LV.forEach((l, i) => {
      if (l.ch === k + 1)
        st.push({
          lv: i + 1,
          ch: k,
          lab: `Ch ${k + 1} · L ${l.li}/${chSize(k + 1)} · ${l.t.cs}`,
        });
    });
    st.push({ lv: CHEND[k] + 1, ch: k, lab: `Ch ${k + 1} · test` });
  });
  st.push({ lv: LV.length + 1, ch: NCH, lab: "A1 hotovo" });
  return st;
}
function devTopic() {
  return (
    {
      house: "living",
      me: "body",
      petv: "pet",
      zoo: "zoo",
      farm: "farm",
      market: "market",
      cafe: "cafe", // Z-190
      station: "station", // Z-193
    }[view] || null
  );
}
function devLabel() {
  const c = C(),
    k = devTopic();
  if (k) {
    const i = tCur(k);
    return `${{ living: "Dům", body: "Postava", pet: "Mazlíček", zoo: "Zoo", farm: "Farma", market: "Trh", cafe: "Kavárna", station: "Nádraží" }[k] || k} · L ${i + 1}/${TOPIC[k].length}${tDone(k, i) ? " ✓" : ""}`;
  }
  if (view === "shopb")
    return `Obchod · L ${Math.min(shopLv() + 1, SHOPB.length)}/${SHOPB.length}${shopLv() >= SHOPB.length ? " ✓" : ""}`;
  const s = devStates(),
    i = devIdx();
  return s[i] ? s[i].lab : "?";
}
function devIdx() {
  const c = C(),
    s = devStates();
  let i = s.findIndex((x) => x.lv === c.lv && x.ch === (c.ch || 0));
  if (i < 0) i = s.findIndex((x) => x.lv === c.lv);
  return Math.max(0, i);
}
function devMove(d) {
  const c = C(),
    k = devTopic();
  if (d > 0 && view === "test" && TS) {
    const q = TS.qs[TS.i];
    TS.ok += TS.ans && TS.ans.ok ? 0 : 1;
    TS.ans = null;
    TS.i++;
    if (TS.i >= TS.qs.length) return testFinish();
    return render();
  }
  if (d > 0 && view === "lesson" && LS) return devStep();
  if (d > 0 && k && !tDone(k, tCur(k)) && tOpen(k, tCur(k))) {
    const key = tKey(k, tCur(k)),
      qs = c.qs || (c.qs = {}),
      stt = qs[key] || (qs[key] = { step: 1 }),
      T = TOPIC[k][tCur(k)];
    if (!T.qa && (stt.step || 1) < 5) {
      stt.step = Math.max(2, (stt.step || 1) + 1);
      save();
      return render();
    }
  }
  if (k) {
    const i = tCur(k),
      q = c.quiz || (c.quiz = {});
    if (d > 0) {
      if (tDone(k, i) && i >= tLim(k)) return A.toast("Další level ještě není otevřený");
      if (!tDone(k, i)) {
        devLearnTopic(k, TOPIC[k][i]);
        (TOPIC[k][i].sents || []).forEach((x) => {
          st(x.id).c = Math.max(st(x.id).c, NEED);
        });
        if (c.qs) delete c.qs[tKey(k, i)];
        save();
        return topicDone(
          k,
          i,
          `${ui("level")} ${i + 1} ✓`,
          bi({
            en: "Next level is open.",
            es: "El siguiente nivel está abierto.",
            cs: "Další level je otevřený.",
          }),
          A.CRIT[2],
        );
      }
      c.tsel = c.tsel || {};
      c.tsel[k] = i + 1;
    } else {
      const j = TOPIC[k]
        .map((_, x) => x)
        .filter((x) => tDone(k, x))
        .pop();
      if (j == null) return A.toast("Nic k vrácení");
      delete q[tKey(k, j)];
      if (c.qs) delete c.qs[tKey(k, j)];
      c.tsel = c.tsel || {};
      c.tsel[k] = j;
    }
    save();
    return render();
  }
  if (view === "shopb") {
    c.shopLv = Math.max(0, Math.min(SHOPB.length, (c.shopLv || 0) + d));
    save();
    return render();
  }
  if (d > 0) {
    if ((c.lv || 1) > LV.length && (c.ch || 0) >= NCH) return A.toast("A1 je hotové");
    clearTimeout(nextT);
    TS = null;
    const tp = testPending();
    if (tp) {
      view = "map";
      LS = null;
      return chapterDone(tp, 100);
    }
    const lv = LV[c.lv - 1];
    if (!lv) return A.toast("Tady není co dokončit");
    ["w", "s"].forEach((p) =>
      (lv[p] || []).forEach((x) => {
        st(x.id).c = Math.max(st(x.id).c, NEED);
      }),
    );
    c.learned = c.learned || {};
    ["w", "s"].forEach((p) => {
      c.learned[c.lv + p] = 1;
    });
    devLearnLv(lv.w);
    if (view !== "map") view = "map";
    LS = null;
    return levelDone();
  }
  const s = devStates(),
    i = Math.max(0, Math.min(s.length - 1, devIdx() + d)),
    t = s[i];
  c.lv = t.lv;
  c.ch = t.ch;
  c.part = "w";
  c.unfog = false;
  if (t.ch >= 1) c.fogGone = true;
  Object.keys(slots()).forEach((id) => {
    const pl = PLOTS.find((p) => p.id === id);
    if (pl && progV() < needLv(pl)) {
      delete slots()[id];
      if (id === "shop") c.b.shop = false;
    }
  });
  if (!PROG.open("pet") && c.pet) {
    c.pet = null;
  }
  clearTimeout(nextT);
  LS = null;
  TS = null;
  if (view === "lesson" || view === "test") view = "map";
  save();
  render();
}
// 13. 12. (Jakub): přeskočená lekce = jako by ji hráč prošel – slova se zapíšou mezi naučená (statistiky, opakování, minihry)
function devLearnLv(items) {
  const Lg = L();
  (items || [])
    .filter((it) => it.t !== "s")
    .forEach((it) =>
      SR.res(tx(it, "cs"), tx(it, Lg), true, /^[\x00-\x7f]*$/.test(it.pic || "") ? "" : it.pic),
    );
}
function devLearnTopic(k, T) {
  const Lg = L(),
    tg =
      typeof T.targets === "function"
        ? T.targets(k === "pet" ? (C().pet && C().pet.kind) || "dog" : P().g) || []
        : T.targets || [];
  tg.forEach((t) => {
    const a = Lg === "es" ? String(t.es || "").split("|") : [t.en || t.k];
    if (t.cs && a[0]) SR.res(t.cs, a, true, tEmo(t));
  });
}
function devStep() {
  const c = C();
  if (view === "lesson" && LS) {
    if (LS.learn) {
      const isS = SRC().lv.w[0].t === "s";
      if (LS.learn < (isS ? 6 : 5)) {
        // 5. 12.: + krok 🎤 Řekni
        LS.learn++;
        LS.solved = null;
        LS.order = null;
        LS.cq = null;
      } else {
        c.learned = c.learned || {};
        c.learned[SRC().key] = 1;
        devLearnLv(SRC().lv.w);
        LS.learn = 0;
      }
      save();
      return render();
    }
    SRC().lv.w.forEach((i) => {
      st(i.id).c = Math.max(st(i.id).c, NEED);
    });
    devLearnLv(SRC().lv.w);
    save();
    return roundDone();
  }
  if (view === "test" && TS) {
    TS.ok = TS.qs.length;
    return testFinish();
  }
  const k = devTopic();
  if (k) {
    const key = tKey(k, tCur(k)),
      qs = c.qs || (c.qs = {}),
      s = qs[key] || (qs[key] = { step: 1 });
    if (tDone(k, tCur(k))) return A.toast("Level je hotový – použij ›");
    if (s.step >= 5) {
      const T = TOPIC[k][tCur(k)];
      devLearnTopic(k, T);
      (T.sents || []).forEach((x) => {
        st(x.id).c = Math.max(st(x.id).c, NEED);
      });
      delete qs[key];
      (c.quiz || (c.quiz = {}))[key] = true;
      save();
      return render();
    }
    s.step = Math.max(2, s.step + 1);
    save();
    return render();
  }
  A.toast("Tady není co přeskočit");
}
function devBar() {
  let b = $("#devbar");
  if (!DEV()) {
    if (b) b.remove();
    document.body.classList.remove("devon");
    return;
  }
  if (!b) {
    b = document.createElement("div");
    b.id = "devbar";
    document.body.appendChild(b);
  }
  document.body.classList.add("devon");
  b.innerHTML = `<button data-dev="off" title="Vypnout vývojářský režim">🛠</button><button data-dev="-1" aria-label="Zpět">‹</button><span data-dev="diag" title="Ťukni: stav dne (proč je / není noc)">${esc(devLabel())}</span><button data-dev="1" aria-label="Dál">›</button><button data-dev="step" title="Přeskočit krok">⏭</button><button data-dev="reset" title="Začít hru od nuly">🔄</button><button data-dev="games" title="Všechny minihry">🎮</button><button data-dev="day" title="Další den (posun času, Z-134)">☀️</button><button data-dev="reload" title="Načíst novou verzi (postup zůstane)">⬇️</button><button data-dev="road" title="Náhled silnice a dopravy (Z-189)"${A.S.silnice ? ' class="on"' : ""}>🛣️</button><button data-dev="jump" title="Skok na den N (Z-191)">📅</button>`;
  b.querySelectorAll("[data-dev]").forEach(
    (x) =>
      (x.onclick = () => {
        const v = x.dataset.dev;
        if (v === "off") return devToggle();
        if (v === "reset") return askReset();
        if (v === "games") return devGamesMenu();
        if (v === "reload") return devReload();
        if (v === "road") {
          A.S.silnice = !A.S.silnice; // Z-189 náhled silnice a dopravy (jako ?silnice=1)
          A.save();
          devBar();
          return render();
        }
        if (v === "diag") return devDiag();
        if (v === "jump") return devJump();
        if (v === "step") return devStep();
        if (v === "day") {
          CLOCK.skip(1);
          A.toast(
            `☀️ Další den – ${CLOCK.date().toLocaleString("cs", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}`,
          );
          return render();
        }
        devMove(+v);
      }),
  );
}
// Z-191 📅 Skok na den N: poctivé hraní dnů 1…N−1 přehrané na skutečném stavu (js/dev/sim.js), před tím záloha
function devJump(n) {
  const bak = simBak();
  openModal(
    `<h2>📅 Skok na den</h2><p class="pokyn">Hra odehraje dny 1 až N−1 jako poctivý hráč (stejná simulace jako test tempa) a ty začneš ráno dne N.</p><div style="display:flex;gap:8px;align-items:center;justify-content:center;margin:10px 0"><label for="djN"><b>Den</b></label><input id="djN" class="tin djn" type="number" min="1" max="200" value="${+n || dayNo() || 1}"><button class="btn" id="djGo" type="button">Přejít</button></div>${bak ? `<button class="btn ghost wide" id="djUndo" type="button">↩ Vrátit před skok</button>` : ""}<button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) => {
      b.querySelector("#djGo").onclick = () => {
        const N = +b.querySelector("#djN").value || 1;
        openModal(
          `<h2>📅 Den ${N}</h2><p>Přepíše současný postup. Pokračovat?</p><p class="small">Současný stav se uloží – vrátíš ho tlačítkem „↩ Vrátit před skok“ (📅 v dev liště).</p><div style="display:flex;gap:8px"><button class="btn ghost" data-close style="flex:1">Ne</button><button class="btn" id="djYes" style="flex:1">Ano, přejít</button></div>`,
          (b2) =>
            (b2.querySelector("#djYes").onclick = () => {
              closeModal();
              const r = simJump(N);
              LFS = null;
              view = "map";
              render();
              setTimeout(() => A.toast(`📅 Den ${r.day} · kap. ${r.ch} · ${r.words} slov`), 1500);
            }),
        );
      };
      const u = b.querySelector("#djUndo");
      if (u)
        u.onclick = () => {
          closeModal();
          if (simUndo()) {
            view = "map";
            render();
            A.toast("↩ Postup před skokem je zpátky");
          }
        };
    },
  );
}
// 7. 12. (Jakub): na telefonu není Ctrl+Shift+R – stáhne čerstvou stránku mimo mezipaměť, postup (localStorage) zůstane
async function devReload() {
  save();
  A.toast("⬇️ Načítám novou verzi…");
  try {
    await fetch(location.pathname + "?nocache=" + Date.now(), { cache: "reload" });
  } catch (e) {}
  location.replace(location.pathname + "?r=" + Date.now() + location.hash);
}
// 9. 12. (Jakub): ťuknutí na popisek v dev liště – proč je / není den uzavřený (noc)
function devDiag() {
  const c = C(),
    d = dayS(),
    g = c.gd || {},
    yn = (v) => (v ? "✅ ano" : "❌ ne"),
    st =
      (g.s || [])
        .map((x) => `${gdStepDone(x) ? "✅" : "⬜"} ${x.e || ""} ${esc(x.t || x.k)}`)
        .join("<br>") || "–",
    bt =
      (typeof bTodo === "function" ? bTodo() : []).map((x) => `${x.k} L${x.i + 1}`).join(", ") ||
      "–";
  openModal(
    `<h2>🌙 Stav dne</h2><p style="font:600 14px/1.5 Nunito,sans-serif;text-align:left">
Herní den: <b>${esc(CLOCK.today())}</b> · verze ${esc(window.VER || "")}<br>
<b>Noc (den uzavřený): ${yn(dayLocked())}</b><br>
1. den: ${yn(day1())} · mazlíček má hlad: ${yn(petHungry())}<br>
Hlavní budova dnes: ${d.nm || 0} · zamčená: ${yn(mainLocked())}<br>
Budovy dnes: ${d.nb || 0} (${esc((d.bk || []).join(", ") || "–")}) · zamčené: ${yn(bldLocked())}<br>
Otevřené levely budov: ${esc(bt)}<br>
Zámek dne: ${yn(d.lock)} · plán hotový: ${yn(planDone())}<br>
<b>Průvodce (${esc(g.d || "–")}):</b><br>${st}<br>
Aktuální krok: ${esc(JSON.stringify(typeof gdCur === "function" ? gdCur() : null))}<br>
Mazlíček: ${esc(JSON.stringify(bStatus("pet")))} · hlad ${typeof hunger === "function" ? hunger() : "?"} · jiskry na mapě: ${document.querySelectorAll("#cityBody .spkd").length}</p><button class="btn wide" data-close>Zavřít</button>`,
  );
}
function devToggle() {
  const S = A.S;
  if (S.dev) {
    S.dev = false;
    save();
    A.toast("Vývojářský režim vypnut");
    return render();
  }
  openModal(
    `<h2>🛠 Vývojářský režim</h2><p>Opravdu chceš přejít do vývojářské verze? Nahoře se objeví lišta se šipkami pro přechod mezi levely a tlačítko ⏭ pro přeskočení kroku.</p><div style="display:flex;gap:8px"><button class="btn ghost" data-close style="flex:1">Ne</button><button class="btn" id="devYes" style="flex:1">Ano, zapnout</button></div>`,
    (b) =>
      (b.querySelector("#devYes").onclick = () => {
        S.dev = true;
        save();
        closeModal();
        render();
      }),
  );
}
// Z-94 dev: všechny zvuky ze sounds/ s přehráním a výběrem varianty pro level a truhlu
function soundSamples() {
  const P = SND.PICK,
    var_ = (k, a, b) =>
      `<div class="ssel"><b>${k === "level" ? "🏁 Dokončení levelu" : "🎁 Truhla"}</b>${[a, b].map((f) => `<label><input type="radio" name="sp_${k}" value="${f}" ${(P[k] || a) === f ? "checked" : ""}> ${f} <button class="ib" data-raw="${f}">▶</button></label>`).join("")}</div>`;
  openModal(
    `<h2>🔊 Ukázky zvuků</h2><p class="small">Klepni na ▶. U levelu a truhly vyber, která varianta se má hrát.</p>${var_("level", "ui-level", "ui-level-b")}${var_("chest", "ui-chest", "ui-chest-b")}
<div class="slist">${SND.ALL.map((f) => `<button class="dchip" data-raw="${f}">▶ ${f}</button>`).join("")}</div><button class="btn wide" data-close style="margin-top:10px">Hotovo</button>`,
    (b) => {
      b.querySelectorAll("[data-raw]").forEach(
        (x) =>
          (x.onclick = (e) => {
            e.preventDefault();
            SND.raw(x.dataset.raw);
          }),
      );
      b.querySelectorAll("input[type=radio]").forEach(
        (x) =>
          (x.onchange = () => {
            const k = x.name.slice(3);
            SND.pick(k, x.value === (k === "level" ? "ui-level" : "ui-chest") ? null : x.value);
            SND.raw(x.value);
          }),
      );
    },
  );
}
function areaDev(sv, img) {
  sv.querySelectorAll(".adev").forEach((n) => n.remove());
  const A_ = AREAS[img];
  if (!A_ || !(DEV() && A.S.devAreas)) return;
  sv.insertAdjacentHTML(
    "beforeend",
    `<g class="adev" pointer-events="none">${Object.entries(A_)
      .map(([k, L_]) =>
        L_.map((s) => {
          const [cx, cy] = shCenter(s);
          return (
            shSVG(s, "adv") +
            `<text x="${cx}" y="${cy}" font-size="9" text-anchor="middle" fill="#000">${k}</text>`
          );
        }).join(""),
      )
      .join("")}</g>`,
  );
}
const devAreaBtn = () =>
  DEV()
    ? `<button class="ib" id="adev" title="Zobrazit klikací oblasti (dev)">${A.S.devAreas ? "🟩" : "⬜"}</button>`
    : "";
function devAreaWire(root, sv, img) {
  const b = root.querySelector("#adev");
  if (b)
    b.onclick = (e) => {
      e.stopPropagation();
      A.S.devAreas = !A.S.devAreas;
      b.textContent = A.S.devAreas ? "🟩" : "⬜";
      areaDev(sv, img);
    };
  areaDev(sv, img);
}
function devGamesMenu() {
  openModal(
    `<h2>🎮 Všechny minihry <small>dev</small></h2><p class="small">Slova ze všech témat, i neprobraná. Výsledky se nepočítají do úkolů dne ani do opakování.</p>
 ${Object.keys(GB)
   .map(
     (bid) =>
       `<h3 style="margin:10px 0 4px">${GB[bid].e} ${esc(GB[bid].cs)}</h3><div class="glist">${gAvail(
         bid,
         true,
       )
         .map(
           (g) =>
             `<button class="gitem" data-g="${g.id}" data-b="${bid}" ${g.ok ? "" : "disabled"}><span class="ge">${g.e}</span><span><b>${esc(g.en)}</b><small>${esc(g.cs)} · ${g.n} slov</small></span></button>`,
         )
         .join("")}</div>`,
   )
   .join("")}
 <button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) =>
      b.querySelectorAll("[data-g]").forEach(
        (x) =>
          (x.onclick = () => {
            closeModal();
            gStart(x.dataset.g, x.dataset.b, true);
          }),
      ),
  );
}
// 6. 12. (Jakub): klávesa X zapne / vypne vývojářský režim (bez potvrzovacího okna). Ne při psaní do pole.
if (typeof addEventListener === "function")
  addEventListener("keydown", (e) => {
    if (e.key !== "x" && e.key !== "X") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target,
      tag = t && t.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable))
      return;
    if (typeof A === "undefined" || !A.S || !document.getElementById("city")) return;
    e.preventDefault();
    A.S.dev = !A.S.dev;
    save();
    A.toast(A.S.dev ? "🛠 Vývojářský režim zapnut (X)" : "Vývojářský režim vypnut (X)");
    render();
  });
