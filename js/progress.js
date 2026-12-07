// Z-134 a: jediný zdroj odpovědí „po které kapitole se X otevře / je už otevřené?“ (data v content/story.js).
// Brány levelů uvnitř budov jsou v TGATE (content/buildings.js), hodiny v js/clock.js.
// Z-160/Z-161 postup: hotové kapitoly + zlomek rozjeté kapitoly (1.25 = kap. 1 hotová a 1 level kap. 2).
// Zlomek nikdy nedosáhne celé kapitoly – ta je celá až po testu.
const progV = () => {
  const c = C(),
    ch = c.ch || 0;
  if (ch >= CHEND.length) return ch;
  const st = ch ? CHEND[ch - 1] : 0,
    n = CHEND[ch] - st;
  return ch + Math.max(0, Math.min((c.lv || 1) - 1 - st, n - 1)) / n;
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
