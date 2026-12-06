// Z-134 a: jediný zdroj odpovědí „po které kapitole se X otevře / je už otevřené?“ (data v content/story.js).
// Brány levelů uvnitř budov jsou v TGATE (content/buildings.js), hodiny v js/clock.js.
// Z-160 postup: hotové kapitoly; v kapitole 1 i zlomky (0.25 = po L1, 0.5 = po L2, 0.75 = po L3)
const progV = () => {
  const c = C();
  if ((c.ch || 0) >= 1) return c.ch;
  return Math.max(0, Math.min((c.lv || 1) - 1, CHEND[0] - 1) / CHEND[0]); // max 0.75 – celá 1 až po testu
};
const PROG = {
  gate: (id) => {
    const m = STORY.find((x) => x.id === id);
    return m ? m.ch : 99;
  },
  open: (id) => progV() >= PROG.gate(id),
  // další milník, který hráč ještě nemá (pro ukazatel cesty městem)
  next: () => STORY.find((m) => !PROG.open(m.id)) || null,
};
// stavební parcela (PLOTS): kapitola, po které se dá postavit
const needLv = (pl) => PROG.gate(pl.id);
