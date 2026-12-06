// 6. 12. (Jakub): na počítači jsou kartičky, Poznej, Poskládej… v rámu hry malé (navržené pro telefon).
// Obsah učebních obrazovek se proto zvětší tak, aby co nejvíc vyplnil rám, ale nepřetekl (zoom 1–1.8).
const FIT_V = new Set(["starter", "lesson", "test", "chw", "srs", "games", "game", "bonus"]);
// 6. 12.: budovy na výšku (postava, mazlíček, dům) – zvětšit jen cvičení, ne obrazovku se scénou a štítky
const FIT_SC = new Set(["me", "petv", "house"]);
let fitRaf = 0,
  fitBusy = false;
function deskFit() {
  cancelAnimationFrame(fitRaf);
  fitRaf = requestAnimationFrame(() => {
    const city = document.getElementById("city"),
      cb = document.getElementById("cityBody");
    if (!city || !cb || fitBusy) return;
    const on =
      matchMedia("(min-width:900px) and (orientation:landscape)").matches &&
      document.body.dataset.screen === "city" &&
      (FIT_V.has(city.dataset.v) || (FIT_SC.has(city.dataset.v) && !cb.querySelector(".scene"))) &&
      !cb.querySelector(".xpl, .learnfs:not([hidden]), .gwrap, canvas");
    fitBusy = true;
    if (!on) {
      cb.style.removeProperty("--lz");
      cb.classList.remove("dfit");
      fitBusy = false;
      return;
    }
    cb.classList.add("dfit");
    cb.style.setProperty("--lz", 1);
    const kids = [...cb.children].filter((e) => !e.classList.contains("thead") && !e.classList.contains("lvnav") && e.offsetHeight > 0);
    const th = cb.querySelector(":scope>.thead");
    const cs = getComputedStyle(cb),
      pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom),
      avail = cb.clientHeight - pad - (th ? th.offsetHeight + 8 : 0) - 8;
    let need = 0;
    kids.forEach((e) => {
      const st = getComputedStyle(e);
      need += e.offsetHeight + parseFloat(st.marginTop) + parseFloat(st.marginBottom);
    });
    // šířka obsahu: jen „sloupce“ (kartička, mřížka…), odstavce přes celou šířku se zalomí samy
    const ws = kids.map((e) => e.offsetWidth).filter((x) => x < cb.clientWidth - 60),
      w = ws.length ? Math.max(...ws) : 640;
    const z = Math.max(1, Math.min(1.8, avail / Math.max(need, 1), (cb.clientWidth - 40) / Math.max(w, 1)));
    cb.style.setProperty("--lz", z.toFixed(3));
    fitBusy = false;
  });
}
(function () {
  if (typeof MutationObserver === "undefined" || typeof requestAnimationFrame === "undefined" || typeof cancelAnimationFrame === "undefined" || typeof document === "undefined" || !document.getElementById) return;
  let tries = 0;
  const start = () => {
    const cb = document.getElementById("cityBody"),
      city = document.getElementById("city");
    if (!cb || !city) return ++tries < 40 && setTimeout(start, 300);
    new MutationObserver(deskFit).observe(cb, { childList: true, subtree: true });
    new MutationObserver(deskFit).observe(city, { attributes: true, attributeFilter: ["data-v"] });
    addEventListener("resize", deskFit);
    deskFit();
  };
  start();
})();

// 6. 12. (Jakub): štítky ve scéně (postava, mazlíček, dům) nesmí sahat do okraje obrázku – posunout dovnitř o 10 px
function frameInset() {
  document.querySelectorAll("#cityBody .scene").forEach((sc) => {
    const r = sc.getBoundingClientRect();
    if (!r.width) return;
    sc.querySelectorAll(".frame").forEach((f) => {
      f.style.translate = "";
      const b = f.getBoundingClientRect(),
        m = 10;
      let dx = 0,
        dy = 0;
      if (b.left < r.left + m) dx = r.left + m - b.left;
      else if (b.right > r.right - m) dx = r.right - m - b.right;
      if (b.top < r.top + m) dy = r.top + m - b.top;
      else if (b.bottom > r.bottom - m) dy = r.bottom - m - b.bottom;
      if (dx || dy) f.style.translate = `${dx}px ${dy}px`;
    });
  });
}
(function () {
  if (typeof MutationObserver === "undefined" || typeof requestAnimationFrame === "undefined" || typeof document === "undefined" || !document.getElementById) return;
  let raf = 0,
    tries = 0;
  const go = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frameInset);
  };
  const start = () => {
    const cb = document.getElementById("cityBody");
    if (!cb) return ++tries < 40 && setTimeout(start, 300);
    new MutationObserver((ms) => {
      if (ms.some((m) => m.type === "childList" && [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches(".scene, .frame, #game") || (n.querySelector && n.querySelector(".scene")))))) go();
    }).observe(cb, { childList: true, subtree: true });
    addEventListener("resize", go);
  };
  start();
})();
