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
// 5. 12.: klidové animace (img/map/idle-*.webp, 9 snímků 192 px): 0 klid, ostatní jemné činnosti
// 7. 12. outfity, ke kterým existují obrázky (pás snímků na mapu + scéna Já)
const OUTFITS = { boy: ["winter"], girl: ["winter"] }; // 8. 12. zimní i pro holku
const LIVE = {
  boy: {
    fw: 109,
    src: "idle",
    idle: 0,
    seqs: [
      [1, 0],
      [2, 0, 3, 0],
      [4, 5, 4, 5, 0],
      [6, 0],
      [7, 0],
      [8, 0],
    ],
  },
  girl: {
    fw: 128,
    src: "idle",
    idle: 0,
    seqs: [
      [1, 0],
      [2, 0, 3, 0],
      [4, 5, 4, 5, 0],
      [6, 0],
      [7, 0],
      [8, 0],
    ],
  },
  dog: {
    fw: 183,
    src: "idle",
    idle: 0,
    seqs: [
      [1, 2, 1, 2, 0],
      [3, 0, 4, 0],
      [5, 0],
      [6, 7, 6, 7, 0],
      [8, 0],
    ],
  },
  cat: {
    fw: 162,
    src: "idle",
    idle: 0,
    seqs: [
      [1, 2, 1, 0],
      [3, 0, 4, 0],
      [5, 0],
      [6, 7, 6, 7, 0],
      [8, 0],
    ],
  },
};
function liveInit() {
  const w = document.querySelector("#cityBody .mapwrap");
  if (!w) return;
  const px = (w.clientWidth / VB.w) * MS; // px na jednotku mapy
  w.querySelectorAll(".mlive").forEach((el) => {
    const L_ = LIVE[el.dataset.live];
    if (!L_ || el.dataset.on) return;
    el.dataset.on = 1;
    const i = el.querySelector("i");
    let fw = 0,
      cur = L_.idle;
    // 5. 12.: velikost se přepočítá i při změně velikosti okna (liveFit)
    el._fit = (px) => {
      const h = (+getComputedStyle(el).getPropertyValue("--hu") || 72) * px * 0.9;
      fw = (h * L_.fw) / 192;
      el.style.setProperty("--w", fw + "px");
      el.style.setProperty("--h", h + "px");
      i.style.backgroundPosition = `${-cur * fw}px 0`;
    };
    el._fit(px);
    // 7. 12. outfit postavy (zatím jen zimní pro kluka) – vlastní pás snímků img/map/idle-boy-<outfit>.webp
    const of =
      (el.dataset.live === "boy" || el.dataset.live === "girl") &&
      OUTFITS[el.dataset.live].includes(outfitSet())
        ? "-" + outfitSet()
        : ""; // Z-198 a: P().outfit je objekt míst
    i.style.backgroundImage = `url(img/map/${L_.src || "anim"}-${el.dataset.live}${of}.webp?v=${MAPV})`;
    const frame = (f) => ((cur = f), (i.style.backgroundPosition = `${-f * fw}px 0`));
    frame(L_.idle);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0,
      T = 0;
    const alive = () => el.isConnected && !document.hidden;
    const later = (ms, fn) =>
      (T = setTimeout(() => (alive() ? fn() : el.isConnected && later(2000, fn)), ms));
    const step = () => {
      const r = Math.random();
      if (r < 0.7) {
        // činnost (zamávání, vrtění ocasem, protažení…)
        let k = 0;
        const seq = L_.seqs ? L_.seqs[Math.floor(Math.random() * L_.seqs.length)] : L_.acts;
        const play = () => {
          if (k >= seq.length) {
            frame(L_.idle);
            return later(1800 + Math.random() * 3000, step);
          }
          frame(seq[k++]);
          later(420, play);
        };
        return play();
      }
      // 5. 12. (Jakub): žádné kroky ani poskakování – postava i mazlíček stojí pořád na stejném místě
      frame(L_.idle); // pauza
      later(2000 + Math.random() * 3000, step);
    };
    later(800 + Math.random() * 2000, step);
  });
}

// 5. 12. (Jakub): postava a mazlíček se při zmenšení/zvětšení okna přizpůsobí mapě
let liveRaf = 0;
addEventListener("resize", () => {
  cancelAnimationFrame(liveRaf);
  liveRaf = requestAnimationFrame(() => {
    const w = document.querySelector("#cityBody .mapwrap");
    if (!w) return;
    const px = (w.clientWidth / VB.w) * MS;
    w.querySelectorAll(".mlive").forEach((el) => {
      if (el.dataset.live === "dog" || el.dataset.live === "cat")
        el.style.setProperty("--hu", innerWidth >= 860 ? 46 : 66);
      el._fit && el._fit(px);
    });
  });
});
// 5. 12.: měřítko ovládání na počítači podle šířky mapy (Full HD = 1, menší okno až 0.8)
function uiScale() {
  const mw = Math.min(innerWidth - 32, ((innerHeight - 28) * 1344) / 760);
  document.documentElement.style.setProperty(
    "--ui",
    innerWidth >= 860 ? Math.max(0.8, Math.min(1, mw / 1625)).toFixed(3) : 1,
  );
}
uiScale();
addEventListener("resize", uiScale);
