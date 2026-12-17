// Z-201 d: synonyma (SYNW) – americké / latinskoamerické tvary projdou, jiná slova dál ne.
// Z-201 a: „Yes“ se nepotvrdí hned, když hráč může psát „Yes, it is.“
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const G = { en: load({ lang: "en" }), es: load({ lang: "es" }) };
const ok = (Lg, said, want) => G[Lg].check(said, [want], false).s === "ok";

const EN = [
  ["It is a couch.", "It is a sofa."],
  ["The pants are blue.", "The trousers are blue."],
  ["I want a cookie.", "I want a biscuit."],
  ["I want cookies.", "I want biscuits."],
  ["It is a store.", "It is a shop."],
  ["The store is near the school.", "The shop is near the school."],
  ["I live in an apartment.", "I live in a flat."],
  ["It is trash.", "It is rubbish."],
  ["Where is the elevator?", "Where is the lift?"],
  ["I am on vacation.", "I am on holiday."],
  ["I go by cab.", "I go by taxi."],
  ["I like movies.", "I like films."],
  ["I want candy.", "I want sweets."],
  ["My cellphone is new.", "My phone is new."],
  ["My cell phone is new.", "My phone is new."],
  ["My mobile phone is new.", "My phone is new."],
  ["My mobile is new.", "My phone is new."],
  ["The mailman is here.", "The postman is here."],
  ["My mom is here.", "My mum is here."],
];
const ES = [
  ["Es un carro.", "Es un coche."],
  ["Es un auto.", "Es un coche."],
  ["Es una computadora.", "Es un ordenador."],
  ["Quiero jugo.", "Quiero zumo."],
  ["Son los lentes.", "Son las gafas."],
  ["Tengo anteojos.", "Tengo gafas."],
  ["Mi celular es nuevo.", "Mi móvil es nuevo."],
  ["Vivo en un departamento.", "Vivo en un piso."],
  ["Quiero frutillas.", "Quiero fresas."],
  ["Es un durazno.", "Es un melocotón."],
  ["Es una palta.", "Es un aguacate."],
  ["Quiero una banana.", "Quiero un plátano."],
];

test("Z-201 d: každá dvojice synonym projde (en)", () => {
  EN.forEach(([a, b]) => assert.ok(ok("en", a, b), `${a} = ${b}`));
});
test("Z-201 d: každá dvojice synonym projde (es)", () => {
  ES.forEach(([a, b]) => assert.ok(ok("es", a, b), `${a} = ${b}`));
});
test("Z-201 d: chybná slova dál neprojdou", () => {
  for (const [a, b] of [
    ["My brother is here.", "My dad is here."],
    ["Monday.", "Tuesday."],
    ["It is a table.", "It is a sofa."],
    ["I store it.", "I shop it."],
    ["It is a cat.", "It is a dog."],
  ])
    assert.ok(!ok("en", a, b), `${a} ≠ ${b}`);
  assert.ok(!ok("es", "Es una patata.", "Es un coche."));
  assert.ok(!ok("es", "Mi papá.", "Mi mamá."));
});
test("Z-201 a: „Yes“ je začátek delší odpovědi – nepotvrdí se hned", () => {
  const g = G.en;
  assert.equal(g.prefixOfLonger("Yes", ["Yes.", "Yes, it is."]), true);
  assert.equal(g.prefixOfLonger("Yes, it is", ["Yes.", "Yes, it is."]), false);
  assert.equal(g.prefixOfLonger("Yes", ["Yes."]), false);
  // psaní znak po znaku: potvrdí se jen jednou, až po dopsání „Yes, it is.“
  let fired = 0;
  const inp = { value: "", _alT: 0 };
  const timers = [];
  g.sb.setTimeout = (f) => (timers.push(f), timers.length);
  g.sb.clearTimeout = (id) => id && (timers[id - 1] = null);
  const ans = ["Yes.", "Yes, it is.", "Yes, it's red."];
  let at = "";
  for (const ch of "Yes, it is.") {
    inp.value += ch;
    g.clearTimeout(inp._alT);
    if (g.check(inp.value, ans, false).s === "ok")
      g.autoLater(inp, inp.value, ans, () => !fired && (fired++, (at = inp.value)));
  }
  assert.equal(fired, 1, "potvrzeno jednou");
  assert.ok(/^Yes, it is/.test(at), "až po dopsání delší odpovědi, ne po „Yes“: " + at);
  // pauza po „Yes“: časovač potvrdí „Yes“ (hráč nic nedopsal)
  fired = 0;
  inp.value = "Yes";
  g.autoLater(inp, inp.value, ans, () => fired++);
  assert.equal(fired, 0);
  timers.filter(Boolean).pop()();
  assert.equal(fired, 1);
});
