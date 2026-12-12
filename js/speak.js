// 6. 12. (Jakub): jednotná ikona mikrofonu všude (zelený čtvereček s bílým mikrofonem img/ui/mic.svg) místo emoji 🎤
const MICI = `<span class="mici"><img src="img/ui/mic.svg?v=1" alt=""></span>`;
const micTxt = (s) => String(s).replace(/🎤/g, MICI);
// Z-140 mluvicí krok „🎤 Řekni to“: rozpoznávání řeči v prohlížeči, tolerantní kontrola jako psaní (check()).
// Nikdy povinné: „🙊 Teď nemůžu mluvit“ (vypne mluvení na hodinu), po 3 neúspěších „✍️ Napsat místo toho“,
// bez podpory nebo bez povolení mikrofonu se krok sám změní na psaní. Tempo v content/speak.js.
const SR_API = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
const speakOn = () => A.S.speakOn !== false;
// 5. 12.: mluvení funguje i bez vestavěného rozpoznávání (Firefox) přes Whisper v prohlížeči (js/whisper.js).
// Zamítnutý mikrofon už mluvení nevypne natrvalo – zkusí se znovu za 24 h (nebo hned po zapnutí v Nastavení).
const sttCan = () => !!SR_API() || (typeof whisperCan === "function" && whisperCan());
function speakCan() {
  const den = A.S.speakDenied;
  if (den && den !== 1 && CLOCK.now() - den > 864e5) A.S.speakDenied = 0;
  return sttCan() && speakOn() && !(A.S.speakDenied === 1 ? false : A.S.speakDenied) && !((A.S.speakMute || 0) > CLOCK.now());
}
const speakRule = (ch) => SPEAK.find((r) => (ch || 1) <= r.to) || SPEAK[SPEAK.length - 1];
// kvóta na jeden průchod levelem
const SPQ = {};
function speakWant(key, ch, answer) {
  if (!speakCan()) return false;
  const r = speakRule(ch),
    q = SPQ[key] || (SPQ[key] = { used: 0 });
  if (q.used >= r.max) return false;
  const ws = String(answer).trim().split(/\s+/);
  if (ws.length > r.words) return false;
  // Z-143 c: v kap. 1–2 jen víceslabičná slova nebo krátké fráze (jednoslabičné „we“ telefon splete s „wee“ / „V“)
  if (
    r.words <= 2 &&
    ws.length === 1 &&
    (ws[0].toLowerCase().match(/[aeiouyáéíóú]+/g) || []).length < 2
  )
    return false;
  if (!window.__speakForce && Math.random() < 0.25) return false; // rozprostřít po levelu (testy: __speakForce); 6. 12.: méně přeskakování
  q.used++;
  return true;
}
const speakReset = (key) => delete SPQ[key];
// statistika „řečeno nahlas“ (karta konce dne)
function speakCount() {
  const d = dayS();
  d.spoke = (d.spoke || 0) + 1;
  A.S.spokeAll = (A.S.spokeAll || 0) + 1;
  save();
}
// první použití: krátká karta o soukromí
function speakPrivacy(go) {
  if (A.S.speakPriv) return go();
  openModal(
    `<h2>${MICI} Mluvení</h2><p class="pokyn">${SR_API() ? "Mluvení vyhodnocuje tvůj prohlížeč. Zvuk zpracuje Google nebo Apple, hra nic nenahrává ani neukládá." : "Mluvení se vyhodnotí přímo v tomhle počítači (poprvé se stáhne asi 40 MB). Zvuk nikam neodchází a hra nic neukládá."}</p><p class="pokyn">Prohlížeč se teď zeptá na povolení mikrofonu.</p><button class="btn wide" data-ok>Rozumím, mluvit</button><button class="btn ghost wide" data-no>Teď ne</button>`,
    (b) => {
      b.querySelector("[data-ok]").onclick = () => {
        A.S.speakPriv = 1;
        save();
        closeModal();
        go();
      };
      b.querySelector("[data-no]").onclick = () => {
        closeModal();
        go(false);
      };
    },
  );
}
// host = karta / box s textovým polem; o = { answers, strip, cs }
function speakBox(host, o, onOk, onType) {
  const Lg = L();
  let fails = 0,
    rec = null,
    done = false;
  host.classList.add("spkon");
  // 6. 12.: pole je zabalené v .ainw (žárovka) a to se v režimu mluvení skrývá – mikrofon vložit před obal, ne dovnitř
  const at = o.at && o.at.closest ? o.at.closest(".ainw") || o.at : o.at;
  (at || host).insertAdjacentHTML(
    at ? "beforebegin" : "afterbegin",
    `<div class="spkp"><button class="spkbtn" type="button" aria-label="Mluvit"><img src="img/ui/mic.svg?v=1" alt=""></button><b class="spkt">Řekni to nahlas ${Lg === "es" ? "španělsky" : "anglicky"}</b><p class="spkmsg pokyn" aria-live="polite"></p><div class="spkalt"><button class="btn ghost sm" data-x="mute" type="button">🙊 Teď nemůžu mluvit</button></div></div>`,
  );
  const p = host.querySelector(".spkp"),
    msg = p.querySelector(".spkmsg"),
    mic = p.querySelector(".spkbtn");
  const toType = (why) => {
    if (done) return;
    done = true;
    try {
      rec && rec.abort();
    } catch (e) {}
    host.classList.remove("spkon");
    p.remove();
    if (why) A.toast(why);
    onType && onType();
  };
  p.querySelector("[data-x=mute]").onclick = () => {
    A.S.speakMute = CLOCK.now() + 36e5;
    save();
    toType("🙊 Mluvení vypnuté na hodinu – teď píšeš.");
  };
  const fail = (heard) => {
    fails++;
    SND.play("wrong", undefined, { free: 1 }); // Z-175 c nepoznaná řeč odměnu nesnižuje
    msg.innerHTML = `${heard ? `Slyšel jsem: <b>${esc(heard)}</b>. ` : "Nic jsem neslyšel. "}Správně: <b>${esc(o.answers[0])}</b> – poslechni si to a zkus znovu.`;
    A.say(o.answers[0]);
    mic.classList.remove("on");
    if (fails >= 3 && !p.querySelector("[data-x=type]")) {
      p.querySelector(".spkalt").insertAdjacentHTML(
        "beforeend",
        `<button class="btn sm" data-x="type" type="button">✍️ Napsat místo toho</button>`,
      );
      p.querySelector("[data-x=type]").onclick = () => toType();
    }
  };
  const handle = (alts) => {
    for (const t of alts) {
      const r = check(t, o.answers, o.strip, false);
      if (r.s === "ok" || r.s === "accent" || r.s === "noq") {
        done = true;
        mic.classList.remove("on");
        host.classList.add("spkok");
        msg.innerHTML = `✅ <b>${esc(r.a || o.answers[0])}</b>`;
        SND.correct();
        speakCount();
        return onOk({ ...r, s: "ok", a: r.a || o.answers[0] });
      }
    }
    fail(alts[0]);
  };
  let useWh = false;
  const listenWh = () => {
    mic.classList.add("on");
    whisperListen(Lg, { msg: (t) => (msg.textContent = t) })
      .then((t) => {
        mic.classList.remove("on");
        if (done) return;
        if (!t) return fail("");
        handle([t.replace(/[.!?¡¿,]+$/g, "")]);
      })
      .catch((e) => {
        mic.classList.remove("on");
        if (e && (e.name === "NotAllowedError" || e.name === "NotFoundError" || e.name === "SecurityError")) {
          A.S.speakDenied = CLOCK.now();
          save();
          return toType("🎤 Mikrofon není povolený – píšeš. Povol ho v prohlížeči (ikona zámku vedle adresy) a zapni mluvení v ⚙️.");
        }
        toType("🎤 Rozpoznávání řeči se nepodařilo načíst – píšeš.");
      });
  };
  const listen = () => {
    const API = SR_API();
    if (!API || useWh) return whisperCan() ? listenWh() : toType();
    try {
      rec = new API();
    } catch (e) {
      return toType();
    }
    rec.lang = Lg === "es" ? "es-ES" : "en-US";
    rec.maxAlternatives = 5;
    rec.interimResults = false;
    rec.continuous = false;
    let got = false;
    rec.onresult = (e) => {
      got = true;
      handle([...(e.results[0] || [])].map((a) => a.transcript));
    };
    rec.onerror = (e) => {
      mic.classList.remove("on");
      // Safari bez Siri / Chrome bez služby: zkusit Whisper v prohlížeči
      if (e.error === "service-not-allowed" || e.error === "network" || e.error === "language-not-supported") {
        if (whisperCan()) {
          useWh = true;
          return listenWh();
        }
      }
      if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e.error)) {
        A.S.speakDenied = CLOCK.now(); // zkusí se znovu za 24 h nebo po zapnutí v Nastavení
        save();
        return toType("🎤 Mikrofon není povolený – píšeš. Povol ho v prohlížeči (ikona zámku vedle adresy) a zapni mluvení v ⚙️.");
      }
      if (e.error === "no-speech") fail("");
    };
    rec.onend = () => {
      mic.classList.remove("on");
      if (!got && !done && !fails) msg.innerHTML = `Klepni na ${MICI} a řekni to.`;
    };
    mic.classList.add("on");
    msg.textContent = "Poslouchám…";
    try {
      rec.start();
    } catch (e) {
      toType();
    }
  };
  mic.onclick = () => {
    if (done) return;
    speakPrivacy((ok) => (ok === false ? toType() : listen()));
  };
}
// nastavení: přepínač „🎤 Mluvicí úkoly“
const speakLbl = () =>
  `${MICI} Mluvicí úkoly: ${speakOn() ? "zapnuté" : "vypnuté"}${speakOn() && !sttCan() ? " (tenhle prohlížeč mluvení neumí – píšeš)" : ""}`;
// ── 6. 12. (Jakub): zelený čtvereček 🎤 vedle pole pro psaní (věty) – klepneš, řekneš, a když hra větu pozná,
// doplní ji do pole a uzná stejně jako napsanou. Psaní zůstává, mikrofon je jen druhá možnost.
function speakOnce(Lg) {
  return new Promise((res, rej) => {
    const API = SR_API();
    if (!API) {
      if (typeof whisperCan === "function" && whisperCan())
        return whisperListen(Lg, {})
          .then((t) => res(t ? [t.replace(/[.!?¡¿,]+$/g, "")] : []))
          .catch(rej);
      return rej({ name: "NoSR" });
    }
    let r;
    try {
      r = new API();
    } catch (e) {
      return rej(e);
    }
    r.lang = Lg === "es" ? "es-ES" : "en-US";
    r.maxAlternatives = 5;
    r.interimResults = false;
    r.continuous = false;
    let got = false;
    r.onresult = (e) => {
      got = true;
      res([...(e.results[0] || [])].map((a) => a.transcript));
    };
    r.onerror = (e) => rej({ name: e.error });
    r.onend = () => got || res([]);
    try {
      r.start();
    } catch (e) {
      rej(e);
    }
  });
}
function micField(field, inp, answers, strip) {
  if (!field || !inp || field.parentElement.classList.contains("fmic")) return;
  if (!speakOn() || !sttCan()) return;
  const wrap = document.createElement("div");
  wrap.className = "fmic";
  field.parentElement.insertBefore(wrap, field);
  wrap.appendChild(field);
  wrap.insertAdjacentHTML("beforeend", `<button class="micsq" type="button" aria-label="Říct nahlas" title="Říct nahlas"><img src="img/ui/mic.svg?v=1" alt=""></button>`);
  const b = wrap.querySelector(".micsq");
  b.onclick = () => {
    if (b.classList.contains("on") || inp.readOnly) return;
    speakPrivacy((ok) => {
      if (ok === false) return;
      b.classList.add("on");
      A.toast("🎤 Poslouchám… řekni větu nahlas");
      speakOnce(L())
        .then((alts) => {
          b.classList.remove("on");
          for (const t of alts) {
            const r = check(t, answers, strip, false);
            if (r.s === "ok" || r.s === "accent" || r.s === "noq") {
              speakCount();
              inp.value = r.a || answers[0];
              inp.dispatchEvent(new Event("input", { bubbles: true }));
              return;
            }
          }
          SND.play("wrong", undefined, { free: 1 });
          A.toast(alts[0] ? `🎤 Slyšel jsem: „${alts[0]}“ – zkus to znovu, nebo napiš.` : "🎤 Nic jsem neslyšel – zkus to znovu.");
        })
        .catch((e) => {
          b.classList.remove("on");
          if (e && ["not-allowed", "service-not-allowed", "audio-capture", "NotAllowedError", "SecurityError"].includes(e.name))
            A.toast("🎤 Mikrofon není povolený – povol ho v prohlížeči (ikona zámku vedle adresy).");
          else A.toast("🎤 Mluvení teď nejde – napiš větu.");
        });
    });
  };
}
// 6. 12. (Jakub): 2. kolo („přesně s diakritikou“) se musí napsat – malý přeškrtnutý červený mikrofon u karty
const NOMIC = `<img class="nomicimg" src="img/ui/nomic.svg?v=1" alt="Jen napsat" title="Teď jen napsat – mluvit nejde">`;
