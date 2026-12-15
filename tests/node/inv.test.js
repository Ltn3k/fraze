// Z-180 sklad po položkách (js/inv.js): sklizeň → položka, zakázka bere jen svou položku, jídlo ubývá ze skladu, převod.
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
  v16: 1,
  onb: 9,
  coins: 500,
  ch: 4,
  lv: 17,
};
const fresh = (c = {}) =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base, slots: { farm: 2, market: 1 }, b: {}, ...c } },
    srs: {},
    dev: true,
  });

test("Z-180 a: sklizeň pole a produkt zvířete přidají svou položku", () => {
  const G = fresh();
  G.eco().inv = {};
  const f = G.farm2();
  f.fields[0] = { crop: "tomato", t: G.CLOCK.now() - 5 * 864e5 };
  const y = G.fieldInfo(f.fields[0]).y;
  G.fieldHarvestQ(0);
  assert.equal(G.inv().tomato, y); // Z-181 výnos pole v kusech
  assert.ok(!G.inv().apple);
  G.invAdd(G.PROD_ID.hen, 3);
  assert.equal(G.invHas("egg"), 3);
  assert.equal(G.eco().food.stock, G.invFood() * G.INV_P, "food.stock = součet jedlých kusů");
  G.invAdd("wool", 4);
  assert.equal(G.invFood(), y + 3, "vlna není jídlo");
});

test("Z-180 c: zakázka „3× jablka“ odebere 3 jablka a nic jiného; bez jablek nejde", () => {
  const G = fresh();
  G.eco().inv = { apple: 2, tomato: 10 };
  const o = {
    id: "x",
    b: "market",
    who: "Eva",
    g: { id: "apple", e: "🍎", cs: "jablka", en: "apples", es: "manzanas" },
    n: 3,
  };
  G.C().orders = [o];
  assert.equal(G.ordOk(o), false);
  assert.match(G.ordTxt(o), /máš 2\/3/);
  G.A.CRIT = G.A.CRIT || ["", "", ""];
  G.sb.askWord = (x) => x.onOk({ bad: false });
  G.fulfil("x");
  // Z-187: dodá se po částech – 2 jablka, zakázka zůstane na 1 kus
  assert.equal(G.C().orders.length, 1, "bez dost jablek se nesplní celá");
  assert.equal(o.n, 1);
  assert.equal(G.inv().apple || 0, 0);
  G.invAdd("apple", 2);
  assert.match(G.ordTxt(o), /máš 2\/1 ✓/);
  G.fulfil("x");
  assert.equal(G.inv().apple, 1);
  assert.equal(G.inv().tomato, 10, "rajčata zůstala");
  assert.equal(G.C().orders.length, 0);
  // starší zakázka bez id: položka podle slova
  assert.equal(G.ordK({ g: { en: "tomatoes" } }), "tomato");
});

test("Z-180 b: jídlo obyvatel ubývá ze skladu, nejdřív z toho, čeho je nejvíc", () => {
  const G = fresh();
  G.eco().inv = { apple: 3, tomato: 20, wool: 5 };
  G.invEat(10 * G.INV_P); // 10 kusů
  const I = G.inv();
  assert.equal(I.apple, 3, "jablka (méně) zůstala");
  assert.equal(I.tomato, 10);
  assert.equal(I.wool, 5, "vlna se nejí");
  // ecoTick: po dni ubude jídla
  G.eco().inv = { apple: 50, potato: 50 };
  G.eco().t = G.CLOCK.now();
  const t0 = G.invFood();
  G.CLOCK.skip(1);
  G.ecoTick();
  assert.ok(G.invFood() < t0, "za den se snědlo");
  assert.ok(Math.abs(G.inv().apple - G.inv().potato) <= 1, "ubírá rovnoměrně");
});

test("Z-180 g: převod rozehrané hry – porce do položek podle polí a zakázek, 2 porce = 1 kus", () => {
  const G = fresh({
    orders: [
      {
        id: "a",
        b: "market",
        who: "X",
        g: { e: "🍓", cs: "jahody", en: "strawberries", es: "fresas" },
        n: 2,
      },
    ],
  });
  const e = G.eco();
  delete e.inv;
  e.food = { stock: 40, unit: "p", cov: 1, prod: 0 };
  G.farm2().fields[0] = { crop: "corn", t: G.CLOCK.now() };
  const I = G.inv();
  assert.equal(
    Object.values(I).reduce((a, b) => a + b, 0),
    20,
  );
  assert.ok(I.corn > 0 && I.strawberry > 0, JSON.stringify(I));
  // nic na polích ani v zakázkách → jablka
  const H = fresh();
  delete H.eco().inv;
  H.eco().food = { stock: 9, unit: "p", cov: 1, prod: 0 };
  H.C().orders = [];
  assert.deepEqual(JSON.parse(JSON.stringify(H.inv())), { apple: 4 });
});
