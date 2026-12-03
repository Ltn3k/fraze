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
    R = pick(a.fly ? AMBF : a.id === "rabbit" ? AMBR_RABBIT : a.id === "deer" ? AMBR_DEER : AMBR),
    [[x0, y0], [x1, y1]] = R,
    left = x1 < x0,
    dur = (a.d[0] + Math.random() * (a.d[1] - a.d[0])) * 1000,
    W = w.clientWidth,
    H = w.clientHeight;
  const el = document.createElement("button");
  el.className = `amb amb-${a.id}${left ? " left" : ""}`;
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
  an.onfinish = done;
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
