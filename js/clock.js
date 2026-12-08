// Z-134 b: jedny hodiny hry. Všechno, co závisí na čase (příjem, farma, opakování, „přes noc“),
// bere čas odsud. V dev režimu jde čas posunout („⏭ Další den“) – posun se ukládá do A.S.devT.
const CLOCK = {
  // posun v ms (jen dev režim)
  // 8. 12. (Jakub): posun platí i po vypnutí dev režimu – jinak se hra vrátí do „včerejška“ (stavby nedokončené, jiný den)
  off: () => (typeof A !== "undefined" && A.S && A.S.devT) || 0,
  now: () => Date.now() + CLOCK.off(),
  date: () => new Date(CLOCK.now()),
  // 5. 12. (Jakub): nový herní den začíná ve 4:00 místního času zařízení (ne o půlnoci) – „ráno“ je pak opravdu ráno
  DAY_H: 4,
  // herní den, např. "2026-12-04" (od 4:00 toho dne do 3:59 dalšího)
  today: (t = CLOCK.now()) => {
    const d = new Date(t);
    d.setHours(d.getHours() - CLOCK.DAY_H);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },
  // stejný herní den ve starém zápisu (toDateString), kvůli uloženým hrám
  dayStr: () => {
    const d = CLOCK.date();
    d.setHours(d.getHours() - CLOCK.DAY_H);
    return d.toDateString();
  },
  // začátek dalšího herního dne po čase t (nejbližší 4:00) – „přes noc“ (Z-132)
  nextDay: (t) => {
    const d = new Date(t);
    if (d.getHours() >= CLOCK.DAY_H) d.setDate(d.getDate() + 1);
    d.setHours(CLOCK.DAY_H, 0, 0, 0);
    return d.getTime();
  },
  // dev: posunout čas o n dní (na začátek dalšího herního dne + 1 min, ať se „přes noc“ hned projeví)
  skip: (days = 1) => {
    const d = new Date(CLOCK.nextDay(CLOCK.now()));
    d.setMinutes(1);
    d.setDate(d.getDate() + days - 1);
    A.S.devT = (A.S.devT || 0) + (d.getTime() - CLOCK.now());
    A.save();
  },
};

// 5. 12.: hra si změny dne všimne, i když je otevřená (návrat do okna, jednou za minutu).
// Překreslí se jen mapa/budova bez otevřeného okna, rozehrané učení se nepřerušuje.
let dayLast = ""; // nastaví se při první kontrole (ne při načtení skriptu – A ještě neexistuje)
function dayWatch() {
  const t = CLOCK.today();
  if (!dayLast) dayLast = t;
  if (t === dayLast) return;
  if (typeof LS !== "undefined" && LS) return; // učení běží – zkontroluje se příště
  const m = document.getElementById("cmodal");
  if (m && !m.hidden) return; // otevřené okno
  if (!["city", "home"].includes(document.body.dataset.screen)) return; // minihra, test… – příště

  dayLast = t;
  if (typeof render === "function") render();
}
if (typeof addEventListener === "function") {
  addEventListener("visibilitychange", () => document.hidden || dayWatch());
  addEventListener("focus", dayWatch);
}
const dayIv = setInterval(dayWatch, 60000);
if (dayIv && dayIv.unref) dayIv.unref(); // testy v Node na hodiny nečekají
setTimeout(dayWatch, 0); // zapamatovat dnešek hned po načtení všech skriptů
