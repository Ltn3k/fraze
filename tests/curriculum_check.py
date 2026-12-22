#!/usr/bin/env python3
"""Kontrola osnovy: používá věta jen slova, která hráč už zná?

Načte hru v node (tests/node/load.js, bez prohlížeče), vytáhne data (window.CityDebug) a projde je v pořadí,
v jakém je hráč potkává:
  - hlavní budova: kapitola po kapitole, level po levelu
  - level budovy s bránou N (otevře se po kapitole N): smí používat hlavní budovu
    do kapitoly N, budovy s bránou < N a vlastní slova (štítky).
  - hlavní kapitola M smí používat budovy s bránou <= M-2 (budovy z předchozí
    kapitoly hráč může dělat souběžně s kapitolou M).
Vypíše věty s neznámými slovy (anglicky). Výstup: tests/out/curriculum.md
Spuštění: python3 tests/curriculum_check.py
"""
import asyncio, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")

JS = r"""() => {
 const D = window.CityDebug, c = {g:"m", pet:"dog"}, k = "dog";
 const v = x => typeof x === "function" ? x(c) : x;
 const first = x => { x = v(x); return Array.isArray(x) ? x[0] : x };
 const main = D.LV.map((l, i) => ({n: i+1, ch: l.ch, li: l.li, t: l.t.cs, type: l.w[0].t,
   id: ((String(l.w[0].id).match(/^a\d+_([^_]+)_/) || [])[1]) || "", tip_es: (l.tip && l.tip.es) || "",
   tip: (l.tip && l.tip.en) || "", items: l.w.map(w => ({cs: v(w.cs), en: first(w.en), all: [].concat(v(w.en)).join(" "), es: first(w.es), t: w.t}))}));
 const bld = [];
 for (const key of Object.keys(D.TOPIC)) D.TOPIC[key].forEach((T, i) => {
   const tg = T.targets; let targets = typeof tg === "function" ? tg(k) : tg; if (typeof targets === "function") targets = targets(c); targets = targets || [];
   bld.push({b: key, i: i+1, gate: D.TGATE[key][i] || 1, t: (T.t && (T.t.cs || T.t.en)) || "kvíz",
     words: targets.map(x => x.en), pl: D.levelPlurals ? D.levelPlurals(T, 'en').map(e => e.pl) : [], pl_es: D.levelPlurals ? D.levelPlurals(T, 'es').map(e => e.pl) : [], tk: targets.map(x => ({k: x.k, en: x.en, es: x.es})),
     sents_es: (T.sents || []).map(s => ({cs: v(s.cs), es: first(s.es)})).concat(
       (T.dlg || []).flatMap(d => d.lines.filter(l => !l.pin).map(l => ({cs: l.cs, es: first(l.es)})))),
     // Z-190 repliky rozhovorů – pevné fráze 📌 (pin) jsou povolené, jejich slova se počítají jako vysvětlená
     sents: (T.sents || []).map(s => ({cs: v(s.cs), en: first(s.en), tip: (s.n && s.n.en) || ""})).concat(
       (T.dlg || []).flatMap(d => d.lines.map(l => ({cs: l.cs, en: l.pin ? "" : l.en, tip: l.pin ? l.en : ""})))),
     qa: (T.qa || []).map(q => { const Q = v(q.q) || {}; const a = v(q.a) || {}; const ae = v(a.en);
       return {cs: Q.cs, en: Q.en, ans: Array.isArray(ae) ? ae[0] : ae} })});
 });
 D.SHOPB.forEach((l, i) => bld.push({b: "shop", i: i+1, gate: D.SGATE[i] || 1, t: l.t.cs,
   words: (l.w || []).filter(x => x.t !== "s").map(x => x.en[0]),
   sents: (l.w || []).filter(x => x.t === "s").map(x => ({cs: x.cs, en: x.en[0], tip: (l.tip && l.tip.en) || ""})), qa: []}));
 if (D.ZA) [...D.ZA, ...(D.FA || [])].forEach(a => D.cardRows(a).forEach((r, i) => bld.push({b: "zoocard", i: i+1, gate: D.ECO && D.ECO.ZOO ? D.ECO.ZOO.ROW_CH[i] : [1,3,5,6,7,9,11][i], t: a.en1,
   words: [a.en1, a.en, ...(r.kw || [])], sents: [{cs: r.cs, en: r.en, tip: ""}], qa: []})));
 const chwords = {}; if (D.chWords) for (let ch = 1; ch <= D.CHS.length; ch++) chwords[ch] = D.chWords(ch).map(x => x.w[0]);
 const gram = {}; for (const [key, g] of Object.entries(window.GRAM || {})) gram[key] = [...new Set([...((g.en && g.en.hl) || []), ...((g.es && g.es.hl) || [])])];
 // Z-203 h chat s postavami: věty stupně 1 (nové fráze s překladem) a co se doplňuje / odpovídá ve stupních 2–4
 const chat = typeof CHATS === "undefined" ? [] : CHATS.map(cv => ({id: cv.id, need: (typeof CHAT_NEED !== "undefined" && CHAT_NEED[cv.id]) || 1,
   m: cv.m.map(m => m[1]), cs: cv.m.map(m => m[3]),
   asks: [2, 3].flatMap(st => Object.entries((cv.g || {})[st] || {}).map(([k, g]) => ({st, k: +k, en: g.en[0] + g.en[1][0] + g.en[2]})))
     .concat(Object.entries(cv.ask || {}).flatMap(([k, a]) => (a.en || []).slice(0, 1).map(t => ({st: 4, k: +k, en: t}))))}));
 return {chat, gram, main, bld, nch: D.CHS.length, starter: D.STARTER ? D.STARTER().flatMap(g => g.w.map(r => r[0])) : [], chw: D.CHW || {}, chwords};
}"""

IRR = {"men": "man", "women": "woman", "children": "child", "feet": "foot", "teeth": "tooth",
       "mice": "mouse", "people": "person", "has": "have", "does": "do", "is": "be", "are": "be",
       "am": "be", "was": "be", "were": "be"}
CONTR = [(r"\bcan't\b", "can not"), (r"\bwon't\b", "will not"), (r"n't\b", " not"), (r"'re\b", " are"), (r"'m\b", " am"), (r"'ll\b", " will"),
         (r"'ve\b", " have"), (r"'s\b", " is"), (r"'d\b", " would")]


def toks(s):
    s = (s or "").replace("’", "'")
    for a, b in CONTR:
        s = re.sub(a, b, s, flags=re.I)
    return [w for w in re.findall(r"[A-Za-z][A-Za-z-]*", s)]


def bases(w):
    w = w.lower()
    out = {w}
    if w in IRR:
        out.add(IRR[w])
    if w.endswith("ies"):
        out.add(w[:-3] + "y")
    if w.endswith("es"):
        out.add(w[:-2])
    if w.endswith("s"):
        out.add(w[:-1])
    if w.endswith("ing"):
        out.update({w[:-3], w[:-3] + "e"})
    if w.endswith("ed"):
        out.update({w[:-2], w[:-1]})
    return out


def add(known, text):
    for t in toks(text):
        known.update(bases(t))


def unknown(known, text):
    bad = []
    for t in toks(text):
        if t[0].isupper() and t not in ("I",) and text.strip().find(t) > 0:
            continue  # jméno uprostřed věty
        if not (bases(t) & known):
            bad.append(t)
    return bad


# ── množné číslo (Z-45): učí se v kap. 3 L3; zvláštní tvary tamtéž ──
PL_CH, PL_LI = 2, 1  # Z-158 kap. 2 L1 „Jeden a víc“ (pravidelné -s u známých slov smí už kap. 1 L4 „Být – my, vy, oni“)
EN_IRR = {"man": "men", "woman": "women", "child": "children", "foot": "feet", "tooth": "teeth", "mouse": "mice", "person": "people", "goose": "geese"}
EN_SAME = {"fish", "sheep", "deer"}
EN_VES = {"leaf", "wolf", "knife", "shelf", "half", "wife", "life", "calf", "loaf", "scarf", "thief", "elf"}
EN_OES = {"potato", "tomato", "hero", "mango"}
NUMW = {"two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "many", "some", "lots", "twenty"}
STOP = {"i", "it", "is", "this", "that", "he", "she", "we", "you", "they", "here", "there", "not", "and", "who", "what", "where", "when", "how", "why", "yes", "no", "has", "was", "his", "its", "us", "bus", "yours", "this"}
PLURALIA = {"glasses", "trousers", "jeans", "shorts", "clothes", "pants", "scissors", "sunglasses"}


def en_plural(n):
    if n in EN_IRR: return EN_IRR[n], "nepravidelné"
    if n in EN_SAME: return n, "stejný tvar"
    if n in EN_VES: return re.sub(r"fe?$", "ves", n), "-ves"
    if re.search(r"(s|x|z|ch|sh)$", n) or n in EN_OES: return n + "es", "-es"
    if re.search(r"[^aeiou]y$", n): return n[:-1] + "ies", "-ies"
    return n + "s", "pravidelné"


def en_nouns(D):
    out = set()
    strip = lambda s: re.sub(r"^(the|a|an) ", "", s.strip().lower())
    for x in D["bld"]:
        for tk in x.get("tk", []):
            for w in [tk.get("k") or ""] + str(tk.get("en") or "").split("|"):
                w = strip(w)
                if w and " " not in w and w not in PLURALIA and w not in STOP and len(w) > 2 and not w.endswith("s"):
                    out.add(w)
    for l in D["main"]:
        for it in l["items"]:
            if it.get("t") != "s":
                w = strip(it["en"] or "")
                if w and " " not in w and w not in PLURALIA and w not in STOP and len(w) > 2 and not re.search(r"(s|ing|ed)$", w):
                    out.add(w)
    return out


def en_plural_hits(text, plmap):
    """vrátí [(slovo, jednotné, druh)] pro podstatná jména v množném čísle"""
    tk = [w.lower() for w in toks(text)]
    hits = []
    for i, w in enumerate(tk):
        prev = tk[max(0, i - 2):i]
        if w in plmap and w not in PLURALIA:
            sg, kind = plmap[w]
            if kind == "stejný tvar":
                if not (set(prev) & NUMW or ("are" in tk[:i] and i == len(tk) - 1)):
                    continue
            elif prev[-1:] in (["it"], ["he"], ["she"]):
                continue  # sloveso (it flies)
            hits.append((w, sg, kind))
    return hits


ES_ART = r"^(el|la|los|las|un|una|unos|unas) "


def es_plural(n):
    if n.endswith("z"): return n[:-1] + "ces", "z → ces"
    if re.search(r"[aeiouáéó]$", n): return n + "s", "pravidelné"
    return n + "es", "-es"


def plural_issues(D):
    issues = []
    nouns = en_nouns(D)
    plmap = {}
    for n in nouns:
        p, kind = en_plural(n)
        if p != n or kind == "stejný tvar":
            plmap.setdefault(p, (n, kind))
    esn = set()
    for x in D["bld"]:
        for tk in x.get("tk", []):
            for w in str(tk.get("es") or "").split("|"):
                w = w.strip().lower()
                if re.match(ES_ART, w) and not re.match(r"^(los|las|unos|unas) ", w):
                    w = re.sub(ES_ART, "", w)
                    if " " not in w: esn.add(w)
    esmap = {es_plural(n)[0]: (n, es_plural(n)[1]) for n in esn}
    esmap = {k: v for k, v in esmap.items() if k not in esn}
    # Z-123 barvy (naranja, rosa…) jsou ve větách přídavná jména, ne množné číslo podstatného jména
    for k in ("naranjas", "rosas", "marrones", "verdes", "azules", "rojos", "rojas", "negros", "negras", "blancos", "blancas"):
        esmap.pop(k, None)
    before = lambda ch, li=99: ch < PL_CH or (ch == PL_CH and li < PL_LI)
    # hlavní budova před kap. 3 L3
    for l in D["main"]:
        if not before(l["ch"], l["li"]): continue
        for it in l["items"]:
            for w, sg, kind in en_plural_hits(it["en"] or "", plmap):
                if kind == "pravidelné" and l["ch"] == 1 and l["li"] == 4: continue
                issues.append(("množné", f"kap. {l['ch']} · L{l['li']} {l['t']}", it["en"], it["cs"], [f"{w} ({kind}) – množné číslo se učí v kap. 2 L1"]))
    for x in D["bld"]:
        where = f"{x['b']} L{x['i']} {x['t']} (po kap. {x['gate']})"
        tks = x.get("tk", [])
        own = set()
        for tk in tks:
            for w in [tk.get("k") or ""] + str(tk.get("en") or "").split("|"):
                own.add(re.sub(r"^(the|a|an) ", "", w.strip().lower()))
                own.update(w.strip().lower().split())
        texts = [(s["en"], s["cs"]) for s in x["sents"]] + [(str(tk.get("en") or "").split("|")[0], "") for tk in tks]
        for en, cs in texts:
            for w, sg, kind in en_plural_hits(en or "", plmap):
                if x["gate"] < PL_CH:
                    issues.append(("množné", where, en, cs, [f"{w} ({kind}) – budova s branou < 2"]))
                elif tks and x["b"] != "zoocard" and w not in x.get("pl", []):
                    issues.append(("množné", where, en, cs, [f"{w} ({kind}) – level neukazuje obě podoby"]))
        for s in x.get("sents_es", []):
            for w in re.findall(r"[a-záéíóúñü]+", (s["es"] or "").lower()):
                if w in esmap and x["gate"] < PL_CH:
                    issues.append(("množné es", where, s["es"], s["cs"], [f"{w} ({esmap[w][1]}) – budova s branou < 2"]))
                elif w in esmap and tks and x["b"] != "zoocard" and w not in x.get("pl_es", []):
                    issues.append(("množné es", where, s["es"], s["cs"], [f"{w} ({esmap[w][1]}) – level neukazuje obě podoby"]))
    # španělsky i v hlavní budově před kap. 3 L2
    for l in D["main"]:
        if not before(l["ch"], l["li"]): continue
        for it in l["items"]:
            for w in re.findall(r"[a-záéíóúñü]+", (it.get("es") or "").lower()):
                if w in esmap:
                    issues.append(("množné es", f"kap. {l['ch']} · L{l['li']} {l['t']}", it.get("es"), it["cs"], [f"{w} ({esmap[w][1]}) – množné číslo se učí v kap. 2"]))
    return issues


# ── Z-63 přídavné jméno před podstatným jménem až po kap. 7 ──
ADJ_CH = 7  # Z-158 Popis je kap. 7
ADJ = {"red", "blue", "green", "yellow", "orange", "brown", "black", "white", "pink", "purple", "grey", "gray",
       "big", "small", "little", "long", "short", "tall", "new", "old", "young", "nice", "beautiful", "pretty", "happy", "sad",
       "hot", "cold", "fast", "slow", "good", "bad", "funny", "cute", "dirty", "clean", "heavy", "light", "strong"}


def adj_issues(D):
    issues = []
    nouns = en_nouns(D)
    plmap = {}
    for n in nouns:
        plmap.setdefault(en_plural(n)[0], n)
    isnoun = lambda w: w in nouns or w in plmap or w in PLURALIA
    def hits(text):
        tk = [w.lower() for w in toks(text or "")]
        return [f"{a} {b}" for a, b in zip(tk, tk[1:]) if a in ADJ and isnoun(b) and b not in ADJ]
    for l in D["main"]:
        if l["ch"] >= ADJ_CH: continue
        for it in l["items"]:
            for h in hits(it["en"]):
                issues.append(("přídavné", f"kap. {l['ch']} · L{l['li']} {l['t']}", it["en"], it["cs"], [f"„{h}“ – přídavné jméno před podstatným jménem až po kap. 7"]))
    for x in D["bld"]:
        if x["gate"] >= ADJ_CH or x["b"] == "zoocard": continue
        for s in x["sents"]:
            for h in hits(s["en"]):
                issues.append(("přídavné", f"{x['b']} L{x['i']} {x['t']} (po kap. {x['gate']})", s["en"], s["cs"], [f"„{h}“ – přídavné jméno před podstatným jménem až po kap. 7"]))
    return issues


# Z-113 citlivost: velikost nebo vzhled u částí těla člověka a hodnotící slova o lidech (fat, thin, ugly, old,
# tall, short…) jsou nález. U zvířat a věcí je to v pořádku; „long/short hair“ smí zůstat.
BODY_EN = r"\b(head|hands?|nose|mouth|lips?|face|legs?|foot|feet|arms?|eyes?|ears?|body|tummy|belly|fingers?|teeth|tooth|neck)\b"
BODY_ES = r"\b(cabeza|manos?|nariz|boca|labios?|cara|piernas?|pies?|brazos?|ojos?|orejas?|cuerpo|barriga|dedos?|dientes?|cuello)\b"
SIZE_EN = r"\b(big|small|little|fat|thin|ugly|huge|tiny|skinny|large)\b"
SIZE_ES = r"\b(grandes?|pequeñ[oa]s?|gord[oa]s?|delgad[oa]s?|fe[oa]s?|flac[oa]s?|enorme)\b"
PERS_EN = r"\b(i|you|he|she|we|they|man|men|woman|women|mum|mom|dad|boy|girl|grandma|grandpa|granny|brother|sister|teacher|friend|baby|people|person|child|children|kid)\b"
JUDGE_EN = r"\b(?:am|is|are|'m|'s|'re)\s+(?:very\s+|so\s+|not\s+)?(fat|thin|ugly|old|tall|short|skinny|big|small|little)\b"
PERS_ES = r"\b(yo|tú|él|ella|hombre|mujer|mamá|papá|niño|niña|abuel[oa]|herman[oa]|profesora?|amig[oa]|bebé|gente|persona)\b"
JUDGE_ES = r"\b(?:soy|eres|es|somos|son)\s+(?:muy\s+|no\s+)?(gord[oa]s?|delgad[oa]s?|fe[oa]s?|viej[oa]s?|alt[oa]s?|baj[oa]s?|flac[oa]s?)\b"
ANIMAL = r"\b(dog|cat|pet|puppy|kitten|elephant|mouse|lion|giraffe|fox|bear|cow|horse|pig|rabbit|bird|fish|animal|perro|gato|mascota|elefante|ratón|jirafa|animal|oso|vaca)\b"


def sensitive_issues(D):
    issues = []
    rx = lambda p, s: re.search(p, (s or "").lower())

    def chk(where, en, es, cs, human):
        bad = []
        for txt, B, Z, P, J in ((en, BODY_EN, SIZE_EN, PERS_EN, JUDGE_EN), (es, BODY_ES, SIZE_ES, PERS_ES, JUDGE_ES)):
            if not txt:
                continue
            if (human or not rx(ANIMAL, txt)) and rx(B, txt) and rx(Z, txt):
                bad.append(f"velikost/vzhled u části těla: „{txt}“")
            if rx(P, txt) and rx(J, txt) and not rx(ANIMAL, txt):
                bad.append(f"hodnocení člověka: „{txt}“")
        if bad:
            issues.append(("citlivé", where, en, cs, bad))

    for l in D["main"]:
        for it in l["items"]:
            chk(f"kap. {l['ch']} · L{l['li']} {l['t']}", it["en"], it.get("es"), it["cs"], False)
    for x in D["bld"]:
        if x["b"] in ("pet", "zoo", "zoocard", "farm"):
            continue
        human = x["b"] == "body"
        where = f"{x['b']} L{x['i']} {x['t']}"
        es = x.get("sents_es") or []
        for k, s in enumerate(x["sents"]):
            chk(where, s["en"], es[k]["es"] if k < len(es) else "", s["cs"], human)
        if human:
            for w in x.get("tk") or []:
                if rx(SIZE_EN, w.get("en") or "") or rx(SIZE_ES, w.get("es") or ""):
                    issues.append(("citlivé", where, w.get("en"), "štítek na obrázku člověka", [f"velikost na postavě: „{w.get('en')}“"]))
    return issues


def load_data():
    """Z-103 e / Z-105: obsah se čte v node přímo z content/ a js/ (bez prohlížeče); bez node přes prohlížeč."""
    import shutil, subprocess
    if shutil.which("node"):
        r = subprocess.run(["node", os.path.join(ROOT, "tests", "node", "eval.js")], input=JS, capture_output=True, text=True, check=True)
        return json.loads(r.stdout)
    
    async def browser():
        async with async_playwright() as p:
            b = await p.chromium.launch()
            pg = await b.new_page()
            await pg.goto("file://" + os.path.join(ROOT, "index.html"))
            await pg.wait_for_timeout(500)
            D = await pg.evaluate(JS)
            await b.close()
            return D
    return asyncio.run(browser())


def main():
    os.makedirs(OUT, exist_ok=True)
    D = load_data()

    main_by_ch = {}
    for l in D["main"]:
        main_by_ch.setdefault(l["ch"], []).append(l)
    known_main = {}   # slova hlavní budovy po kapitolu N (včetně)
    k = set()
    for ch in range(1, D["nch"] + 1):
        for l in main_by_ch.get(ch, []):
            for it in l["items"]:
                add(k, it["en"])
                if l["type"] != "s":
                    add(k, it.get("all", ""))  # slovíčko se učí se všemi variantami (to = it / this / that)
        known_main[ch] = set(k)
    # Z-161 zlomková brána (1.25 = kap. 1 hotová + 1 level kap. 2): slova jen z levelů hotových do té chvíle
    def main_at(g):
        c0 = int(g)
        k2 = set(known_main.get(min(c0, D["nch"]), set()))
        if g > c0 and c0 < D["nch"]:
            for r in D.get("chw", {}).get(str(c0 + 1), []):  # Slova kapitoly jsou před jejím 1. levelem
                add(k2, r[0])
            ls = main_by_ch.get(c0 + 1, [])
            for l in ls[: round((g - c0) * len(ls))]:
                for it in l["items"]:
                    add(k2, it["en"])
                    if l["type"] != "s":
                        add(k2, it.get("all", ""))
        return k2
    bgate = {}
    for x in D["bld"]:
        bgate.setdefault(__import__("math").ceil(x["gate"]), []).append(x)  # Z-160 zlomky kap. 1 (0.75) patří k bráně 1
    known_b = {}  # slova budov s bránou <= N
    kb = set()
    for g in range(0, D["nch"] + 2):
        for x in bgate.get(g, []):
            for w in x["words"]:
                add(kb, w)
            for s in x["sents"]:
                add(kb, s["en"])
        known_b[g] = set(kb)

    issues = []
    # hlavní budova (Z-86): věty kapitoly smí používat jen slova ze startovního balíčku (Z-85),
    # ze „Slov kapitoly“ (slovní levely kapitoly + pomocná slova CHW) a z dřívějších kapitol a budov.
    # Slova jen z tipu nebo z jiné věty už nestačí.
    k = set()
    for w in D.get("starter", []):
        add(k, w)
    # Z-120 členy jsou ve větách hotová spojení (a dog, the cat) bez výkladu – počítají se jako známé
    ART = {"a", "an", "the"}
    k |= ART
    k0 = set(k)
    has_art = lambda t: any(x.lower() in ART for x in toks(t))
    is_sent = lambda t: len(toks(t)) >= 3 or bool(re.search(r"[.?!]\s*$", t.strip()))
    ch1 = main_by_ch.get(1, [])
    # Z-120 kartičky slov v kap. 1 bez členu
    for l in ch1:
        if l["type"] != "s":
            for it in l["items"]:
                if has_art(it["en"]):
                    issues.append(("členy", f"kap. 1 · L{l['li']} {l['t']}", it["en"], it["cs"], ["kartička se členem"]))
    # Z-120 v kap. 1–2 žádný úkol na výběr členu: žádný level „Členy“, karta gramatiky ani tip s pravidlem o členech
    for ch in (1,):  # Z-158 Členy jsou kap. 2 L2
        for l in main_by_ch.get(ch, []):
            if l["type"] == "p" or l.get("id") == "art":
                issues.append(("členy", f"kap. {ch} · L{l['li']} {l['t']}", l["t"], "", ["level Členy (výběr členu) až od kap. 2"]))
            g = (D.get("gram") or {}).get(f"{ch}_{l.get('id')}")
            if g and set(g) & {"a", "an", "the", "un", "una", "el", "la"}:
                issues.append(("členy", f"kap. {ch} · L{l['li']} {l['t']}", "karta gramatiky", "", ["procvičuje volbu členu"]))
            if re.search(r"\bčlen|\ba / an\b|\bun / una\b|\bel / la\b", (l.get("tip") or "") + " " + (l.get("tip_es") or "")):
                issues.append(("členy", f"kap. {ch} · L{l['li']} {l['t']}", "tip „Jak na to“", "", ["vysvětluje členy"]))
    for w in D.get("starter", []):
        if has_art(w) or is_sent(w):
            issues.append(("pořadí", "startovní slova", w, "", ["člen nebo věta"]))
    # Z-115 startovní slova = jen to, co potřebuje kapitola 1, plus pozdravy, rodina (Z-114) a malá skupina „Ve hře“;
    # žádné barvy (učí se na trhu) ani čísla (v domě)
    COLORS = {"red", "blue", "green", "yellow", "white", "black", "orange", "pink", "brown", "grey", "gray", "purple"}
    NUMS_W = {"one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"}
    EXTRA = {"hello", "bye", "yes", "no", "please", "thank you", "mum", "dad", "baby", "brother", "sister", "grandma", "grandpa", "coin", "star", "level", "chapter", "chest", "task"}
    ch1_words = set()
    for l in main_by_ch.get(1, []):
        for it in l["items"]:
            for x in toks(it["all"] or it["en"] or ""):
                ch1_words.add(x.lower())
                if x.lower().endswith("s"): ch1_words.add(x.lower()[:-1])  # Z-158 „They are cats.“ používá i cat
    for w in D.get("starter", []):
        wl = w.lower()
        if wl in COLORS or wl in NUMS_W:
            issues.append(("startovní", "startovní slova", w, "", ["barvy a čísla se učí až v budovách"]))
        elif wl not in EXTRA and wl not in ch1_words:
            issues.append(("startovní", "startovní slova", w, "", ["kapitola 1 ho nepotřebuje"]))
    for w in D.get("chwords", {}).get("1", []):
        if has_art(w):
            issues.append(("pořadí", "Slova kapitoly 1 (před členy)", w, "", ["člen"]))
    for chs, ws in D.get("chwords", {}).items():
        for w in ws:
            if is_sent(w):
                issues.append(("pořadí", f"Slova kapitoly {chs}", w, "", ["věta místo slova"]))
    for ch in range(1, D["nch"] + 1):
        for r in D.get("chw", {}).get(str(ch), []):
            add(k, r[0])
        for l in main_by_ch.get(ch, []):
            if l["type"] != "s":
                for it in l["items"]:
                    add(k, it["en"])
                    add(k, it.get("all", ""))
        # Z-93 pořadí uvnitř kapitoly: věta smí použít slova slovních levelů jen PŘED sebou (level po levelu)
        kk = set(k0)
        for r in D.get("chw", {}).get(str(ch), []):
            add(kk, r[0])
        for l in main_by_ch.get(ch, []):
            if l["type"] != "s":
                for it in l["items"]:
                    add(kk, it["en"])
                    add(kk, it.get("all", ""))
                continue
            allowed = kk | known_b.get(ch - 2, set())
            for it in l["items"]:
                bad = [t for t in unknown(allowed, it["en"])]
                if bad:
                    issues.append(("hlavní", f"kap. {ch} · L{l['li']} {l['t']}", it["en"], it["cs"], bad))
        k0 = set(k)
    # budovy
    for x in sorted(D["bld"], key=lambda x: (x["gate"], x["b"], x["i"])):
        g = x["gate"]
        gi = __import__("math").ceil(g)
        allowed = main_at(g) | known_b.get(gi - 1, set())
        own = set()
        for y in D["bld"]:  # štítky téže budovy z levelů otevřených nejpozději po stejné kapitole
            if y["b"] == x["b"] and y["gate"] <= g:
                for w in y["words"]:
                    add(own, w)
        al = allowed | own | ART
        where = f"{x['b']} L{x['i']} {x['t']} (po kap. {g})"
        for s in x["sents"]:
            add(al, s.get("tip", ""))  # slova vysvětlená v tipu (pevné fráze)
            bad = unknown(al, s["en"])
            if bad:
                issues.append(("budova", where, s["en"], s["cs"], bad))
            add(al, s["en"])
        for q in x["qa"]:
            for txt in (q["en"], q["ans"]):
                bad = unknown(al, txt)
                if bad:
                    issues.append(("kvíz", where, txt, q["cs"], bad))

    # Z-203 h chat: ve stupních 2–4 (požadovaná odpověď; další uznané varianty jsou navíc) nesmí být nic, co hráč neviděl (rozhovor ze stupně 1 + co už zná z kapitol a budov)
    for cv in D.get("chat", []):
        g = cv["need"]
        al = main_at(g) | known_b.get(__import__("math").ceil(g), set()) | ART
        for t in cv["m"]:
            add(al, t)
        for a_ in cv["asks"]:
            bad = unknown(al, a_["en"])
            if bad:
                issues.append(("chat", f"{cv['id']} stupeň {a_['st']}", a_["en"], cv["cs"][a_["k"]], bad))

    issues += plural_issues(D)
    issues += adj_issues(D)
    issues += sensitive_issues(D)
    lines = ["# Kontrola osnovy", "",
             "Věty, které používají slovo, jež hráč v tu chvíli ještě nepotkal (podle pořadí kapitol a bran budov).",
             "Některé nálezy můžou být v pořádku (pevné fráze, slovo vysvětlené v tipu). Posuď je.", "",
             f"Nalezeno: **{len(issues)}**", ""]
    for kind, where, en, cs, bad in issues:
        lab = "" if kind == "citlivé" else "neznámé: "
        lines.append(f"- [{kind}] {where}: „{en}“ ({cs}) → {lab}**{', '.join(sorted(set(bad)))}**")
    open(os.path.join(OUT, "curriculum.md"), "w").write("\n".join(lines) + "\n")
    print("\n".join(lines[:6]))
    print(f"→ {os.path.join(OUT, 'curriculum.md')}")
    return len(issues)


if __name__ == "__main__":
    sys.exit(1 if main() else 0)
