// Z-182 fáze ekonomiky a žebříček vylepšení (data v content/economy.js): ceny, vlastnictví, efekty, cenovky v budovách.

const econPh = (ch = (C() && C().ch) || 0) =>
  ECON.PHASES.filter((p) => ch >= p.ch).pop() || ECON.PHASES[0];
const econPhId = (id) => ECON.PHASES.find((p) => p.id === id) || ECON.PHASES[0];
const upgDef = (id) => ECON.UPG.find((u) => u.id === id);
const upgPrice = (id) => {
  const u = upgDef(id);
  return u.price || Math.round((u.days * econPhId(u.ph).inc) / 5) * 5;
};
// traktor se ukládá jako farm2().tractor (starší hry); ostatní v C().upg
function upgHas(id) {
  const c = C();
  if (id === "tractor") return !!(c.farm2 && c.farm2.tractor);
  return !!(c.upg || {})[id];
}
function upgSet(id) {
  const c = C();
  if (id === "tractor") farm2().tractor = 1;
  else (c.upg || (c.upg = {}))[id] = 1;
}
// další vylepšení v řadě budovy (žebříček – vždy jen nejbližší nekoupené je k mání)
const upgLadder = (b) =>
  ECON.UPG.filter((u) => u.b === b).sort((x, y) => upgPrice(x.id) - upgPrice(y.id));
const upgNext = (b) => upgLadder(b).find((u) => !upgHas(u.id));

// ── efekty ──
// pole: + kusy za várku (zavlažování, skleník, kombajn)
function upgFieldPlus(grp) {
  return (
    (upgHas("irrigation") ? 1 : 0) +
    (upgHas("greenhouse") && grp !== "fast" ? 2 : 0) +
    (upgHas("combine") ? 2 : 0)
  );
}
const upgAnimMult = () => (upgHas("barn") ? 2 : 1);
const upgZooMult = () => (upgHas("pens") ? 1.25 : 1) * (upgHas("zcafe") ? 1.6 : 1);
const upgOrdMax = () => (upgHas("stall") ? 4 : 3);
const upgOrdWait = () => (upgHas("stall") ? 4 : 6);
const upgOrdMult = () => (upgHas("till") ? 1.5 : 1);

// ── cenovky v budově (jako traktor): řada štítků nad scénou ──
function upgBar(b) {
  const L_ = upgLadder(b).filter((u) => u.id !== "tractor"); // traktor má vlastní cenovku ve scéně farmy
  if (!L_.length) return "";
  const nx = upgNext(b);
  return `<div class="upgbar">${L_.map((u) => {
    const own = upgHas(u.id),
      next = nx && nx.id === u.id;
    return `<button class="upgc${own ? " own" : next ? " nx" : " lk"}" data-upg="${u.id}">${u.e} <b>${esc(u.cs)}</b> <span>${own ? "✓" : next ? `${upgPrice(u.id)} 🪙` : "🔒"}</span></button>`;
  }).join("")}</div>`;
}
// Z-198 b: v liště budovy jen jeden ukazatel dalšího nákupu; klepnutí → okno se seznamem vylepšení
function upgChip(b) {
  const L_ = upgLadder(b).filter((u) => u.id !== "tractor"),
    nx = upgNext(b);
  if (!L_.length || !nx || nx.id === "tractor") return "";
  const p = upgPrice(nx.id),
    lk = Math.floor(C().coins) < p;
  return `<button class="bchip upn${lk ? " lk" : ""}" data-act="upgl-${b}" aria-label="Další nákup: ${esc(nx.cs)}, ${p} mincí" title="Vylepšení budovy">🛒<span class="ulb"> Další: ${esc(nx.cs)} ·</span> ${lk ? `<span class="ulk">🔒</span>` : ""}${p}<span class="ulk"> 🪙</span></button>`;
}
function upgList(b) {
  openModal(
    `<h2>🛒 Vylepšení</h2><p class="pokyn">Kupuje se postupně – vždy jen to nejbližší (žlutě). Klepni pro podrobnosti.</p><div class="upglist">${upgBar(b).replace('class="upgbar"', 'class="upgbar inm"')}</div><button class="btn wide ghost" data-close>Zavřít</button>`,
  );
}
function upgModal(id) {
  const u = upgDef(id),
    c = C(),
    own = upgHas(id),
    nx = upgNext(u.b),
    p = upgPrice(id),
    miss = Math.max(0, p - Math.floor(c.coins)),
    can = !own && nx && nx.id === id;
  const why = own
    ? "Už máš."
    : can
      ? miss
        ? `Máš ${Math.floor(c.coins)} 🪙 – chybí ještě <b>${miss} 🪙</b>. Učením a úkoly vyděláš víc.`
        : "Máš dost mincí!"
      : `Nejdřív kup ${nx ? `${nx.e} ${esc(nx.cs)}` : "předchozí vylepšení"}.`;
  openModal(
    `<h2>${u.e} ${esc(u.cs)}</h2><p class="pokyn">${esc(u.fx[0].toUpperCase() + u.fx.slice(1))}. Cena <b>${p} 🪙</b>.</p><p class="pokyn">${why}</p><div class="row2"><button class="btn ghost" data-close>Zavřít</button>${can && !miss ? `<button class="btn" id="upbuy">Koupit</button>` : ""}</div>`,
    (bd) => {
      const k = bd.querySelector("#upbuy");
      if (k)
        k.onclick = () => {
          if (C().coins < p) return;
          C().coins -= p;
          upgSet(id);
          save();
          closeModal();
          SND.play("level");
          render();
          A.toast(`${u.e} ${u.cs}: ${u.fx}!`);
        };
    },
  );
}
document.addEventListener("click", (e) => {
  const t = e.target.closest && e.target.closest("[data-upg]");
  if (t) upgModal(t.dataset.upg);
});
