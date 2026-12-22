// Vykreslení obrazovky: render s ochranou proti pádu (Z-97), přepínání obrazovek, výběr jazyka, nastavení, úvod.

// Z-97 chyba při vykreslení nesmí nechat prázdnou plochu
let CRASH = 0;
let RVIEW = null;
function render() {
  if (view !== "map" || LFS) {
    typeof gdToastOff === "function" && gdToastOff(); // Z-199 b
    const tt = document.getElementById("toast"); // Z-205 f: i ostatní hlášky z mapy
    if (tt && tt.dataset.v === "map") tt.classList.remove("on");
  }
  try {
    lvNames(); // Z-158 jméno hráče ve větách osnovy
    document.body.dataset.tex = ""; // lišta levelu viditelná (cvičení si ji skryje samo)
    renderInner();
    CRASH = 0;
    if (view === "map") {
      partyFlush(); // Z-168 f odložené oslavy
      setTimeout(coinsFit, 700); // Z-170 a bubliny mincí jen nad vlastní budovou (po animaci objevení)
      if (typeof trafficStart === "function") setTimeout(trafficStart, 0); // Z-189 vlak a auta
      if (typeof newsMaybe === "function" && !NEWS_OFF) setTimeout(newsMaybe, 1500); // Z-197 b 📰 novinky
      // Z-191 ?den=33: dev skok na den (s potvrzením), jednou za načtení stránky
      if (!render.den) {
        render.den = 1;
        let n = 0;
        try {
          n = +new URLSearchParams(location.search).get("den") || 0;
        } catch (e) {}
        if (n > 0)
          setTimeout(() => {
            A.S.dev = true;
            save();
            devBar();
            devJump(n);
          }, 400);
      }
    }
    if (typeof bfbFit === "function") requestAnimationFrame(bfbFit); // Z-186 c
    if (typeof annTick === "function") setTimeout(annTick, 900); // Z-204 oznámení od postav
    if ((view === "zoo" || view === "farm") && typeof namesCheck === "function" && !NEWS_OFF)
      setTimeout(namesCheck, 600); // Z-197 a jméno nového zvířete
    if (view === "map" && typeof honReset === "function" && $("#cmodal").hidden)
      (honReset(), honHook()); // Z-175 c nové cvičení začíná na mapě
    if (view === "map" && typeof NOHEAR !== "undefined") NOHEAR = false; // 8. 12. „Nemůžu poslouchat“ jen pro jednu lekci
    // Z-107 jiná obrazovka začíná nahoře (obsah se posouvá uvnitř #cityBody, ne stránka)
    if (RVIEW !== view) {
      RVIEW = view;
      const b = document.getElementById("cityBody");
      if (b) b.scrollTop = 0;
      document.querySelectorAll(".tip1").forEach((x) => x.remove());
    }
  } catch (e) {
    console.error(e);
    CRASH++;
    try {
      const s = S(),
        c = s.city2 && s.city2[s.lang];
      if (c) normalizeState(s, c);
    } catch (_) {}
    if (CRASH === 1) {
      view = "map";
      LS = null;
      LFS = null;
      GM = null;
      try {
        renderInner();
        CRASH = 0;
        return;
      } catch (e2) {
        console.error(e2);
      }
    }
    const cb = document.getElementById("cityBody");
    if (cb)
      cb.innerHTML = `<div class="ccard warn crash"><div><b>😕 Něco se pokazilo</b><span>Hra narazila na chybu (${esc(String((e && e.message) || e).slice(0, 120))}). Tvůj postup je uložený.</span></div></div><div class="row2" style="margin-top:12px"><button class="btn" id="crGo">Pokračovat</button><button class="btn ghost" id="crReset">Začít znovu</button></div>`;
    const g = document.getElementById("crGo"),
      r = document.getElementById("crReset");
    if (g)
      g.onclick = () => {
        CRASH = 0;
        view = "map";
        render();
      };
    if (r) r.onclick = () => askReset();
  }
}
function renderInner() {
  devBar();
  $("#cDev").classList.toggle("on", DEV());
  $("#cDev").onclick = devToggle;
  $("#cGuide").onclick = () => showGuide();
  // Z-91 průvodce jen na vyžádání (📖), sám se neotevírá
  $("#cBack").innerHTML = "✕";
  $("#cBack").setAttribute("aria-label", "Zavřít hru");
  $("#cRes").innerHTML = P().name ? resHTML() : "";
  $("#cRes").onclick = (e) => {
    if (e.target.closest("[data-act=eco]")) ecoPanel();
  };
  document.body.classList.toggle("nocs", (P().name && (C().ch || 0) >= 6) || false);
  $("#city").dataset.v = P().name ? (view === "lesson" && !LS ? "map" : view) : "start";
  if (view !== "map") RWB = view === "lesson" || view === "test" ? "main" : view;
  document.body.classList.remove("lfs");
  if (!P().name) return renderStart();
  if (view === "lesson" && LS) return LS.learn ? renderLearn() : renderLesson();
  if (view === "starter") return starterHub();
  if (view === "bonus") return; // Z-133 balíček bonusových slov běží ve vlastním průchodu
  if (view === "chw") {
    const ch = needChWords();
    if (ch) return chWordsRun(ch);
    view = "map";
  }
  if (view === "test" && TS) return renderTest();
  if (view === "house") return renderHouse();
  if (view === "me") return renderMe();
  if (view === "petv") return renderPetV();
  if (view === "zoo") return renderZoo();
  if (view === "farm") return renderFarm();
  if (view === "market") return renderMarket();
  if (view === "cafe") return renderCafe(); // Z-190
  if (view === "station") return renderStation(); // Z-193
  if (view === "walk" && WALK) return renderWalk();
  if (view === "store") return renderStore();
  if (view === "shopb") return renderShopB();
  if (view === "pexeso") return renderPexeso();
  if (view === "game") return renderGame();
  renderMap();
}
// Z-79 první vstup do hry: nejdřív jazyk, pak jméno
function renderLangPick() {
  body().innerHTML = `<div class="setup"><h1>Co se chceš učit?</h1><p class="lead">Vyber jazyk. Postup se ukládá zvlášť pro každý jazyk, kdykoli ho přepneš v ⚙️ nastavení.</p>
<div class="lpick big"><button data-cpick="en"><span>🇬🇧</span><b>Angličtina</b></button><button data-cpick="es"><span>🇪🇸</span><b>Španělština</b></button></div></div>`;
  body()
    .querySelectorAll("[data-cpick]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          window.pickLang(b.dataset.cpick);
          render();
        }),
    );
}
// Z-79 přepnutí jazyka ve hře: nový jazyk začne úvodem, jméno a postava zůstanou
function switchLang(l) {
  if (l === A.S.lang) return;
  const fresh = !(A.S.city2 && A.S.city2[l]);
  closeModal && closeModal();
  view = "map";
  LS = null;
  LFS = null;
  A.S.langPicked = 1;
  window.setLang(l);
  // Z-118: nové město začíná startovními slovy, okno kapitoly 1 až při jejím otevření
  A.toast(l === "es" ? "Učíš se španělsky 🇪🇸" : "Učíš se anglicky 🇬🇧");
}
// 15. 12. (Jakub): přihlášení k testovacímu účtu jen přezdívkou (One, Max, Bob) – každý účet má vlastní postup
function loginModal() {
  const cur = window.ACCT || "";
  const go = (n) => {
    try {
      if (n) localStorage.setItem("fraze-acct", n);
      else localStorage.removeItem("fraze-acct");
    } catch (e) {}
    location.reload();
  };
  openModal(
    `<h2>👤 Účet</h2><p class="small">${cur ? `Přihlášen: <b>${esc(cur)}</b> – postup se ukládá k tomuto účtu.` : "Hraješ jako host. Přihlas se přezdívkou, postup se pak ukládá k účtu."}</p>
<label class="small" for="lgNick">Přezdívka</label><input id="lgNick" class="lginp" autocomplete="username" autocapitalize="words" placeholder="např. One" value="${esc(cur)}">
<label class="small" for="lgPass">Heslo</label><input id="lgPass" class="lginp" type="password" autocomplete="current-password" placeholder="(zatím prázdné)">
<p class="small lgerr" id="lgErr" hidden></p>
<button class="btn gold wide" id="lgGo">Přihlásit</button>
<div class="lgq">${window.ACCOUNTS.map((n) => `<button class="btn ghost${n === cur ? " on" : ""}" data-lg="${n}">👤 ${n}</button>`).join("")}</div>
${cur ? `<button class="btn ghost wide" id="lgOut">Odhlásit (hrát jako host)</button>` : ""}<button class="btn ghost wide" data-close>Zavřít</button>`,
    (b) => {
      const inp = b.querySelector("#lgNick"),
        err = b.querySelector("#lgErr");
      const tryIn = () => {
        const v = inp.value.trim(),
          n = window.ACCOUNTS.find((x) => x.toLowerCase() === v.toLowerCase());
        if (!n) {
          err.hidden = false;
          err.textContent = v
            ? `Účet „${v}“ neexistuje. Zkus One, Max nebo Bob.`
            : "Napiš přezdívku.";
          return;
        }
        if (n === cur) return closeModal();
        go(n);
      };
      b.querySelector("#lgGo").onclick = tryIn;
      inp.onkeydown = (e) => e.key === "Enter" && tryIn();
      b.querySelectorAll("[data-lg]").forEach(
        (x) => (x.onclick = () => (x.dataset.lg === cur ? closeModal() : go(x.dataset.lg))),
      );
      const o = b.querySelector("#lgOut");
      if (o) o.onclick = () => go("");
    },
  );
}
function settingsModal() {
  const l = A.S.lang,
    o = l === "es" ? "en" : "es",
    N = { en: "🇬🇧 Angličtina", es: "🇪🇸 Španělština" };
  openModal(
    `<h2>${uic("settings", "hico")} Nastavení</h2><p class="small">Učím se</p><div class="lpick big"><button data-sl="en" class="${l === "en" ? "on" : ""}"><span>🇬🇧</span><b>Angličtina</b></button><button data-sl="es" class="${l === "es" ? "on" : ""}"><span>🇪🇸</span><b>Španělština</b></button></div>
<p class="small">Postup v každém jazyce zůstává uložený. Teď: <b>${N[l]}</b>, přepnout na ${N[o]}.</p>
<div class="row2"><button class="btn ghost" id="stSnd">${SND.on ? "🔊 Zvuk: zapnutý" : "🔇 Zvuk: vypnutý"}</button><button class="btn ghost" id="stDev">🛠 Vývojářský režim: ${DEV() ? "zapnutý" : "vypnutý"}</button></div><button class="btn ghost wide" id="stTheme" style="margin-top:8px">${A.S.theme === "dark" ? "🌙 Vzhled: tmavý" : "☀️ Vzhled: světlý"}</button><button class="btn ghost wide" id="stAnn">${A.S.annOff ? "💬 Zprávy od postav: vypnuté" : "💬 Zprávy od postav: zapnuté"}</button><button class="btn ghost wide" id="stSpk">${speakLbl()}</button><button class="btn ghost wide" id="stMic">${MICI} Vyzkoušet mikrofon</button>${DEV() ? `<button class="btn ghost wide" id="stSnds" style="margin-bottom:8px">🔊 Ukázky zvuků (dev)</button>` : ""}<button class="btn ghost wide" id="stSt" style="margin-bottom:8px">⭐ Startovní slova (zopakovat)</button><button class="btn ghost wide" id="stAcct" style="margin-bottom:8px">👤 Účet: ${window.ACCT ? esc(window.ACCT) : "host – přihlásit"}</button><button class="btn wide" data-close>Hotovo</button>`,
    (b) => {
      b.querySelectorAll("[data-sl]").forEach(
        (x) =>
          (x.onclick = () => {
            if (x.dataset.sl !== A.S.lang) switchLang(x.dataset.sl);
            else closeModal();
          }),
      );
      b.querySelector("#stSnd").onclick = (e) => {
        SND.set(!SND.on);
        e.target.textContent = SND.on ? "🔊 Zvuk: zapnutý" : "🔇 Zvuk: vypnutý";
        render();
      };
      b.querySelector("#stTheme").onclick = (e) => {
        A.S.theme = A.S.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = A.S.theme;
        save();
        e.target.textContent = A.S.theme === "dark" ? "🌙 Vzhled: tmavý" : "☀️ Vzhled: světlý";
      };
      b.querySelector("#stAnn").onclick = (e) => {
        A.S.annOff = !A.S.annOff; // Z-204 f
        save();
        e.target.textContent = A.S.annOff
          ? "💬 Zprávy od postav: vypnuté"
          : "💬 Zprávy od postav: zapnuté";
        typeof annDraw === "function" && annDraw();
      };
      b.querySelector("#stSpk").onclick = (e) => {
        A.S.speakOn = !speakOn();
        A.S.speakMute = 0;
        A.S.speakDenied = 0; // znovu zkusit mikrofon
        save();
        (e.currentTarget || e.target.closest("button")).innerHTML = speakLbl();
      };
      b.querySelector("#stMic").onclick = () => {
        A.S.speakDenied = 0;
        A.S.speakMute = 0;
        save();
        const w = A.S.lang === "es" ? "hola" : "hello";
        openModal(
          `<h2>${MICI} Zkouška mikrofonu</h2><p class="avtap">👇 <b>Zmáčkni zelený mikrofon</b> ${MICI} a nahlas řekni <b>„${w}“</b>.</p><div class="ccard avmic" id="micT"></div>`,
          (m) =>
            speakBox(
              m.querySelector("#micT"),
              { answers: [w], strip: true, cs: w },
              () => setTimeout(() => (A.toast("✅ Mikrofon funguje!"), closeModal()), 900),
              () =>
                A.toast(
                  "🎤 Mluvení teď nejde – v prohlížeči povol mikrofon (ikona zámku vedle adresy).",
                ),
            ),
        );
      };
      b.querySelector("#stDev").onclick = () => {
        closeModal();
        devToggle();
      };
      b.querySelector("#stAcct").onclick = () => loginModal();
      b.querySelector("#stSt").onclick = () => {
        closeModal();
        starterHub();
      };
      const ss = b.querySelector("#stSnds");
      if (ss)
        ss.onclick = () => {
          closeModal();
          soundSamples();
        };
    },
  );
}
function renderStart() {
  if (!A.S.langPicked) return renderLangPick();
  body().innerHTML = `<div class="setup"><div class="startpic">${pic("house")}</div><h1>${bi({ en: "Your new town", es: "Tu nuevo pueblo", cs: "Tvoje nové město" })}</h1>
<p class="lead">Hra, ve které se učíš ${L() === "es" ? "španělsky" : "anglicky"} a s každým levelem buduješ vlastní městečko. Texty hry jsou ${L() === "es" ? "španělsky" : "anglicky"}; český překlad pod nimi zmizí, jakmile slovo umíš.</p>
<p><b>${bi({ en: "What is your name?", es: "¿Cómo te llamas?", cs: "Jak se jmenuješ?" })}</b></p>
<input class="tin" id="avName" maxlength="20" autocomplete="off" placeholder="Jakub"><button class="btn wide" id="avGo">${ui("start")}</button></div>`;
  const go = () => {
    const n = $("#avName").value.trim();
    if (!n) return A.toast("Napiš svoje jméno");
    P().name = n;
    save();
    render(); // Z-118: okno kapitoly 1 až při jejím otevření (po startovních slovech a prohlídce)
  };
  $("#avGo").onclick = go;
  $("#avName").addEventListener("keydown", (e) => {
    if (e.key === "Enter") go();
  });
}
function storyModal(n, then) {
  if (testPending()) return testInfo();
  if (n > LV.length) return then && then();
  const lv = LV[n - 1];
  if (!lv.story) return then && then();
  info(
    `${bi({ en: "Chapter", es: "Capítulo", cs: "Kapitola" })} ${lv.ch}: ${bi(CHS[lv.ch - 1].t)}`,
    lv.ch === 1 ? esc(lv.story.cs) : bi(lv.story),
    "start",
    then,
  );
}
