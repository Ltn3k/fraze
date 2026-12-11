// Z-134 b: jedny hodiny hry. Všechno, co závisí na čase (příjem, farma, opakování, „přes noc“),
// bere čas odsud. V dev režimu jde čas posunout („⏭ Další den“) – posun se ukládá do A.S.devT.
const CLOCK = {
  // 9. 12. (Jakub): posun z dev režimu je v CELÝCH DNECH (A.S.devD) – hodiny zůstávají skutečné, takže ráno ve hře
  // je ráno podle hodinek (dřív posun v ms → po „☀️ Další den“ večer začínal další herní den až večer).
  // Platí i po vypnutí dev režimu (8. 12.). Starý posun A.S.devT se jednou převede na celé dny (zaokrouhlí nahoru = jen dopředu).
  off: () => {
    if (typeof A === "undefined" || !A.S) return 0;
    if (A.S.devT && A.S.devD == null) {
      A.S.devD = Math.ceil(A.S.devT / 864e5);
      delete A.S.devT;
      A.save && A.save();
    }
    return (A.S.devD || 0) * 864e5;
  },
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
  // dev: posunout herní den o n dní (hodiny zůstanou skutečné, nový den začne hned)
  skip: (days = 1) => {
    CLOCK.off(); // případný převod starého posunu
    A.S.devD = (A.S.devD || 0) + days;
    A.save();
  },
};
// Z-173 kalendářní den hráče: herní den bez dnů přidaných tlačítkem „⏩ Pokračovat hned“ (A.S.contD).
// Dev posun (☀️) se počítá i sem – dev = normál 1:1. Za kalendářní den se počítá daysDone a krmení.
const calToday = () =>
  CLOCK.today(CLOCK.now() - ((typeof A !== "undefined" && A.S && A.S.contD) || 0) * 864e5);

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
