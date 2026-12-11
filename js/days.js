// Z-171 počet dokončených dnů a odznaky za dny – jen ocenění, nikdy trest za vynechaný den (žádná „řada“).
// C().daysDone = kolik herních dnů hráč dokončil (+1 nejvýš jednou za herní den, když se den uzavře:
// noc / hotový plán / zámek dne 1); nikdy neklesá. C().ddDay = herní den, který se naposled započítal.
// C().badges = { 10: "2026-12-09", … } získané odznaky; C().badgeNew = poslední nový (do souhrnu dne).
const BADGE_N = [1, 7, 10, 20, 30, 40, 50, 75, 100];
const badgeList = (upTo) => {
  const out = BADGE_N.slice();
  for (let n = 150; n <= Math.max(150, upTo + 50); n += 50) out.push(n);
  return out;
};
const badgeLbl = (n) => (n === 1 ? "První den" : n === 7 ? "První týden" : `${n} dní`);
const nDni = (n) => `${n} ${n === 1 ? "den" : n >= 2 && n <= 4 ? "dny" : "dní"}`;
// kolik dní hráč dokončil (zahrnuje i dnešek, pokud už je uzavřený)
const daysDone = () => C().daysDone || 0;
// kolikátý dokončený den by byl dnešek (pro velkou truhlu každý 7. dokončený den)
const dayCounted = () => C().ddDay === CLOCK.today() || C().ddCal === calToday();
const dayOrdinal = () => (dayCounted() ? daysDone() : daysDone() + 1);
// uzavření dne – volat kdykoli, započítá se jen jednou za herní den a jen když je den opravdu uzavřený
function dayClose() {
  const c = C(),
    t = CLOCK.today();
  if (
    c.ddDay === t ||
    typeof dayLocked !== "function" ||
    !dayLocked() ||
    (typeof daySkip === "function" && daySkip())
  )
    return null;
  c.ddDay = t;
  // Z-173 b: druhé kolo téhož kalendářního dne (Pokračovat hned) se do dnů nepočítá
  if (c.ddCal === calToday()) {
    save();
    return null;
  }
  c.ddCal = calToday();
  c.daysDone = (c.daysDone || 0) + 1;
  const n = c.daysDone,
    got = (c.badges = c.badges || {});
  let nb = null;
  if (badgeList(n).includes(n) && !got[n]) {
    got[n] = t;
    c.badgeNew = { n, d: t };
    nb = n;
  }
  save();
  if (nb && typeof party === "function")
    setTimeout(
      () =>
        party(
          "🏅 Nový odznak",
          `<span class="medal">${nb}</span>`,
          esc(badgeLbl(nb)),
          "",
          2600,
          "badge",
        ),
      400,
    );
  return nb;
}
// pochvala na konci dne – střídá se, nikdy stejná dva dny po sobě
const PRAISE = [
  "Dobrá práce, jen tak dál!",
  "Daří se ti – a je to znát.",
  "Jsi na dobré cestě.",
  "Každý den kousek – a výsledky jsou vidět.",
  "Skvělé tempo, pokračuj!",
];
function praiseToday() {
  const c = C(),
    t = CLOCK.today(),
    p = c.praise || (c.praise = {});
  if (p.d !== t) {
    const opts = PRAISE.map((_, i) => i).filter((i) => i !== p.i);
    p.i = opts[Math.floor(Math.random() * opts.length)];
    p.d = t;
    save();
  }
  return PRAISE[p.i];
}
// souhrn dne (karta konce dne)
function daySummaryHTML() {
  const n = daysDone(),
    c = C(),
    nb = c.badgeNew && c.badgeNew.d === CLOCK.today() ? c.badgeNew.n : 0;
  return `<div class="dsum"><div class="dsbig">📅 ${nDni(n)} za tebou</div><div class="dsw">Umíš už <b>${nSlov(wordsTotal())}</b> (dnes +${wordsToday()})</div><div class="dspr">${esc(praiseToday())}</div>${nb ? `<div class="dsbad"><span class="medal sm">${nb}</span><b>🏅 Nový odznak: ${esc(badgeLbl(nb))}</b></div>` : ""}</div>`;
}
// sbírka odznaků (v knížce 📖): získané zlatě, další v pořadí šedě s „ještě N dní“
function badgesHTML() {
  const n = daysDone(),
    got = C().badges || {},
    list = badgeList(n),
    nextI = list.findIndex((b) => !got[b] && b > n),
    show = list.slice(0, Math.max(nextI + 3, 6));
  return `<div class="badges"><small>🏅 Odznaky za dny · ${nDni(n)} za tebou</small><div class="bdrow">${show
    .map((b) => {
      const ok = !!got[b] || b <= n;
      return `<div class="bdg${ok ? "" : " off"}"><span class="medal">${b}</span><b>${esc(badgeLbl(b))}</b>${ok ? "" : `<small>ještě ${nDni(b - n)}</small>`}</div>`;
    })
    .join("")}</div></div>`;
}
