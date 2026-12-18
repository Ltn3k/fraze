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

// Z-202: slova ve skupině (n > 1) mají základní tvar; mezikrok „Jeden → víc“ – pravidla, možnosti, dlaždice
for (const lang of ["en", "es"])
  test(`${lang}: Z-202 skupina = množné číslo se základním tvarem, mezikrok má správné možnosti`, () => {
    const G = fresh(lang, { ch: 10, lv: 40 });
    const bad = [];
    let n = 0;
    for (const [k, arr] of Object.entries(G.TOPIC))
      (arr || []).forEach((T, i) => {
        const tg = typeof T.targets === "function" ? [] : T.targets || [];
        tg.forEach((t) => {
          if (!(t.n > 1) || t.sg || G.colorOf(t.cs)) return; // čísla (ZN) a barvy mají vlastní pravidla
          if (!t.one) return bad.push(`${k} L${i + 1} ${t.k}: skupina bez základního tvaru`);
          const sg = String(t.one[lang]).split("|")[0],
            pl = String(t[lang]).split("|")[0];
          if (G.omNoun(sg) === G.omNoun(pl)) return; // nepočitatelné (corn / el maíz)
          n++;
          const o = G.omOpts(sg, pl, lang);
          if (o.length !== 3 || o.filter((x) => x === pl).length !== 1)
            bad.push(`${t.k}: možnosti ${o}`);
          const T_ = G.omTiles(sg, pl, lang);
          if (T_.parts.join(T_.sep) !== pl || !T_.parts.every((p) => T_.tiles.includes(p)))
            bad.push(`${t.k}: dlaždice ${JSON.stringify(T_)}`);
          if (/nepravidelné/.test(G.omRule(sg, pl, lang)) && !/grape|uva/.test(sg))
            bad.push(`${t.k}: pravidlo`);
          if (lang === "es" && !/^(el|la) /.test(sg)) bad.push(`${t.k}: es bez členu ${sg}`);
        });
      });
    assert.deepEqual(bad, []);
    assert.ok(n >= 10, `slov ve skupině ${n}`);
    assert.match(G.omRule("strawberry", "strawberries", "en"), /-y → -ies/);
    assert.match(G.omRule("tomato", "tomatoes", "en"), /\+es/);
    assert.match(G.omRule("el tomate", "los tomates", "es"), /el → los, \+s/);
  });
