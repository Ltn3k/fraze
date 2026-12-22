// Z-203 chat s postavami: kdy se rozhovor nabídne, posun stupňů, opakování po nápovědě,
// pokračování po znovunačtení, Leo → Tom a odměna jednou denně.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

// hra v node: mazlíček dnes nakrmený, kapitola 1 v půlce, herní den podle daysDone
function game(lang = "en", day = 2, extra = {}) {
  const G = load({
    lang,
    langs: {},
    cityP: { name: extra.name || "Tester", g: "m" },
    city2: {},
    srs: {},
  });
  G.run(`(() => {
    const c = C();
    c.daysDone = ${day - 1};
    c.lv = 3;
    c.pet = { kind: "dog", name: "Rex", fed: CLOCK.today() };
    c.coins = 100;
  })()`);
  return G;
}

test("rozhovor až od 2. dne a po nakrmení mazlíčka", () => {
  const G = game("en", 1);
  assert.equal(G.run("chatToday()"), false);
  G.run("C().daysDone = 1");
  assert.equal(G.run("chatToday()"), true);
  G.run("C().pet.fed = ''");
  assert.equal(G.run("chatToday()"), false);
});

test("stupně 1 → 4, pak další rozhovor; odměna jen jednou za den", () => {
  const G = game("en", 2);
  assert.equal(G.run("chatS().st"), 1);
  assert.equal(G.run("chatFinish()"), true);
  assert.equal(G.run("chatS().st"), 2);
  const got = () => G.run("C().coins + Object.values(C().pend || {}).reduce((a, b) => a + b, 0)");
  assert.ok(got() > 100, "odměna k vybrání");
  const c1 = got();
  assert.equal(G.run("chatToday()"), false, "dnes už hotovo – hlava zmizí");
  // druhý dokončený stupeň téhož dne už nic nepřidá
  G.run("chatS().d = ''");
  G.run("chatFinish()");
  assert.equal(got(), c1);
  G.run("chatS().d = ''; chatFinish(); chatS().d = ''; chatFinish()");
  assert.equal(G.run("chatS().k + '/' + chatS().st"), "1/1");
});

test("s nápovědou se stupeň opakuje (kromě stupně 1)", () => {
  const G = game("en", 2);
  G.run("chatS().h = 1");
  assert.equal(G.run("chatFinish()"), true, "stupeň 1 je jen čtení");
  G.run("chatS().d = ''; chatS().h = 1");
  assert.equal(G.run("chatFinish()"), false);
  assert.equal(G.run("chatS().st"), 2);
  assert.equal(G.run("chatS().h"), 0);
});

test("rozdělaný rozhovor přežije uložení a znovunačtení", () => {
  const G = game("en", 2);
  G.run("const s = chatS(); s.pos = 3; s.log = [[0,null],[1,null],[2,null]]; save()");
  const saved = G.run("JSON.stringify(C().chat)");
  assert.equal(JSON.parse(saved).pos, 3);
  assert.equal(G.run("chatToday()"), true, "nedokončený rozhovor čeká, hlava zůstává");
});

test("hráč Leo: v rozhovoru je Tom", () => {
  const G = game("en", 14, { name: "Leo" });
  const out = G.run(
    `(() => { const cv = CHATS.find((x) => x.alt); return cv.m.map((m) => chatTxt(cv, m[1])).join(" "); })()`,
  );
  assert.doesNotMatch(out, /\bLeo\b/);
  const G2 = game("en", 14);
  const out2 = G2.run(
    `(() => { const cv = CHATS.find((x) => x.alt); return cv.m.map((m) => chatTxt(cv, m[1])).join(" "); })()`,
  );
  assert.match(out2, /\bLeo\b/);
});

test("každá odpověď ve stupních 2–4 projde kontrolou", () => {
  for (const Lg of ["en", "es"]) {
    const G = game(Lg, 2);
    const bad = G.run(`(() => {
      const li = "${Lg}" === "es" ? 2 : 1, out = [];
      CHATS.forEach((cv) => {
        [2, 3].forEach((st) => Object.entries((cv.g || {})[st] || {}).forEach(([k, g]) => {
          const [pre, ans, post] = g["${Lg}"] || g.en;
          if (check(pre + ans[0] + post, [cv.m[k][li]], false).s !== "ok") out.push(cv.id + " " + st + " " + k);
        }));
        Object.entries(cv.ask || {}).forEach(([k, a]) => {
          if (!(a["${Lg}"] || []).length) out.push(cv.id + " ask " + k);
        });
      });
      return out.join(", ");
    })()`);
    assert.equal(bad, "", Lg);
  }
});
