// Z-176 úroveň Já: každý level 6–8 nových slov, části těla mají klikací oblast na postavě, kartičky jsou ve scéně.
const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("./load.js")();

const tg = (T) => (typeof T.targets === "function" ? T.targets("m") : T.targets) || [];

test("Z-176: levely Já 1–4 mají 6–8 nových slov, kvíz jen opakuje", () => {
  const seen = new Set();
  G.TOPIC.body.forEach((T, i) => {
    const ks = tg(T).map((t) => t.en.split("|")[0].toLowerCase()),
      nw = ks.filter((k) => !seen.has(k));
    if (T.qa) assert.equal(nw.length, 0, `kvíz (L${i + 1}) nemá nová slova`);
    else
      assert.ok(nw.length >= 6 && nw.length <= 8, `L${i + 1} ${T.t.cs}: ${nw.length} nových slov`);
    ks.forEach((k) => seen.add(k));
  });
  assert.equal(G.TOPIC.body.length, 5);
  assert.equal(
    JSON.stringify(G.TOPIC.body.map((T) => T.t.cs)),
    JSON.stringify(["Moje tělo", "Oblečení", "Jak vypadám", "Detaily těla", "Kvíz"]),
  );
  assert.ok(!seen.has("arm") && !seen.has("foot"), "paže a chodidlo ne");
});

test("Z-176: části těla mají oblast na postavě (kluk i holka), kartičky leží ve scéně a nepřekrývají se", () => {
  G.TOPIC.body.forEach((T, i) => {
    const cards = [];
    tg(T).forEach((t) => {
      if (t.ward) {
        assert.ok(
          t.ax >= 26 && t.ax <= 274 && t.ay >= 26 && t.ay <= 374,
          `kartička ${t.k} ve scéně`,
        );
        cards.forEach((o) =>
          assert.ok(Math.hypot(o.ax - t.ax, o.ay - t.ay) >= 56, `${t.k} × ${o.k}`),
        );
        cards.push(t);
      } else
        ["me-boy", "me-girl"].forEach((img) =>
          assert.ok(G.AREAS[img][G.akey(t.ar || t.k)], `L${i + 1} ${t.k}: oblast na ${img}`),
        );
      assert.ok(t.lx >= 0 && t.lx <= 300 && t.ly >= 0 && t.ly <= 400, `štítek ${t.k} ve scéně`);
    });
  });
});

test("Z-176: každá věta levelu patří ke slovu levelu a ids vět jsou jedinečné", () => {
  const ids = new Set();
  G.TOPIC.body.forEach((T) =>
    (T.sents || []).forEach((s) => {
      assert.ok(!ids.has(s.id), s.id);
      ids.add(s.id);
      assert.ok(s.ti >= 0 && s.ti < tg(T).length, s.id);
    }),
  );
});

test("Z-198 a: šatník – oblékání, prohazování a starý řetězec outfitu", () => {
  const p = { outfit: "winter" };
  assert.equal(G.outfitSet(p), "winter", "stará hra: zimní sada");
  G.outfitPut("glasses", p);
  G.outfitPut("t-shirt", p);
  assert.equal(G.outfitSet(p), "", "kus svlékne zimní sadu");
  assert.equal(p.outfit.eyes, "glasses");
  G.outfitPut("trousers", p);
  G.outfitPut("tshirt-stripes", p);
  assert.equal(p.outfit.top, "tshirt-stripes", "tričko za tričko");
  G.outfitPut("dress", p);
  assert.ok(
    !p.outfit.top && !p.outfit.bottom && p.outfit.full === "dress",
    "šaty místo trička a kalhot",
  );
  G.outfitPut("skirt", p);
  assert.ok(!p.outfit.full && p.outfit.bottom === "skirt");
  G.outfitPut("winter", p);
  assert.equal(Object.keys(p.outfit).sort().join(), "eyes,set", "zimní sada nechá brýle");
  G.outfitOff("glasses", p);
  assert.equal(JSON.stringify(G.wearing(p)), '["winter"]');
  // každý kus ze šatníku i z obchodu má místo
  G.SHOPCLO.forEach((x) => assert.ok(G.WEAR_SLOT[x.id], x.id));
  ["t-shirt", "trousers", "shoes", "socks", "jacket", "cap", "dress", "skirt", "glasses"].forEach(
    (k) => assert.ok(G.WEAR_SLOT[k], k),
  );
});
