// Rozhraní: okno (modal), zadání slova (askWord), oslava, létající mince, bublina anglického slova, klávesnice na telefonu, nápověda podržením.

// ── modální okno ──
const modal = $("#cmodal"),
  mbody = $("#cmodalBody");
// Z-109 jedno tlačítko Zpět pro celou hru: kulaté zelené se zlatým lemem (img/ui/back.webp), vždy vlevo nahoře, 46 px
const backBtn = (attrs = 'data-go="tomap"', label = "Zpět") =>
  `<button class="ib backb" ${attrs} aria-label="${label}" title="${label}">${uic("back")}</button>`;
function openModal(html, bind, cls) {
  // Z-109 i okna mají Zpět vlevo nahoře (zamčené okno ho nemá – data-close se v něm maže)
  mbody.innerHTML = `<div class="mback">${backBtn("data-close", "Zavřít okno")}</div>` + html;
  document.querySelectorAll(".tip1").forEach((x) => x.remove());
  modal.className = cls || "";
  modal.hidden = false;
  if (bind) bind(mbody);
}
function closeModal() {
  modal.hidden = true;
  modal.className = "";
  mbody.innerHTML = "";
  // ranní okno / příjezdy se kontrolují jen při vykreslení mapy – když tehdy bylo otevřené jiné okno,
  // přeskočily se a ukázaly se až po dalším render() (třeba přepnutí dev režimu). Teď se zkusí znovu po zavření okna.
  if (typeof arrivals === "function" && view === "map")
    setTimeout(() => {
      const lv = $("#lvl");
      if (view === "map" && modal.hidden && !lv) arrivals();
    }, 400);
}
modal.addEventListener("click", (e) => {
  if (modal.classList.contains("lock") && !e.target.closest("[data-close]")) return;
  if (e.target === modal || e.target.closest("[data-close]")) closeModal();
});
// Z-96 zamčené okno (výběr mazlíčka) nejde zavřít; askWord v něm schová tlačítko Zavřít
new MutationObserver(() => {
  if (modal.classList.contains("lock"))
    mbody.querySelectorAll("[data-close]").forEach((b) => b.remove());
}).observe(mbody, { childList: true, subtree: true });
// 💡 nápověda při psaní (5. 12., Jakub): 1. klepnutí = první 2 písmena, 2. klepnutí = celé slovo.
// Žárovka je přímo v políčku vpravo, takže je vidět i s otevřenou klávesnicí.
const hintN = (a) => (String(a).length <= 2 ? 1 : 2);
// 15. 12. (Jakub): člen na začátku (el, la, los, las, un, una…, the, a, an) se do nápovědy nepočítá –
// 1. nápověda ukáže člen + první 2 písmena samotného slova („el pe…“), ne jen „el…“
const hintPre = (w) => {
  const m = String(w).match(/^((?:el|la|los|las|lo|un|una|unos|unas|the|a|an)\s+|[¿¡]+)(.*)$/i);
  if (m && m[2]) {
    const r = hintPre(m[2]);
    return m[1] + r;
  }
  return w.slice(0, hintN(w)) + "…";
};
// nápověda se ukáže v zadání (místo „?“ v mezeře věty, jinak pod českým slovem v rámečku), ne v políčku (5. 12.)
function showHintIn(scope, txt) {
  if (!scope) return;
  const g = scope.querySelector(".gap span");
  if (g) {
    if (g.dataset.q === undefined) g.dataset.q = g.textContent;
    g.textContent = txt || g.dataset.q;
    g.classList.toggle("gaph", !!txt);
    return;
  }
  const box = scope.querySelector(".qtext,.dqcs,.ask,.ktask");
  if (!box) return;
  let h = box.querySelector(".qhint");
  if (!txt) return h && h.remove();
  if (!h) {
    h = document.createElement("span");
    h.className = "qhint";
    box.appendChild(h);
  }
  h.textContent = txt;
}
// 5. 12. (4), Jakub: nápověda jen po dobu, kdy hráč DRŽÍ prst na 💡. Zadání (české slovo / „?“ v mezeře)
// se dočasně nahradí nápovědou: 1. podržení = první 2 písmena, 2. a další = celé slovo. Po puštění se zadání vrátí.
// Nic se neposouvá a fokus zůstává v políčku (klávesnice).
function swapPrompt(scope, txt) {
  if (!scope) return;
  const t = scope.querySelector(".gap span") || scope.querySelector(".qtext,.dqcs,.ask,.ktask");
  if (!t) return;
  if (txt) {
    if (t.dataset.orig === undefined) {
      t.dataset.orig = t.innerHTML;
      t.style.minWidth = t.offsetWidth + "px";
      t.style.minHeight = t.offsetHeight + "px";
    }
    t.innerHTML = `<span class="hshow">${esc(txt)}</span>`;
  } else if (t.dataset.orig !== undefined) {
    t.innerHTML = t.dataset.orig;
    delete t.dataset.orig;
    t.style.minWidth = t.style.minHeight = "";
  }
}
function holdBulb(btns, scope, word, onLevel) {
  const st = { lv: 0, on: false };
  const w = String(word);
  // zpoždění podržení (5. 12.): nápověda až po 450 ms držení, krátké klepnutí ani dvojklik nic nespustí
  let tm = 0;
  const down = (e) => {
    e.preventDefault();
    clearTimeout(tm);
    tm = setTimeout(() => show(e), 450);
  };
  const show = (e) => {
    if (st.on) return;
    st.on = true;
    st.lv = Math.min(st.lv + 1, 2);
    honHint(); // Z-175 c
    swapPrompt(scope, st.lv >= 2 ? w : hintPre(w));
    onLevel && onLevel(st.lv);
    if (st.lv >= 2)
      try {
        A.say(w);
      } catch (x) {}
  };
  const hide = () => {
    clearTimeout(tm);
    if (!st.on) return;
    st.on = false;
    swapPrompt(scope, null);
  };
  btns.filter(Boolean).forEach((b) => {
    b.addEventListener("pointerdown", down);
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach((t) =>
      b.addEventListener(t, hide),
    );
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.onclick = (e) => e.preventDefault();
  });
  return st;
}
function hintTip(el) {
  if (el && typeof tipOnce === "function")
    tipOnce(
      "hintbulb2",
      el,
      "💡 Nevíš? <b>Podrž</b> žárovku: poprvé uvidíš první 2 písmena, podruhé celé slovo. Pustíš = zmizí.",
    );
}
function askWord({
  title,
  top = "",
  cs,
  answers,
  strip = true,
  okHtml,
  onOk,
  srsOff,
  noPokyn,
  titleFirst,
  noCs,
}) {
  // 21. 12. (Jakub): české slovo stejné v jednotném i množném čísle (cibule) → uznat oba tvary
  if (typeof sgAlso === "function" && Array.isArray(answers)) answers = sgAlso(cs, answers);
  // tries = chybné pokusy; hl = úroveň nápovědy (0 nic, 1 začátek slova, 2 celé slovo);
  // po celém slově se musí napsat ještě jednou zpaměti (again)
  let tries = 0,
    hl = 0,
    again = false;
  openModal(
    `${titleFirst ? `<h2>${title}</h2>${top}` : `${top}<h2>${title}</h2>`}${noPokyn ? "" : `<p class="pokyn">${bi(writeIn())}</p>`}${noCs ? "" : `<b class="qtext ask">${esc(cs)}</b>`}
<div class="ainw"><textarea rows="1" class="ain" lang="${L()}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></textarea><p class="hintv" hidden></p><button type="button" class="hbi" aria-label="Nápověda">💡</button></div>
<p class="amsg"></p><div class="row3"><button class="btn ghost" data-close>${ui("close")}</button><button class="btn ghost" id="ahb">💡 Nápověda</button><button class="btn" id="aok">${okHtml || ui("ok")}</button></div>`,
    (b) => {
      const inp = b.querySelector(".ain"),
        msg = b.querySelector(".amsg"),
        hb = b.querySelector("#ahb"),
        hp = b.querySelector(".hintv"),
        hw = b.querySelector(".ainw"),
        a0 = answers[0];
      hb.innerHTML = "💡 Podrž";
      holdBulb([hb, b.querySelector(".hbi")], b, a0, (lv) => {
        hl = lv;
        hb.innerHTML = "💡 Podrž";
      });
      setTimeout(() => hintTip(b.querySelector(".hbi")), 400);
      const go = () => {
        const r = check(inp.value, answers, strip);
        if (r.s === "ok" || r.s === "accent") {
          r.bad = tries > 0 || hl > 0;
          r.hint = hl > 0;
          if (!srsOff) SR.res(cs, answers, !r.bad);
          onOk(r);
        } else if (r.s !== "empty") {
          tries++;
          inp.classList.remove("shake");
          void inp.offsetWidth;
          (inp.classList.add("shake"), SND.play("wrong"));
          msg.className = "amsg";
          msg.innerHTML = tries >= 2 ? "Podrž 💡 pro nápovědu." : "Zkus to znovu.";
        }
      };
      b.querySelector("#aok").onclick = go;
      autoOk(inp, (v) => check(v, answers, strip).s === "ok", go, answers);
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          go();
        }
      });
      setTimeout(() => inp.focus(), 50);
    },
  );
}
function info(title, text, btn = "close", then) {
  openModal(
    `<h2>${title}</h2><p>${text}</p><button class="btn wide" id="iok">${ui(btn)}</button>`,
    (b) =>
      (b.querySelector("#iok").onclick = () => {
        closeModal();
        then && then();
      }),
  );
}
// ── oslava ──
const EXCL = { en: ["Nice!", "Awesome!", "Well done!"], es: ["¡Olé!", "¡Genial!", "¡Bravo!"] };
// Z-168 f: oslava za běhu výkladu, lekce nebo testu se odloží a ukáže se po návratu na mapu
const partyBusy = () => {
  const xo = document.getElementById("xov");
  return view === "lesson" || view === "test" || !!(xo && !xo.hidden);
};
const PARTYQ = [];
function partyFlush() {
  if (!PARTYQ.length || partyBusy() || view !== "map" || $("#lvl")) return;
  const f = PARTYQ.shift();
  setTimeout(f, 250);
}
function party(label, big, sub, art, ms = 4200, cls = "") {
  if (partyBusy())
    return new Promise((res) => PARTYQ.push(() => party(label, big, sub, art, ms, cls).then(res)));
  const old = $("#lvl");
  if (old) old.remove();
  const col = ["#ff5c8a", "#ffd23f", "#4cc26a", "#2b5bd7", "#ff8a3d", "#9b5cff"];
  const conf = Array.from({ length: 50 }, () => {
    const a = Math.random() * Math.PI * 2,
      d = 120 + Math.random() * 180;
    return `<i class="cf" style="--x:${(Math.cos(a) * d) | 0}px;--y:${(Math.sin(a) * d - 50) | 0}px;--r:${(Math.random() * 720 - 360) | 0}deg;background:${pick(col)};animation-delay:${(Math.random() * 0.2).toFixed(2)}s"></i>`;
  }).join("");
  const o = document.createElement("div");
  o.id = "lvl";
  // 6. 12. (Jakub, varianta A): nová oslava – počítač i telefon
  const nx = true; // 6. 12. 21:39 Jakub: i na telefonu
  if (nx) {
    const g = (P() || {}).g,
      pk = (C().pet || {}).kind,
      hero = g ? `<img src="img/map/${g === "f" ? "girl" : "boy"}.webp" alt="">` : art,
      pet =
        g && (pk === "dog" || pk === "cat")
          ? `<div class="nx-pet"><img src="img/map/${pk}.webp" alt=""></div>`
          : "",
      sp = Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3,
          d = 110 + Math.random() * 80;
        return `<i class="nx-sp" style="--s:${(14 + Math.random() * 14) | 0}px;--x:${(Math.cos(a) * d) | 0}px;--y:${(Math.sin(a) * d - 20) | 0}px;--d:${(0.35 + Math.random() * 0.5).toFixed(2)}s"></i>`;
      }).join("");
    o.className = "nx" + (cls ? " " + cls : ""); // Z-171 „badge“ = menší zlatá oslava odznaku
    o.innerHTML = `<div class="nx-card">${conf}<div class="nx-stage"><div class="nx-rays"></div><div class="nx-halo"></div><div class="nx-shadow"></div><div class="nx-hero">${hero}</div>${pet}${sp}</div><div class="nx-ribbon">${label}</div><div class="nx-say">${esc(pick(EXCL[L()]))}</div><div class="nx-big">${big}</div><div class="nx-sub">${sub}</div><button class="nx-go">Pokračovat →</button></div>`;
    ms += 1200;
  } else
    o.innerHTML = `<div class="lv-box">${conf}<div class="lv-say">${esc(pick(EXCL[L()]))}</div><div class="lv-crit">${art}</div><div class="lv-shadow"></div><div class="lv-label">${label}</div><div class="lv-num lv-mid">${big}</div><div class="lv-sub">${sub}</div></div>`;
  document.body.appendChild(o);
  return new Promise((res) => {
    const close = () => {
      if (!o.isConnected || o.classList.contains("out")) return;
      o.classList.add("out");
      setTimeout(() => {
        o.remove();
        res();
        partyFlush();
      }, 350);
    };
    o.addEventListener("pointerdown", close);
    o.addEventListener("click", close);
    setTimeout(close, ms);
  });
}
function fly(el, text) {
  const r = el.getBoundingClientRect(),
    f = document.createElement("div");
  f.className = "fly";
  f.textContent = text;
  f.style.left = r.left + r.width / 2 + "px";
  f.style.top = r.top + "px";
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1100);
  const pill = $("#cRes");
  if (pill) {
    pill.classList.remove("bump");
    void pill.offsetWidth;
    pill.classList.add("bump");
  }
}
// ── Z-33: anglická slova v UI – poprvé bublina „🆕 sow = zasít“, pak podržením / klepnutím na slovo ──
function twBubble() {
  const S = A.S,
    seen = S.twSeen || (S.twSeen = {});
  const el = [...document.querySelectorAll("#cityBody .tw")].find(
    (x) => !seen[x.dataset.tw] && x.getBoundingClientRect().width,
  );
  if (!el) return;
  seen[el.dataset.tw] = 1;
  save();
  const r = el.getBoundingClientRect(),
    b = document.createElement("div");
  b.className = "twb";
  b.textContent = `🆕 ${el.dataset.tw} = ${el.dataset.cs}`;
  b.style.left = Math.max(8, Math.min(innerWidth - 200, r.left)) + "px";
  b.style.top = r.bottom + 6 + scrollY + "px";
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 3500);
}
let TWT = null;
document.addEventListener(
  "pointerdown",
  (e) => {
    const t = e.target.closest(".tw");
    if (!t) return;
    TWT = setTimeout(() => {
      A.toast(`${t.dataset.tw} = ${t.dataset.cs}`);
      TWT = "done";
    }, 450);
  },
  true,
);
document.addEventListener(
  "pointerup",
  (e) => {
    if (TWT && TWT !== "done") clearTimeout(TWT);
    if (TWT === "done") {
      e.preventDefault();
      e.stopPropagation();
    }
    TWT = null;
  },
  true,
);
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest(".tw") && e.target.closest(".tw").dataset.hold) e.stopPropagation();
  },
  true,
);
// ── Z-27: klávesnice na telefonu nezakryje úkol ──
// Z-27 klávesnice: zjistí ji podle zmenšení viditelné výšky (i s interactive-widget=resizes-content), přepne body.kbd a posune zadání nad klávesnici
if (window.visualViewport) {
  const vv = visualViewport;
  let baseH = 0,
    baseW = 0;
  const typing = () => {
    const f = document.activeElement;
    return (
      f &&
      /INPUT|TEXTAREA/.test(f.tagName) &&
      !f.readOnly &&
      !/checkbox|radio|range|button/.test(f.type || "")
    );
  };
  const fit = () => {
    if (Math.abs(innerWidth - baseW) > 40) {
      baseW = innerWidth;
      baseH = 0;
    }
    if (!typing() || vv.height > baseH) baseH = Math.max(baseH, vv.height);
    // 5. 12.: záloha pro telefony, kde se výchozí výška změří špatně – viditelná výška pod 70 % displeje při psaní = klávesnice
    const kb = typing() && (baseH - vv.height > 120 || vv.height < (screen.height || 800) * 0.7);
    const was = document.body.classList.contains("kbd");
    document.body.classList.toggle("kbd", kb);
    document.documentElement.style.setProperty("--vvh", vv.height + "px");
    if (kb && !was) setTimeout(kbScroll, 80);
    if (typeof view !== "undefined" && view === "map" && !fit.mh) fit.mh = vv.height; // 13. 12.: první fokus/klepnutí na mapě nesmí mapu zbytečně překreslit
    // Z-159 a: mapa se počítá podle výšky plochy při vykreslení – když se po psaní (pojmenování mazlíčka) zavře
    // klávesnice, mapa by zůstala zmenšená; po zavření klávesnice ji překreslit přes celou plochu
    if (
      !kb &&
      typeof view !== "undefined" &&
      view === "map" &&
      Math.abs(vv.height - (fit.mh || 0)) > 80
    ) {
      clearTimeout(fit.t);
      const go = (n) => {
        if (view !== "map" || typing()) return;
        if (!$("#cmodal").hidden) return n < 40 && (fit.t = setTimeout(() => go(n + 1), 500)); // po zavření okna
        fit.mh = vv.height;
        render();
      };
      fit.t = setTimeout(() => go(0), 250);
    }
  };
  vv.addEventListener("resize", fit);
  vv.addEventListener("scroll", () =>
    document.documentElement.style.setProperty("--vvh", vv.height + "px"),
  );
  document.addEventListener("focusin", () => setTimeout(fit, 350));
  document.addEventListener("focusout", () => setTimeout(fit, 120));
  baseH = vv.height;
  baseW = innerWidth;
}
// klepnutí na jakékoli tlačítko 💡 nesmí vzít fokus políčku → klávesnice zůstane, obrazovka neposkočí (5. 12.)
document.addEventListener(
  "pointerdown",
  (e) => {
    if (e.target.closest(".hintb,.hintb2,.hintb3,.hbi,#ahb,#wHint,#dHint")) e.preventDefault();
  },
  true,
);
function kbScroll() {
  const f = document.activeElement;
  if (!f || !/INPUT|TEXTAREA/.test(f.tagName)) return;
  const m = $("#cmodal");
  if (m && !m.hidden && m.contains(f)) {
    const sh = f.closest(".sheet");
    if (sh) sh.scrollTop = 0;
    m.scrollTop = 0;
    return kbKeep();
  }
  // začátek bloku se zadáním (obrázek + české slovo), ne střed pole
  const box = f.closest(".wbox") || f.closest(".card") || f.closest(".ask") || f;
  box.scrollIntoView({ block: "start", behavior: "auto" });
  kbKeep();
}
// 5. 12.: s otevřenou klávesnicí musí být vidět políčko i tlačítka OK / 💡 pod ním.
// Volá se po otevření klávesnice a po každé změně nad políčkem (nápověda, chyba), posun jen o rozdíl, nic neskáče.
function kbKeep() {
  const f = document.activeElement;
  if (!f || !/INPUT|TEXTAREA/.test(f.tagName)) return;
  const vh = window.visualViewport ? visualViewport.height : innerHeight,
    box = f.closest(".wbox,.sheet,.card,.ask,.dwrap") || f.parentElement,
    row =
      box && [...box.querySelectorAll(".hrow2,.row2,.row3,#aok,#dwok")].find((x) => x.offsetParent),
    fr = f.getBoundingClientRect(),
    want = row ? Math.max(fr.bottom, row.getBoundingClientRect().bottom) : fr.bottom,
    sc = f.closest(".sheet,.learnfs") || null;
  let d = want - (vh - 56); // rezerva pro lištu klávesnice (návrhy slov) a okraj
  if (d <= 0) return;
  d = Math.min(d, fr.top - 8); // políčko nesmí odjet nahoru mimo obrazovku
  // 15. 12.: u karet se zadáním nad políčkem nesmí odjet ani zadání (česká věta) pod horní lištu
  const cd = f.closest(".card.cc");
  if (cd) {
    d = Math.min(d, cd.getBoundingClientRect().top - hdBot(cd) - 6);
  }
  if (d <= 0) return;
  if (sc && sc.scrollHeight > sc.clientHeight) sc.scrollTop += d;
  else scrollBy(0, d);
}
// 15. 12. (Jakub): po správné odpovědi přejít na další kartu tak, aby bylo vidět ZADÁNÍ (česká věta) těsně pod lištou,
// ne políčko uprostřed (to odsunulo větu pod horní lištu). S klávesnicí se políčko dorovná, ale zadání nesmí zmizet.
// spodní hrana lepicí hlavičky nad prvkem (lišta cvičení přes celou obrazovku, jinak hlavička budovy)
function hdBot(el) {
  const fs = el.closest(".learnfs"),
    hd = fs ? fs.querySelector(".lfh") : document.querySelector("#city .thead");
  return hd && hd.offsetParent ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
}
function cardTo(inp) {
  if (!inp) return;
  const card = inp.closest(".card") || inp;
  const top = hdBot(card);
  const sc = card.closest(".sheet,.learnfs");
  const d = card.getBoundingClientRect().top - top - 8;
  if (sc && sc.scrollHeight > sc.clientHeight) sc.scrollBy({ top: d, behavior: "smooth" });
  else scrollBy({ top: d, behavior: "smooth" });
}
function okFlash() {
  SND.correct("answer");
  const f = document.createElement("div");
  f.className = "okflash";
  f.textContent = "✓";
  document.body.appendChild(f);
  sparkle(f);
  setTimeout(() => f.remove(), 650);
}
// Z-87 nápověda podržením: bublina NAD řádkem (prst ji nezakrývá), velké písmo, dokud prst drží + 1,5 s po puštění
// 6. 12. (Jakub): jen jeden popisek nápovědy (žárovka / „💡 Nápověda“) – druhý nápis „Podrž pro nápovědu“ pryč
const HOLDL = "";
let HB = null,
  HBt = 0;
function hintShow(row, html) {
  honHint(); // Z-175 c nápověda snižuje odměnu
  clearTimeout(HBt);
  if (!HB) {
    HB = document.createElement("div");
    HB.className = "hbub";
    HB.setAttribute("role", "status");
    document.body.appendChild(HB);
  }
  HB.innerHTML = html;
  HB.hidden = false;
  const r = row.getBoundingClientRect(),
    W = innerWidth;
  HB.style.maxWidth = Math.min(W - 16, 520) + "px";
  HB.style.left = "8px";
  HB.style.top = "0px";
  const bw = HB.offsetWidth,
    bh = HB.offsetHeight;
  let x = Math.max(8, Math.min(W - bw - 8, r.left));
  let y = r.top - bh - 10;
  if (y < 8) y = Math.min(innerHeight - bh - 8, r.bottom + 10 + 60);
  HB.style.left = x + "px";
  HB.style.top = y + "px";
  HB.classList.toggle("below", y > r.top);
}
function hintHide(d = 1500) {
  clearTimeout(HBt);
  HBt = setTimeout(() => {
    if (HB) HB.hidden = true;
  }, d);
}
window.hintShow = hintShow;
window.hintHide = hintHide;
// obecné „podrž“: el = kde se drží, row = nad čím se ukáže bublina, html() = obsah; onPeek = poprvé ukázáno
function holdHint(el, row, html, onPeek, ok = () => true) {
  let tm;
  const end = () => {
    clearTimeout(tm);
    hintHide();
  };
  el.addEventListener("pointerdown", () => {
    if (!ok()) return;
    tm = setTimeout(() => {
      hintShow(row, html());
      onPeek && onPeek();
    }, 450);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => el.addEventListener(ev, end));
  el.addEventListener("contextmenu", (e) => e.preventDefault());
}
function holdPeek(root, def) {
  if (!root) return;
  root.querySelectorAll(".hold").forEach((h) => {
    if (h.dataset.hh) return;
    h.dataset.hh = 1;
    const alt = h.dataset.alt || def;
    holdHint(
      h,
      h.closest("p,.cs,.crow,div") || h,
      () => `<b>${esc(alt)}</b>`,
      () => {
        h.classList.add("peek");
        h.dispatchEvent(new CustomEvent("peek", { bubbles: true }));
      },
    );
  });
}

// Z-125 b: české skloňování „1 slovo / 2–4 slova / 5 slov“
const nSlov = (n) => `${n} ${n === 1 ? "slovo" : n >= 2 && n <= 4 ? "slova" : "slov"}`;
