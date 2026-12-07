// 6. 12. (Jakub): kód obrazovky dole – podle něj Jakub v chatu přesně řekne, o které obrazovce mluví.
// Tvar: K1 · L4/4 · lesson · 1/5 Uč se · výklad bepl 3/6 · v12062100. Zobrazuje se jen ve vývojářském režimu.
function screenCode() {
  try {
    const c = C(),
      city = document.getElementById("city"),
      v = (city && city.dataset.v) || view || "?",
      parts = [];
    const lvI = Math.min(c.lv || 1, LV.length) - 1,
      lv = LV[lvI];
    if (lv) parts.push(`K${lv.ch} · L${lv.li}/${(window.A1[lv.ch - 1] || { lv: [] }).lv.length}`);
    parts.push(v);
    // krok učení / lekce (stepbar)
    const sb = document.querySelector("#cityBody .stepbar span");
    if (sb) parts.push(sb.textContent.replace(/\s+/g, " ").trim().slice(0, 28));
    // level budovy (přepínač ‹ LEVEL x/y ›)
    const ln = document.querySelector("#cityBody .lvnav .lvn");
    if (ln && v !== "lesson") parts.push("bud. " + ln.textContent.replace(/\s+/g, "").replace(/^[A-Za-z]+/, ""));
    // velký výklad
    const xd = document.querySelectorAll(".xpl .xdots i");
    if (xd.length) {
      const on = [...xd].findIndex((e) => e.classList.contains("on"));
      const h = document.querySelector(".xpl .xcard h2");
      parts.push(`výklad ${on + 1}/${xd.length}${h ? " " + h.textContent.trim().slice(0, 22) : ""}`);
    }
    // otevřené okno
    const m = document.getElementById("cmodal");
    if (m && !m.hidden) {
      const h = m.querySelector("h2");
      parts.push("okno: " + (h ? h.textContent.replace(/\s+/g, " ").trim().slice(0, 24) : "?"));
    }
    parts.push("v" + (window.VER || ""));
    return parts.join(" · ");
  } catch (e) {
    return "?";
  }
}
let scRaf = 0;
function screenCodeUpd() {
  cancelAnimationFrame(scRaf);
  scRaf = requestAnimationFrame(() => {
    let el = document.getElementById("scode");
    if (!(typeof DEV === "function" && DEV())) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "scode";
      el.title = "Kód obrazovky – klepni pro zkopírování";
      el.onclick = () => {
        try {
          const pr = navigator.clipboard && navigator.clipboard.writeText(el.textContent);
          if (pr && pr.then) pr.then(() => A.toast("📋 Kód obrazovky zkopírovaný")).catch(() => {}); // 7. 12. (beta): bez chyby, když schránka nejde
        } catch (e) {}
      };
      document.body.appendChild(el);
    }
    const t = screenCode();
    if (el.textContent !== t) el.textContent = t;
  });
}
(function () {
  if (typeof MutationObserver === "undefined" || typeof requestAnimationFrame === "undefined" || typeof cancelAnimationFrame === "undefined" || !document.body) return;
  new MutationObserver((ms) => {
    if (ms.every((m) => m.target.id === "scode" || (m.target.parentElement && m.target.parentElement.id === "scode"))) return;
    screenCodeUpd();
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-v", "hidden", "class"] });
  screenCodeUpd();
})();
