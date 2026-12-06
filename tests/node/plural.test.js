// Z-123 rámeček „Jeden → víc“ (js/plural.js): žádné číslovky ani barvy, až po levelu „Jeden a víc“ (kap. 3).
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const base = {
  v2: 1,
  v3: 1,
  v4: 1,
  v5: 1,
  v6: 1,
  v7: 1,
  v8: 1,
  v9: 1,
  v10: 1,
  v11: 1,
  v12: 1,
  v11: 1,
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 100,
};
const fresh = (lang, c) =>
  load({
    lang,
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { [lang]: { ...base, ...c } },
    srs: {},
  });
const NO =
  /^(one|two|three|four|five|six|seven|eight|nine|ten|uno|dos|tres|tre|cuatro|cinco|seis|siete|ocho|nueve|diez|red|blue|green|yellow|white|black|brown|pink|orange|rojo|azul|verde|amarillo|blanco|negro|marrón|rosa|naranja)$/;

for (const lang of ["en", "es"])
  test(`${lang}: Jeden → víc bez číslovek a barev ve všech levelech budov`, () => {
    const G = fresh(lang, { ch: 10, lv: 40 });
    const bad = [];
    for (const [k, arr] of Object.entries(G.TOPIC))
      (arr || []).forEach((T, i) =>
        G.levelPlurals(T, lang).forEach((e) => {
          if (NO.test(e.sg) || NO.test(e.pl)) bad.push(`${k} L${i + 1}: ${e.sg} → ${e.pl}`);
        }),
      );
    assert.deepEqual(bad, []);
  });

test("rámeček až po levelu „Jeden a víc“", () => {
  const i = fresh("es", { ch: 1, lv: 2 }).LV.findIndex((l) => l.t.en === "One and many");
  assert.ok(i > 0);
  assert.equal(fresh("es", { ch: 3, lv: i + 1 }).plTaught(), false);
  assert.equal(fresh("es", { ch: 3, lv: i + 2 }).plTaught(), true);
});
