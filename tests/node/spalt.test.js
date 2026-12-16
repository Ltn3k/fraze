// 13. 12. tolerance při mluvení (js/speak.js spAlts): stejně znějící slova, písmena, číslice a fur ← for/far/her.
// Chyby výslovnosti (sheep/ship, bad/bed…) a zápory se neuznávají. Psaná kontrola zůstává přísná.
const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("./load.js")();
const ok = (heard, ans, Lg = "en") =>
  G.spAlts([heard], ans, Lg).some((t) =>
    ["ok", "accent", "noq"].includes(G.check(t, ans, false, false).s),
  );

test("uznává stejně znějící, písmena a číslice", () => {
  assert.ok(ok("for", ["fur"]));
  assert.ok(ok("far", ["fur"]));
  assert.ok(ok("her", ["fur"]));
  assert.ok(ok("the for is brown", ["The fur is brown."]));
  assert.ok(ok("I have 5 flies", ["I have five flies."]));
  assert.ok(ok("for cats", ["four cats"]));
  assert.ok(ok("their is a cat", ["There is a cat."]));
  assert.ok(ok("I", ["eye"]));
  assert.ok(ok("it's tale is long", ["Its tail is long."]));
  assert.ok(ok("tengo 3 gatos", ["Tengo tres gatos."], "es"));
});
test("neuznává chyby výslovnosti ani jiný význam", () => {
  for (const [h, a] of [
    ["ship", "sheep"],
    ["bed", "bad"],
    ["men", "man"],
    ["shirts", "shorts"],
    ["red", "read"],
    ["I can sing", "I can't sing."],
    ["for", "four cats"],
    ["her", "his"],
    ["far", "for"],
  ])
    assert.ok(!ok(h, [a]), `${h} ≠ ${a}`);
});
test("psaná kontrola zůstává přísná", () => {
  assert.notEqual(G.check("for", ["fur"], false, false).s, "ok");
  assert.notEqual(G.check("I have 5 flies", ["I have five flies."], false, false).s, "ok");
});

// Hlídač: nové krátké (jednoslabičné) anglické slovo ve hře → projít, jestli nepatří do SP_EQ / SP_NEAR
// v js/speak.js, a pak ho přidat do tests/data/spalt_words.json (seznam už zkontrolovaných slov).
test("nová krátká slova jsou zkontrolovaná pro mluvení", () => {
  const fs = require("fs"),
    path = require("path");
  const seen = new Set(
    JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "spalt_words.json"), "utf8")),
  );
  const strs = new Set(),
    vis = new Set(),
    ctxs = [
      { pet: "dog", g: "m", name: "Tom" },
      { pet: "cat", g: "f", name: "Anna" },
    ];
  const add = (v) => {
    if (typeof v === "string") strs.add(v);
    else if (Array.isArray(v)) v.forEach(add);
    else if (typeof v === "function")
      for (const c of ctxs)
        try {
          add(v(c));
        } catch (e) {}
  };
  const walk = (o, d) => {
    if (!o || typeof o !== "object" || vis.has(o) || d > 12) return;
    vis.add(o);
    for (const k of Object.keys(o)) {
      if (k === "tip" || k === "tipS") continue; // 15. 12. nápověda levelu (HTML) se nevyslovuje
      const v = o[k];
      if (k === "en") add(v);
      else if (k === "g" && v && v.en) add(v.en);
      if (typeof v === "function" && k === "targets")
        for (const kk of ["dog", "cat", undefined])
          try {
            walk(v(kk), d + 1);
          } catch (e) {}
      else walk(v, d + 1);
    }
  };
  const ROOT = path.join(__dirname, "..", "..");
  const names = new Set();
  for (const dir of [
    "content",
    "content/buildings",
    "content/zoo",
    "js",
    "js/scenes",
    "js/learn",
    "js/minigames",
  ]) {
    const D = path.join(ROOT, dir);
    if (!fs.existsSync(D)) continue;
    for (const f of fs.readdirSync(D))
      if (f.endsWith(".js"))
        for (const m of fs
          .readFileSync(path.join(D, f), "utf8")
          .matchAll(/^const ([A-Z][A-Z0-9_]*) =/gm))
          names.add(m[1]);
  }
  for (const n of names) {
    let v;
    try {
      v = G.get(n);
    } catch (e) {
      continue;
    }
    walk(v, 0);
  }
  const mono = (w) => (w.replace(/e$/, "") || w).match(/[aeiouy]+/g)?.length <= 1;
  const toks = new Set();
  for (const s of strs)
    for (const t of s.toLowerCase().match(/[a-z']+/g) || []) toks.add(t.replace(/^'+|'+$/g, ""));
  const fresh = [...toks].filter((t) => t.length >= 2 && mono(t) && !seen.has(t)).sort();
  assert.ok(strs.size > 500, "obsah se nenačetl");
  assert.deepEqual(
    fresh,
    [],
    `nová krátká slova – zkontroluj SP_EQ / SP_NEAR a přidej do tests/data/spalt_words.json`,
  );
});

// 13. 12. věta projde s jedním zkomoleným slovem (u dlouhých dvěma), ale ne s jiným významem
test("tolerance vět při mluvení", () => {
  const f = (h, a) => G.spFuzzy(h, [a]);
  assert.ok(f("the fur is brawn", "The fur is brown."));
  assert.ok(f("the dock is very hungry today", "The dog is very hungry today."));
  assert.ok(f("I see the big elephant", "I see a big elephant."));
  assert.ok(
    f("I would like two kilos of apple please", "I would like two kilos of apples, please."),
  );
  for (const [h, a] of [
    ["my cat is not black", "My cat is black."],
    ["she has a red bag", "He has a red bag."],
    ["I have three cats", "I have four cats."],
    ["the cat is very hungry today", "The dog is very hungry today."],
    ["fur", "fur"],
  ])
    assert.ok(!f(h, a), `${h} ≠ ${a}`);
});
