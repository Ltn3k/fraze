// Z-115 minihry (pexeso, košík, poslouchej, poskládej, kam to patří) berou jen slova z dokončených levelů,
// startovní slova jen z prošlých skupin; startovní slova bez barev a čísel. Spuštění: node --test tests/node/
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
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 100,
  b: { shop: true },
};
const fresh = (lang, c) =>
  load({
    lang,
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { [lang]: { ...base, ...c } },
    srs: {},
  });
const key = (G, w) => G.SR.key(String(w).split("|")[0]);

test("startovní slova: žádné barvy ani čísla, španělská podstatná jména se členem", () => {
  const G = fresh("en", { ch: 0, lv: 1 });
  const all = G.STARTER.flatMap((g) => g.w);
  const bad = all.filter(
    (r) =>
      /^#/.test(r[3] || "") ||
      /^(one|two|three|four|five|six|seven|eight|nine|ten|red|blue|green|yellow|white|black)$/.test(
        r[0],
      ),
  );
  assert.deepEqual(JSON.parse(JSON.stringify(bad)), []);
  const nouns = [
    "man",
    "woman",
    "boy",
    "girl",
    "house",
    "dog",
    "cat",
    "coin",
    "star",
    "level",
    "chapter",
    "chest",
    "task",
  ];
  for (const r of all.filter((r) => nouns.includes(r[0])))
    assert.match(r[1], /^(el|la) /, `${r[0]} → ${r[1]}`);
});

test("pexeso před kapitolou 1: jen slova prošlých startovních skupin", () => {
  const G = fresh("en", { ch: 0, lv: 1, stSkip: 0, starter: { ani: 1 } });
  const ws = G.pexPool()
    .map((x) => x.a[0])
    .sort();
  assert.deepEqual(JSON.parse(JSON.stringify(ws)), ["cat", "dog", "house"]);
});

test("pexeso: jen dokončené levely hlavní budovy a budov, ne rozdělaný level", () => {
  const G = fresh("en", { ch: 1, lv: 2, starter: {}, quiz: {} });
  const ok = new Set(G.LV[0].w.filter((x) => x.t !== "s").map((x) => key(G, x.en[0])));
  const ws = G.pexPool().map((x) => key(G, x.a[0]));
  assert.ok(ws.length > 0);
  for (const w of ws) assert.ok(ok.has(w), `pexeso má „${w}“ mimo dokončený level 1`);
  assert.ok(!ws.includes("i") && !ws.includes("you"), "level 2 (rozdělaný) se nebere");
});

test("minihry v budovách: jen slova z dokončených levelů budovy (Z-115)", () => {
  for (const lang of ["en", "es"]) {
    // dům: hotový jen level 1, level 2 rozdělaný (qs)
    const G = fresh(lang, {
      ch: 10,
      lv: 41,
      quiz: { living: 1 },
      qs: { living2: { k: 1 } },
      starter: {},
    });
    const done = new Set();
    const tk = G.TOPIC.living;
    tk.forEach((T, i) => {
      if (!G.tDone("living", i)) return;
      const tg = typeof T.targets === "function" ? T.targets("m") : T.targets;
      (tg || []).forEach((t) => done.add(key(G, String(t[lang] || "").split("|")[0])));
    });
    assert.ok(done.size > 0, "level 1 domu je hotový");
    const ws = G.gWords("house", false);
    for (const w of ws)
      assert.ok(
        done.has(key(G, w.a[0])),
        `${lang}: hra v domě má „${w.a[0]}“ z nedokončeného levelu`,
      );
    // vývojářský výběr „všechna slova“ smí všechno
    assert.ok(G.gWords("house", true).length > ws.length);
  }
});

test("žádná hotová budova = žádná slova pro hry", () => {
  const G = fresh("en", {
    ch: 3,
    lv: 10,
    quiz: {},
    qs: { living: { k: 1 }, zoo: { k: 1 } },
    starter: {},
  });
  for (const bid of ["house", "zoo", "market"]) assert.equal(G.gWords(bid, false).length, 0, bid);
});
