// 9. 12. (Jakub): štítky ve scénách budov se nesmí překrývat ani být useknuté – na telefonu i na monitoru.
// Po vykreslení scény se štítky změří: nejdřív se postupně zmenší písmo (data-fs 1–3), když to nestačí,
// rozestoupí se od sebe a zůstanou uvnitř obrázku. Čárkovaná čára vede vždy ke štítku na jeho nové místo.
(function () {
  const OV = 3; // px tolerance
  const hit = (a, b) =>
    a.left < b.right - OV && b.left < a.right - OV && a.top < b.bottom - OV && b.top < a.bottom - OV;
  function bad(sc) {
    const S = sc.getBoundingClientRect(),
      fr = [...sc.querySelectorAll(":scope > .frame:not(.hid)")].map((f) => f.getBoundingClientRect());
    let n = 0;
    fr.forEach((r, i) => {
      if (r.left < S.left - 1 || r.right > S.right + 1 || r.top < S.top - 1 || r.bottom > S.bottom + 1) n++;
      for (let j = i + 1; j < fr.length; j++) if (hit(r, fr[j])) n++;
    });
    return n;
  }
  function moveLine(sc, f) {
    const i = f.dataset.i,
      ln = sc.querySelector(`svg line[data-i="${i}"]`),
      svg = sc.querySelector(":scope > svg");
    if (!ln || !svg || !svg.viewBox || !svg.viewBox.baseVal) return;
    const vb = svg.viewBox.baseVal,
      x = parseFloat(f.style.left) / 100,
      y = parseFloat(f.style.top) / 100;
    if (isNaN(x) || isNaN(y)) return;
    ln.setAttribute("x2", (vb.x + x * vb.width).toFixed(1));
    ln.setAttribute("y2", (vb.y + y * vb.height).toFixed(1));
  }
  function spread(sc) {
    const S = sc.getBoundingClientRect();
    if (!S.width || !S.height) return;
    const fs = [...sc.querySelectorAll(":scope > .frame:not(.hid)")];
    // středy v px (vůči scéně) a poloviční rozměry
    const it = fs.map((f) => {
      const r = f.getBoundingClientRect();
      return { f, x: r.left - S.left + r.width / 2, y: r.top - S.top + r.height / 2, hw: r.width / 2 + 2, hh: r.height / 2 + 2 };
    });
    const clamp = (o) => {
      o.x = Math.min(S.width - o.hw, Math.max(o.hw, o.x));
      o.y = Math.min(S.height - o.hh, Math.max(o.hh, o.y));
    };
    it.forEach(clamp);
    for (let k = 0; k < 80; k++) {
      let moved = false;
      for (let i = 0; i < it.length; i++)
        for (let j = i + 1; j < it.length; j++) {
          const a = it[i],
            b = it[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            ox = a.hw + b.hw - Math.abs(dx),
            oy = a.hh + b.hh - Math.abs(dy);
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          // posun po ose menšího překryvu (svisle raději – štítky jsou široké)
          if (oy <= ox * 1.4) {
            const s = (oy / 2 + 0.5) * (dy >= 0 ? 1 : -1);
            a.y -= s;
            b.y += s;
          } else {
            const s = (ox / 2 + 0.5) * (dx >= 0 ? 1 : -1);
            a.x -= s;
            b.x += s;
          }
          clamp(a);
          clamp(b);
        }
      if (!moved) break;
    }
    it.forEach((o) => {
      o.f.style.left = ((o.x / S.width) * 100).toFixed(2) + "%";
      o.f.style.top = ((o.y / S.height) * 100).toFixed(2) + "%";
      moveLine(sc, o.f);
    });
  }
  function fit(sc) {
    if (!sc.isConnected || !sc.querySelector(":scope > .frame")) return;
    // výchozí poloha (při opakovaném volání nezačínat z posunuté)
    sc.querySelectorAll(":scope > .frame").forEach((f) => {
      if (f.dataset.l0 == null) {
        f.dataset.l0 = f.style.left;
        f.dataset.t0 = f.style.top;
      } else {
        f.style.left = f.dataset.l0;
        f.style.top = f.dataset.t0;
        moveLine(sc, f);
      }
    });
    let lv = 0;
    sc.dataset.fs = "0";
    while (bad(sc) && lv < 2) sc.dataset.fs = String(++lv);
    if (bad(sc)) spread(sc);
  }
  let q = 0;
  const all = () => {
    q = 0;
    document.querySelectorAll("#cityBody .scene").forEach(fit);
  };
  const soon = () => {
    if (!q) q = requestAnimationFrame(() => requestAnimationFrame(all));
  };
  window.labelFit = soon;
  addEventListener("resize", soon);
  addEventListener("DOMContentLoaded", () => {
    const cb = document.getElementById("cityBody") || document.body;
    new MutationObserver((ms) => {
      if (
        ms.some(
          (m) =>
            (m.target.closest && m.target.closest(".scene")) ||
            [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches(".scene") || n.querySelector?.(".scene"))),
        )
      )
        soon();
    }).observe(cb, { childList: true, subtree: true });
  });
  // obrázky scény se načítají – po načtení přepočítat
  addEventListener("load", soon, true);
})();
