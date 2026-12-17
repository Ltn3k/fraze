// Z-105 rychlé testy čisté logiky v node (bez prohlížeče): kontrola odpovědí, množné číslo,
// chytré opakování, doplnění stavu, ekonomika. Spuštění: node --test tests/node/
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const DAY = 864e5;
// hráč v kapitole 5 s postavenými budovami (příznaky v2–v9 = migrace už proběhly)
// hodnoty z vm mají jiné prototypy → porovnávat přes JSON
const plain = (x) => JSON.parse(JSON.stringify(x));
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
  ch: 5,
  lv: 24,
  part: "w",
  coins: 100,
  slots: { zoo: 1, market: 5, farm: 2, shop: 3 },
  b: { shop: true },
  ...o,
});
const fresh = (lang = "en", c = city()) =>
  load({ lang, langs: {}, cityP: { name: "Tester", g: "m" }, city2: { [lang]: c }, srs: {} });

test("kontrola odpovědí: přesně, velká písmena, interpunkce, člen", () => {
  const G = fresh();
  assert.equal(G.check("dog", ["the dog"], true).s, "ok");
  assert.equal(G.check("The dog", ["dog"], true).s, "ok");
  assert.equal(G.check("HELLO!!", ["hello"]).s, "ok");
  assert.equal(G.check("  hello   there ", ["Hello there."]).s, "ok");
  assert.equal(G.check("", ["dog"]).s, "empty");
  assert.equal(G.check("cat", ["dog"]).s, "bad");
});

test("kontrola odpovědí: stažené tvary = plné tvary (Z-63)", () => {
  const G = fresh();
  assert.equal(G.check("They aren't here", ["They are not here."]).s, "ok");
  assert.equal(G.check("I'm happy", ["I am happy."]).s, "ok");
  assert.equal(G.check("It's a dog", ["It is a dog."]).s, "ok");
  assert.equal(G.check("he doesn't like it", ["He does not like it."]).s, "ok");
  assert.equal(G.check("I can't swim", ["I cannot swim."]).s, "ok");
  assert.equal(G.check("I’m happy", ["I am happy."]).s, "ok", "typografický apostrof");
  assert.equal(G.check("I've got a cat", ["I have got a cat."]).s, "ok");
});

test("kontrola odpovědí: varianty, diakritika, otazník", () => {
  const G = fresh("es");
  assert.equal(G.check("la mañana", ["por la mañana", "la mañana"]).s, "ok");
  const r = G.check("manana", ["mañana"]);
  assert.equal(r.s, "accent", "bez čárky/vlnovky = skoro správně");
  assert.equal(G.check("¿Es un perro?", ["¿Es un perro?"], false, true).s, "ok");
  assert.equal(
    G.check("Es un perro", ["¿Es un perro?"], false, true).s,
    "noq",
    "otázka bez otazníku",
  );
});

test("množné číslo: angličtina a španělština", () => {
  const G = fresh();
  const en = {
    dog: "dogs",
    box: "boxes",
    baby: "babies",
    day: "days",
    man: "men",
    child: "children",
    foot: "feet",
    sheep: "sheep",
    knife: "knives",
    potato: "potatoes",
  };
  for (const [s, p] of Object.entries(en)) assert.equal(G.enPl(s), p, s);
  const es = { perro: "perros", ratón: "ratones", lápiz: "lápices", flor: "flores", mesa: "mesas" };
  for (const [s, p] of Object.entries(es)) assert.equal(G.esPl(s), p, s);
});

test("chytré opakování: krabičky, slabé slovo, termín (Z-41)", () => {
  const G = fresh();
  G.SR.res("pes", ["dog"], true);
  let w = G.SR.db().dog;
  assert.equal(w.b, 1, "první správně → krabička 1");
  assert.equal(w.d, G.dayStart() + G.ECO.SRS.INT[0] * DAY, "příště zítra");
  assert.equal(G.SR.isDue(w), false);
  G.SR.res("pes", ["dog"], false);
  w = G.SR.db().dog;
  assert.equal(w.b, 0);
  assert.equal(w.wk, 1, "chyba → slabé slovo");
  assert.ok(G.SR.isDue(w));
  for (let i = 0; i < G.ECO.SRS.WEAK_OK; i++) G.SR.res("pes", ["dog"], true);
  w = G.SR.db().dog;
  assert.equal(w.wk, 0, `po ${G.ECO.SRS.WEAK_OK} správných už není slabé`);
  assert.equal(w.b, 1);
  // věty se do opakování nedávají
  G.SR.res("Je to pes.", ["It is a dog."], true);
  assert.equal(G.SR.db()["it is a dog"], undefined);
});

test("chytré opakování: pořadí výběru – slabá, splatná, nová, ostatní", () => {
  const G = fresh();
  const db = G.SR.db(),
    now = Date.now();
  db.cat = { cs: "kočka", a: ["cat"], b: 2, d: now + 3 * DAY, wk: 0 }; // ještě ne
  db.fox = { cs: "liška", a: ["fox"], b: 1, d: now - DAY, wk: 0 }; // splatné
  db.bear = { cs: "medvěd", a: ["bear"], b: 0, d: now, wk: 1 }; // slabé
  const pool = [
    { cs: "kočka", a: ["cat"] },
    { cs: "nový", a: ["new"] },
    { cs: "liška", a: ["fox"] },
    { cs: "medvěd", a: ["bear"] },
  ];
  assert.deepEqual(plain(G.pickWords(4, pool).map((x) => x.a[0])), ["bear", "fox", "new", "cat"]);
  // 5. 12.: opakuje se jen probrané (SR.known); „floor“ z neprobraného levelu se neukáže
  db.floor = { cs: "podlaha", a: ["floor"], b: 0, d: now - DAY, wk: 0 };
  G.SR.known = () => new Set(["bear", "fox", "cat"]);
  assert.deepEqual(
    plain(
      G.SR.dueList()
        .map((x) => x.k)
        .sort(),
    ),
    ["bear", "fox"],
  );
});

test("doplnění poškozeného stavu (Z-97)", () => {
  const cases = [
    {},
    { slots: null, b: null, st: null },
    { lv: "abc", ch: null, coins: "lots" },
    { pet: "dog", orders: { a: 1 } },
    { eco: { bank: "x", stars: null, food: 5 } },
  ];
  for (const c0 of cases) {
    const G = fresh("en", c0);
    const c = G.C();
    for (const k of ["st", "b", "slots", "quiz", "learned", "goods"])
      assert.ok(
        c[k] && typeof c[k] === "object" && !Array.isArray(c[k]),
        `${JSON.stringify(c0)} → ${k}`,
      );
    assert.ok(Array.isArray(c.orders));
    assert.ok(Number.isFinite(c.lv) && c.lv >= 1);
    assert.ok(Number.isFinite(c.ch) && c.ch >= 0);
    assert.ok(Number.isFinite(c.coins));
    assert.ok(c.pet === null || c.pet === undefined || /^(dog|cat)$/.test(c.pet.kind));
    if (c.eco)
      assert.ok(
        typeof c.eco.bank === "object" &&
          typeof c.eco.stars === "object" &&
          typeof c.eco.food === "object",
      );
  }
  // city2 jako pole, chybí cityP
  const G = load({ lang: "en", city2: [], cityP: null, srs: {} });
  assert.equal(typeof G.C().slots, "object");
  assert.equal(typeof G.P(), "object");
});

test("ekonomika: ⭐ jen farma a zoo, začíná na 3, rozsah 1–5 (Z-196)", () => {
  const G = fresh();
  assert.equal(G.ECON.STAR0, 3);
  assert.equal(G.stars("zoo"), 3);
  assert.equal(G.stars("market"), 0, "trh hvězdičky nemá");
  G.addStar("market", 1);
  assert.equal(G.stars("market"), 0);
  G.addStar("zoo", 10);
  assert.equal(G.stars("zoo"), 5);
  assert.ok(Math.abs(G.starFx("zoo") - 1.2) < 1e-9);
  G.addStar("zoo", -10);
  assert.equal(G.stars("zoo"), 1);
  assert.ok(Math.abs(G.starFx("zoo") - 0.8) < 1e-9);
});

test("ekonomika: příjem podle ⭐ a jídla, obyvatelé", () => {
  const G = fresh();
  G.eco();
  // 16. 12. (Jakub): trh ani obchod samy nevydělávají – peníze jen ze zoo a ze zakázek
  assert.equal(G.rateH("market", 1), 0);
  assert.equal(G.rateH("shop", 1), 0);
  G.addStar("market", 1);
  assert.equal(G.rateH("market", 1), 0);
  G.eco().food.cov = 0.5;
  assert.equal(G.foodMult(), 0.75, "polovina jídla → 75 % příjmu");
  G.eco().food.cov = 1;
  assert.equal(G.foodMult(), 1);
  // dům 2 + zaměstnanci postavených budov
  const S = G.ECO.STAFF;
  assert.equal(G.population(), G.ECO.HOME + S.zoo + S.market + S.farm + S.shop);
});

test("ekonomika (Z-135): za dny bez hraní hodnocení neklesá, jen přivítání", () => {
  const G = fresh();
  const e = G.eco();
  e.stars.market = 4;
  e.stars.zoo = 2;
  e.active = Date.now() - 2.5 * DAY;
  e.t = Date.now();
  G.ecoTick();
  assert.equal(e.stars.market, 4);
  assert.equal(e.stars.zoo, 2);
  assert.equal(e.welcome, 1, "ukáže se „Vítej zpět“");
});

test("obsah: levely hlavní budovy a budov se načtou", () => {
  const G = fresh();
  assert.equal(G.CHS.length, 11); // Z-158 kap. 1–4 nové pořadí
  assert.ok(G.LV.length >= 40);
  for (const k of ["living", "body", "pet", "zoo", "market", "farm"])
    assert.ok(G.TOPIC[k].length > 0, k);
  assert.deepEqual(plain(Object.keys(G.TOPIC)), [
    "living",
    "body",
    "pet",
    "zoo",
    "market",
    "farm",
    "cafe",
    "station",
  ]); // Z-190 kavárna, Z-193 nádraží
  for (const k of Object.keys(G.TOPIC))
    assert.equal(G.TGATE[k].length >= G.TOPIC[k].length, true, `TGATE.${k}`);
});

test("startovní slova povinně celá před kapitolou 1 (Z-108)", () => {
  const G = fresh("en", city({ ch: 0, lv: 1, stSkip: 0, starter: {} }));
  assert.equal(G.stLock(), true);
  assert.match(G.stLockTxt(), /^Nejdřív si projdi první slova \(0\/\d+\)$/);
  const st = G.C().starter;
  G.STARTER.forEach((g, i) => i && (st[g.id] = 1));
  assert.equal(G.stLock(), true, "jedna skupina chybí");
  st[G.STARTER[0].id] = 1;
  assert.equal(G.stLock(), false);
  // kdo už kapitolu 1 začal, nemá nic zamčené
  assert.equal(fresh("en", city({ ch: 0, lv: 1, stSkip: 1, starter: {} })).stLock(), false);
  assert.equal(fresh("en", city({ ch: 1, lv: 3, starter: {} })).stLock(), false);
});

test("chytré opakování: jen probraná slova (5. 12.)", () => {
  const G = fresh("en", { ...city(), lv: 1, ch: 0, st: {}, quiz: {}, cw: {} });
  G.SR.res("ona", ["she"], false); // slabé → splatné hned (Z-158 kap. 1 level 2 zájmena)
  G.SR.res("podlaha", ["floor"], false); // dům L1 neprobraný
  G.SR._kc = null;
  assert.deepEqual(plain(G.SR.dueList().map((x) => x.k)), [], "nic z neprobraných levelů");
  G.C().lv = 3; // levely 1–2 („Ahoj a jméno“, zájmena) hotové
  G.SR._kc = null;
  assert.deepEqual(plain(G.SR.dueList().map((x) => x.k)), ["she"]);
});

test("17. 12. rovnocenná slova: mum / mom / mother, dad / father, madre / mamá", () => {
  const G = fresh();
  assert.equal(G.check("mom", ["mum"]).s, "ok");
  assert.equal(G.check("My mother is here.", ["My mum is here."]).s, "ok");
  assert.equal(G.check("father", ["dad"]).s, "ok");
  assert.equal(G.check("grandmother", ["grandma"]).s, "ok");
  assert.equal(G.check("grey", ["gray"]).s, "ok");
  assert.equal(G.check("brother", ["dad"]).s, "bad");
  const E = fresh("es");
  assert.equal(E.check("la madre", ["la mamá"]).s, "ok");
  assert.equal(E.check("mi padre", ["mi papá"]).s, "ok");
});

test("17. 12. banán: el plátano i la banana", () => {
  const E = fresh("es");
  assert.equal(E.check("la banana", ["el plátano"]).s, "ok");
  assert.equal(E.check("banana", ["plátano"]).s, "ok");
  assert.equal(E.check("Es una banana.", ["Es un plátano."]).s, "ok");
  assert.equal(E.check("bananas", ["plátanos"]).s, "ok");
  assert.equal(E.check("el plátano", ["la banana"]).s, "ok");
  assert.equal(E.check("la manzana", ["el plátano"]).s, "bad");
});
