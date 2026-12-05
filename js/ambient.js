// Zvířátka na louce (Z-88/Z-95): animace po snímcích, bublina se slovem.

// ── Z-88 / Z-95 zvířátka na louce (telefon na výšku): animace po snímcích (6 × 192×191), jednou za 30–90 s, nikdy dvě najednou ──
// Z-99 e: jen louka pod okruhem (y ≥ 0,74), nikdy přes cestu a parcely; Z-110 jelen a zajíc níž, zajíc menší
let AMBT = 0,
  AMBON = false;
function ambSchedule(first) {
  clearTimeout(AMBT);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  AMBT = setTimeout(ambSpawn, first ? 8000 + Math.random() * 7000 : 30000 + Math.random() * 60000);
}
function ambSpawn() {
  const w = document.querySelector("#cityBody .mapwrap");
  if (!w || view !== "map" || !isPort() || AMBON || document.hidden || !$("#cmodal").hidden) {
    return ambSchedule();
  }
  const a = pick(AMB),
    R = pick(
      a.top
        ? AMBB
        : a.sq
          ? AMBS
          : a.fly
            ? AMBF
            : a.id === "rabbit"
              ? AMBR_RABBIT
              : a.id === "deer"
                ? AMBR_DEER
                : AMBR,
    ),
    [[x0, y0], [x1, y1]] = R,
    left = x1 < x0,
    dur = (a.d[0] + Math.random() * (a.d[1] - a.d[0])) * 1000,
    W = w.clientWidth,
    H = w.clientHeight;
  const el = document.createElement("button");
  el.className = `amb amb-${a.id}${a.n9 ? " amb9" : ""}${left ? " left" : ""}`;
  if (a.n9) el.style.setProperty("--w", (64 * a.n9) / 192 + "px");
  el.setAttribute("aria-label", `${a.en} · ${a.cs}`);
  el.innerHTML = `<i style="background-image:url(img/map/anim-${a.id}.webp?v=${MAPV})"></i>`;
  w.appendChild(el);
  AMBON = true;
  const pt = (f) => {
    const x = (x0 + (x1 - x0) * f) * W,
      y = (y0 + (y1 - y0) * f) * H + (a.fly ? Math.sin(f * Math.PI * 6) * 18 : 0);
    return `translate(${x}px,${y}px)`;
  };
  const kf = [...Array(a.fly ? 25 : 2)].map((_, i, A_) => ({
    transform: pt(i / (A_.length - 1)),
  }));
  const an = el.animate(kf, { duration: dur, easing: "linear" });
  const done = () => {
    el.remove();
    AMBON = false;
    ambSchedule();
  };
  // Z-145 veverka se na konci zastaví a rozhlédne, pak zmizí; ptáčci občas ve dvojici
  an.onfinish = a.sq
    ? () => {
        el.style.transform = kf[kf.length - 1].transform;
        el.classList.add("look");
        setTimeout(() => {
          el.classList.add("gone");
          setTimeout(done, 400);
        }, 1600);
      }
    : done;
  if (a.top && Math.random() < 0.4) {
    const b2 = el.cloneNode(true);
    b2.style.marginTop = "-70px";
    w.appendChild(b2);
    const a2 = b2.animate(kf, { duration: dur * 1.05, delay: 350, easing: "linear" });
    a2.onfinish = () => b2.remove();
  }
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    if (SND.has(a.id)) SND.animal(a.id);
    el.classList.remove("hop");
    void el.offsetWidth;
    el.classList.add("hop");
    setTimeout(() => el.classList.remove("hop"), 320);
    const r = el.getBoundingClientRect(),
      b = document.createElement("div");
    b.className = "ambb";
    b.textContent = `${L() === "es" ? a.es : a.en} · ${a.cs}`;
    document.body.appendChild(b);
    const bw = b.offsetWidth;
    b.style.left =
      Math.max(8 + bw / 2, Math.min(innerWidth - 8 - bw / 2, r.left + r.width / 2)) + "px";
    b.style.top = Math.max(8 + b.offsetHeight, r.top - 8) + "px";
    setTimeout(() => b.remove(), 1800);
  });
}

// ── Z-145 postava a mazlíček „žijí“ na místě: náhodné krátké činnosti s pauzami, nikdy dál než ~30 px ──
const LIVE = {
  boy: { fw: 117, idle: 0, acts: [6, 7, 8] },
  girl: { fw: 150, idle: 0, acts: [6, 7, 8] },
  dog: { fw: 200, idle: 6, acts: [7, 7, 8] },
  cat: { fw: 210, idle: 6, acts: [7, 8, 7] },
};
function liveInit() {
  const w = document.querySelector("#cityBody .mapwrap");
  if (!w) return;
  const px = (w.clientWidth / VB.w) * MS; // px na jednotku mapy
  w.querySelectorAll(".mlive").forEach((el) => {
    const L_ = LIVE[el.dataset.live];
    if (!L_ || el.dataset.on) return;
    el.dataset.on = 1;
    const h = (+getComputedStyle(el).getPropertyValue("--hu") || 72) * px * 0.9,
      fw = (h * L_.fw) / 192,
      i = el.querySelector("i");
    el.style.setProperty("--w", fw + "px");
    el.style.setProperty("--h", h + "px");
    i.style.backgroundImage = `url(img/map/anim-${el.dataset.live}.webp?v=${MAPV})`;
    const frame = (f) => (i.style.backgroundPosition = `${-f * fw}px 0`);
    frame(L_.idle);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0,
      T = 0;
    const alive = () => el.isConnected && !document.hidden;
    const later = (ms, fn) =>
      (T = setTimeout(() => (alive() ? fn() : el.isConnected && later(2000, fn)), ms));
    const step = () => {
      const r = Math.random();
      if (r < 0.45) {
        // činnost (zamávání, vrtění ocasem, protažení…)
        let k = 0;
        const seq = L_.acts.concat(Math.random() < 0.5 ? L_.acts : []);
        const play = () => {
          if (k >= seq.length) {
            frame(L_.idle);
            return later(1800 + Math.random() * 3000, step);
          }
          frame(seq[k++]);
          later(380, play);
        };
        return play();
      }
      if (r < 0.8) {
        // popojít sem a tam (nikdy dál než 30 px od místa)
        const to = Math.max(
            -30,
            Math.min(30, x + (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 18)),
          ),
          dur = Math.abs(to - x) * 45 + 300;
        el.classList.toggle("left", to < x);
        el.style.transition = `transform ${dur}ms linear`;
        el.style.transform = `translate(calc(-50% + ${to}px), -100%)`;
        x = to;
        let f = 0;
        const t0 = Date.now();
        const walk = () => {
          if (Date.now() - t0 >= dur) {
            frame(L_.idle);
            return later(1500 + Math.random() * 3000, step);
          }
          frame(f++ % 6);
          later(110, walk);
        };
        return walk();
      }
      frame(L_.idle); // pauza
      later(2000 + Math.random() * 3000, step);
    };
    later(800 + Math.random() * 2000, step);
  });
}
