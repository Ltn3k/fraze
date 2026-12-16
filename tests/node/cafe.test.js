// Z-190 Kavárna: obsah (8 levelů, 5–7 slov, 2 rozhovory, brány) a průchod rozhovorem v zástupném DOM –
// výběr ze 3 (L1–L2), dlaždice (L3–L5), psaní s tolerancí (L6–L8), prohození rolí, ranní úkol (jen hraní).
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("./load.js");

// ── malý zástupný DOM: innerHTML se rozparsuje na značky s atributy, querySelector umí .třída, [data-x], [data-x="v"],
// značku a „předek potomek“ (potomek = první shoda za předkem). Prvky si pamatují onclick / textContent / value.
function fakeEl() {
  let html = "",
    nodes = [];
  const parse = () => {
    // prvky se stejnou otevírací značkou (a pořadím) si po přepsání části stránky nechají onclick / value / disabled
    const old = {};
    nodes.forEach((n) => (old[n.key] = n));
    nodes = [];
    const seen = {};
    const re = /<([a-z]+)([^>]*)>/gi;
    let m;
    while ((m = re.exec(html))) {
      const at = {},
        idx = m.index,
        key = m[0] + "#" + (seen[m[0]] = (seen[m[0]] || 0) + 1),
        prev = old[key];
      m[2].replace(/([\w-]+)(?:="([^"]*)")?/g, (_, k, v) => ((at[k] = v == null ? "" : v), ""));
      const cls = new Set((at.class || "").split(/\s+/).filter(Boolean));
      const ds = {};
      Object.keys(at).forEach(
        (k) =>
          k.startsWith("data-") &&
          (ds[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = at[k]),
      );
      // text uvnitř jednoduché značky (bez vnořených)
      const rest = html.slice(re.lastIndex),
        tm = rest.match(/^([^<]*)<\/([a-z]+)>/i);
      const node = {
        key,
        tag: m[1].toLowerCase(),
        at,
        pos: idx,
        dataset: ds,
        textContent: tm ? tm[1] : "",
        value: "",
        disabled: false,
        classList: {
          add: (c) => cls.add(c),
          remove: (c) => cls.delete(c),
          contains: (c) => cls.has(c),
          toggle: (c, on) => ((on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c)),
        },
        _cls: cls,
        addEventListener(ev, f) {
          (this._ev || (this._ev = {}))[ev] = f;
        },
        focus() {},
        style: {},
        get offsetWidth() {
          return 1;
        },
        querySelector: (s) => qs(s, idx)[0] || null,
        querySelectorAll: (s) => qs(s, idx),
        closest: () => null,
        insertAdjacentHTML() {},
        remove() {},
        // vnitřek prvku: nahradit obsah až po párovou koncovou značku a stránku znovu rozparsovat
        set innerHTML(v) {
          const tag = m0tag,
            start = html.indexOf(">", node.pos) + 1;
          let depth = 1,
            i = start;
          const rt = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
          rt.lastIndex = start;
          let t;
          while ((t = rt.exec(html))) {
            depth += t[1] ? -1 : 1;
            if (!depth) {
              i = t.index;
              break;
            }
          }
          html = html.slice(0, start) + v + html.slice(depth ? start : i);
          parse();
        },
      };
      const m0tag = node.tag;
      if (prev)
        ["onclick", "_ev", "disabled", "value"].forEach(
          (p) => prev[p] !== undefined && (node[p] = prev[p]),
        );
      nodes.push(node);
    }
  };
  const one = (n, s) =>
    s.split(/(?=[.[])/).every((p) => {
      if (p.startsWith("."))
        return (
          n._cls.has(p.slice(1).replace(/:not\(.*\)$/, "")) &&
          !(/:not\(\.(\w+)\)/.test(p) && n._cls.has(p.match(/:not\(\.(\w+)\)/)[1]))
        );
      if (p.startsWith("[")) {
        const m = p.match(/^\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]$/);
        return m && m[1] in n.at && (m[2] == null || n.at[m[1]] === m[2]);
      }
      return n.tag === p;
    });
  const qs = (sel, from = -1) => {
    const parts = sel.trim().split(/\s+/);
    if (parts.length === 1) return nodes.filter((n) => n.pos > from && one(n, parts[0]));
    const anc = nodes.find((n) => n.pos > from && one(n, parts[0]));
    return anc ? qs(parts.slice(1).join(" "), anc.pos) : [];
  };
  const root = {
    classList: { add() {}, remove() {}, contains: () => false },
    get innerHTML() {
      return html;
    },
    set innerHTML(v) {
      html = v;
      parse();
    },
    querySelector: (s) => qs(s)[0] || null,
    querySelectorAll: (s) => qs(s),
    get text() {
      return html.replace(/<[^>]+>/g, " ");
    },
  };
  return root;
}

const city = (ch) => ({
  lang: "en",
  langs: {},
  cityP: { name: "T", g: "m" },
  city2: {
    en: {
      ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16].map((n) => ["v" + n, 1])),
      onb: 9,
      stSkip: 1,
      part: "w",
      ch,
      lv: 45,
      b: {},
      quiz: {},
      slots: {},
    },
  },
  srs: {},
});
const mk = (lang = "en") => {
  const S = city(11);
  S.lang = lang;
  const G = load(S);
  Object.assign(G.sb, { setTimeout: (f) => f(), sparkle() {}, micField() {} });
  G.sb.SND.correct = () => {};
  return G;
};
const clickBtn = (el, sel) => {
  const b = el.querySelector(sel);
  assert.ok(b && b.onclick, "tlačítko " + sel + " v " + el.text.slice(0, 200));
  b.onclick();
};

test("Z-190: kavárna má 8 levelů po 5–7 slovech, věty a 2 rozhovory, brány po kap. 8–11", () => {
  const G = mk();
  const T = G.TOPIC.cafe;
  assert.equal(T.length, 8);
  T.forEach((l, i) => {
    assert.ok(l.targets.length >= 5 && l.targets.length <= 7, `L${i + 1} ${l.targets.length} slov`);
    assert.ok(l.sents.length >= 4, `L${i + 1} věty`);
    assert.equal(l.dlg.length, 2, `L${i + 1} rozhovory`);
    l.dlg.forEach((d) => {
      assert.ok(d.lines.some((x) => x.w === "me") && d.lines.some((x) => x.w !== "me"), d.id);
      d.lines.forEach((x) => assert.ok(x.en && x.es && x.cs, `${d.id}: ${x.en}`));
      assert.ok(G.CAFE_WHO[d.who], d.who);
    });
  });
  assert.deepEqual([...G.TGATE.cafe], [8, 8, 8, 9, 9, 10, 11, 11]);
  assert.equal(G.PROG.gate("cafe"), 8);
  assert.ok(G.IMPL.includes("cafe"));
  assert.ok(!G.ECO.BASE.cafe, "kavárna nevydělává");
  assert.equal(G.dlgMode(0), "pick");
  assert.equal(G.dlgMode(1), "pick");
  assert.equal(G.dlgMode(2), "tiles");
  assert.equal(G.dlgMode(4), "tiles");
  assert.equal(G.dlgMode(5), "type");
  assert.equal(G.dlgMode(7), "type");
});

test("Z-190 a: rozhovor L1 – poslech, výběr ze 3, celý rozhovor", () => {
  const G = mk();
  const el = fakeEl(),
    d = G.TOPIC.cafe[0].dlg;
  let end = 0;
  const h = G.dialogStep(el, { dlgs: d, li: 0, onEnd: () => end++ });
  assert.equal(h.st.phase, 1);
  assert.match(el.text, /Poslech/);
  assert.match(el.text, /Dobrý den! Co si dáte\?/, "český překlad pod replikou");
  // poslech: ▶ Další až do konce, pak hraní
  for (let i = 0; i < d[0].lines.length; i++) clickBtn(el, '[data-dlg="next"]');
  assert.equal(h.st.phase, 2);
  // moje replika je skrytá, výběr ze 3
  let mine = 0;
  while (h.st.phase === 2 && h.st.di === 0) {
    const opts = el.querySelectorAll("[data-o]");
    assert.equal(opts.length, 3, "3 možnosti");
    const ln = d[0].lines[h.st.k];
    assert.equal(ln.w, "me");
    const ok = opts.find((b) => b.textContent === ln.en);
    assert.ok(ok, "správná možnost mezi 3: " + ln.en);
    // nejdřív špatně – zůstane na stejné replice
    const bad = opts.find((b) => b !== ok);
    const k0 = h.st.k;
    bad.onclick();
    assert.equal(h.st.k, k0);
    ok.onclick();
    mine++;
  }
  assert.equal(mine, d[0].lines.filter((x) => x.w === "me").length);
  assert.equal(h.st.phase, 3);
  assert.match(el.text, /Celý rozhovor/);
  clickBtn(el, '[data-dlg="fin"]'); // další rozhovor B
  assert.equal(h.st.di, 1);
  assert.equal(h.st.phase, 1);
  assert.equal(end, 0);
});

test("Z-190 a: dlaždice (L4) a prohození role – hráč hraje číšníka", () => {
  const G = mk();
  const el = fakeEl(),
    d = G.TOPIC.cafe[3].dlg;
  let end = 0;
  const h = G.dialogStep(el, { dlgs: d, li: 3, onEnd: () => end++ });
  for (let i = 0; i < d[0].lines.length; i++) clickBtn(el, '[data-dlg="next"]');
  assert.equal(h.st.mode, "tiles");
  clickBtn(el, '[data-dlg="swap"]');
  assert.equal(h.st.role, "o");
  const lines = d[0].lines;
  let n = 0;
  while (h.st.phase === 2) {
    const ln = lines[h.st.k];
    assert.notEqual(ln.w, "me", "v prohozené roli hraju druhou postavu");
    const words = ln.en.split(/\s+/);
    for (const w of words) {
      const t = el
        .querySelectorAll("[data-t]")
        .find((b) => b.textContent === w.replace(/&/g, "&amp;") && !b.disabled);
      assert.ok(t, "dlaždice " + w);
      t.onclick();
      t.disabled = true;
    }
    n++;
  }
  assert.equal(n, lines.filter((x) => x.w !== "me").length);
  assert.equal(h.st.phase, 3);
});

test("Z-190 a: psaní (L6) – tolerance velkých písmen, tečky a stažených tvarů, chyba neprojde", () => {
  for (const Lg of ["en", "es"]) {
    const G = mk(Lg);
    const el = fakeEl(),
      d = G.TOPIC.cafe[5].dlg;
    let fin = 0;
    const h = G.dialogStep(el, { dlgs: [d[0]], li: 5, only: true, onEnd: () => fin++ });
    assert.equal(h.st.mode, "type");
    let guard = 0;
    while (!fin && guard++ < 10) {
      const ln = d[0].lines[h.st.k];
      const ans = String(ln[Lg]).split("|")[0];
      const inp = el.querySelector(".ain");
      inp.value = "blbost";
      clickBtn(el, '[data-dlg="ok"]');
      assert.equal(d[0].lines[h.st.k], ln, "špatná odpověď neprojde");
      const k0 = h.st.k;
      // malá písmena a bez koncové interpunkce
      inp.value = ans.toLowerCase().replace(/[.!?¡¿]/g, "");
      if (Lg === "en") inp.value = inp.value.replace(/\bit's\b/, "it is");
      clickBtn(el, '[data-dlg="ok"]');
      if (!fin) assert.notEqual(h.st.k, k0, `${Lg}: „${inp.value}“ má projít`);
    }
    assert.equal(fin, 1, Lg + ": rozhovor dohraný");
  }
});

test("Z-190 c: ranní úkol – rovnou hraní v roli číšníka, bez prohazování, konec zavolá onEnd", () => {
  const G = mk();
  const el = fakeEl(),
    d = G.TOPIC.cafe[0].dlg[0];
  let end = 0;
  const h = G.dialogStep(el, {
    dlgs: [d],
    li: 0,
    role: "o",
    only: true,
    noSwap: true,
    onEnd: () => end++,
  });
  assert.equal(h.st.phase, 2);
  assert.ok(!el.querySelector('[data-dlg="swap"]'));
  while (h.st.phase === 2 && end === 0) {
    const ln = d.lines[h.st.k];
    assert.notEqual(ln.w, "me");
    el.querySelectorAll("[data-o]")
      .find((b) => b.textContent === ln.en)
      .onclick();
  }
  assert.equal(end, 1);
});

test("Z-193: nádraží – 6 levelů po 5–7 slovech + 1 rozhovor, brány po kap. 10/11, nové kartičky v CARDS", () => {
  const G = mk();
  const T = G.TOPIC.station;
  assert.equal(T.length, 6);
  T.forEach((l, i) => {
    assert.ok(l.targets.length >= 5 && l.targets.length <= 7, `L${i + 1}`);
    assert.equal(l.dlg.length, 1, `L${i + 1} rozhovor`);
    l.dlg[0].lines.forEach((x) => assert.ok(x.en && x.es && x.cs));
  });
  assert.deepEqual([...G.TGATE.station], [10, 10, 10, 10, 11, 11]);
  assert.equal(G.PROG.gate("station"), 10);
  assert.equal(G.PLOTS.find((p) => p.id === "station").lv, 10);
  ["tram", "taxi", "ticket", "suitcase"].forEach((k) => assert.ok(G.cardSrc(k), k));
});

test("Z-193: po kap. 10 se nádraží samo staví na parcele 7, silnice až ráno; ranní úkol 🚉 Vypravit první vlak", () => {
  const S = city(10);
  S.city2.en.pet = { kind: "dog", name: "Rex", t: 0 };
  const G = load(S);
  Object.assign(G.sb, { setTimeout: () => {}, party: () => {} });
  assert.equal(G.slots().station, undefined);
  G.stationAuto();
  assert.equal(G.slots().station, 7);
  assert.ok(G.C().b.station);
  assert.equal(G.roadOn(), false, "silnice až s hotovým nádražím");
  G.CLOCK.skip(1);
  assert.equal(G.roadOn(), true);
  assert.ok(!G.bfCands().includes("station"), "ranní úkol až po 1. levelu");
  G.C().quiz[G.tKey("station", 0)] = true;
  assert.ok(!G.bfCands().includes("station"), "Z-195 f: po L1 ještě ne (rozhovor kamarádů)");
  G.C().quiz[G.tKey("station", 2)] = true;
  assert.ok(G.bfCands().includes("station"));
  const st = G.bfStep("station");
  assert.equal(st.e, "🚉");
  assert.match(st.t, /vyprav první vlak/);
  assert.ok(
    G.bTodo().some((x) => x.k === "station"),
    "levely nádraží v úkolech budov",
  );
});

test("Z-195 g: španělsky se místo „Perdone“ uzná i „Perdón“ / „Disculpe“", () => {
  const G = mk("es");
  const el = fakeEl(),
    d = G.TOPIC.cafe[6].dlg[0];
  let fin = 0;
  const h = G.dialogStep(el, { dlgs: [d], li: 6, only: true, onEnd: () => fin++ });
  assert.equal(d.lines[h.st.k].w, "me");
  el.querySelector(".ain").value = "disculpe, puedo sentarme aqui";
  clickBtn(el, '[data-dlg="ok"]');
  assert.notEqual(h.st.k, 0, "Disculpe projde");
});
