// Z-114 zaměnitelné obrázky (muž/táta, žena/máma, polštář/deka…) se nesmí potkat v jedné otázce, kole ani hře;
// lidé (man, woman, boy, girl) a rodina (mum, dad, brother…) nikdy v jedné lekci. Spuštění: node --test tests/node/
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const city = (o = {}) => ({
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
  ch: 10,
  lv: 41,
  part: "w",
  coins: 100,
  slots: { zoo: 1, market: 5, farm: 2, shop: 3 },
  b: { shop: true },
  ...o,
});
const G = load({
  lang: "en",
  langs: {},
  cityP: { name: "T", g: "m" },
  city2: { en: city() },
  srs: {},
});
const word = (x) => G.confWord(x);

// najde dvojici zaměnitelných slov nebo směs lidé + rodina; vrací popis chyby nebo ""
function bad(list, lesson) {
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++)
      if (G.confuses(list[i], list[j])) return `${word(list[i])} + ${word(list[j])}`;
  if (lesson) {
    const ws = list.map(word),
      p = ws.filter((w) => G.PEOPLE_WORDS.includes(w)),
      f = ws.filter((w) => G.FAMILY_SET.has(w));
    if (p.length && f.length) return `lidé ${p} + rodina ${f}`;
  }
  return "";
}

test("skupiny CONFUSE fungují i přes CALIAS (mum = mother)", () => {
  assert.ok(G.confuses("mum", "woman"));
  assert.ok(G.confuses("a man", "father"));
  assert.ok(G.confuses("dad", "man"));
  assert.ok(!G.confuses("mum", "mother"), "stejné slovo není záměna");
  assert.ok(!G.confuses("dog", "cat"));
  assert.ok(!G.confuses("house", "building"), "od Z-98 mají jasně odlišné obrázky");
  assert.deepEqual(JSON.parse(JSON.stringify(G.noConf(["man", "dog", "dad", "woman", "mum"]))), [
    "man",
    "dog",
    "woman",
  ]);
});

test("obsah: žádná lekce, skupina startovních slov ani Slova kapitoly nemíchá lidi s rodinou ani zaměnitelné obrázky", () => {
  const errs = [];
  G.LV.forEach((l, i) => {
    for (const part of ["w", "s"]) {
      const ws = (l[part] || []).filter((x) => x.t !== "s");
      const e = bad(ws, true);
      if (e) errs.push(`L${i + 1} ${l.t.cs}: ${e}`);
    }
  });
  G.STARTER.forEach((g) => {
    const e = bad(
      g.w.map((r) => r[3] || r[0]),
      true,
    );
    if (e) errs.push(`startovní ${g.t}: ${e}`);
  });
  for (let ch = 1; ch <= G.CHS.length; ch++) {
    const e = bad(G.chWords(ch), true);
    if (e) errs.push(`Slova kapitoly ${ch}: ${e}`);
  }
  assert.deepEqual(errs, []);
});

test("startovní slova: rodina 7 slov (Z-122), bez muže a ženy, dost dvojic na pexeso", () => {
  const fam = G.STARTER.find((g) => g.id === "fam");
  assert.deepEqual(JSON.parse(JSON.stringify(fam.w.map((r) => r[0]))), [
    "mum",
    "dad",
    "baby",
    "brother",
    "sister",
    "grandma",
    "grandpa",
  ]);
  const pics = fam.w.map((r) => r[3]);
  assert.ok(
    pics.every((p) => G.FAMILY_WORDS.includes(p)),
    "jen rodinné obrázky",
  );
  assert.ok(new Set(pics).size >= 6, "pexeso 6 dvojic");
});

test("kola lekcí (nová slova + opakování) a procvičování: nic zaměnitelného, lidé a rodina zvlášť", () => {
  const errs = [];
  const c = G.C();
  for (let lv = 1; lv <= G.LV.length; lv++)
    for (const part of ["w", "s"]) {
      if (!G.LV[lv - 1][part] || !G.LV[lv - 1][part].length) continue;
      c.lv = lv;
      c.part = part;
      for (let k = 0; k < 15; k++) {
        const e = bad(G.roundItems(false), true);
        if (e) {
          errs.push(`L${lv}${part}: ${e}`);
          break;
        }
      }
    }
  c.lv = G.LV.length;
  for (let k = 0; k < 40; k++) {
    const e = bad(G.roundItems(true), true);
    if (e) errs.push(`procvičování: ${e}`);
  }
  assert.deepEqual(errs, []);
});

test("otázky Poznej: žádná možnost se nedá splést s hledaným ani s jinou možností", () => {
  const pool = [...G.LV.flatMap((l) => l.w || [])]
    .filter((x) => x.t !== "s")
    .map((x) => ({ id: x.id, w: [].concat(x.en), cs: x.cs, pic: G.cardSrc([].concat(x.en)[0]) }));
  const targets = pool.filter((x) => G.confGroup(x) >= 0);
  assert.ok(targets.length >= 6, "v obsahu jsou zaměnitelná slova k vyzkoušení");
  for (const it of targets)
    for (let k = 0; k < 30; k++) {
      const o = G.recogOpts(it, pool);
      assert.equal(bad(o), "", `Poznej ${word(it)}: ${bad(o)}`);
    }
});

test("minihry: výběr slov (pickWords) a možnosti Poslouchej a ukaž bez záměn", () => {
  const ws = [];
  for (const bid of ["main", "house", "zoo", "market", "farm", "shop"]) {
    try {
      ws.push(...G.gWords(bid, true));
    } catch (e) {}
  }
  // doplnit zaměnitelná slova, ať je co testovat
  for (const w of [
    "man",
    "dad",
    "woman",
    "mum",
    "boy",
    "brother",
    "girl",
    "sister",
    "pillow",
    "blanket",
    "towel",
    "cup",
    "glass",
    "bear",
    "polar bear",
  ])
    ws.push({
      cs: w,
      a: [w],
      label: w,
      en: w,
      k: w,
      pic: { key: G.confWord(w), src: G.cardSrc(w) },
    });
  const pics = ws.filter((w) => w.pic);
  for (let k = 0; k < 300; k++) {
    for (const n of [6, 8, 12]) {
      const p = G.pickWords(n, pics);
      assert.equal(bad(p), "", `hra (${n} slov): ${bad(p)}`);
    }
  }
  for (const w of pics.filter((x) => G.confGroup(x) >= 0))
    for (let k = 0; k < 20; k++) {
      const o = G.listenOpts(w, pics);
      assert.equal(bad(o), "", `Poslouchej a ukaž ${word(w)}: ${bad(o)}`);
    }
});
