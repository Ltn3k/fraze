// Z-76 zvuky celé aplikace: Web Audio API, krátké soubory v sounds/, syntetická náhrada, dokud soubor není.
// Nic nehraje, dokud hráč poprvé neklepne. Přepínač 🔊/🔇 se ukládá v localStorage („snd“).
window.SND = (() => {
  const VOL = 0.45;
  const FILES = {
    correct: "ui-correct",
    wrong: "ui-wrong",
    match: "ui-match",
    flip: "ui-flip",
    win: "ui-win",
    fanfare: "ui-fanfare",
    level: "ui-level",
    coin: "ui-coin",
    chest: "ui-chest",
    build: "ui-build",
    harvest: "ui-harvest",
    sow: "ui-sow",
  };
  const ANIMALS = new Set(
    "bear bee bird camel cat cow crocodile deer dog dolphin duck eagle elephant flamingo fly fox frog giraffe gorilla hedgehog hen hippo horse kangaroo lion monkey owl parrot penguin pig rabbit rhino seal sheep snake squirrel tiger whale wolf zebra".split(
      " ",
    ),
  );
  const ALIAS = {
    polarbear: "bear",
    "polar bear": "bear",
    tortoise: null,
    turtle: null,
    chicken: "hen",
    puppy: "dog",
    kitten: "cat",
    ant: "bee",
    butterfly: null,
    ladybird: null,
    spider: null,
    lizard: null,
  };
  let ctx = null,
    unlocked = false,
    on = true;
  try {
    on = localStorage.getItem("snd") !== "0";
  } catch (e) {}
  const buf = {},
    loading = {};
  const ac = () => {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };
  const load = (name) => {
    if (buf[name] || loading[name] || !ac()) return loading[name];
    if (location.protocol === "file:") {
      buf[name] = null;
      return null;
    } // file:// fetch neumí – syntetická náhrada
    loading[name] = fetch(`sounds/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((b) => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)))
      .then((d) => {
        buf[name] = d;
        return d;
      })
      .catch(() => {
        buf[name] = null;
      });
    return loading[name];
  };
  // fade: po kolika sekundách zvuk zeslábne (Z-94 krátká oslava levelu)
  const playBuf = (d, vol, fade) => {
    const s = ctx.createBufferSource(),
      g = ctx.createGain();
    g.gain.value = vol;
    s.buffer = d;
    s.connect(g).connect(ctx.destination);
    s.start();
    if (fade) {
      const t = ctx.currentTime + fade;
      g.gain.setValueAtTime(vol, t);
      g.gain.linearRampToValueAtTime(0.0001, t + 0.6);
      s.stop(t + 0.7);
    }
  };
  // Z-94 výběr varianty (dev „Ukázky zvuků“): např. level → ui-level-b
  let PICK = {};
  try {
    PICK = JSON.parse(localStorage.getItem("sndpick") || "{}");
  } catch (e) {}
  const ALL =
    "bear bee bird camel cat cow crocodile deer dog dolphin duck eagle elephant flamingo fly fox frog giraffe gorilla hedgehog hen hippo horse kangaroo lion monkey owl parrot penguin pig rabbit rhino seal sheep snake squirrel tiger ui-build ui-chest ui-chest-b ui-coin ui-correct ui-fanfare ui-flip ui-harvest ui-level ui-level-b ui-match ui-sow ui-win ui-wrong whale wolf zebra".split(
      " ",
    );
  // syntetické zvuky (jemné, krátké)
  const tone = (freqs, dur = 0.12, type = "sine", vol = 0.25, gap = 0.07) => {
    if (!ac()) return;
    const t0 = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = t0 + i * gap;
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * VOL, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    });
  };
  const SYN = {
    tap: () => tone([660], 0.05, "sine", 0.08),
    correct: () => tone([880, 1320], 0.16, "sine", 0.3, 0.08),
    match: () => tone([988, 1319, 1760], 0.18, "triangle", 0.28, 0.07),
    wrong: () => tone([180], 0.14, "sine", 0.18),
    flip: () => tone([520], 0.05, "triangle", 0.1),
    coin: () => tone([1568, 2093], 0.09, "square", 0.08, 0.05),
    win: () => tone([523, 659, 784, 1047], 0.22, "triangle", 0.3, 0.11),
    fanfare: () => tone([523, 659, 784, 1047, 1319], 0.25, "triangle", 0.3, 0.12),
    level: () => tone([659, 784, 1047], 0.22, "triangle", 0.3, 0.1),
    chest: () => tone([392, 523, 784, 1047], 0.22, "triangle", 0.3, 0.1),
    build: () => tone([220, 220, 220, 784, 1047], 0.1, "square", 0.12, 0.12),
    harvest: () => tone([700, 900], 0.1, "sine", 0.2, 0.06),
    sow: () => tone([500, 420], 0.08, "sine", 0.15, 0.05),
    animal: () => tone([300, 380, 300], 0.12, "sawtooth", 0.08, 0.09),
  };
  function play(name, vol = VOL, opt = {}) {
    if (!on || !unlocked || !ac()) return;
    const f = PICK[name] || FILES[name];
    if (f && buf[f]) return playBuf(buf[f], vol, opt.fade);
    if (f && buf[f] === undefined) {
      const p = load(f);
      if (p && p.then && opt.wait !== false)
        return p.then((d) => (d ? playBuf(d, vol, opt.fade) : (SYN[name] || SYN.tap)()));
    }
    (SYN[name] || SYN.tap)();
  }
  // přehrání libovolného souboru ze sounds/ (dev ukázky)
  function raw(f) {
    if (!ac()) return;
    unlocked = true;
    if (buf[f]) return playBuf(buf[f], VOL);
    const p = load(f);
    if (p && p.then) p.then((d) => (d ? playBuf(d, VOL) : SYN.animal()));
    else SYN.animal();
  }
  function pick(name, f) {
    if (f) PICK[name] = f;
    else delete PICK[name];
    try {
      localStorage.setItem("sndpick", JSON.stringify(PICK));
    } catch (e) {}
  }
  function animal(id) {
    if (!on || !unlocked || !ac()) return;
    let k = String(id || "").toLowerCase();
    if (k in ALIAS) k = ALIAS[k];
    if (!k || !ANIMALS.has(k)) return SYN.animal();
    if (buf[k]) return playBuf(buf[k], VOL);
    (load(k) || Promise.resolve()).then((d) => {
      if (d) playBuf(d, VOL);
      else SYN.animal();
    });
  }
  const has = (id) => {
    let k = String(id || "").toLowerCase();
    if (k in ALIAS) k = ALIAS[k];
    return !!k && ANIMALS.has(k);
  };
  function set(v) {
    on = !!v;
    try {
      localStorage.setItem("snd", on ? "1" : "0");
    } catch (e) {}
    if (on) play("tap");
  }
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    ac();
    ["ui-correct", "ui-match", "ui-coin", "ui-win", "ui-flip", "ui-level", "ui-chest"].forEach(
      load,
    );
  };
  document.addEventListener("pointerdown", unlock, { capture: true, once: false });
  // jemné klepnutí u tlačítek
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest && e.target.closest("button,.btn")) play("tap", 0.12);
    },
    true,
  );
  return {
    play,
    animal,
    has,
    set,
    raw,
    pick,
    ALL,
    get PICK() {
      return PICK;
    },
    get on() {
      return on;
    },
  };
})();
