// Z-134 b: jedny hodiny hry. Všechno, co závisí na čase (příjem, farma, opakování, „přes noc“),
// bere čas odsud. V dev režimu jde čas posunout („⏭ Další den“) – posun se ukládá do A.S.devT.
const CLOCK = {
  // posun v ms (jen dev režim)
  off: () => (typeof A !== "undefined" && A.S && A.S.dev && A.S.devT) || 0,
  now: () => Date.now() + CLOCK.off(),
  date: () => new Date(CLOCK.now()),
  // kalendářní den podle zařízení (půlnoc místního času), např. "2026-12-04"
  today: (t = CLOCK.now()) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },
  // stejný den ve starém zápisu (toDateString), kvůli uloženým hrám
  dayStr: () => CLOCK.date().toDateString(),
  // začátek dalšího dne po čase t (půlnoc místního času) – „přes noc“ (Z-132)
  nextDay: (t) => {
    const d = new Date(t);
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  },
  // dev: posunout čas o n dní (na začátek dalšího dne + 1 min, ať se „přes noc“ hned projeví)
  skip: (days = 1) => {
    const d = CLOCK.date();
    d.setHours(0, 1, 0, 0);
    d.setDate(d.getDate() + days);
    A.S.devT = (A.S.devT || 0) + (d.getTime() - CLOCK.now());
    A.save();
  },
};
