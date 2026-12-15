// Stav hry: hráč (P), stav města pro jazyk (C), doplnění poškozeného stavu (normalizeState), migrace v2–v9, uložení, nový začátek.

// ── stav ──
const P = () => {
  const s = S();
  return s.cityP || (s.cityP = {});
};
// Z-97 uložený stav doplnit výchozími hodnotami (starý, poškozený nebo ručně upravený stav nesmí shodit hru)
const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
function normalizeState(s, c) {
  if (!isObj(s.cityP)) s.cityP = {};
  const O = [
    "st",
    "b",
    "goods",
    "slots",
    "quiz",
    "learned",
    "tsel",
    "qs",
    "pend",
    "exp",
    "cw",
    "starter",
    "tips",
    "zoo2",
    "farm2",
    "lstep",
    "cwStep",
  ];
  O.forEach((k) => {
    if (c[k] != null && !isObj(c[k])) c[k] = {};
  });
  ["st", "b", "slots", "quiz", "learned", "tsel", "qs", "pend"].forEach((k) => {
    if (!isObj(c[k])) c[k] = {};
  });
  if (!isObj(c.goods)) c.goods = { bread: 0, milk: 0, petfood: 0 };
  if (!Array.isArray(c.orders)) c.orders = [];
  if (!Number.isFinite(+c.lv) || c.lv < 1) c.lv = 1;
  c.lv = +c.lv;
  if (!Number.isFinite(+c.ch) || c.ch < 0) c.ch = 0;
  c.ch = +c.ch;
  if (!Number.isFinite(+c.coins)) c.coins = 0;
  if (c.part !== "w" && c.part !== "s") c.part = "w";
  if (c.pet != null && (!isObj(c.pet) || !/^(dog|cat)$/.test(c.pet.kind))) c.pet = null;
  if (c.eco != null && !isObj(c.eco)) delete c.eco;
  if (isObj(c.eco)) {
    const e = c.eco;
    ["bank", "stars"].forEach((k) => {
      if (!isObj(e[k])) e[k] = {};
    });
    if (!isObj(e.food)) e.food = { stock: 0, cov: 1, prod: 0 };
  }
  return c;
}
function C() {
  const s = S();
  if (!isObj(s.city2)) s.city2 = {};
  const c =
    s.city2[s.lang] ||
    (s.city2[s.lang] = {
      v2: 1,
      v3: 1,
      v4: 1,
      ch: 0,
      lv: 1,
      part: "w",
      coins: 0,
      st: {},
      pet: null,
      b: {},
      goods: { bread: 0, milk: 0, petfood: 0 },
    });
  if (!c._n) {
    normalizeState(s, c);
    Object.defineProperty(c, "_n", { value: 1, enumerable: false });
  }
  if (!c.v2) {
    c.v2 = 1;
    c.fogGone = c.lv > 2;
    c.lv = 1;
    c.part = "w";
    c.ch = 0;
    c.learned = {};
    A.save();
  }
  if (!c.v4) {
    c.v4 = 1;
    if (c.lv >= 3) {
      c.lv++;
      const L2 = {};
      Object.entries(c.learned || {}).forEach(([k, v]) => {
        const m = k.match(/^(\d+)(\w)$/);
        L2[m && +m[1] >= 3 ? +m[1] + 1 + m[2] : k] = v;
      });
      c.learned = L2;
    }
    A.save();
  }
  if (!c.v7) {
    c.v7 = 1;
    if (c.slots && c.slots.shop != null && (c.ch || 0) < 5) {
      delete c.slots.shop;
      c.b.shop = false;
    }
    if ((c.shopLv || 0) > 1) c.shopLv = 1;
    if ((c.ch || 0) < 5) c.shopLv = 0;
    Object.keys(c.st || {}).forEach((k) => {
      if (/^sh[234]_/.test(k)) delete c.st[k];
    });
    ["sh2", "sh3", "sh4"].forEach((k) => {
      if (c.learned) delete c.learned[k];
    });
    A.save();
  }
  if (!c.v6) {
    c.v6 = 1;
    Object.keys(c.st || {}).forEach((k) => {
      if (/^a3_|^sh[234]_/.test(k)) delete c.st[k];
    });
    const L3 = LV.filter((l) => l.ch === 3).map((l) => LV.indexOf(l) + 1);
    if (c.learned)
      Object.keys(c.learned).forEach((k) => {
        if (L3.includes(parseInt(k))) delete c.learned[k];
      });
    ["living3", "zoo3"].forEach((k) => {
      if (c.quiz) delete c.quiz[k];
      if (c.qs) delete c.qs[k];
      if (c.runs) delete c.runs[k];
    });
    if ((c.shopLv || 0) > 1) c.shopLv = 1;
    ["sh2", "sh3", "sh4"].forEach((k) => {
      if (c.learned) delete c.learned[k];
    });
    A.save();
  }
  if (!c.v5) {
    c.v5 = 1;
    ["living2", "living3", "living4"].forEach((k) => {
      if (c.quiz) delete c.quiz[k];
      if (c.qs) delete c.qs[k];
      if (c.runs) delete c.runs[k];
    });
    if (c.qs)
      Object.keys(c.qs).forEach((k) => {
        if (/^zoo/.test(k)) delete c.qs[k];
      });
    A.save();
  }
  if (!c.v9) {
    c.v9 = 1;
    c.onb = c.lv > 1 || (c.ch || 0) >= 1 ? 3 : 1;
    A.save();
  }
  if (!c.v8) {
    c.v8 = 1;
    c.cw = c.cw || {};
    LV.forEach((l, i) => {
      if (l.ch && i + 1 < c.lv) c.cw[l.ch] = 1;
    });
    if (c.lv > 1) c.stSkip = 1;
    A.save();
  }
  if (!c.v16) {
    c.v16 = 1;
    // Z-171 počet dokončených dnů: rozehraná hra začne odhadem (dny od prvního herního dne, jinak dřívější počet dnů s truhlou)
    if (c.daysDone == null) {
      const t = CLOCK.today(),
        d1 =
          c.d1 && c.d1 !== "2000-01-01"
            ? Math.round((Date.parse(t) - Date.parse(c.d1)) / 864e5)
            : 0;
      c.daysDone = Math.max(0, d1, (c.daily && c.daily.streak) || 0);
    }
  }
  if (!c.v15) {
    c.v15 = 1;
    // Z-166 obývák ze stylů: záclony, koberec, kytka a stůl se židlemi byly ve scéně vždy → styl s1;
    // koupená pohovka, televize, lampa a obraz → s1
    const r = (c.room = c.room || {}),
      lv = (r.living = r.living || {}),
      own = (r.own = r.own || {});
    ["curtains", "rug", "plant", "dining"]
      .concat(["sofa", "tv", "lamp", "picture"].filter((k) => c.own && c.own[k]))
      .forEach((k) => {
        if (!lv[k]) lv[k] = "s1";
        own[`living.${k}.s1`] = true;
      });
    if (!lv.floor) lv.floor = "oak";
  }
  if (!c.v14) {
    c.v14 = 1;
    // Z-167 c: „nový obojek“ (Z-165) = modrý u psa, tyrkysový (green) u kočky, rovnou nasazený
    if (c.own && c.own.collar) {
      const col = c.pet && c.pet.kind === "cat" ? "green" : "blue";
      delete c.own.collar;
      c.own[`collar-${col}`] = true;
      if (c.pet) c.pet.col = col;
    }
  }
  if (!c.v13) {
    c.v13 = 1;
    // Z-165 kočka: dřívější „home“ (pelíšek na mapě) je teď košík ve scéně mazlíčka; bouda na mapě jen pro psa
    if (c.own && c.own.home && c.pet && c.pet.kind === "cat") {
      delete c.own.home;
      c.own["cat-bed"] = true;
    }
  }
  if (!c.v12) {
    c.v12 = 1;
    // Z-158 nové pořadí kapitol 1–4 (11 kapitol): rozehraná hra se vrátí na začátek kapitoly, ve které je.
    // Stará osnova: konce kapitol po levelech 4, 8, 13, 17, 21, 25, 29, 33, 37, 41. Stará kap. 1 → nová 1,
    // stará 2 a 3 → nová 2 (množné číslo, členy, zápor), stará k ≥ 4 → nová k + 1.
    const OEND = [4, 8, 13, 17, 21, 25, 29, 33, 37, 41];
    if (c.lv > 1 || (c.ch || 0) > 0) {
      const lv0 = c.lv || 1,
        old = lv0 > 41 ? 11 : OEND.findIndex((e) => lv0 <= e) + 1,
        nch = old >= 11 ? NCH + 1 : old >= 4 ? old + 1 : old === 1 ? 1 : 2;
      c.ch = Math.min(nch - 1, NCH);
      c.lv = nch > NCH ? LV.length + 1 : nch === 1 ? 1 : CHEND[nch - 2] + 1;
      c.part = "w";
      delete c.tret;
      if (c.learned)
        Object.keys(c.learned).forEach((k) => {
          if (parseInt(k) >= c.lv) delete c.learned[k];
        });
      if (c.cw)
        Object.keys(c.cw).forEach((k) => {
          if (+k > c.ch) delete c.cw[k];
        });
    }
    A.save();
  }
  if (!c.v11) {
    c.v11 = 1;
    // Z-118 prohlídka jako data (content/tour.js): rozehrané hry ji neopakují
    const old = c.tour;
    if (old || c.onb === 3 || c.stSkip || c.lv > 1) {
      const t = c.tips || (c.tips = {});
      ["main", "guide", "hint", "hudcoin", "house"]
        .concat(old ? ["chest", "srs", "coin"] : [])
        .forEach((k) => (t[k] = 1));
      c.tour = 1;
      delete c.tourStep;
    }
  }
  if (!c.v10) {
    c.v10 = 1;
    // Z-120 level „Členy“ se přesunul z kap. 1 (dřív level 2) na konec kap. 3 (teď level 13)
    const mv = (n) => (n === 2 ? 13 : n >= 3 && n <= 13 ? n - 1 : n);
    if (c.lv >= 3 && c.lv <= 13) c.lv--;
    if (c.learned) {
      const L2 = {};
      Object.entries(c.learned).forEach(([k, v]) => {
        const m = k.match(/^(\d+)(\w)$/);
        L2[m ? mv(+m[1]) + m[2] : k] = v;
      });
      c.learned = L2;
    }
    // Z-115 startovní slova mají novou skupinu „Lidé“: kdo prošel všechny dřívější skupiny, má hotovou i ji
    const st = c.starter;
    if (st && ["hi", "fam", "ani", "game"].every((k) => st[k])) st.lid = 1;
    A.save();
  }
  if (!c.v3) {
    c.v3 = 1;
    if ((c.ch || 0) < 4) {
      c.pet = null;
      if (c.own) {
        delete c.own.collar;
        delete c.own.home;
      }
      delete c.fur;
      if (c.quiz)
        Object.keys(c.quiz).forEach((k) => {
          if (/^pet/.test(k)) delete c.quiz[k];
        });
      if (c.runs)
        Object.keys(c.runs).forEach((k) => {
          if (/^pet/.test(k)) delete c.runs[k];
        });
      if (c.tsel) delete c.tsel.pet;
    }
    A.save();
  }
  return c;
}
const save = () => A.save();
const ctx = () => ({
  name: P().name || "Alex",
  pet: C().pet && C().pet.kind,
  g: P().g,
  col: (C().pet && C().pet.col) || "", // Z-186 b nasazený obojek
});
const tx = (it, f) => {
  const v = it[f];
  return typeof v === "function" ? v(ctx()) : v;
};
const wallet = () => C().lv > 1 || C().ch > 0;
function askReset() {
  openModal(
    `<h2>🔄 Začít od začátku?</h2><p>Smaže se celý postup ve hře (${L() === "es" ? "španělština" : "angličtina"}): kapitoly, budovy, mince, mazlíček, jméno i postava. Začneš úplně od nuly – úvodem, průvodcem a zadáním jména. Frázový trenér a slovník zůstanou beze změny.</p><div class="row2"><button class="btn ghost" data-close>Zrušit</button><button class="btn danger" id="rgo">Smazat a začít znovu</button></div>`,
    (b) => (b.querySelector("#rgo").onclick = resetGame),
  );
}
function resetGame() {
  const S = A.S;
  if (S.city2) delete S.city2[L()];
  delete S.cityP;
  delete S.guideSeen;
  if (S.helpSeen) delete S.helpSeen[L()];
  save();
  clearTimeout(nextT);
  LS = null;
  TS = null;
  view = "map";
  closeModal();
  render();
  toTop();
  A.toast("Hra začíná od nuly");
}
