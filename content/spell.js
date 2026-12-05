// Z-149 krok „Poskládej“ v učení slov: jaká část nových slov se skládá z dlaždic, podle kapitoly.
// Startovní slova a kap. 1–3 skládají všechno, od kap. 4 asi polovinu (zbytek se rovnou píše).
const SPELL = [
  { to: 3, part: 1 },
  { to: 99, part: 0.5 },
];
const SPELL_MAXCH = 8; // delší slovo než 8 písmen = dlaždice po slabikách
