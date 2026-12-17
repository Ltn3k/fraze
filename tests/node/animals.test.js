// Z-197 jména zvířat, 📰 Městské noviny, další cíl.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const base = {
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16].map((n) => ["v" + n, 1])),
  onb: 9,
  stSkip: 1,
  part: "w",
  coins: 500,
  daysDone: 5,
  ch: 6,
  lv: 26,
  pet: { kind: "dog", name: "Rex", fed: "2000-01-01" },
  slots: { zoo: 0, market: 1, farm: 2 },
  b: {},
};
const mk = () => {
  const G = load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: { en: { ...base } },
    srs: {},
    dev: true,
  });
  Object.assign(G.sb, { setTimeout: (f) => f() });
  const z = G.zoo2();
  z.own.fox = 1;
  z.own.lion = 1;
  z.bought = { fox: G.CLOCK.now() - 5 * 864e5, lion: G.CLOCK.now() - 5 * 864e5 };
  G.C().morn = G.CLOCK.today();
  G.run("view = 'map'; LFS = null;");
  return G;
};

test("Z-197 a: jméno se uloží, řádek His/Her name po kapitole 5, karta ukazuje postup", () => {
  const G = mk();
  const fox = G.animRec("fox");
  assert.equal(G.nameNext("zoo").id, G.owned().find((a) => !G.animName(a)).id);
  G.animNames().fox = { n: "Bella", g: "f" };
  assert.equal(G.animName(fox), "Bella");
  assert.deepEqual(
    { ...G.nameRow(fox) },
    { en: "Her name is Bella.", es: "Se llama Bella.", cs: "Jmenuje se Bella." },
  );
  G.C().ch = 4;
  assert.equal(G.nameRow(fox), null, "před kapitolou 5 jen jméno nahoře");
  G.C().ch = 6;
  G.zoo2().cards.fox = [1, 1, 1];
  assert.match(G.cardProg(fox), /^Karta 3\/7/);
  G.zoo2().cards.fox = [1, 1, 1, 1];
  assert.match(G.cardProg(fox), /Karta 4\/7 · další řádek po kapitole 7/);
});

test("Z-197 b: novinka jen z vyplněných řádků, nejvýš 2× denně, ne při 1. otevření ani v zamčeném dni", () => {
  const G = mk();
  assert.equal(G.newsPool().length, 0, "bez vyplněných řádků žádná novinka");
  G.zoo2().cards.fox = [1, 0, 1];
  const pool = G.newsPool();
  assert.deepEqual(JSON.parse(JSON.stringify(pool.map((x) => [x.a.id, x.i]))), [
    ["fox", 0],
    ["fox", 2],
  ]);
  assert.equal(G.newsCan(), false, "první otevření mapy dne patří ranní rutině");
  G.newsSt().first = G.CLOCK.now() - 3600e3;
  assert.equal(G.newsCan(), true);
  let shown = 0;
  G.sb.askWord = () => shown++;
  for (let k = 0; k < 5; k++) {
    G.newsSt().t = G.CLOCK.now() - 3600e3;
    if (G.newsCan()) G.newsMaybe(true);
  }
  assert.equal(shown, 2, "nejvýš 2× denně");
  G.CLOCK.skip(1);
  G.C().morn = G.CLOCK.today();
  G.newsSt().first = G.CLOCK.now() - 3600e3;
  G.sb.dayLocked = () => true;
  G.run("dayLocked = () => true;");
  assert.equal(G.newsCan(), false, "v zamčeném večeru nic");
});

test("Z-197 b: odměna – mince 3–10, +1 ⭐, vzácně dekorace", () => {
  const G = mk();
  const fox = G.animRec("fox");
  for (let k = 0; k < 30; k++) {
    const c0 = G.C().coins,
      w = G.newsReward(fox, 0.9);
    assert.equal(w.kind, "coins");
    assert.ok(w.v >= 3 && w.v <= 10 && G.C().coins - c0 === w.v);
  }
  const s0 = G.stars("zoo");
  assert.equal(G.newsReward(fox, 0.2).kind, "star");
  assert.equal(G.stars("zoo"), s0 + 1);
  assert.equal(G.newsReward(fox, 0.05).kind, "deco");
  assert.equal(G.eco().deco.length, 1);
});

test("Z-197 c: další cíl a co chybí", () => {
  const G = mk();
  const gs = G.nextGoals();
  assert.ok(gs.length >= 1 && gs.length <= 3);
  gs.forEach((g) => assert.ok(g.miss && g.t, JSON.stringify(g)));
  assert.match(G.goalChip(), /Další:/);
  assert.ok(
    gs.some((g) => /kavárna/.test(g.t)),
    "kavárna po kapitole 8",
  );
});

test("Z-199 c: nejbližší výběh podle nejmenšího potřebného levelu, bez „later“, v kap. 11 test A1", () => {
  const G = mk();
  Object.keys(G.C().quiz || {}).forEach((k) => delete G.C().quiz[k]);
  const zd = G.zooDone(),
    need = Math.min(...G.ECO.ZOO.ENCL_NEED.filter((n) => n > zd)),
    g = G.nextGoals().find((x) => /výběh/.test(x.t));
  assert.equal(G.ECO.ZOO.ENCL_NEED[+g.t.match(/\d+/)[0] - 1], need, g.t);
  assert.ok(!G.nextGoals().some((x) => /návštěv/i.test(x.t)));
  G.C().ch = 10;
  assert.ok(G.nextGoals().some((x) => x.t === "test A1"));
});
