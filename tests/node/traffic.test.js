// Z-189 silnice a doprava: dráha po elipse okruhu, výběr pohledu vozidla, přepnutí mapy.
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

test("Z-189: silnice jen s nádražím nebo v náhledu", () => {
  const G = fresh();
  assert.equal(G.roadOn(), false);
  assert.equal(G.trafficSVG(), "");
  G.A.S.silnice = true;
  assert.equal(G.roadOn(), true);
  assert.match(G.trafficSVG(), /class="traffic/);
  G.A.S.silnice = false;
  G.C().b.station = 1;
  assert.equal(G.roadOn(), true);
});

test("Z-189: dráha je souměrná elipsa, koleje vně silnice", () => {
  const G = fresh();
  const R = G.ROAD.land;
  const [x0, y0] = G.rPt(0, 0),
    [x1, y1] = G.rPt(Math.PI, 0);
  assert.ok(Math.abs(x0 + x1 - 2 * R.cx) < 1e-6 && Math.abs(y0 - y1) < 1e-6, "souměrnost");
  const [, yb] = G.rPt(Math.PI / 2, 0),
    [, yr] = G.rPt(Math.PI / 2, G.ROFF.rail);
  assert.ok(Math.abs(yb - (R.cy + R.b)) < 1e-6 && yr > yb, "koleje dole pod silnicí");
});

test("Z-189: pohled vozidla podle směru (8 výsečí, hystereze)", () => {
  const G = fresh();
  const v = (a) => [...G.VSEC[G.vSector(a)]];
  assert.deepEqual(v(0), [0, false]); // doprava = bok
  assert.deepEqual(v(90), [2, false]); // dolů = čelem
  assert.deepEqual(v(180), [0, true]); // doleva = bok zrcadlený
  assert.deepEqual(v(-90), [4, false]); // nahoru = zezadu
  assert.deepEqual(v(135), [1, true]);
  assert.deepEqual(v(-45), [3, false]);
  // hystereze: kousek za hranicí výseče se pohled ještě nemění
  assert.equal(G.vSector(25, 0), 0);
  assert.equal(G.vSector(32, 0), 1);
  // vlak stojí u nádraží část kola
  assert.equal(G.trainT(G.TR.LAP + 1), Math.PI / 2);
});
