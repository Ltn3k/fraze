// Z-205 g, h: uznávané odpovědi z beta testu 21. 12. – co projít musí i co projít nesmí.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const G = { en: load({ lang: "en" }), es: load({ lang: "es" }) };
const st = (Lg, said, want) => G[Lg].check(said, [].concat(want), false).s;

test("en: have got = have, The giraffe's tall, In the summer, dont s upozorněním", () => {
  assert.equal(st("en", "I've got a brother.", "I have a brother."), "ok");
  assert.equal(st("en", "She has got a dog.", "She has a dog."), "ok");
  assert.equal(st("en", "She's got a dog.", "She has a dog."), "ok");
  assert.equal(st("en", "In the summer it is hot.", "In summer it is hot."), "ok");
  assert.equal(st("en", "I dont like milk.", "I don't like milk."), "ok");
  assert.equal(st("en", "He doesnt like milk.", "He doesn't like milk."), "ok");
  // nesmí projít
  assert.notEqual(st("en", "I've got a sister.", "I have a brother."), "ok");
  assert.notEqual(st("en", "Yes, I'm.", "Yes, I am."), "ok");
  assert.notEqual(st("en", "Yes, it's.", "Yes, it is."), "ok");
  // samotné slovíčko „it's“ (to je někde) projde
  assert.equal(st("en", "it's", "it is"), "ok");
});

test("es: zájmeno na začátku nepovinné, ale jen správná osoba", () => {
  assert.equal(st("es", "Nosotros tenemos una bañera.", "Tenemos una bañera."), "ok");
  assert.equal(st("es", "¿Tú tienes un perro?", "¿Tienes un perro?"), "ok");
  assert.equal(st("es", "Yo quiero limonada, por favor.", "Quiero limonada, por favor."), "ok");
  assert.equal(st("es", "Yo tengo un hermano.", "Tengo un hermano."), "ok");
  assert.equal(st("es", "Ella tiene un gato.", "Tiene un gato."), "ok");
  assert.notEqual(st("es", "Yo tienes un perro.", "¿Tienes un perro?"), "ok");
  assert.notEqual(st("es", "Nosotros tengo una bañera.", "Tengo una bañera."), "ok");
  assert.notEqual(st("es", "Tú quiero limonada.", "Quiero limonada."), "ok");
});

test("es: běžné varianty a papas ≠ padres", () => {
  assert.equal(st("es", "Es el frigorífico.", "Es la nevera."), "ok");
  assert.equal(st("es", "Es un repollo.", "Es una col."), "ok");
  assert.equal(st("es", "Un trozo de pastel, por favor.", "Un trozo de tarta, por favor."), "ok");
  assert.equal(st("es", "Un boleto a Praga, por favor.", "Un billete a Praga, por favor."), "ok");
  assert.equal(
    st("es", "Un billete para Praga, por favor.", "Un billete a Praga, por favor."),
    "ok",
  );
  assert.equal(st("es", "¿Cuánto cuesta?", "¿Cuánto es?"), "ok");
  assert.equal(st("es", "¿Me puedo sentar aquí?", "¿Puedo sentarme aquí?"), "ok");
  assert.equal(st("es", "¿Me puede ayudar?", "¿Puede ayudarme?"), "ok");
  assert.equal(st("es", "mi papá", "mi padre"), "ok");
  assert.equal(st("es", "la mamá", "la madre"), "ok");
  assert.notEqual(st("es", "No son tomates, son padres.", "No son tomates, son papas."), "ok");
  assert.notEqual(st("es", "No son tomates, son padres.", "No son tomates, son papas."), "accent");
});

test("To je / Je to …: This is / That is, Esto es / Este es / Esta es (shoda rodu)", () => {
  const E = G.en,
    S = G.es;
  const zoo = (L) =>
    L.TOPIC.zoo.flatMap((T) => T.sents || []).concat(L.TOPIC.living.flatMap((T) => T.sents || []));
  const ans = (L, Lg, re) => {
    const s = zoo(L).find((x) => re.test(typeof x.cs === "string" ? x.cs : ""));
    assert.ok(s, String(re));
    return [].concat(typeof s[Lg] === "function" ? s[Lg]({}) : s[Lg]);
  };
  const fox = ans(E, "en", /^Je to liška/);
  assert.ok(fox.includes("This is a fox.") && fox.includes("That is a fox."), fox.join(" | "));
  const wall = ans(E, "en", /^Je to zeď/);
  assert.ok(
    wall.some((a) => /^This is a wall/.test(a)),
    wall.join(" | "),
  );
  const zorro = ans(S, "es", /^Je to liška/);
  assert.ok(
    zorro.includes("Esto es un zorro.") && zorro.includes("Este es un zorro."),
    zorro.join(" | "),
  );
  assert.ok(!zorro.includes("Esta es un zorro."));
  const pared = ans(S, "es", /^Je to zeď/);
  assert.ok(
    pared.some((a) => /^Esta es una pared/.test(a)),
    pared.join(" | "),
  );
});

test("kap. 3 L4 bez „Yes, I'm.“ / „Yes, it's.“ v odpovědích, trh L5 hlávkový salát", () => {
  const E = G.en;
  const all = E.LV.flatMap((l) => (l.w || []).concat(l.s || [])).flatMap((it) =>
    [].concat(it.en || it.a || []),
  );
  assert.ok(!all.some((a) => /\b(I'm|it's)\.\s*$/i.test(String(a))), "stažený tvar na konci věty");
  const lt = E.TOPIC.market
    .flatMap((T) => (typeof T.targets === "function" ? [] : T.targets || []))
    .find((t) => t.k === "lettuce");
  assert.equal(lt.cs, "hlávkový salát");
});

test("ranní krmení a Poskládej slovo: pět ryb → ryba, brambory → brambora (základní tvar)", () => {
  const E = G.en;
  const o = E.sgItem({ cs: "pět ryb", a: ["five fish"] });
  assert.equal(o.cs, "ryba");
  assert.deepEqual([...o.a], ["fish"]);
  const p = E.sgItem({ cs: "brambory", a: ["potatoes"] });
  assert.equal(p.cs, "brambora");
});
