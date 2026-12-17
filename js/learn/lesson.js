// Lekce: výběr položek kola, nápověda k ovládání, začátek a průběh lekce, konec kola.

// ── lekce ──
function weighted(pool, n) {
  const items = pool.map((i) => {
      const s = st(i.id);
      return { i, w: 1 + Math.max(0, NEED - s.c) * 1.5 + Math.min(s.w, 4) * 0.6 + i.lv * 0.3 };
    }),
    out = [];
  while (out.length < n && items.length) {
    let r = Math.random() * items.reduce((a, b) => a + b.w, 0),
      k = 0;
    while ((r -= items[k].w) > 0 && k < items.length - 1) k++;
    out.push(items.splice(k, 1)[0].i);
  }
  return out;
}
// 5. 12. (Jakub): rozpracovaný krok učení (1/5 … 4/5) se ukládá hned, po odchodu na mapu a návratu
// hra pokračuje tam, kde hráč skončil (c.lstep[klíč levelu] = krok)
const lstepGet = (key) => {
  const s = C().lstep;
  return (s && +s[key]) || 1;
};
function startBLesson(src, learn) {
  clearTimeout(nextT);
  LS = {
    practice: false,
    lang: L(),
    src,
    // Z-114 v jedné lekci nic zaměnitelného a nikdy lidé spolu s rodinou
    items: shuffle(peopleFamilyApart(noConf(src.lv.w))), // 13. 12. (Jakub): jen látka levelu
    learn: learn ? lstepGet(src.key) : 0,
  };
  view = "lesson";
  render();
  toTop();
  firstHelp();
}
function roundItems(practice) {
  const c = C();
  if (practice)
    return shuffle(
      peopleFamilyApart(
        noConf(
          weighted(
            ALL.filter((i) => i.lv < c.lv),
            6,
          ),
        ),
      ),
    );
  const nw = LV[c.lv - 1][c.part],
    older = LV.slice(0, c.lv - 1).flatMap((l) => l[c.part]);
  // 13. 12. (Jakub): nový level jen s vlastní látkou – bez vět z dřívějších levelů (opakování je v 🔁 a krmení)
  void older;
  return shuffle(peopleFamilyApart(noConf(nw.concat(chwLessonItems())))); // Z-163 c
}
// ── nápověda k ovládání (poprvé) ──
// 6. 12. (Jakub): hned tady se ověří reproduktor a mikrofon (povolení prohlížeče), ať od teď zvuk plně funguje.
// Při prvním zobrazení se musí obojí odškrtnout (nebo zvolit „bez mikrofonu“), pak teprve jde pokračovat.
function helpHTML(need) {
  const es = L() === "es",
    w = es ? "hola" : "hello";
  return `<h2>Jak se tu učí</h2>
<div class="avchk">
 <p class="avh">🔊 ${MICI} Nejdřív zkontroluj zvuk</p>
 <div class="avrow" id="avSnd"><button class="btn ghost" type="button" id="avPlay">🔊 Přehrát</button><span><b>Reproduktor</b><small>Klepni a poslouchej – ozve se „${w}“.</small></span><label class="avok"><input type="checkbox" id="avSndOk"><i></i>Slyším</label></div>
 <div class="avrow" id="avMic"><button class="btn ghost" type="button" id="avMicGo">${MICI} Vyzkoušet</button><span><b>Mikrofon</b><small>Prohlížeč se zeptá na povolení – klepni <b>Povolit</b>. Pak řekni „${w}“.</small></span><label class="avok"><input type="checkbox" id="avMicOk"><i></i>Funguje</label></div>
 <div id="avMicBox"></div>
 <button class="btn ghost sm" type="button" id="avNoMic">Nemám mikrofon – budu jen psát</button>
</div>
<ol class="howto">
<li><b>🃏 Kartičky</b><span>Nová slova uvidíš na velkých kartičkách s obrázkem, ${es ? "španělsky" : "anglicky"} i česky. Listuješ šipkou nebo prstem, nic nepíšeš.</span></li>
<li><b>👂 Poznej</b><span>Slyšíš nebo vidíš slovo a klepneš na správný obrázek – a pak obráceně.</span></li>
<li><b>🔀 Spoj</b><span>Přetáhni překlad na správné české slovo. Jde to i klepnutím: nejdřív na překlad, pak na slovo.</span></li>
<li><b>↔️ Doplň druhou stranu</b><span>V tabulce chybí u každého řádku jedna strana – vyber, co tam patří.</span></li>
<li><b>${MICI} Řekni</b><span>Slovo nebo větu řekneš nahlas do mikrofonu.</span></li>
<li><b>✏️ Napiš</b><span>Napiš překlad z češtiny. Správná odpověď se přijme sama a blikne zelená ✓. Enter = zkontrolovat.</span></li>
</ol>
<p class="howtip">💡 <b>Nápověda:</b> když nevíš, <b>podrž žárovku 💡</b> v políčku – poprvé uvidíš začátek slova, podruhé celou odpověď. Odpověď s nápovědou se ale <b>nepočítá jako hotová</b>: slovo se ti vrátí a napíšeš ho ještě jednou sám. Teprve pak je uznané jako správné.</p>
<div class="howtip micexp"><b>${MICI} Napiš, nebo řekni</b><div class="mxrow"><span class="mxf"></span><span class="micsq mxm"><img src="img/ui/mic.svg?v=1" alt=""></span><span><b>1. kolo:</b> odpověď můžeš <b>napsat</b>, nebo klepnout na zelený mikrofon a <b>říct ji nahlas</b>.</span></div><div class="mxrow"><span class="mxf"></span><img class="nomicimg mxn" src="img/ui/nomic.svg?v=1" alt=""><span><b>2. kolo</b> (přesně${L() === "es" ? " s diakritikou" : ""}): přeškrtnutý mikrofon = musíš <b>napsat</b>. Tak se naučíš i správný pravopis.</span></div></div>
<p class="howtip">✌️ <b>2× správně</b> a máš to. Napoprvé projde odpověď i bez otazníku${es ? " a diakritiky" : ""}, podruhé už musí být přesně${es ? " (otazník i diakritika)" : " (u otázky otazník)"}.</p>
<p class="howtip">🪙 <b>Odměna:</b> za každou správnou odpověď dostáváš mince. Za ně si pak koupíš zvířata do zoo, nábytek do domu, semínka na farmu a spoustu dalších věcí – čím víc se naučíš, tím hezčí město budeš mít. Návod otevřeš znovu přes <b>?</b> nahoře.</p>
<button class="btn wide" id="hok"${need ? " disabled" : ""}>${bi({ en: "Got it, let's go!", es: "¡Entendido, vamos!", cs: "Rozumím, jdeme na to!" })}</button>
${need ? `<p class="avneed" id="avNeed">Nejdřív odškrtni reproduktor i mikrofon.</p>` : ""}`;
}
function showHelp(then, need) {
  openModal(helpHTML(need), (b) => {
    const ok = b.querySelector("#hok"),
      sOk = b.querySelector("#avSndOk"),
      mOk = b.querySelector("#avMicOk"),
      w = L() === "es" ? "hola" : "hello";
    const upd = () => {
      b.querySelector("#avSnd").classList.toggle("done", sOk.checked);
      b.querySelector("#avMic").classList.toggle("done", mOk.checked);
      if (need) {
        ok.disabled = !(sOk.checked && mOk.checked);
        const n = b.querySelector("#avNeed");
        if (n) n.hidden = !ok.disabled;
      }
    };
    sOk.onchange = upd;
    mOk.onchange = upd;
    b.querySelector("#avPlay").onclick = () => {
      if (!SND.on) SND.set(true);
      A.say(w);
    };
    b.querySelector("#avMicGo").onclick = async () => {
      A.S.speakOn = true;
      A.S.speakDenied = 0;
      A.S.speakMute = 0;
      A.S.speakPriv = 1;
      save();
      const box = b.querySelector("#avMicBox");
      // povolení mikrofonu hned teď (prohlížeč / telefon se zeptá jen jednou)
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const st = await navigator.mediaDevices.getUserMedia({ audio: true });
          st.getTracks().forEach((t) => t.stop());
        }
      } catch (e) {
        box.innerHTML = `<p class="avbad">${MICI} Mikrofon není povolený. Klepni na ikonu zámku vedle adresy stránky → Mikrofon → <b>Povolit</b> a zkus to znovu.</p>`;
        return;
      }
      if (!sttCan()) {
        box.innerHTML = `<p class="avbad">Tenhle prohlížeč neumí rozpoznat řeč. Mikrofon je povolený, ale mluvení se nahradí psaním. (Nejlépe funguje Chrome.)</p>`;
        return;
      }
      box.innerHTML = `<p class="avtap">👇 <b>Zmáčkni zelený mikrofon</b> ${MICI} a nahlas řekni <b>„${w}“</b>.</p><div class="ccard avmic" id="avMicT"></div>`;
      speakBox(
        box.querySelector("#avMicT"),
        { answers: [w], strip: true, cs: w },
        () => {
          mOk.checked = true;
          upd();
          setTimeout(() => (box.innerHTML = `<p class="avgood">✅ Mikrofon funguje!</p>`), 900);
        },
        () =>
          (box.innerHTML = `<p class="avbad">Mluvení teď nejde. Povol mikrofon v prohlížeči (ikona zámku vedle adresy) a zkus to znovu.</p>`),
      );
    };
    b.querySelector("#avNoMic").onclick = () => {
      A.S.speakOn = false;
      save();
      mOk.checked = true;
      upd();
      A.toast("✍️ Mluvení vypnuté – místo něj budeš psát. Zapneš ho v ⚙️ Nastavení.");
    };
    upd();
    ok.onclick = () => {
      if (ok.disabled) return;
      closeModal();
      then && then();
    };
  });
}
function firstHelp() {
  const S = A.S;
  S.helpSeen = S.helpSeen || {};
  if (S.helpSeen[L()]) return;
  S.helpSeen[L()] = 1;
  save();
  setTimeout(() => showHelp(null, true), 150);
}
const helpBtn = `<button class="ib" data-act="help" aria-label="Nápověda">?</button>`;
// ── nová látka: ukázat → spojit, pak lekce (psaní) ──
// zdroj lekce: hlavní budova, nebo level jiné budovy (LS.src)
function SRC() {
  const c = C();
  if (LS && LS.src) return LS.src;
  return {
    key: c.lv + c.part,
    lv: LV[Math.min(c.lv, LV.length) - 1],
    older: LV.slice(0, c.lv - 1).flatMap((l) => l.w),
    rk: "L" + c.lv,
  };
}
// Z-95b jen jednoznačný obrázek (kartička, barva, číslo, kresba); emoji → textová kartička
const picOK = (h) => (/<img|<svg|cswatch|numtile/.test(String(h || "")) ? h : "");
// ── Z-80 víc opakování nového slova: Kartičky → Poznej → (Spoj) → Doplň druhou stranu → Napiš ──
// položka: {id, w:[cizí tvary], cs, pic:HTML obrázku nebo "", say}
function expSee(it) {
  const c = C(),
    e = c.exp || (c.exp = {});
  e[it.id] = (e[it.id] || 0) + 1;
}
const expBadge = (it) =>
  DEV()
    ? `<span class="xbadge" title="Kolikrát hráč slovo viděl (dev)">👁 ${(C().exp || {})[it.id] || 0}</span>`
    : "";
const dPic = (it, cls = "dpic") =>
  it.pic
    ? `<span class="${cls}">${it.pic}</span>`
    : `<span class="${cls} dtxt"><b>${esc(it.cs)}</b></span>`;
// 8. 12. (Jakub): před odpovědí jen pravidlo z poznámky („+s“, „výjimka“), ne celý příklad „1 fresa → 3 fresas“ – ten
// prozradí odpověď. Celá poznámka se ukáže po odpovědi (info níže).
function noteRule(n) {
  if (!n) return "";
  if (!/^1 .+ → 3 /.test(n)) return n;
  const m = n.match(/\(([^)]+)\)\s*$/);
  return m ? `množné číslo: ${m[1]}` : "";
}
function startLesson(practice) {
  const c = C();
  if (!practice && (pending() || c.lv > LV.length || testPending())) return;
  if (!practice && mainLocked()) return dayLocked() ? dayEndCard() : mainDoneCard(); // Z-160 1 level hlavní budovy denně
  if (!practice) {
    const ch = needChWords();
    if (ch) return chWordsRun(ch);
  }
  clearTimeout(nextT);
  LS = {
    practice,
    lang: L(),
    items: roundItems(practice),
    learn: !practice && needLearn() ? lstepGet(C().lv + C().part) : 0,
  };
  view = "lesson";
  // Z-156 c: kdo level rozehrál před aktualizací (učení už má za sebou) a velký výklad ještě neviděl, uvidí ho teď
  const xl = !practice && !LS.learn && LV[c.lv - 1] ? xFor(LV[c.lv - 1]) : "";
  if (xl && !xSeen(xl)) {
    render();
    return explainShow(body(), xl, {
      auto: true,
      sub: `Kapitola ${LV[c.lv - 1].ch} · ${LV[c.lv - 1].t.cs}`,
      onDone: () => {
        render();
        toTop();
        firstHelp();
      },
    });
  }
  render();
  toTop();
  firstHelp();
}
function renderLesson() {
  const c = C(),
    Lg = L(),
    lv = SRC().lv;
  const head = LS.practice
    ? ui("practice")
    : `${ui("level")} ${c.lv} · ${ui(c.part === "w" ? "words" : "sents")}`;
  body().innerHTML = `<div class="thead">${backBtn('id="lBack"', "Mapa")}<div class="tt"><b>${LS.practice ? esc(Lg === "es" ? "Práctica" : "Practice") : esc(lv.t[Lg])}</b><small>${LS.practice ? "procvičování" : `${esc(lv.t.cs)} · ${lv.w[0].t === "w" ? "slova" : "věty"}`}</small></div>${!LS.practice && (gData(lv) || xFor(lv) || xTopics().length) ? `<button class="ib gbulb" data-act="gram" aria-label="Jak se to tvoří">💡</button>` : ""}${helpBtn}</div>${LS.practice ? "" : ((n) => `<div class="stepbar"><button class="stback" type="button" data-lstback="1" aria-label="Předchozí krok">‹ Zpět</button><div class="segs">${"<i class='ok'></i>".repeat(n - 1)}<i class="on"></i></div><span><b>${n}/${n}</b> ✏️ Napiš</span></div>`)(lv.w[0].t === "w" ? 6 : 7)}<div id="lList"></div><p class="help">Podrž český text pro nápovědu (bez odměny) · Enter = zkontrolovat</p>`;
  $("#lBack").onclick = () => {
    clearTimeout(nextT);
    view = LS && LS.src ? LS.src.back : "map";
    LS = null;
    render();
  };
  if (!LS.practice) lstepBackBind();
  const list = $("#lList"),
    cards = [],
    spk = "L" + c.lv + c.part; // Z-140 kvóta mluvicích kroků na průchod levelem
  speakReset(spk);
  LS.items.forEach((it) => {
    if (!LS.practice) expSee(it);
    const isNew = !LS.practice && (LS.src ? lv.w.includes(it) : it.lv === c.lv),
      ans = tx(it, Lg),
      rew = RW[it.t],
      el = document.createElement("div"),
      s0 = st(it.id),
      // 6. 12. (Jakub): opakovací věty ze starších levelů začínají v každém levelu od 0 teček (1. kolo:
      // napiš nebo řekni), ne podle celkového skóre – jinak by hned chtěly „přesně s diakritikou“
      rvm = (() => {
        const k = LS.src ? LS.src.key : c.lv + c.part;
        if (!c.lrv || c.lrv.k !== k) c.lrv = { k, m: {} };
        return c.lrv.m;
      })(),
      ec = () => (isNew || LS.practice ? st(it.id).c : rvm[it.id] || 0);
    el.className = "card cc";
    el.innerHTML = `<div class="crow"><div class="cpic">${pic(it.pic, it.t === "w" ? tx(it, "en")[0] : "", it.t === "w" ? tx(it, "cs") : "")}</div><div class="cs">${esc(tx(it, "cs"))}</div>${HOLDL}</div><div class="meta"><span class="dots">${[...Array(NEED).keys()].map((k) => `<i class="${k < ec() ? "on" : ""}"></i>`).join("")}</span>${ec() >= 1 ? NOMIC : ""}${isNew ? `<span class="tag new">${ui("new")}</span>` : ""}${L() === "es" && ec() >= 1 ? `<span class="tag st">přesně s diakritikou</span>` : ""}${ans.length > 1 ? `<span class="tag">${ans.length} ${ans.length >= 5 ? "variant" : "varianty"}</span>` : ""}</div>
<div class="field"><textarea rows="1" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"></textarea><div class="reveal">${revHTML(ans)}</div><button class="say" aria-label="Play">${A.SPK}</button></div><div class="msg"></div><div class="mini"></div><div class="info">${noteRule(it.n && it.n[Lg]) ? `<span class="dnote">💡 ${esc(noteRule(it.n[Lg]))}</span>` : ""}</div>`;
    list.appendChild(el);
    setTimeout(() => tourTick("lesson"), 900); // Z-118 bublina 💡, až nápověda poprvé uvidí
    const inp = el.querySelector("textarea"),
      cs = el.querySelector(".crow"),
      stt = { done: false, peek: false, wrong: false };
    cards.push({ el, inp, stt });

    holdHint(
      cs,
      cs,
      () => revHTML(ans),
      () => {
        stt.peek = true;
        el.classList.add("peeked");
      },
      () => !stt.done,
    );
    el.querySelector(".meta").insertAdjacentHTML(
      "beforeend",
      `<button class="hintb2" type="button" aria-label="Nápověda">💡 Nápověda</button>`,
    );
    el.querySelector(".hintb2").onclick = () => {
      if (stt.done) return;
      stt.peek = true;
      el.classList.add("peeked");
      hintShow(
        cs,
        revHTML(ans) + `<small class="hs">s nápovědou se kolo nepočítá – zopakuješ ho</small>`,
      );
      hintHide(3000);
    };
    const fit = () => {
      inp.style.height = "auto";
      inp.style.height = inp.scrollHeight + "px";
    };
    const win = (r) => {
      okFlash();
      stt.done = true;
      inp.readOnly = true;
      el.classList.remove("bad");
      el.classList.add("ok");
      if (it.t === "w" && !stt.peek)
        SR.res(tx(it, "cs"), ans, !stt.wrong, /^[\x00-\x7f]*$/.test(it.pic || "") ? "" : it.pic);
      const s = st(it.id);
      if (!stt.peek) {
        s.c++;
        if (!isNew && !LS.practice) rvm[it.id] = (rvm[it.id] || 0) + 1;
        const v = pay(rew * ECO.PAY.ans, LS.practice ? "practice" : SRC().rk); // Z-175 b
        if (wallet()) fly(el, `+${fmt(v)} 🪙`);
        $("#cRes").innerHTML = resHTML();
      }
      save();
      el.querySelector(".dots").innerHTML = [...Array(NEED).keys()]
        .map((k) => `<i class="${k < ec() ? "on" : ""}"></i>`)
        .join("");
      const n = it.n && it.n[Lg];
      el.querySelector(".info").innerHTML =
        (r.s === "accent" ? `<div class="warn">Pozor na diakritiku: ${esc(r.a)}</div>` : "") +
        (ans.length > 1
          ? `<div class="vars">Dá se říct i: ${ans.map((v) => `<b>${esc(v)}</b>`).join(" / ")}</div>`
          : "") +
        (n ? `<div>💡 ${esc(n)}</div>` : "");
      el.querySelector(".mini").innerHTML =
        `<span class="mcs">${esc(tx(it, "cs"))}</span><span class="man">${esc(r.a)}</span><button class="say" aria-label="Play">${A.SPK}</button>`;
      el.querySelector(".mini").onclick = (e) => {
        if (e.target.closest(".say")) A.say(r.a);
        else el.classList.toggle("open");
      };
      const next = cards.find((x) => !x.stt.done);
      if (next && document.activeElement === inp) next.inp.focus({ preventScroll: true });
      setTimeout(() => {
        el.classList.add("compact");
        if (next) cardTo(next.inp);
      }, 600);
      if (cards.every((x) => x.stt.done)) nextT = setTimeout(roundDone, 900);
    };
    const strict = () => L() === "es" && ec() >= 1,
      sq = () => ec() >= 1,
      msg = el.querySelector(".msg");
    inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/\s*\n\s*/g, " ");
      fit();
      if (stt.done) return;
      el.classList.remove("bad");
      msg.textContent = "";
      msg.classList.remove("strict");
      const r = check(inp.value, ans, it.t === "w", sq());
      clearTimeout(inp._alT);
      if (r.s === "ok" || (r.s === "accent" && !strict()))
        autoLater(inp, inp.value, ans, () => !stt.done && win(r)); // Z-201 a
    });
    const judge = () => {
      if (stt.done) return;
      const r = check(inp.value, ans, it.t === "w", sq());
      if (r.s === "empty") return;
      const sa = r.s === "accent" && strict();
      if (r.s === "ok" || (r.s === "accent" && !sa)) return win(r);
      el.classList.remove("bad");
      void el.offsetWidth;
      el.classList.add("bad");
      msg.classList.toggle("strict", sa);
      if (r.s === "noq") msg.textContent = "Chybí otazník.";
      if (sa)
        msg.innerHTML = `Oprav diakritiku: ${[...r.a].map((ch) => (noAcc(ch) !== ch ? `<u>${esc(ch)}</u>` : esc(ch))).join("")}`;
      if (!stt.wrong) {
        stt.wrong = true;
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
    el.querySelector(".say").onclick = () => A.say(ans[0]);
    // 6. 12. (Jakub): 1. kolo = napiš NEBO řekni (zelený 🎤 vedle pole u každé karty), 2. kolo „přesně s diakritikou“ = jen psát
    if (ec() < 1) micField(el.querySelector(".field"), inp, ans, it.t === "w");
  });
}
function roundDone() {
  if (!LS) return;
  const c = C();
  if (LS.practice) {
    A.toast(L() === "es" ? "Otra ronda" : "Next round");
    return startLesson(true);
  }
  if (LS.src) {
    const sr = LS.src;
    if (!sr.lv.w.every((i) => st(i.id).c >= NEED)) {
      A.toast(L() === "es" ? "Otra ronda" : "Next round");
      return startBLesson(sr, false);
    }
    return sr.done();
  }
  const nw = LV[c.lv - 1][c.part];
  if (!nw.every((i) => st(i.id).c >= NEED)) {
    A.toast(L() === "es" ? "Otra ronda" : "Next round");
    return startLesson(false);
  }
  if (c.part === "w" && LV[c.lv - 1].s.length) {
    c.part = "s";
    save();
    return info(
      `${ui("words")}: ${ui("done")}`,
      bi({
        en: "Now: sentences with the same words.",
        es: "Ahora: frases con las mismas palabras.",
        cs: "Teď věty se stejnými slovy.",
      }),
      "next",
      () => startLesson(false),
    );
  }
  levelDone();
}
