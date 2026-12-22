// Klepnutí ve městě: jedna obsluha pro všechna tlačítka a budovy (data-act).

const REVFIRST = new Set([
  "main",
  "house",
  "me",
  "zoo",
  "farm",
  "market",
  "shop",
  "cafe",
  "station",
  "lesson",
]);
function revFirst(g) {
  openModal(
    `<h2>${g.e} Nejdřív opakování</h2><p>Den začíná opakováním – zvířata mají hlad. Pak se otevře učení.</p><p><b>${esc(g.t)}</b></p><button class="btn gold wide" id="rfGo">${g.e} Začít</button><button class="btn ghost wide" data-close>Zavřít</button>`,
  );
  $("#rfGo").onclick = () => {
    closeModal();
    if (g.k === "bf") return bFeed(g.bid);
    if (petHungry()) return petFeed();
    view = "petv";
    render();
  };
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("#cityBody")) return;
  const t = e.target.closest("[data-act],[data-go]");
  if (!t) return;
  let a = t.dataset.act || t.dataset.go;
  if (a === "chat") return chatOpen(); // Z-203 hlava postavy na mapě
  if (a === "home") a = homeAct(); // 7. 12. dům + hlavní budova = jeden objekt
  if (/^(room-edit|go-store-furn|rslot-|rset-|rbuy-|rfbuy-|rfloor-)/.test(a) && roomAct(a)) return; // Z-166 obývák
  // 7. 12. (Jakub): bublina kroku průvodce dnem zmizí po prvním klepnutí na budovu toho kroku
  if (view === "map" && typeof gdCur === "function") {
    const g = gdCur();
    if (g && g.act === a) {
      const gd = C().gd;
      (gd.bubOff || (gd.bubOff = {}))[g.k] = 1;
      save();
      if (g.k === "bf") return bFeed(g.bid); // Z-174 f krok „Nakrmit zvířata“: rovnou krmení
    }
    // 13. 12. (Jakub): na začátku dne nejdřív opakování (krmení mazlíčka / zvířat), až pak učení – jiná budova nabídne nejdřív krok
    if (g && (g.k === "pet" || g.k === "bf") && g.act !== a && REVFIRST.has(a)) return revFirst(g);
  }
  if (a === "wl") {
    // Z-174 c lekce ze zásobníku slov (krok plánu nebo lekce navíc)
    const g = typeof gdCur === "function" ? gdCur() : null,
      P = g && g.pid ? BONUSW.find((x) => x.id === g.pid) : null;
    return stashLesson(P && !bonusDone()[P.id] ? P : stashNext());
  }
  if (
    ONB() < 3 &&
    view === "map" &&
    !a.startsWith("collect-") &&
    !ONB_OK.has(a) &&
    !(ONB() === 2 && a === "me")
  ) {
    A.toast(
      ONB() === 1
        ? "🏛️ Nejdřív hlavní budova – ostatní se otevře postupně."
        : "🙋 Pokračuj v kapitole 1, nebo klepni na sebe – na svou postavu.",
    );
    return;
  }
  // Z-106 b: ukazatel seznámení zmizí, jakmile hráč do cíle poprvé vstoupí
  const os = view === "map" && ONB() < 3 && onbStage();
  if (os && os.act === a) {
    const c = C();
    (c.onbSeen || (c.onbSeen = {}))[os.k] = 1;
    save();
    document.querySelectorAll(".onbtip").forEach((x) => x.remove());
  }
  if (a === "why")
    return t.classList.contains("bic")
      ? showTip(t, "🔒 " + esc(t.dataset.why))
      : A.toast("🔒 " + t.dataset.why);
  if (a === "stgo") {
    if (stLock()) return A.toast("🔒 " + stLockTxt() + " – pak se otevře kapitola 1.");
    if (tourDue()) {
      view = "map";
      return render();
    }
    view = "map";
    render();
    return ch1Open();
  }
  if (a === "starter") return starterHub();
  if (a === "main") {
    if (testPending()) return testInfo();
    if (C().lv === 1 && !C().stSkip && !starterFinished()) return starterHub();
    if (tourDue()) return onbTour();
    if (ONB() === 1 && !C().stSkip) return ch1Open();
    if (C().lv <= LV.length) return startLesson(false);
    return startLesson(true);
  }
  if (a === "exit") return $("#cBack").click();
  if (a === "guide") return showGuide();
  if (a === "dayfun") return afterGames(); // 7. 12. minihra po konci dne
  if (a.startsWith("games-")) return gamesMenu(a.slice(6));
  if (a === "snd") {
    SND.set(!SND.on);
    return render();
  }
  if (a === "srs") return srsReview();
  if (a === "daily") {
    // 13. 12. krok plánu u truhly (jiskry na truhle): lekce ze zásobníku nebo hra
    // 13. 12. (Jakub): truhla vždy otevře přehled (úkoly dne, truhla, hry); krok plánu je v něm jako první zlaté tlačítko
    const g = view === "map" && typeof gdCur === "function" ? gdCur() : null;
    return dailyModal(g && (g.k.startsWith("wl") || g.k === "games") ? g : null);
  }
  if (a === "devtoggle") return devToggle();
  if (a === "settings") return settingsModal();
  if (a === "login") return loginModal();
  if (a === "gram" && LS) {
    const lv = SRC().lv,
      x = xFor(lv); // Z-152 velký výklad, jinak karta Z-81, jinak nabídka témat
    return x ? explainOpen(x) : gData(lv) ? gramOpen(lv) : explainMenu();
  }
  if (a === "xpl") return explainMenu();
  if (a.startsWith("xpl-")) return explainOpen(a.slice(4));
  if (a === "lesson") return startLesson(false);
  if (a === "test") return testInfo();
  if (a === "practice") return startLesson(true);
  if (a === "avatar") return chooseAvatar();
  if (a === "pet-adopt") return adopt();
  if (a === "build-shop") return build();
  if (a === "shop") {
    if (view === "store") return shop();
    view = "shopb";
    return render();
  }
  if (a.startsWith("shopl-")) return startShopLevel(+a.slice(6));
  if (a === "store-open") {
    view = "store";
    return render();
  }
  if (a === "pet") {
    if (C().pet) SND.animal(C().pet.kind); // stejný (tichý) zvuk jako všude
    view = "petv";
    return render();
  }
  if (a.startsWith("room-")) {
    const r = ROOMS[+a.slice(5)];
    return A.toast(`${r[L()]} · ${L() === "es" ? "nivel" : "level"} ${r.lv}`);
  }
  if (a === "house") {
    view = "house";
    return render();
  }
  if (a === "me") {
    view = "me";
    return render();
  }
  if (
    a.startsWith("building-") ||
    (["zoo", "farm", "market", "shop", "cafe", "station"].includes(a) && !bReady(a))
  )
    return A.toast("🏗️ Tady se staví. Hotovo zítra ráno!"); // Z-132
  if (a === "zoo") {
    view = "zoo";
    return render();
  }
  if (a === "farm") {
    view = "farm";
    return render();
  }
  if (a === "market") {
    view = "market";
    return render();
  }
  if (a === "cafe") {
    view = "cafe";
    return render();
  }
  if (a === "station") {
    view = "station";
    return render();
  }
  if (a === "cafe-talk") return cafeTalk(); // Z-190 rozhovory naučených levelů
  if (a === "stars-farm" || a === "stars-zoo") return starInfo(a.slice(6)); // Z-196 d
  if (a === "goals") return goalsWin(); // Z-197 c
  if (a === "station-talk") return cafeTalk(null, { k: "station" }); // Z-193

  if (a === "eco") return ecoPanel();
  if (a === "inv") return invPanel(); // Z-180 d
  if (a === "road") return roadModal(); // Z-132
  if (a === "dayend") return dayEndCard(); // 5. 12. nápis „Pro dnešek hotovo“ na mapě
  if (a === "lvgrid") return lvGrid(); // Z-139
  if (a.startsWith("collect-")) return collect(a.slice(8), t);
  if (a.startsWith("orders-")) return ordersModal(a.slice(7));
  if (a.startsWith("review-")) return review(a.slice(7));
  if (a === "help") return showHelp();
  if (a === "play-games") return afterGames(); // Z-173 c hry kdykoli (zlatý pruh)
  if (a === "feed") return petHungry() ? petFeed() : petModal(); // 8. 12. (Jakub): rovnou krmení, mezikrok s okny byl zbytečný
  if (a.startsWith("plotlock-")) {
    const k = +a.slice(9);
    if (OUTER[k]) {
      const pl = PLOTS.find((p) => p.id === OUTER[k].id);
      return A.toast(`🔒 ${PIC[pl.id]} ${pl[L()]}: ${unlockTxt(OUTER[k].ch)}`);
    }
    const nx = PLOTS.filter((pl) => slots()[pl.id] == null).sort(
      (a, b) => needLv(a) - needLv(b),
    )[0];
    return A.toast(
      nx && needLv(nx) < 99
        ? `🔒 Tady může stát ${PIC[nx.id]} ${nx[L()]}. ${unlockTxt(needLv(nx))}.`
        : "🔒 Tady vyroste další budova – brzy.",
    );
  }
  if (a.startsWith("tlock-")) {
    const [, k, i] = a.split("-");
    const w = lockWhy(k, +i) || { ic: "🔒", t: unlockTxt(TGATE[k][+i]) }; // Z-155 skutečný důvod
    return A.toast(`${w.ic} Level ${+i + 1}: ${w.t}${w.ic === "🌙" ? ` Další ${dayAt()}.` : ""}`);
  }
  if (a === "tomap") {
    save(); // Z-116 c odchod ze scény = uložit
    view = "map";
    LFS = null;
    return render();
  }
  if (a.startsWith("learn-")) {
    LFS = a.slice(6);
    const f = document.getElementById("learnfs");
    // Z-185 d: cvičení vykreslené ve skrytém okně má štítky rozmístěné naslepo (nulové rozměry) –
    // při prvním otevření ho vykreslit znovu viditelné; po „Zpět do scény“ a znovu ▶ už jen ukázat (rozdělaný krok zůstane)
    if (f && !f.dataset.shown) return render();
    if (f) {
      f.hidden = false;
      f.scrollTop = 0;
      document.body.classList.add("lfs");
    }
    return;
  }
  if (a === "lfclose") {
    LFS = null;
    const f = document.getElementById("learnfs");
    if (f) f.hidden = true;
    document.body.classList.remove("lfs");
    return;
  }
  if (a === "go-store") return goWalk("store");
  if (a === "shop-locked")
    return A.toast(`🔒 Obchod se otevře po kapitole ${needLv({ id: "shop" })} v hlavní budově.`); // Z-179
  if (a.startsWith("upgl-")) return upgList(a.slice(5)); // Z-198 b
  if (a === "wardrobe") return wardrobeModal(); // Z-179 šatník z úvodní obrazovky postavy
  if (a === "pet-things") return petThingsModal();
  if (a === "shopb-go2") {
    view = "shopb";
    return render();
  }
  if (a === "shopb-go") {
    A.toast("Nakupovat půjde po 4. levelu obchodu.");
    view = "shopb";
    return render();
  }
  if (a.startsWith("scat-")) {
    C().storeCat = a.slice(5);
    save();
    return render();
  }
  if (a === "go-home") return goWalk("house");
  if (a === "walk-skip") {
    clearTimeout(goWalk.t);
    const to = WALK && WALK.to;
    WALK = null;
    view = to === "store" ? "store" : "house";
    return render();
  }
  if (a.startsWith("fbuy-")) {
    const id = a.slice(5);
    if (view !== "store") return goWalk("store");
    return converse(FURN[id], () => {
      const c = C();
      c.own[id] = true;
      c.newFurn = (c.newFurn || []).concat(id);
    });
  }
  // Z-165 oblečení z obchodu (šatník); zimní oblečení se rovnou oblékne
  if (a.startsWith("cbuy-")) {
    const id = a.slice(5),
      it = SHOPCLO.find((x) => x.id === id);
    if (!it) return;
    return converse(it, () => {
      const p = P();
      (p.clo || (p.clo = {}))[id] = true;
      if (id === "winter") outfitPut("winter", p);
    });
  }
  if (a === "outfit-winter") {
    const p = P();
    if (outfitSet(p) === "winter") outfitOff("winter", p);
    else outfitPut("winter", p);
    save();
    return render();
  }
  if (a.startsWith("pbuy-")) {
    const id = a.slice(5);
    const it = petItem(id);
    return converse(it, () => {
      C().own[id] = true;
      if (it.col && C().pet) C().pet.col = it.col; // Z-167 c nový obojek se rovnou nasadí
    });
  }
  if (a.startsWith("pcol-")) {
    const c = C(),
      col = a.slice(5);
    if (c.pet) c.pet.col = col === "def" ? "" : col;
    save();
    return render();
  }
  if (a.startsWith("tsel-")) {
    const [, k, i] = a.split("-");
    const c = C();
    c.tsel = c.tsel || {};
    c.tsel[k] = +i;
    save();
    return render();
  }
  if (a.startsWith("wear-")) {
    const lk = P().look || (P().look = {}),
      k = a.slice(5);
    if (lk[k]) delete lk[k];
    else lk[k] = k === "hat" ? "#e0614f" : true;
    save();
    return render();
  }
  if (a.startsWith("paint-")) {
    C().paint = a.slice(6);
    save();
    return render();
  }
  if (a.startsWith("fur-")) {
    C().fur = a.slice(4);
    save();
    return render();
  }
  if (a.startsWith("look-")) {
    const [, k, v] = a.split("-");
    const lk = P().look || (P().look = {});
    lk[k] = v;
    save();
    return render();
  }
  if (a.startsWith("slot-")) {
    const pl = pendingPick();
    if (pl) placeBuilding(pl.id, +a.slice(5));
    return;
  }
  if (a.startsWith("locked-")) {
    const pl = PLOTS[+a.slice(7)];
    return A.toast(`${pl[L()]} · ${L() === "es" ? "nivel" : "level"} ${pl.lv}`);
  }
});
// Z-118 (3) kapitola 1 se otevírá až po startovních slovech a prohlídce: teprve teď její úvodní okno
function ch1Open() {
  C().stSkip = 1;
  save();
  storyModal(1, () => startLesson(false));
}
