// Z-178 trh: 11 levelů (L4–L10 6–8 slov + 6 vět, L11 kvíz), brány popořadě, rozhovor s prodavačem roste s levely.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

test("Z-178: trh má 11 levelů, L4–L10 po 6–8 slovech a 6 větách, L11 kvíz", () => {
  const G = load();
  const M = G.TOPIC.market;
  assert.equal(M.length, 11);
  M.slice(3, 10).forEach((T, j) => {
    assert.ok(
      T.targets.length >= 6 && T.targets.length <= 8,
      `L${j + 4}: ${T.targets.length} slov`,
    );
    assert.equal(T.sents.length, 6, `L${j + 4}: vět`);
  });
  assert.ok(M[10].qa && M[10].qa.length >= 5, "L11 kvíz");
  const g = G.TGATE.market;
  assert.equal(g.length, 11);
  g.forEach((x, i) => i && assert.ok(x >= g[i - 1], "brány popořadě"));
  assert.ok(g[10] >= 11 && g[9] >= 10 && g[8] >= 8, "pozdní levely až po své kapitole");
});

test("Z-178 b: prodavač se s levely trhu ptá víc (Kolik? Taška? Ještě něco? drobné)", () => {
  const run = (done) => {
    const G = load({
      lang: "en",
      langs: {},
      cityP: { name: "T", g: "m" },
      city2: {
        en: {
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
          coins: 999,
          b: { shop: 1 },
          buys: 0,
        },
      },
      srs: {},
      dev: true,
    });
    const q = G.C().quiz || (G.C().quiz = {});
    done.forEach((i) => (q[G.tKey("market", i)] = true));
    let html = "";
    G.A.CRIT = G.A.CRIT || ["", ""];
    G.sb.openModal = (h) => (html = h);
    G.converse(
      {
        en: ["lamp"],
        es: ["lámpara"],
        cs: "lampa",
        cs4: "lampu",
        price: 10,
        esA: "una",
        esD: "la",
      },
      () => {},
      true,
    );
    return html;
  };
  const h0 = run([]);
  assert.ok(/Can I help you/.test(h0) && !/How many/.test(h0));
  // celý scénář: projít kroky výběrem správné možnosti (stage 0 = výběr ze 3)
  const G = load({
    lang: "en",
    langs: {},
    cityP: { name: "T", g: "m" },
    city2: {
      en: {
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
        coins: 999,
        b: { shop: 1 },
        buys: 0,
      },
    },
    srs: {},
    dev: true,
  });
  const q = G.C().quiz || (G.C().quiz = {});
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => (q[G.tKey("market", i)] = true));
  G.A.CRIT = G.A.CRIT || ["", ""];
  const said = [];
  G.A.say = (t) => said.push(t);
  let cb = null,
    last = "";
  G.sb.openModal = (h, f) => {
    last = h;
    cb = f;
  };
  G.converse(
    { en: ["lamp"], es: ["lámpara"], cs: "lampa", cs4: "lampu", price: 10, esA: "una", esD: "la" },
    () => {},
    true,
  );
  for (let k = 0; k < 8 && cb; k++) {
    const okBtn = { dataset: { ok: "1" }, classList: { add() {} }, onclick: null };
    const fake = {
      querySelector: (s) =>
        s === ".amsg"
          ? { innerHTML: "" }
          : s === ".chat"
            ? { scrollTop: 0, scrollHeight: 0 }
            : null,
      querySelectorAll: (s) => (s === ".opt" ? [okBtn] : []),
    };
    const f = cb;
    cb = null;
    f(fake);
    okBtn.onclick && okBtn.onclick();
  }
  const all = said.join(" | ");
  ["How many?", "Do you want a bag?", "Anything else?"].forEach((t) =>
    assert.ok(all.includes(t), `${t} v: ${all}`),
  );
  assert.ok(/change/i.test(last), "drobné na konci");
});
