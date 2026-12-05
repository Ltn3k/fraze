// Z-128 kontrola čitelnosti textu: vrátí seznam problémů na aktuální obrazovce.
// Kontrast textu vůči skutečnému pozadí ≥ 4.5:1, zadání (.qtext, .gq2, .zq, .qq) ≥ 20 px.
// Pozadí s obrázkem nebo přechodem se neměří (text na mapě / obrázku má vlastní stín a štítek).
() => {
  const parse = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const ratio = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  // pozadí: vrstvy od prvku nahoru, dokud nenarazíme na plnou barvu; obrázek/přechod = neměřit
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
      if (e.tagName === "svg" || e.closest("svg")) return null;
      const c = parse(cs.backgroundColor);
      if (c && c[3] > 0) {
        layers.push(c);
        if (c[3] >= 1) break;
      }
    }
    let bg = [255, 255, 255, 1];
    if (!layers.length || layers[layers.length - 1][3] < 1) bg = parse(getComputedStyle(document.body).backgroundColor) || bg;
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  };
  const faded = (el) => {
    let o = 1;
    for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
    return o < 0.9 || el.closest("[disabled],.dim,.lock,.idle,.locked,[aria-disabled=true]");
  };
  const out = [],
    seen = new Set();
  const name = (el) =>
    el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "");
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode()); ) {
    const txt = n.textContent.trim();
    if (!txt || !/[\p{L}\p{N}]/u.test(txt)) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || el.closest("svg,script,style,#devbar,.devbar,[hidden],.tourbg")) continue;
    seen.add(el);
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || faded(el)) continue;
    // text vykreslený obrysem nebo stínem na obrázku se neměří
    if (cs.webkitTextStroke && parseFloat(cs.webkitTextStrokeWidth) > 0) continue;
    const fg = parse(cs.color),
      bg = bgOf(el);
    if (!fg || !bg) continue;
    const k = ratio(over(fg, bg), bg);
    if (k < 4.5) out.push(`kontrast ${k.toFixed(2)}:1 „${txt.slice(0, 40)}“ ${name(el)} (${cs.color} na rgb(${bg.slice(0, 3).map(Math.round).join(",")}))`);
  }
  // 5. 12. políčka pro psaní: barva psaného textu vůči pozadí políčka (textový uzel tam není, proto zvlášť)
  document.querySelectorAll("textarea,input[type=text],input:not([type])").forEach((el) => {
    const r = el.getBoundingClientRect(),
      cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.display === "none" || cs.visibility === "hidden" || el.closest("[hidden]")) return;
    const fg = parse(cs.color),
      bg = bgOf(el);
    if (!fg || !bg) return;
    const k = ratio(over(fg, bg), bg);
    if (k < 4.5) out.push(`políčko: kontrast ${k.toFixed(2)}:1 ${name(el)} (${cs.color} na rgb(${bg.slice(0, 3).map(Math.round).join(",")}))`);
  });
  document.querySelectorAll(".qtext,.gq2,.zq,.qq").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || getComputedStyle(el).display === "none") return;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 20) out.push(`zadání ${fs}px < 20 px „${el.textContent.trim().slice(0, 40)}“ ${name(el)}`);
  });
  return out;
};
