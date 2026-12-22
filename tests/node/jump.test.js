// Z-191 dev „📅 Skok na den N“: stav hry po skoku odpovídá simulaci tempa (js/dev/sim.js – stejná jako pace_sim),
// hodiny jsou posunuté o N−1 dní, záloha jde vrátit.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const mk = () =>
  load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { v2: 1, onb: 9, ch: 2, lv: 9, coins: 777, quiz: { living: true } } },
    srs: {},
    dev: true,
  });

for (const N of [1, 12, 33, 44]) {
  test(`Z-191: skok na den ${N} = simulace tempa`, () => {
    const G = mk();
    const d0 = G.CLOCK.today(),
      before = JSON.stringify(G.S);
    const R = G.simPace(N, { after: 1 }),
      want = R.days[N - 1] || R.days[R.days.length - 1];
    const r = G.simJump(N),
      c = G.C();
    // ráno dne N = stav po dni N−1
    const prev = R.days[N - 2] || { ch: 0, bDone: {}, done: 0 };
    assert.equal(r.day, N);
    assert.equal(c.ch, Math.max(prev.ch, want.ch), "kapitola");
    const nQ = Object.entries(prev.bDone).reduce((a, [k, v]) => a + (k === "shop" ? 0 : v), 0);
    assert.equal(Object.keys(c.quiz).length, nQ, "hotové levely budov");
    assert.equal(c.daysDone, N - 1, "daysDone");
    assert.equal(
      (Date.parse(G.CLOCK.today()) - Date.parse(d0)) / 864e5,
      N - 1,
      "hodiny posunuté o N−1 dní",
    );
    assert.ok(r.words >= 20, "slova v opakování (SR)");
    // stavby podle simulace (postavené do rána dne N)
    Object.entries(R.readyDay)
      .filter(([, d]) => d <= N - 1 + 1 && d <= N)
      .forEach(([id]) => assert.ok(c.slots[id] != null, "postavená " + id));
    if (N >= 12) {
      assert.ok(Object.keys(G.zoo2().own).length >= 1, "aspoň 1 zvíře v zoo");
      assert.ok(
        Object.values(G.eco().stars).some((x) => x >= 3),
        "hvězdy budov",
      );
    }
    if (N >= 33)
      assert.ok(
        c.farm2.fields.some((f) => f && f.crop),
        "osetá pole",
      );
    assert.ok(c.coins >= 0);
    // ↩ Vrátit před skok
    assert.ok(G.simUndo());
    assert.equal(JSON.stringify(G.S), before, "stav před skokem je zpátky");
    assert.equal(G.C().coins, 777);
  });
}

test("Z-194 a: plán dne má krok Gramatika každý den 1–48 (skokem), po A1 Hru u truhly; nejvýš 6 kroků", () => {
  const G = mk();
  for (let n = 1; n <= 48; n++) {
    G.simJump(n);
    const p = G.dayPlan(),
      c = G.C(),
      ks = p.map((x) => x.k).join(",");
    assert.ok(p.length <= 6, `den ${n}: ${ks}`);
    if (c.lv <= G.LV.length || G.testPending())
      assert.ok(p.some((x) => x.k === "main") || G.mainLocked(), `den ${n} bez gramatiky: ${ks}`);
    else
      assert.ok(
        p.some((x) => x.k === "games"),
        `den ${n} po A1 bez hry u truhly: ${ks}`,
      );
  }
});

// Z-206: zoo se postaví den 2, otevře den 3 (zoo L1 + kap. 1 L4 + test kap. 1), liška se koupí na konci dne 3
// za 50 mincí a přijede přes noc – ráno dne 4 je v zoo. Žádné zvíře zdarma.
test("Z-206: skok na den 4 – zoo otevřené, liška koupená za mince", () => {
  const G = mk();
  G.simJump(4);
  const c = G.C();
  assert.ok(c.slots.zoo != null && G.bReady("zoo"), "zoo postavené");
  assert.ok(c.quiz[G.tKey("zoo", 0)], "zoo L1 hotová");
  assert.ok(c.ch >= 1, "test kap. 1 hotový");
  const own = Object.keys(G.zoo2().own);
  assert.deepEqual(own, ["fox"], "první zvíře liška");
  assert.equal(G.ECO.ZOO.SIZE[G.ZA.find((a) => a.id === "fox").sz].price, 50);
});
