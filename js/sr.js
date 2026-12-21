// Chytré opakování (Z-41): krabičky 0–5, příští opakování za 1/2/4/8/16 dní, slabá slova, výběr slov.

const DAYMS = 864e5,
  dayStart = (d = CLOCK.date()) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x.getTime();
  };
const SR = {
  db() {
    const s = S();
    s.srs = s.srs || {};
    return s.srs[L()] || (s.srs[L()] = {});
  },
  key(a) {
    return noAcc(norm(String(a).split("|")[0]).t.replace(ART[L()], ""));
  },
  // jen slova a krátká spojení, ne celé věty
  ok4(answers) {
    const a = String(answers[0] || "");
    return a && a.split(/\s+/).length <= ECO.SRS.MAX_WORDS && !/[.?!¿¡]/.test(a);
  },
  res(cs, answers, good, pic) {
    answers = (Array.isArray(answers) ? answers : [answers])
      .flatMap((x) => String(x).split("|"))
      .filter(Boolean);
    if (!cs || !answers.length || !SR.ok4(answers)) return;
    const db = SR.db(),
      k = SR.key(answers[0]);
    if (!k) return;
    const now = CLOCK.now(),
      w =
        db[k] ||
        (db[k] = { cs, a: answers.slice(0, 4), b: 0, d: now, e: 0, wk: 0, s: 0, n: 0, t0: now }); // t0: kdy poprvé (Z-136)
    if (pic && !w.p) w.p = pic;
    w.n++;
    w.seen = now;
    if (good) {
      if (w.wk) {
        w.s++;
        if (w.s >= ECO.SRS.WEAK_OK) {
          w.wk = 0;
          w.s = 0;
          w.b = 1;
          w.d = dayStart() + ECO.SRS.INT[0] * DAYMS;
        }
      } else if (w.d <= now || w.n === 1) {
        w.b = Math.min(5, w.b + 1);
        w.d = dayStart() + ECO.SRS.INT[w.b - 1] * DAYMS;
      }
    } else {
      w.b = 0;
      w.wk = 1;
      w.s = 0;
      w.e++;
      w.d = now;
    }
    save();
  },
  isDue: (w) => w.wk || w.d <= CLOCK.now(),
  // 5. 12. (Jakub): opakovat jen slova, která hráč opravdu probral – dokončené levely hlavní budovy
  // (a slova rozdělaného levelu, která už jednou napsal), Slova kapitoly, dokončené levely budov,
  // bonusová slova a zvířata v zoo. Ostatní záznamy (staré, z dev režimu, z rozdělaného levelu budovy) se neukazují.
  known() {
    const t = Date.now(),
      Lg = L();
    if (SR._kc && SR._kl === Lg && t - SR._kt < 1500) return SR._kc;
    const set = new Set(),
      c = C(),
      add = (a) =>
        []
          .concat(a)
          .flatMap((x) => String(x || "").split("|"))
          .forEach((x) => {
            const k = SR.key(x);
            if (k) set.add(k);
          });
    try {
      LV.forEach((l, i) =>
        l.w.forEach((it) => {
          if (i + 1 < c.lv || ((c.st || {})[it.id] || {}).c > 0) add(tx(it, Lg));
        }),
      );
    } catch (e) {}
    try {
      Object.keys(c.cw || {}).forEach((ch) => c.cw[ch] && chWords(+ch).forEach((x) => add(x.w)));
    } catch (e) {}
    try {
      Object.keys(GB).forEach((b) => gWords(b).forEach((w) => add(w.a)));
    } catch (e) {}
    try {
      BONUSW.filter((P) => (c.bonus || {})[P.id]).forEach((P) =>
        P.w.forEach((r) => add(Lg === "es" ? r[1] : r[0])),
      );
    } catch (e) {}
    try {
      const z = c.zoo2 && c.zoo2.own;
      if (z) ZA.forEach((a) => z[a.id] && add(Lg === "es" ? a.es1 : a.en1));
    } catch (e) {}
    SR._kc = set;
    SR._kt = t;
    SR._kl = Lg;
    return set;
  },
  entries() {
    const K = SR.known();
    return Object.entries(SR.db()).filter(([k]) => K.has(k));
  },
  dueList() {
    return SR.entries()
      .filter(([, w]) => SR.isDue(w))
      .map(([k, w]) => ({ k, ...w }));
  },
  // přednost: slabá → splatná (nejstarší) → nová/neznámá → ostatní; pool = [{cs,a:[...]}] nebo nic (všechna naučená slova)
  pick(n, pool) {
    const db = SR.db();
    const items = (pool || SR.entries().map(([, w]) => w)).map((x) => {
      const a = Array.isArray(x.a) ? x.a : [x.a];
      const w = db[SR.key(a[0])];
      const r = !w ? 2 : w.wk ? 0 : w.d <= CLOCK.now() ? 1 : 3;
      return { x, r, d: w ? w.d : 0, z: Math.random() };
    });
    items.sort((p, q) => p.r - q.r || (p.r === 1 ? p.d - q.d : 0) || p.z - q.z);
    // Z-114 nikdy dvě zaměnitelná slova (muž/táta…) v jedné hře nebo kole
    return noConf(items.map((o) => o.x)).slice(0, n);
  },
};
const pickWords = (n, pool) => SR.pick(n, pool);
// opakování dnešních slov (ukazatel 🔁 N na mapě)
function srsReview(n, done, minN, nSent, sentPool) {
  // 13. 12. (Jakub): opakování bez parametrů (krok plánu „🔁 Opakování: 10 slov a vět“, tlačítko 🔁) vždy plných 10 položek
  // – dřív jen právě splatná slova (třeba 1) po „Pokračovat hned“
  const dflt = n == null && minN == null;
  if (dflt) {
    minN = ECO.SRS.REVIEW_N;
    if (nSent == null) nSent = 3;
  }
  let ws = SR.dueList();
  ws.sort((a, b) => b.wk - a.wk || a.d - b.d);
  // 7. 12. (Jakub): na konci dne opakování aspoň minN slov – doplnit naučenými (slabá a nejstarší první)
  if (minN && ws.length && ws.length < minN) {
    const have = new Set(ws.map((w) => SR.key((Array.isArray(w.a) ? w.a : [w.a])[0])));
    ws = ws
      .concat(
        pickWords(minN * 2).filter((w) => !have.has(SR.key((Array.isArray(w.a) ? w.a : [w.a])[0]))),
      )
      .slice(0, minN);
  }
  if (!ws.length) {
    ws = pickWords(minN || 5);
    if (ws.length < 3) {
      // Z-141 (7. 12.): krmení mazlíčka nesmí uvíznout, když ještě není co opakovat – nakrmí se rovnou
      if (done) return done();
      return A.toast("Zatím nemáš co opakovat. Nejdřív se nauč pár slov v lekcích a budovách.");
    }
  }
  // 21. 12. (Jakub): co už dnes ráno bylo (zoo, farma, mazlíček), přijde znovu jen když není z čeho brát
  if (typeof mHas === "function") {
    const need = Math.max(n || ECO.SRS.REVIEW_N, minN || 0),
      fresh = ws.filter((w) => !mHas(w.a));
    if (fresh.length < need) {
      const have = new Set(fresh.map((w) => mKey(w.a)));
      pickWords(need * 3).forEach((w) => {
        const k = mKey(w.a);
        if (fresh.length < need && !have.has(k) && !mHas(w.a)) (have.add(k), fresh.push(w));
      });
    }
    if (fresh.length >= Math.min(need, 3)) ws = fresh.concat(ws.filter((w) => mHas(w.a)));
  }
  ws = ws.slice(0, Math.max(n || ECO.SRS.REVIEW_N, minN || 0));
  // 8. 12. (Jakub): krmení mazlíčka = 10 položek, slova i věty, které už umíme (věty z hotových levelů hlavní budovy)
  if (nSent) {
    // Z-172 b po pauze věty z posledních levelů (sentPool), jinak ze všech hotových
    const all = LV.slice(0, Math.max(0, C().lv - 1))
      .flatMap((l) => l.w)
      .filter((x) => x.t === "s");
    const ok = (x) => typeof mHas !== "function" || !mHas(tx(x, L()));
    let pool = shuffle((sentPool || []).filter(ok));
    if (pool.length < nSent) pool = pool.concat(shuffle(all.filter((x) => ok(x) && !pool.includes(x))));
    const ss = pool.slice(0, nSent).map((x) => ({ cs: x.cs, a: tx(x, L()), s: 1 }));
    if (ss.length) ws = ws.slice(0, Math.max(ws.length, n || 0) - ss.length).concat(ss);
  }
  // Z-184 c: slabá slova jsou první (řazení wk) a v plném kole 10 položek přijdou ještě jednou (nejvýš 2 slova)
  if (dflt) {
    const isW = (w) => "b" in w; // slovo z paměti (věty z levelů pole b nemají)
    const weak = ws.filter((w) => isW(w) && w.wk).slice(0, 2);
    for (const w of weak) {
      let j = -1;
      for (let x = ws.length - 1; x >= 0; x--)
        if (isW(ws[x]) && !ws[x].wk) {
          j = x;
          break;
        }
      if (j < 0) break;
      ws.splice(j, 1);
      ws.splice(Math.min(ws.length, 6), 0, { ...w });
    }
  }
  srsReview.last = ws; // pro testy (pořadí kola)
  if (typeof mMark === "function") (mMark(ws), save());
  let i = 0,
    ok = 0;
  const next = () => {
    if (i >= ws.length) {
      dailyMark("review");
      save();
      closeModal();
      if (done) return done();
      render();
      const left = SR.dueList().length;
      return A.toast(
        `🔁 Hotovo ${ok}/${ws.length}.${left ? ` Zbývá ještě ${left} slov.` : " Na dnešek máš zopakováno."}`,
      );
    }
    const w = ws[i];
    askWord({
      title: `🔁 ${i + 1}/${ws.length}${w.wk ? " · slabé slovo" : w.s ? " · věta" : ""}`,
      cs: w.cs,
      answers: w.a,
      onOk: (r) => {
        if (!r.bad) ok++;
        i++;
        next();
      },
    });
  };
  next();
}
