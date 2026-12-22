// Lišta v rozích mapy (HUD): ikony aplikace (img/ui), mince, příjem, obyvatelé.

function resHTML() {
  const c = C(),
    out = [];
  if (view === "map" && ecoBuilt().length) {
    ecoTick();
    out.push(
      `<button class="ratepill" data-act="eco" title="Příjem města">+${Math.floor(incomeH())}/h</button><button class="poppill" data-act="eco" title="Obyvatelé">👥 ${population()}</button>`,
    );
  }
  if (wallet()) out.push(`<span title="Coins / mince">🪙 ${c.coins}</span>`);
  if (wallet() && typeof invBtn === "function") out.push(invBtn("invpill")); // Z-180 d sklad v liště všude
  return out.join("");
}
// ── HUD v rozích mapy (Z-30): zpět, průvodce, dev · mince, příjem, obyvatelé ──
// Z-77 ikony aplikace (img/ui)
const UIV = window.VER;
const uic = (n, cls = "") =>
  `<img class="uic ${cls}" src="img/ui/${n}.webp?v=${UIV}" alt="" draggable="false">`;
function hudHTML() {
  const c = C();
  ecoTick();
  return `<div class="hud l">${backBtn('data-act="exit"')}<button class="hb ico" data-act="guide" aria-label="Průvodce hrou">${uic("guide")}</button><button class="hb ico${DEV() ? " on" : ""}" data-act="settings" aria-label="Nastavení (jazyk, zvuk)">${uic("settings")}</button><button class="hb ico" data-act="snd" aria-label="${SND.on ? "Vypnout zvuk" : "Zapnout zvuk"}">${uic(SND.on ? "sound-on" : "sound-off")}</button></div>
 <div class="hud r">${wallet() ? `<button class="hb wide" data-act="eco" aria-label="Mince a příjem" id="hudcoin">${uic("coin")} <b id="hudcn">${Math.floor(c.coins)}</b>${ecoBuilt().length ? ` <small class="hinc">+${Math.floor(incomeH())}/h</small>` : ""}</button>` : ""}${invBtn()}${ecoBuilt().length || slots().farm != null ? `<button class="hb wide hpop" data-act="eco" aria-label="Obyvatelé">${uic("people")} ${population()}</button>` : ""}</div>${typeof goalChip === "function" ? goalChip() : ""}${typeof chatHead === "function" ? chatHead() : ""}${hudB()}${bIconsHTML()}`;
}
function hudB() {
  if (!dailyOn()) return "";
  const d = daily(),
    n = dDoneN(d),
    due = SR.dueList().length,
    ready = n >= d.tasks.length && !d.opened;
  // Z-174 c 📚 lekce ze zásobníku slov: krok plánu dne, nebo po uzavření dne lekce navíc (nejvýš BONUS_DAY denně)
  const g = typeof gdCur === "function" ? gdCur() : null,
    wlNow = !!(g && g.k.startsWith("wl")),
    wl =
      C().pet &&
      stashNext() &&
      (wlNow ||
        ((C().gd || {}).d === CLOCK.today() &&
          (C().gd.s || []).some((x) => x.k.startsWith("wl") && !gdStepDone(x))) ||
        (dayLocked() && (dayS().bn || 0) < BONUS_DAY));
  return `<div class="hud b">${false && wl ? `<button class="hb wide wlb${wlNow ? " pulse gold" : ""}" data-act="wl" aria-label="Lekce nových slov">📚 <small>5</small></button>` : ""}${Object.keys(SR.db()).length ? `<button class="hb wide${due ? "" : " dim"}${g && g.k === "rev" ? " gspk" : ""}" data-act="srs" aria-label="Dnes zopakovat">${uic("repeat")} ${due}</button>` : ""}<button class="hb wide${ready ? " pulse" : ""}${g && (g.k === "games" || wlNow) ? " gspk" : ""}" data-act="daily" aria-label="Úkoly dne a truhla">${d.opened ? uic("done") : uic("gift")} ${n}/${d.tasks.length}</button></div>`;
}
