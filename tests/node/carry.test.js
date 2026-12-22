// Z-172 návrat po pauze (rozdělaný plán, větší krmení) a Z-173 Pokračovat hned + hry kdykoli.
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

const fresh = (c) =>
  load({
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
        stSkip: 1,
        part: "w",
        coins: 100,
        ch: 1,
        lv: 6,
        daysDone: 3,
        ...c,
      },
    },
    srs: {},
    dev: true,
  });
const pet = () => ({ kind: "dog", name: "Rex", fed: "2000-01-01" });

test("Z-172 rozdělaný plán přežije 2 vynechané dny, krmení je větší, dokončení uzavře den a přičte daysDone 1×", () => {
  const G = fresh({ pet: pet() });
  const c = G.C(),
    t0 = G.CLOCK.today();
  G.dayS();
  // plán dne: gramatika (hotová) + slova v budově (nehotová)
  c.gd = {
    d: t0,
    on: 1,
    cur: "",
    s: [
      { k: "main", act: "main", e: "🏛️", t: "Gramatika", lv: 5 },
      { k: "b0", act: "house", e: "🏠", t: "Slova", bk: "living", bi: 1 },
    ],
  };
  c.pet.fed = t0;
  G.CLOCK.skip(3); // 2 vynechané dny
  assert.equal(G.missedDays(), 2);
  assert.equal(G.feedSize(), 18);
  assert.ok(G.feedSize() > 10 && G.feedSize() <= 20);
  G.morningWin();
  const g = G.C().gd;
  assert.equal(g.d, G.CLOCK.today());
  assert.equal(
    JSON.stringify(g.s.map((x) => x.k)),
    '["pet","wl9","b0"]',
    "pokračuje starý plán: krmení + lekce ze zásobníku (Z-174 d) + nehotový level",
  );
  assert.equal(g.carry, t0);
  // krmení po pauze: věty z posledních levelů
  assert.ok(G.feedSents().length > 0);
  G.LV.slice(0, 4)
    .flatMap((l) => l.w)
    .filter((x) => x.t !== "s")
    .slice(0, 6)
    .forEach((x) => G.SR.res(G.tx(x, "cs"), G.tx(x, "en"), true));
  assert.ok(G.feedWords().length > 0, "slova k Poskládej slovo");
  // dokončit: nakrmit + level budovy → den se uzavře
  G.C().pet.fed = G.CLOCK.today();
  G.C().quiz = { ...(G.C().quiz || {}), [G.tKey("living", 1)]: true };
  assert.equal(G.gdCur().k, "wl9", "zbývá lekce ze zásobníku");
  G.bonusDone()[g.s[1].pid] = G.CLOCK.today();
  assert.equal(G.gdCur(), null);
  assert.ok(G.planDone(), "plán hotový → den uzavřený");
  const d0 = G.daysDone();
  G.dayClose();
  G.dayClose();
  assert.equal(G.daysDone(), d0 + 1);
});

test("Z-172 bez pauzy krmení 10 a plán se skládá normálně", () => {
  const G = fresh({ pet: pet() });
  G.dayS();
  G.CLOCK.skip(1);
  G.dayS();
  assert.equal(G.missedDays(), 0);
  assert.equal(G.feedSize(), 10);
});

test("Z-173 Pokračovat hned: jen po uzavřeném dni, 1× za kalendářní den, daysDone se nezvýší, stavby přijdou", () => {
  const G = fresh({ pet: pet() });
  const c = G.C();
  assert.equal(G.contCan(), false, "den ještě není uzavřený");
  // uzavřít den: nakrmit, zámek, započítat
  c.pet.fed = G.CLOCK.today();
  c.pet.fedCal = G.calToday();
  G.dayS().lock = 1;
  G.dayClose();
  const n = G.daysDone(),
    cal = G.calToday(),
    t = G.CLOCK.today();
  (c.bt || (c.bt = {})).zoo = t; // stavba zadaná dnes
  assert.equal(G.bReady("zoo"), false);
  assert.equal(G.contCan(), true);
  G.contGo();
  assert.notEqual(G.CLOCK.today(), t, "nový herní den");
  assert.equal(G.calToday(), cal, "kalendářní den stejný");
  assert.equal(G.bReady("zoo"), true, "stavba je hotová jako přes noc");
  assert.equal(
    G.petHungry(),
    true,
    "15. 12.: po Pokračovat hned (nový herní den) má mazlíček hlad – ranní opakování",
  );
  assert.equal(G.contN(), 1);
  // druhé kolo uzavřené → daysDone se nepřičte; Z-184 c dnes ještě jednou
  G.dayS().lock = 1;
  G.dayClose();
  assert.equal(G.daysDone(), n);
  assert.equal(G.contCan(), true, "2× za kalendářní den");
  G.contGo();
  G.dayS().lock = 1;
  G.dayClose();
  assert.equal(G.daysDone(), n);
  assert.equal(G.contUsed(), true);
  assert.equal(G.contCan(), false, "potřetí už ne");
  // další ráno: nový kalendářní den
  G.CLOCK.skip(1);
  assert.equal(G.petHungry(), true);
  assert.equal(G.contUsed(), false);
});
