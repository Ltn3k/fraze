// Z-177 rotace souvisejících slov při krmení a sklizni (content/feedpools.js, js/feedpool.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"),
  path = require("path");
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
  v16: 1,
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 500,
};
const fresh = (c) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base, ...c } },
    srs: {},
    dev: true,
  });
const done = (G, list) => {
  const q = G.C().quiz || (G.C().quiz = {});
  list.forEach(([k, i]) => (q[G.tKey(k, i)] = true));
};
const MISSING = new Set(
  JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "feedpool_missing.json"), "utf8")),
);

test("Z-177 e: každý klíč banky má kartičku, nebo je v seznamu chybějících (tests/data/feedpool_missing.json)", () => {
  const G = fresh({});
  const keys = [...new Set(Object.values(G.FEEDPOOL).flat())];
  keys.forEach((k) =>
    assert.ok(G.cardSrc(k) || MISSING.has(k), `${k}: chybí kartička a není v seznamu`),
  );
  // seznam nezastará: slovo, které už kartičku má, ze seznamu pryč
  [...MISSING].forEach((k) =>
    assert.ok(!G.cardSrc(k), `${k} už má kartičku – smaž ho z feedpool_missing.json`),
  );
  // banky odkazují na slova hry (každé slovo se někde učí), kromě vědomě neučených
  const X = G.fpIndex();
  keys.forEach((k) => assert.ok(X[k] || k === "beanie", `${k}: slovo se ve hře nikde neučí`));
});

test("Z-177 b: s prázdným chytrým opakováním přijdou při krmení i sklizni jen naučená slova", () => {
  const G = fresh({ ch: 3, lv: 13, slots: { farm: 2, zoo: 0 }, b: {} });
  done(G, [
    ["farm", 0],
    ["farm", 1],
    ["body", 0],
  ]);
  const ok = (q) => G.fpKnown(G.fpIndex()[q.k]) && !!G.cardSrc(q.k);
  for (let d = 0; d < 10; d++) {
    const used = new Set();
    G.fpQuestions(G.fpFarmSrc(), G.fpFarmKeys, 3, used).forEach((q) =>
      assert.ok(ok(q), "krmení: " + q.k),
    );
    G.fpQuestions(["potato", "carrot"], G.fpCropKeys, 3, used, "potato").forEach((q) =>
      assert.ok(ok(q), "sklizeň: " + q.k),
    );
  }
  // neprobraná slova nikdy (L5 Mláďata a stáj ještě ne)
  const all = new Set();
  for (let d = 0; d < 30; d++)
    G.fpQuestions(["cow", "sheep", "hen"], G.fpFarmKeys, 3).forEach((q) => all.add(q.k));
  ["calf", "lamb", "hay", "barn"].forEach((k) => assert.ok(!all.has(k), k));
  assert.ok(all.has("cow") && all.has("eye"), "zvíře i části těla");
});

test("Z-177 c: po Farma L4 jsou v rotaci sklizně field / soil / leaf (až budou kartičky)", () => {
  const G = fresh({ ch: 8, lv: 33, slots: { farm: 2 }, b: {} });
  done(G, [
    ["farm", 0],
    ["farm", 1],
    ["farm", 2],
  ]);
  ["field", "soil", "leaf"].forEach((k) => G.CARDS.add(k)); // kartičky zatím chybí – v testu jako by byly
  const seen = () => {
    const s = new Set();
    for (let d = 0; d < 40; d++)
      G.fpQuestions(["potato"], G.fpCropKeys, 3, new Set(), "potato").forEach((q) => s.add(q.k));
    return s;
  };
  assert.ok(!["field", "soil", "leaf"].some((k) => seen().has(k)), "před L4 ne");
  done(G, [["farm", 3]]);
  const s = seen();
  ["field", "soil", "leaf"].forEach((k) => assert.ok(s.has(k), "po L4: " + k));
  assert.ok(s.has("potato"), "jméno plodiny se nevytratí");
});

test("Z-177 d5: stejné slovo nejvýš 1× za krmení, ne dva dny po sobě (když je z čeho vybírat), zaměnitelná ne spolu", () => {
  const G = fresh({ ch: 6, lv: 25, slots: { farm: 2, zoo: 0 }, b: {} });
  done(G, [
    ["farm", 0],
    ["farm", 1],
    ["body", 0],
    ["pet", 0],
    ["pet", 2],
  ]);
  let prev = new Set(),
    rep = 0;
  for (let d = 0; d < 14; d++) {
    G.CLOCK.skip(1);
    const qs = G.fpQuestions(G.fpFarmSrc(), G.fpFarmKeys, 3);
    assert.equal(new Set(qs.map((q) => q.k)).size, qs.length, "bez opakování v jednom krmení");
    qs.forEach((q) => prev.has(q.k) && rep++);
    prev = new Set(qs.map((q) => q.k));
    for (let a = 0; a < qs.length; a++)
      for (let b = a + 1; b < qs.length; b++)
        assert.ok(!G.confuses({ en: qs[a].k }, { en: qs[b].k }), "zaměnitelné");
  }
  assert.ok(rep <= 2, `slova dva dny po sobě: ${rep}`);
});

test("Z-177 g: nová slova (Farma L4–L6, Zoo L8, Na snídani) se někde učí (dvojí učení je v pořádku)", () => {
  const G = fresh({});
  const X = G.fpIndex(),
    nw = [
      ...[3, 4, 5].flatMap((i) => G.TOPIC.farm[i].targets.map((t) => t.k)),
      ...G.TOPIC.zoo[7].targets.map((t) => t.k),
      ...G.BONUSW.find((P) => P.id === "mk5").w.map((r) => r[0]),
    ];
  assert.equal(nw.length, 37);
  nw.forEach((k) => {
    const ws = X[k].w.filter((w) => w.b != null || w.bonus || w.st);
    assert.ok(ws.length >= 1, `${k}: nikde se neučí`);
  });
});
