// Z-204 oznámení od postav: pořadí přednosti, limity (3 min, 6 denně), stejná událost jen jednou,
// „ještě … hodiny“ nejvýš 1× denně a jen když není nic hotového, shoda ve španělštině pro všechny plodiny.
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
const fresh = (lang = "en") =>
  load({
    lang,
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: {
      [lang]: { ...base, slots: { farm: 2, market: 1 }, b: {}, pet: { kind: "dog", name: "Rex" } },
    },
    srs: {},
  });
const H = 36e5;
// pole 0 zralé, pole 1 roste; kráva má mléko
function setup(G) {
  const f = G.farm2(),
    now = G.CLOCK.now();
  f.fields[0] = { crop: "carrot", t: now - 30 * H };
  f.fields[1] = { crop: "potato", t: now - 1 * H };
  f.anim.cow = { own: 1, t: now - 30 * H };
  return f;
}
const typs = (G) => G.run("annCands().map((x) => x.typ).join(',')");

test("pořadí: úroda → produkty → zakázka → zvíře → hodiny; víc zralých polí = jedno oznámení", () => {
  const G = fresh();
  assert.equal(G.run("bReady('farm')"), true);
  setup(G);
  G.farm2().fields[1].t = G.CLOCK.now() - 30 * H; // i druhé pole zralé
  assert.equal(typs(G), "crop,prod");
  assert.equal(G.run("annCands()[0].f"), "The carrots are ready!");
  assert.equal(G.run("annCands()[1].f"), "We have milk!");
});

test("limity: další nejdřív po 3 min, nejvýš 6 denně, stejná událost jen jednou", () => {
  const G = fresh();
  setup(G);
  const pick = (dt = 0) =>
    G.run(
      `(() => { const x = annNext(CLOCK.now() + ${dt}); if (!x) return ""; const s = annS(); s.done[x.k] = 1; s.n++; s.t = CLOCK.now() + ${dt}; return x.typ; })()`,
    );
  assert.equal(pick(), "crop");
  assert.equal(pick(60e3), "", "za minutu nic");
  assert.equal(pick(4 * 60e3), "prod");
  assert.equal(pick(8 * 60e3), "", "obojí už oznámeno, nic dalšího");
  G.run("annS().n = ANN.MAX_DAY; annS().done = {}");
  assert.equal(pick(20 * 60e3), "", "nejvýš 6 denně");
});

test("„ještě … hodiny“ jen když není nic hotového, 1× denně, s číslem, které hráč zná", () => {
  const G = fresh();
  const f = G.farm2(),
    now = G.CLOCK.now();
  f.fields[0] = { crop: "carrot", t: now - 1 * H }; // mrkev roste (zbývá pár hodin)
  const c = G.run("annCands()");
  // číslo zná? (stav bez slovíček = SR.known prázdné) → nic, kromě „One more hour!“
  assert.ok(c.length === 0 || /^(One more hour!|\w+ more hours!)$/.test(c[0].f));
  G.run(
    "SR.known = () => new Set(['two','three','four','five','six','seven','eight','nine','ten'])",
  );
  const h = G.run("annCands()");
  assert.equal(h.length, 1);
  assert.equal(h[0].typ, "hours");
  assert.match(h[0].f, /^[A-Z]\w+ more hours?!$/);
  assert.match(h[0].cs, /^Ještě /);
  G.run("annS().hrs = annS().d");
  assert.equal(G.run("annNext(CLOCK.now() + 1e7)"), null, "dnes už bylo");
});

test("hodiny: jednotné číslo a čeština", () => {
  const G = fresh();
  assert.equal(G.run("annHoursTxt(1,'en')"), "One more hour!");
  assert.equal(G.run("annHoursTxt(2,'en')"), "Two more hours!");
  assert.equal(G.run("annHoursTxt(1,'es')"), "¡Una hora más!");
  assert.equal(G.run("annHoursTxt(2,'es')"), "¡Dos horas más!");
  assert.equal(G.run("annHoursCs(2)"), "Ještě dvě hodiny!");
  assert.equal(G.run("annHoursCs(5)"), "Ještě pět hodin!");
});

test("es: shoda listo/lista/listos/listas a en is/are pro všechny plodiny", () => {
  const G = fresh("es");
  const rows = JSON.parse(
    G.run(
      "JSON.stringify(CROPS.map((cr) => [cr.id, annCropTxt(cr, 'es'), annCropTxt(cr, 'en'), annCropCs(cr)]))",
    ),
  );
  assert.equal(rows.length, 13);
  for (const [id, es, en, cs] of rows) {
    const m = es.match(/^¡(El|La|Los|Las) (.+) (está|están) (listo|lista|listos|listas)!$/);
    assert.ok(m, `${id}: ${es}`);
    const pl = m[1].startsWith("L") && m[1].length === 3;
    assert.equal(m[3] === "están", pl, `${id}: sloveso ${es}`);
    assert.equal(/s$/.test(m[4]), pl, `${id}: číslo ${es}`);
    assert.equal(/^(El|Los)$/.test(m[1]), /^listos?$/.test(m[4]), `${id}: rod ${es}`);
    assert.match(en, /^The .+ (is|are) ready!$/, id);
    assert.ok(cs && /!$/.test(cs), id);
  }
  const byId = Object.fromEntries(rows.map((r) => [r[0], r]));
  assert.equal(byId.carrot[1], "¡Las zanahorias están listas!");
  assert.equal(byId.corn[1], "¡El maíz está listo!");
  assert.equal(byId.corn[2], "The corn is ready!");
  assert.equal(byId.tomato[1], "¡Los tomates están listos!");
});

test("čeština pod větou, dokud ji hráč neviděl 5× ve 3 různých dnech", () => {
  const G = fresh();
  assert.equal(G.run("annCsOn('crop')"), true);
  G.run("for (let i = 0; i < 6; i++) annSeenOnce('crop')");
  assert.equal(G.run("annCsOn('crop')"), true, "jen jeden den");
  G.run("annLearn('crop').ds = ['2026-01-01','2026-01-02','2026-01-03']");
  assert.equal(G.run("annCsOn('crop')"), false);
  assert.equal(G.run("annCsOn('order')"), true, "jiná věta začíná s češtinou");
});
