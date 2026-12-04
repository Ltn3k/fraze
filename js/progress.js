// Z-134 a: jediný zdroj odpovědí „po které kapitole se X otevře / je už otevřené?“ (data v content/story.js).
// Brány levelů uvnitř budov jsou v TGATE (content/buildings.js), hodiny v js/clock.js.
const PROG = {
  gate: (id) => {
    const m = STORY.find((x) => x.id === id);
    return m ? m.ch : 99;
  },
  open: (id) => (C().ch || 0) >= PROG.gate(id),
  // další milník, který hráč ještě nemá (pro ukazatel cesty městem)
  next: () => STORY.find((m) => !PROG.open(m.id)) || null,
};
// stavební parcela (PLOTS): kapitola, po které se dá postavit
const needLv = (pl) => PROG.gate(pl.id);
