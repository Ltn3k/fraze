// Kontrola odpovědí: velká/malá písmena, diakritika, stažené tvary, varianty.

// 17. 12. (Jakub): rovnocenná slova – máma = mum / mom / mother, táta = dad / father, babička = grandma / grandmother…
// a americký / britský pravopis. Převádí se odpověď hráče i očekávaná odpověď na jeden tvar, takže platí všude.
const SYNW = {
  en: [
    [/\b(mom|mother|mommy|mummy)(s?)\b/g, "mum$2"],
    [/\b(father|daddy)(s?)\b/g, "dad$2"],
    [/\b(grandmother|granny|grandmom|grandmum)(s?)\b/g, "grandma$2"],
    [/\b(grandfather|granddad|grandad)(s?)\b/g, "grandpa$2"],
    [/\bcolor(s?)\b/g, "colour$1"],
    [/\bgray\b/g, "grey"],
    [/\bfavorite\b/g, "favourite"],
    // Z-201 d: americké / britské tvary (žádná dvojice se ve hře neučí jako dvě různá slovíčka)
    [/\bcouch(es)?\b/g, (m, p) => (p ? "sofas" : "sofa")],
    [/\bpants\b/g, "trousers"],
    [/\bcookie(s?)\b/g, "biscuit$1"],
    [/\b(a|the|this|that|my|your|our|his|her|big|small|new|old) store(s?)\b/g, "$1 shop$2"], // jen podstatné jméno
    [/\bstores\b/g, "shops"],
    [/\ban apartment\b/g, "a flat"],
    [/\bapartment(s?)\b/g, "flat$1"],
    [/\b(trash|garbage)\b/g, "rubbish"],
    [/\belevator(s?)\b/g, "lift$1"],
    [/\bvacation(s?)\b/g, "holiday$1"],
    [/\bcab(s?)\b/g, "taxi$1"],
    [/\bmovie(s?)\b/g, "film$1"],
    [/\bcand(y|ies)\b/g, "sweets"],
    [/\b(cell ?phone|mobile phone|mobile)(s?)\b/g, "phone$2"],
    [/\bmailm[ae]n\b/g, "postman"],
    // Z-205 g: „have got“ = „have“ (I've got a brother = I have a brother), in the summer = in summer
    [/\b(i|you|we|they|[a-z]+s) have got\b/g, "$1 have"],
    [/\b(he|she|it|[a-z]+) has got\b/g, "$1 has"],
    [/\bin the (spring|summer|autumn|winter|fall)\b/g, "in $1"],
  ],
  es: [
    // 17. 12. (Jakub): banán = el plátano (Španělsko) i la banana (Lat. Amerika) – rod se mění se členem
    [/\bla banana\b/g, "el plátano"],
    [/\buna banana\b/g, "un plátano"],
    [/\blas bananas\b/g, "los plátanos"],
    [/\bunas bananas\b/g, "unos plátanos"],
    [/\bbanana(s?)\b/g, "plátano$1"],
    [/\bplatano(s?)\b/g, "plátano$1"],
    // Z-205 h: mamá / papá = madre / padre, ale „papa(s)“ bez čárky jsou brambory – „son padres“ nesmí projít za „son papas“
    [/\bmamá(s?)(?![a-záéíóúñ])/g, "madre$1"],
    [/\bpapá(s?)(?![a-záéíóúñ])/g, "padre$1"],
    // Z-201 d: latinskoamerické tvary → španělské (se členem, kde se mění rod)
    [/\b(el|un) (carro|auto)\b/g, "$1 coche"],
    [/\b(carro|auto)(s?)\b/g, "coche$2"],
    [/\b(la|una) computadora\b/g, (m, a) => (a === "la" ? "el" : "un") + " ordenador"],
    [/\bcomputadora(s?)\b/g, (m, p) => (p ? "ordenadores" : "ordenador")],
    [/\bjugo(s?)\b/g, "zumo$1"],
    [/\blos (lentes|anteojos)\b/g, "las gafas"],
    [/\bunos (lentes|anteojos)\b/g, "unas gafas"],
    [/\b(lentes|anteojos)\b/g, "gafas"],
    [/\bcelular(es)?\b/g, (m, p) => (p ? "móviles" : "móvil")],
    [/\bdepartamento(s?)\b/g, "piso$1"],
    [/\bfrutilla(s?)\b/g, "fresa$1"],
    [/\bdurazno(s?)\b/g, "melocotón$1"],
    [/\bla palta\b/g, "el aguacate"],
    [/\buna palta\b/g, "un aguacate"],
    [/\bpalta(s?)\b/g, "aguacate$1"],
    // Z-205 g: běžné varianty (Španělsko / Latinská Amerika)
    [/\bfrigorífico(s?)(?![a-záéíóúñ])/g, "nevera$1"],
    [/\bel nevera\b/g, "la nevera"],
    [/\bun nevera\b/g, "una nevera"],
    [/\bboleto(s?)\b/g, "billete$1"],
    [/\bpara praga\b/g, "a praga"],
    [/\bme puedo sentar\b/g, "puedo sentarme"],
    [/\bme puede ayudar\b/g, "puede ayudarme"],
    [/\b(el|un) repollo\b/g, (m, a) => (a === "el" ? "la" : "una") + " col"],
    [/\brepollos\b/g, "coles"],
    [/\brepollo\b/g, "col"],
    [/\b(el|un) pastel\b/g, (m, a) => (a === "el" ? "la" : "una") + " tarta"],
    [/\bpasteles\b/g, "tartas"],
    [/\bpastel\b/g, "tarta"],
    [/\bcuánto cuesta\b/g, "cuánto es"],
  ],
};
const synw = (t) => (SYNW[L()] || []).reduce((x, [r, b]) => x.replace(r, b), t);

// ── kontrola ──
function check(raw, answers, strip, needQ) {
  const n = (s) => {
    let t = norm(s).t;
    if (strip) t = t.replace(ART[L()], "");
    return synw(t);
  };
  const i = n(raw);
  if (!i) return { s: "empty" };
  // 17. 12. (Jakub): stažený tvar na konci věty je gramaticky špatně („Yes, I'm.“, „Yes, it's.“) – neuznat,
  // i když po rozepsání vyjde stejně jako „Yes, I am.“
  if (
    L() === "en" &&
    /\s/.test(String(raw).trim()) && // Z-205 h: samotné slovíčko „it's“ (to je někde) je v pořádku
    /\b(i'm|i’m|it's|it’s|he's|he’s|she's|she’s|we're|we’re|you're|you’re|they're|they’re)\s*[.!?]*\s*$/i.test(
      String(raw).trim(),
    )
  )
    return { s: "bad" };
  // Z-205 g: „dont“ bez apostrofu uznat (s upozorněním), španělské zájmeno na začátku věty nepovinné (jen správná osoba)
  if (L() === "en" && /\b(dont|doesnt)\b/.test(i)) {
    const r = check(
      String(raw).replace(/\b(dont|doesnt)\b/gi, (m) => m.slice(0, -1) + "'t"),
      answers,
      strip,
      needQ,
    );
    if (r.s === "ok") aposNote();
    return r;
  }
  if (L() === "es") {
    const j = esPron(i);
    if (j) {
      const r = check(j, answers, strip, needQ);
      if (r.s !== "bad") return r;
    }
  }
  let best = null;
  const iq = norm(raw).q;
  for (const a of answers) {
    const t = n(a),
      nq = needQ && norm(a).q && !iq;
    if (i === t) {
      if (nq) {
        best = best || { s: "noq", a };
        continue;
      }
      return { s: "ok", a };
    }
    if (noAcc(i) === noAcc(t)) {
      if (nq) {
        best = best || { s: "noq", a };
        continue;
      }
      best = { s: "accent", a };
    }
  }
  return best || { s: "bad" };
}
// „dont“ → don’t: upozornit jednou za čas (kontrola běží i při psaní)
let aposT = 0;
function aposNote() {
  if (Date.now() - aposT < 8000 || typeof A === "undefined" || !A.toast) return;
  aposT = Date.now();
  setTimeout(() => A.toast("Uznáno – ale piš s apostrofem: don’t / doesn’t"), 0);
}
// Z-205 g: „Yo quiero…“, „Nosotros tenemos…“, „¿Tú tienes…?“ – zájmeno vynechat, když sedí na tvar slovesa
function esPron(t) {
  const m = String(t).match(
    /^(yo|tú|tu|él|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes) (.+)$/,
  );
  if (!m) return null;
  const rest = m[2],
    v =
      rest
        .split(" ")
        .find((w) => !/^(no|me|te|se|nos|os|lo|la|le|les|los|las|ya|también)$/.test(w)) || "",
    p = m[1].replace("tu", "tú");
  const ok =
    p === "yo"
      ? /(o|oy|é|e)$/.test(v) && !/as$/.test(v)
      : p === "tú"
        ? /s$/.test(v)
        : /^(él|ella|usted)$/.test(p)
          ? /[aeá]$/.test(v) || v === "es" || v === "está" || v === "ha" || v === "va"
          : /^nos/.test(p)
            ? /mos$/.test(v)
            : /^vos/.test(p)
              ? /(is|áis|éis|ís)$/.test(v)
              : /n$/.test(v);
  return ok ? rest : null;
}
const revHTML = (arr) =>
  arr
    .slice(0, 3)
    .map((v) => `<span>${esc(v)}</span>`)
    .join("");

// 5. 12. (Jakub): správná odpověď se potvrdí sama hned při psaní – bez OK nebo Enteru, všude ve hře.
// isOk(text) → true, když je odpověď přesně správně; go() = totéž, co by udělalo tlačítko OK.
// (Chyba diakritiky se dál potvrzuje tlačítkem, ať hráč stihne dopsat čárku.)
function autoOk(inp, isOk, go, ans) {
  let fired = false;
  inp.addEventListener("input", () => {
    if (fired || inp.readOnly) return;
    if (inp.tagName === "TEXTAREA") inp.value = inp.value.replace(/\s*\n\s*/g, " ");
    clearTimeout(inp._alT);
    if (!isOk(inp.value)) return;
    const v = inp.value,
      fire = () => {
        if (fired || inp.value !== v) return;
        fired = true;
        go();
      };
    autoLater(inp, v, typeof ans === "function" ? ans() : ans, fire);
  });
}
// Z-201 a: „Yes“ je správně, ale hráč možná píše „Yes, it is.“ – dokud je text začátkem delší uznávané
// odpovědi, nepotvrzovat hned: počkat na Enter / OK, nebo 1,2 s bez psaní
const alNorm = (x) =>
  String(x || "")
    .toLowerCase()
    .replace(/[.,!?¡¿;:"“”„]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
function prefixOfLonger(v, ans) {
  const w = alNorm(v);
  return (
    !!w &&
    [].concat(ans || []).some((a) => {
      const n = alNorm(a);
      return n !== w && n.startsWith(w + " ");
    })
  );
}
function autoLater(inp, v, ans, fire) {
  clearTimeout(inp._alT);
  if (!prefixOfLonger(v, ans)) return fire();
  inp._alT = setTimeout(() => inp.value === v && fire(), 1200);
}
