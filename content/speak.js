// Z-140 tempo mluvicích úkolů: kolik kroků „🎤 Řekni to“ na level podle kapitoly a jak dlouhá smí být odpověď.
// Ladí se jen tady. to = do které kapitoly (včetně), max = nejvýš kroků na level, words = nejvýš slov v odpovědi.
const SPEAK = [
  { to: 2, max: 1, words: 2 }, // kap. 1–2: jednotlivá slova a pozdravy
  { to: 6, max: 2, words: 5 }, // kap. 3–6: krátké fráze (Z-158 posun)
  { to: 99, max: 3, words: 12 }, // kap. 6+: odpovědi na otázky a repliky
];
