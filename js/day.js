// Z-132 denní porce a háček „přes noc“.
// Den = kalendářní den zařízení (CLOCK.today). Po DAY_NEW nových levelech (hlavní budova i budovy) jsou další nové
// levely do zítřka zamčené; opakování, minihry a staré levely jdou dál. Den 1 (před mazlíčkem) je bez limitu
// a končí pojmenováním mazlíčka. Velké věci (stavba budovy, zvíře do zoo, pole) jsou hotové až další den.
const DAY_NEW = 2;
const daySkip = () => typeof A !== "undefined" && A.S.dev && A.S.devNoDay; // průchod hrou v testech
function dayS() {
  const c = C(),
    t = CLOCK.today();
  if (!isObj(c.day) || c.day.d !== t) c.day = { d: t, nl: 0, w0: wordsTotal() };
  return c.day;
}
const wordsTotal = () => Object.keys(SR.db()).length;
const day1 = () => !C().pet;
function dayLocked() {
  if (daySkip()) return false;
  const d = dayS();
  return !!d.lock || (!day1() && d.nl >= DAY_NEW);
}
// po dokončení nového levelu
function dayCount() {
  const d = dayS();
  d.nl++;
  save();
}
// den 1 končí pojmenováním mazlíčka
function dayEndPet() {
  dayS().lock = 1;
  save();
}
// ── přes noc ──
const tomorrowOk = (t) => !t || (typeof t === "number" ? CLOCK.today(t) : t) < CLOCK.today();
// stavba budovy: hotovo až další den
const bReady = (id) => tomorrowOk((C().bt || {})[id]);
function bStartBuild(id) {
  (C().bt || (C().bt = {}))[id] = CLOCK.today();
}
// zvíře objednané dnes přijede zítra ráno
const zArrived = (id) => tomorrowOk((zoo2().bought || {})[id] || 0);
// mazlíček má každé ráno hlad, krmí se opakováním 5 slov (nikdy není smutný ani neuteče)
const petHungry = () => !!C().pet && C().pet.fed !== CLOCK.today();
function petFeed(done) {
  srsReview(5, () => {
    const p = C().pet;
    p.fed = CLOCK.today();
    p.h = 100;
    p.ts = CLOCK.now();
    save();
    dailyMark("pet");
    A.toast(`🐾 ${p.name}: Mňam! Díky.`);
    render();
    done && done();
  });
}
// co se děje přes noc (pro kartu konce dne)
function overnight() {
  const c = C(),
    t = CLOCK.today(),
    out = [];
  Object.entries(c.bt || {}).forEach(
    ([id, d]) =>
      d === t &&
      out.push({
        e: "🏗️",
        t: `Stavba: ${(STORY.find((m) => m.id === id) || { cs: id }).cs} – hotovo zítra ráno`,
      }),
  );
  const z = c.zoo2 && c.zoo2.bought;
  if (z)
    Object.entries(z).forEach(
      ([id, ts]) =>
        !tomorrowOk(ts) &&
        out.push({
          e: "🚚",
          t: `Na cestě do zoo: ${(ZA.find((a) => a.id === id) || {}).cs || id}`,
        }),
    );
  if (c.farm2 && Array.isArray(c.farm2.f) && c.farm2.f.some((f) => f && f.t && !tomorrowOk(f.t)))
    out.push({ e: "🌱", t: "Pole dozraje přes noc" });
  if (c.pet)
    out.push({ e: c.pet.kind === "cat" ? "🐱" : "🐶", t: `${c.pet.name} bude mít ráno hlad` });
  return out;
}
// ── Cesta městem (milníky z content/story.js) ──
function roadHTML() {
  const done = (m) =>
    m.id === "pet"
      ? !!C().pet
      : PROG.open(m.id) && (m.kind !== "build" || (slots()[m.id] != null && bReady(m.id)));
  const ms = STORY.filter((m) => m.kind !== "goods"),
    nx = ms.find((m) => !done(m)); // kde hráč je: první milník, který ještě nemá
  return `<div class="road">${ms
    .map((m) => {
      const ok = done(m),
        cur = m === nx;
      return `<span class="rstep${ok ? " ok" : cur ? " cur" : ""}"><i>${PIC[m.id] ? cpic(m.id, PIC[m.id], "rico") : m.id === "pet" ? "🐾" : "•"}</i><small>${esc(m.cs)}</small></span>`;
    })
    .join('<b class="rline"></b>')}</div>`;
}
// ── karta konce dne ──
function dayEndCard() {
  const d = dayS(),
    nw = Math.max(0, wordsTotal() - (d.w0 || 0)),
    ov = overnight();
  d.card = 1;
  save();
  openModal(
    `<h2>🌙 Pro dnešek hotovo</h2>
<p class="pokyn">Zítra pokračujeme. Dnes ses naučil <b>${nSlov(nw)}</b>, celkem znáš <b>${nSlov(wordsTotal())}</b>.</p>
${ov.length ? `<h3>Přes noc</h3><ul class="ovl">${ov.map((o) => `<li><i>${o.e}</i>${esc(o.t)}</li>`).join("")}</ul>` : ""}
<h3>Cesta městem</h3>${roadHTML()}
<p class="pokyn">Chceš ještě? Opakování a hry jdou kdykoli, nové levely se otevřou zítra ráno.</p>
<div class="gbtns"><button class="btn" data-go="srs">🔁 Opakovat</button><button class="btn ghost" data-close>Hotovo</button></div>`,
    (b) =>
      b
        .querySelectorAll("[data-go]")
        .forEach((x) => (x.onclick = () => (closeModal(), srsReview()))),
  );
}
// zámek nového levelu (hlavní budova i budovy)
const dayLockHTML = () =>
  `<div class="ccard lockc big"><div><b>🌙 Pro dnešek hotovo</b><span>Dnešní 2 nové levely máš splněné. Zítra pokračujeme – mezitím můžeš opakovat a hrát hry.</span></div><button class="btn" data-day="card">Konec dne</button></div>`;
function roadModal() {
  const d = dayS(),
    left = day1()
      ? ""
      : dayLocked()
        ? "Dnešní nové levely máš hotové 🌙"
        : `Dnes ještě ${DAY_NEW - d.nl} ${DAY_NEW - d.nl === 1 ? "nový level" : "nové levely"}`;
  openModal(
    `<h2>🛤️ Cesta městem</h2>${roadHTML()}<p class="pokyn">${left}</p><button class="btn ghost wide" data-close>Zavřít</button>`,
  );
}
// Z-132 ráno: přivítat, co přes noc dorazilo (zvíře do zoo, hotová stavba) – jednou
function arrivals() {
  const c = C(),
    z = c.zoo2,
    seen = c.arrSeen || (c.arrSeen = {});
  if (view !== "map" || !$("#cmodal").hidden) return;
  const a =
    z &&
    z.bought &&
    ZA.find(
      (x) =>
        z.own[x.id] &&
        z.bought[x.id] &&
        zArrived(x.id) &&
        !tomorrowOk(z.bought[x.id] + 864e5 * 3) &&
        !seen["z" + x.id],
    );
  if (a) {
    seen["z" + a.id] = 1;
    save();
    SND.animal(a.id);
    return party(
      bi({ en: "NEW ANIMAL ARRIVED", es: "¡LLEGÓ UN ANIMAL!", cs: "PŘIJELO ZVÍŘE" }),
      cardSrc(a.en1) ? `<img src="${cardSrc(a.en1)}" alt="" class="arrimg">` : a.e,
      `${a[L() + "1"]} · ${a.cs}`,
      A.CRIT[2],
      2200,
    );
  }
  const b = Object.entries(c.bt || {}).find(
    ([id, d]) =>
      bReady(id) && d && !seen["b" + id] && slots()[id] != null && CLOCK.today() <= addDays(d, 3),
  );
  if (b) {
    seen["b" + b[0]] = 1;
    save();
    party(
      bi({ en: "NEW BUILDING", es: "NUEVO EDIFICIO", cs: "NOVÁ BUDOVA" }),
      PIC[b[0]],
      `${(STORY.find((m) => m.id === b[0]) || {}).cs || b[0]} je hotová! Klepni na ni.`,
      A.CRIT[1],
      2400,
    );
  }
}
const addDays = (d, n) => CLOCK.today(new Date(d + "T12:00:00").getTime() + n * 864e5);
