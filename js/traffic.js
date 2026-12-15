// Z-189 Nádraží: polní okruh města → silnice s kolejemi, jezdí vlak, auta a autobus.
// Podklad mapy se přepne, až je nádraží postavené (C().b.station), nebo pro náhled ?silnice=1 / dev přepínač.
// Dráha = osově souměrná elipsa polní cesty (tools/map_road.py), v SVG mapy (obrázek / 2):
//   bod = (cx + a·cos t, cy + b·sin t) + off · normála, normála = normalizované (cos t / a, sin t / b).
// Vozidla jsou pod budovami a nad podkladem, nejsou klikací. Jedno requestAnimationFrame pro všechna.

const ROAD = {
  land: { cx: 660, cy: 363.5, a: 371, b: 297.5 },
  port: { cx: 370.5, cy: 666.5, a: 337.5, b: 279 },
};
// posuny od polní cesty (obrázek: silnice +8, pruhy +8 ∓ 18, osa kolejí +78) → SVG = polovina
const ROFF = { inner: -5, outer: 13, rail: 39 };
const VEH = {
  car: { k: 0.27 },
  bus: { k: 0.36 },
  loco: { k: 0.3 },
  wagon: { k: 0.3 },
};
const TR = { LAP: 75, STOP: 4, CAR_GAP: [20, 40], CAR_RUN: 14 };

const roadPreview = () =>
  (typeof location !== "undefined" && /[?&]silnice=1/.test(location.search)) ||
  !!(typeof A !== "undefined" && A.S && A.S.silnice);
const roadOn = () =>
  !!(
    (C().b && C().b.station && (typeof bReady !== "function" || bReady("station"))) ||
    roadPreview()
  );

const rGeo = () => (PORT ? ROAD.port : ROAD.land);
function rPt(t, off = 0) {
  const G = rGeo(),
    nx = Math.cos(t) / G.a,
    ny = Math.sin(t) / G.b,
    l = Math.hypot(nx, ny) || 1;
  return [G.cx + G.a * Math.cos(t) + (off * nx) / l, G.cy + G.b * Math.sin(t) + (off * ny) / l];
}
// rychlost bodu po elipse při změně t (pro rozestupy článků vlaku)
const rSpd = (t) => {
  const G = rGeo();
  return Math.hypot(G.a * Math.sin(t), G.b * Math.cos(t));
};
// pohled podle směru jízdy: 8 výsečí po 45° → [pohled 0–4, zrcadlit]
const VSEC = [
  [0, false],
  [1, false],
  [2, false],
  [1, true],
  [0, true],
  [3, true],
  [4, false],
  [3, false],
];
function vSector(ang, prev) {
  const s = ((Math.round(ang / 45) % 8) + 8) % 8;
  if (prev == null || prev === s) return s;
  // hystereze: pohled se přepne až 8° za hranicí výseče
  const mid = prev * 45,
    d = Math.abs(((((ang - mid) % 360) + 540) % 360) - 180);
  return d > 22.5 + 8 ? s : prev;
}
const vHref = (kind, sec) => `img/map/veh-${kind}-${VSEC[sec][0]}.webp?v=${MAPV}`;
// SVG jednoho vozidla (vnější g = poloha a hloubka, vnitřní g = zrcadlení – nikdy na tom, co se posouvá)
function vehSVG(id, kind) {
  const k = VEH[kind].k,
    w = 129 * k,
    h = 300 * k;
  return `<g class="veh v-${kind}" id="${id}" style="opacity:0"><g class="vf"><image href="${vHref(kind, 0)}" x="${-w / 2}" y="${-h * 0.62}" width="${w}" height="${h}"/></g><circle class="vlight" r="2.2" cx="0" cy="${-h * 0.08}"/></g>`;
}
// nádraží dole na okruhu (kolej s nástupištěm vpředu na okruhu)
function stationSVG() {
  const G = rGeo(),
    w = PORT ? 132 : 150,
    h = (w * 821) / 900,
    [x, y] = rPt(Math.PI / 2, ROFF.rail);
  return `<image class="station" href="img/map/station.webp?v=${MAPV}" x="${(x - w / 2).toFixed(1)}" y="${(y - h + 14).toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>`;
}
// vrstva dopravy do mapy (pod budovy)
function trafficSVG() {
  if (!roadOn()) return "";
  let night = false;
  try {
    night = typeof tod === "function" && tod() === "night";
  } catch (e) {}
  return `<g class="traffic${night ? " night" : ""}" pointer-events="none">${stationSVG()}${vehSVG("trW2", "wagon")}${vehSVG("trW1", "wagon")}${vehSVG("trL", "loco")}${vehSVG("trC", "car")}</g>`;
}

// ── pohyb ──
const TRS = { raf: 0, last: 0, tt: 0, car: null, carNext: 6, sec: {} };
function vehPlace(id, kind, t, dir, off, op = 1) {
  const el = document.getElementById(id);
  if (!el) return;
  const [x, y] = rPt(t, off),
    G = rGeo(),
    dx = -G.a * Math.sin(t) * dir,
    dy = G.b * Math.cos(t) * dir,
    ang = (Math.atan2(dy, dx) * 180) / Math.PI,
    sec = vSector(ang, TRS.sec[id]),
    s = 0.975 + 0.125 * Math.sin(t); // nahoře (dál) menší, dole větší
  if (sec !== TRS.sec[id] || el.dataset.kind !== kind) {
    TRS.sec[id] = sec;
    el.dataset.kind = kind;
    el.querySelector("image").setAttribute("href", vHref(kind, sec));
    el.querySelector(".vf").setAttribute("transform", VSEC[sec][1] ? "scale(-1,1)" : "");
    el.setAttribute("class", `veh v-${kind}`);
  }
  el.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(3)})`);
  el.style.opacity = String(op);
  // světla vpředu (v noci viditelná): posun ve směru jízdy
  const l = Math.hypot(dx, dy) || 1,
    L_ = el.querySelector(".vlight");
  if (L_) {
    L_.setAttribute("cx", ((dx / l) * 14).toFixed(1));
    L_.setAttribute("cy", ((dy / l) * 8 - 6).toFixed(1));
  }
}
// vlak: kolo za TR.LAP s, u nádraží (t = π/2) zastaví na TR.STOP s; jede proti směru hodin (t klesá)
function trainT(tt) {
  const run = TR.LAP,
    cyc = run + TR.STOP,
    p = tt % cyc;
  if (p >= run) return Math.PI / 2;
  return Math.PI / 2 - (p / run) * 2 * Math.PI;
}
function trafficFrame(now) {
  const lay = document.querySelector(".traffic");
  if (!lay || view !== "map") {
    TRS.raf = 0;
    return;
  }
  TRS.raf = requestAnimationFrame(trafficFrame);
  const dt = Math.min(0.1, Math.max(0, (now - (TRS.last || now)) / 1000));
  TRS.last = now;
  if (document.hidden) return;
  TRS.tt += dt;
  // vlak + 2 vagony za sebou po kolejích
  let t = trainT(TRS.tt);
  vehPlace("trL", "loco", t, -1, ROFF.rail);
  [
    ["trW1", 44],
    ["trW2", 44],
  ].forEach(([id, gap]) => {
    t += gap / rSpd(t); // za lokomotivou (vlak jede s klesajícím t)
    vehPlace(id, "wagon", t, -1, ROFF.rail);
  });
  // auto nebo autobus: jedno najednou, půl okruhu jedním směrem, objeví se a zmizí (žádné couvání)
  if (!TRS.car) {
    TRS.carNext -= dt;
    if (TRS.carNext <= 0)
      TRS.car = {
        kind: Math.random() < 0.3 ? "bus" : "car",
        t0: Math.random() * 2 * Math.PI,
        dir: Math.random() < 0.5 ? 1 : -1,
        p: 0,
        hue: [0, 140, 220][Math.floor(Math.random() * 3)],
      };
    const el = document.getElementById("trC");
    if (el && !TRS.car) el.style.opacity = "0";
  }
  if (TRS.car) {
    const cr = TRS.car;
    cr.p += dt / TR.CAR_RUN;
    const el = document.getElementById("trC");
    if (cr.p >= 1) {
      TRS.car = null;
      TRS.carNext = TR.CAR_GAP[0] + Math.random() * (TR.CAR_GAP[1] - TR.CAR_GAP[0]);
      if (el) el.style.opacity = "0";
    } else {
      const op = Math.min(1, cr.p / 0.06, (1 - cr.p) / 0.06);
      vehPlace(
        "trC",
        cr.kind,
        cr.t0 + cr.dir * cr.p * Math.PI,
        cr.dir,
        cr.dir > 0 ? ROFF.inner : ROFF.outer,
        op,
      );
      if (el) el.style.filter = cr.kind === "car" && cr.hue ? `hue-rotate(${cr.hue}deg)` : "";
    }
  }
}
function trafficStart() {
  if (!document.querySelector(".traffic")) return;
  const still =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  TRS.sec = {};
  if (still) {
    // bez pohybu: vlak stojí u nádraží, auta nejezdí
    let t = Math.PI / 2;
    vehPlace("trL", "loco", t, -1, ROFF.rail);
    ["trW1", "trW2"].forEach((id) => {
      t += 44 / rSpd(t);
      vehPlace(id, "wagon", t, -1, ROFF.rail);
    });
    return;
  }
  if (TRS.raf) cancelAnimationFrame(TRS.raf);
  TRS.last = 0;
  TRS.raf = requestAnimationFrame(trafficFrame);
}
