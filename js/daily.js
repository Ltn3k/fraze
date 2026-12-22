// Denní truhla (Z-42): 3 úkoly, truhla jednou denně, série.

// ══ Z-42 Denní truhla: 3 úkoly, truhla 1× denně, série ══
ECO.DAILY = { N: 3, COINS: [6, 8, 10, 12], BIG: 7 }; // Z-175 menší truhla (mince hlavně za učení)
const DTASK = {
  pet: { e: "🐾", cs: "Nakrm mazlíčka (zopakuj slova a věty)", en: "Feed your pet" },
  review: { e: "🔁", cs: "Zopakuj dnešní slova", en: "Review" },
  harvest: { e: "🧺", cs: "Skliď úrodu na farmě", en: "Harvest" },
  card: { e: "✏️", cs: "Doplň řádek karty zvířete", en: "Animal card" },
  pexeso: { e: "🎮", cs: "Zahraj si minihru", en: "Mini game" },
  order: { e: '<i class="odot"></i>', cs: "Splň zakázku", en: "Order" },
  lesson: { e: "📘", cs: "Dokonči lekci nebo level budovy", en: "Lesson" },
  chat: { e: "💬", cs: "Popovídej si s postavou", en: "Chat" }, // Z-203
};
function dailyAvail() {
  const c = C(),
    s = slots(),
    out = [];
  if (s.farm != null) out.push("harvest");
  if (
    (s.zoo != null && owned().some((a) => rowsToFill(a))) ||
    (s.farm != null && FA.some((a) => animInfo(a.id).st !== "none" && rowsToFill(a)))
  )
    out.push("card");
  if (pexPool().length >= 6) out.push("pexeso");
  if ((c.orders || []).length || ["market", "zoo"].some((b) => orderPool(b).length))
    out.push("order");
  if (c.lv <= LV.length || bTodo().length) out.push("lesson");
  if (typeof chatToday === "function" && chatToday(true)) out.push("chat"); // Z-203 e
  return out;
}
function daily() {
  const c = C(),
    d = c.daily || (c.daily = { streak: 0 }),
    // Z-173: truhla patří kalendářnímu dni – druhé kolo dne (Pokračovat hned) nedá novou truhlu
    today = dayStart(new Date(CLOCK.now() - ((A.S && A.S.contD) || 0) * 864e5));
  // Z-61 vždy 3 úkoly; když je činností málo, typ se opakuje (2× lekce) a nová činnost během dne nahradí opakovaný typ
  const av = dailyAvail(),
    fill = (arr) => {
      const pool = av.length ? av : ["review"];
      let k = 0;
      while (arr.length < ECO.DAILY.N) {
        const cand = shuffle(pool.filter((x) => !arr.includes(x)))[0];
        arr.push(cand || pool[k++ % pool.length]);
      }
      return arr;
    };
  if (d.day !== today) {
    d.day = today;
    d.done = {};
    d.opened = false;
    d.tasks = fill([c.pet ? "pet" : "review", ...shuffle(av).slice(0, ECO.DAILY.N - 1)]); // Z-132 ráno nejdřív mazlíček
    // Z-203 e: když je rozhovor k dispozici, nahradí jeden ze tří úkolů
    if (av.includes("chat") && !d.tasks.includes("chat")) d.tasks[d.tasks.length - 1] = "chat";
    save();
  } else if (!d.opened) {
    d.tasks.forEach((k, i) => {
      if (i && !dTaskDone(d, i) && !av.includes(k) && k !== "review" && k !== "pet") {
        const alt = av.find((x) => !d.tasks.includes(x)) || av[0] || "review";
        d.tasks[i] = alt;
        save();
      }
    });
    const fresh = av.filter((x) => !d.tasks.includes(x));
    if (fresh.length) {
      for (let i = d.tasks.length - 1; i > 0 && fresh.length; i--) {
        const k = d.tasks[i];
        if (d.tasks.indexOf(k) !== i && !dTaskDone(d, i)) {
          d.tasks[i] = fresh.shift();
          save();
        }
      }
    }
    if (d.tasks.length < ECO.DAILY.N) {
      fill(d.tasks);
      save();
    }
  }
  return d;
}
const dailyOn = () => C().lv > 1 && !!P().name;
const dTaskDone = (d, i) => {
  const k = d.tasks[i],
    occ = d.tasks.slice(0, i + 1).filter((x) => x === k).length;
  return (+d.done[k] || 0) >= occ;
};
const dDoneN = (d) => d.tasks.filter((_, i) => dTaskDone(d, i)).length;
function dailyMark(k) {
  if (k === "review" && typeof dayS === "function") dayS().rv = 1; // Z-170 c krok „Opakování“ v plánu po A1
  if (!dailyOn()) return;
  const d = daily(),
    need = d.tasks.filter((x) => x === k).length;
  if (!need || (+d.done[k] || 0) >= need) return;
  d.done[k] = (+d.done[k] || 0) + 1;
  save();
  const n = dDoneN(d);
  setTimeout(
    () =>
      A.toast(
        n >= d.tasks.length
          ? "🎁 Všechny úkoly dne hotové – otevři truhlu!"
          : `🎁 Úkol dne splněn (${n}/${d.tasks.length})`,
      ),
    700,
  );
}
function dailyGo(k) {
  closeModal();
  if (k === "review") return srsReview();
  if (k === "pet") return petFeed();
  if (k === "chat")
    return chatToday() ? chatOpen() : A.toast("💬 Postava se ozve, až nakrmíš mazlíčka."); // Z-203
  if (k === "pexeso") return afterGames(); // 15. 12. (Jakub): úkol „Zahraj si minihru“ = výběr ze všech miniher u truhly, ne jen pexeso (každá hra se počítá)
  const act = {
    harvest: "farm",
    card: "zoo",
    order: (C().orders || []).length ? C().orders[0].b : "market",
    lesson: "main",
  }[k];
  view = "map";
  render();
  setTimeout(
    () =>
      document
        .querySelector(`#cityBody [data-act="${act}"]`)
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    60,
  );
}
function dailyModal(step) {
  const d = daily(),
    n = dDoneN(d),
    all = n >= d.tasks.length,
    big = dayOrdinal() % 7 === 0 && !d.opened; // Z-171 velká truhla každý 7. dokončený den (bez „série“)
  openModal(
    `<h2>🎁 Úkoly dne <small>${n}/${d.tasks.length}</small></h2>${step ? `<button class="btn gold wide dnext" id="dnext">${step.k === "games" ? "🎮 Hry – vyber si hru" : "⭐ Bonusová slova"}<small>další krok dne</small></button>` : ""}
 <div class="dlist">${d.tasks
   .map((k, i) => {
     const T = DTASK[k],
       ok = dTaskDone(d, i),
       due = SR.dueList().length;
     return `<button class="dtask${ok ? " ok" : ""}" data-dt="${k}" data-di="${i}"><span class="e">${ok ? "✅" : T.e}</span><span><b>${esc(k === "review" && !due ? "Zopakuj 5 slov" : T.cs)}</b>${k === "review" && due ? `<small>${due} slov na dnes</small>` : ""}</span>${ok ? "" : `<span class="go">▶</span>`}</button>`;
   })
   .join("")}</div>
 <div class="dchest">${cpic(d.opened ? "chest-open" : big ? "chest-big" : "chest", "🎁", "chimg")}<p>${d.opened ? "Dnešní truhla je otevřená. Zítra tě čekají nové úkoly." : all ? "Truhla je připravená!" : `Splň všechny úkoly a otevři truhlu.${big ? ` Dnes je tvůj ${dayOrdinal()}. den – velká truhla!` : ""}`}</p></div>
 ${all && !d.opened ? `<button class="btn wide pulse" id="dopen">🎁 Otevřít truhlu</button>` : ""}
 ${`<div class="row2"><button class="btn ghost" data-close>Zavřít</button><button class="btn ghost" id="dpex">🎮 ${typeof dayLocked === "function" && dayLocked() ? "Zahrát si" : "Hra dne"}</button></div>`}${contBtn()}`, // 7. 12. (Jakub po betě): hra dne je dobrovolná a je u truhly (před i po otevření); Z-173 a Pokračovat hned
    (b) => {
      b.querySelectorAll("[data-dt]").forEach(
        (x) =>
          (x.onclick = () => {
            if (!dTaskDone(d, +x.dataset.di)) dailyGo(x.dataset.dt);
          }),
      );
      const nx = b.querySelector("#dnext");
      if (nx)
        nx.onclick = () => {
          closeModal();
          if (step.k === "games") return afterGames();
          const P = step.pid ? BONUSW.find((x) => x.id === step.pid) : null;
          stashLesson(P && !bonusDone()[P.id] ? P : stashNext());
        };
      const o = b.querySelector("#dopen");
      if (o) o.onclick = openChest;
      const cb = b.querySelector("#dcont");
      if (cb) cb.onclick = contAsk;
      const px = b.querySelector("#dpex");
      if (px)
        px.onclick = () => {
          closeModal();
          afterGames(); // pexeso / poslech z naučených slov, jen pro radost
        };
    },
  );
}
function chestReward(big) {
  const c = C(),
    Lg = L(),
    out = [],
    kinds = ["coins"];
  if (slots().farm != null) kinds.push("seed");
  if (slots().zoo != null && ZA.some((a) => a.sz === "S" && !zoo2().own[a.id] && enclOpen(a.encl)))
    kinds.push("animal");
  if (P().g) kinds.push("clothes");
  const pickK = shuffle(kinds.slice()).slice(0, big ? 2 : 1);
  if (big && !pickK.includes("coins")) pickK.push("coins");
  pickK.forEach((k) => {
    if (k === "coins") {
      const v = earn(pick(ECO.DAILY.COINS) * (big ? 2 : 1), "main");
      out.push({ img: "coins", e: "🪙", t: `+${v} 🪙${WAIT}` });
    }
    if (k === "seed") {
      const f = farm2();
      f.rare = (f.rare || 0) + 1;
      out.push({
        img: "seeds",
        e: "🌱",
        t: "Vzácné semínko: další setí zdarma a s dvojnásobnou sklizní",
      });
    }
    if (k === "animal") {
      const z = zoo2();
      z.free = (z.free || 0) + 1;
      out.push({ img: "fox", e: "🦊", t: "Malé zvíře do zoo zdarma (v nabídce výběhu)" });
    }
    if (k === "clothes") {
      const p = P(),
        look = p.look || (p.look = {}),
        opts = CLOTHES.filter((x) => look[x.k] !== x.v),
        it = pick(opts.length ? opts : CLOTHES);
      look[it.k] = it.v;
      out.push({ img: null, e: "👕", t: `Oblečení pro postavu: ${it[Lg] || it.en} – ${it.cs}` });
    }
  });
  return out;
}
function openChest() {
  const d = daily();
  if (d.opened) return;
  SND.play("chest");
  const today = dayStart(),
    big = dayOrdinal() % 7 === 0; // Z-171 každý 7. dokončený den; řada / série se nepočítá
  d.opened = true;
  d.last = today;
  const rw = chestReward(big);
  save();
  openModal(
    `<div class="chest"><div class="chwrap shake">${cpic(big ? "chest-big" : "chest", "🎁", "chimg")}</div><h2 class="chh" hidden>${big ? "🎉 Velká truhla!" : "🎁 Truhla"}</h2><div class="rw" hidden>${rw.map((r) => `<div class="rwi">${r.img ? cpic(r.img, r.e, "rimg") : `<span class="cemo rimg">${r.e}</span>`}<b>${esc(r.t)}</b></div>`).join("")}</div><button class="btn wide" data-close hidden>Super!</button></div>`,
    (b) => {
      setTimeout(() => {
        const w = b.querySelector(".chwrap");
        if (!w) return;
        w.classList.remove("shake");
        w.innerHTML = cpic("chest-open", "🎁", "chimg");
        w.classList.add("pop");
        b.querySelectorAll("[hidden]").forEach((x) => (x.hidden = false));
      }, 1100);
    },
  );
  render();
}

// ── Z-173 a „⏩ Pokračovat hned“: po uzavřeném dni hned další herní den (stavby, příjezdy, ranní okno, nový plán),
// nejvýš 1× za kalendářní den. Herní hodiny se posunou o den (A.S.contD, stejně jako dev ☀️ – dev = normál 1:1);
// kalendářní den (calToday) zůstává → daysDone, krmení a truhla se za druhé kolo nepočítají znovu.
// Z-184 c: 2× za kalendářní den (A.S.contN; starší uložení jen s contCal = 1×)
const CONT_MAX = 2;
const contN = () => (A.S.contCal === calToday() ? A.S.contN || 1 : 0); // pro všechny jazyky (hodiny jsou společné)
const contUsed = () => contN() >= CONT_MAX;
const contCan = () =>
  !!C().pet && !day1() && typeof dayLocked === "function" && dayLocked() && !contUsed();
function contBtn() {
  if (!C().pet || day1() || !dayLocked()) return "";
  return contUsed()
    ? `<button class="btn wide ghost cont off" disabled>⏩ Zase zítra</button>`
    : `<button class="btn wide gold cont" id="dcont">⏩ Pokračovat hned</button>`;
}
function contAsk() {
  if (!contCan()) return;
  openModal(
    `<h2>⏩ Otevřít další den hned?</h2><p class="pokyn">${CONT_MAX - contN() > 1 ? `Dnes ještě ${CONT_MAX - contN()}×.` : "Dnes už jen jednou."} Dokončí se stavby a přijedou zvířata jako přes noc a otevřou se nové levely. Mazlíček bude mít zase hlad – čeká tě ranní opakování.</p><div class="row2"><button class="btn ghost" data-close>Ne, počkám</button><button class="btn gold" id="cgo">⏩ Ano, pokračovat</button></div>`,
    (b) => (b.querySelector("#cgo").onclick = contGo),
  );
}
function contGo() {
  if (!contCan()) return closeModal();
  A.S.contN = contN() + 1;
  A.S.contCal = calToday(); // zapsat dřív, než se posunou hodiny
  A.S.contD = (A.S.contD || 0) + 1;
  CLOCK.skip(1);
  save();
  closeModal();
  view = "map";
  render(); // ranní okno (morningDue) se ukáže samo, jako ráno
}
