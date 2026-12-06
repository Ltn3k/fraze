// Z-140 tempo mluvicích úkolů: kolik kroků „🎤 Řekni to“ na level podle kapitoly a jak dlouhá smí být odpověď.
// Ladí se jen tady. to = do které kapitoly (včetně), max = nejvýš kroků na level, words = nejvýš slov v odpovědi.
const SPEAK = [
  // 6. 12. (Jakub): mluvení víc – zhruba dvojnásobek kroků 🎤 v lekcích i budovách
  { to: 2, max: 3, words: 3 }, // kap. 1–2: slova, pozdravy, krátké věty
  { to: 6, max: 4, words: 6 }, // kap. 3–6: krátké fráze a věty (Z-158 posun)
  { to: 99, max: 5, words: 12 }, // kap. 7+: odpovědi na otázky a repliky
];
