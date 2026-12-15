#!/usr/bin/env python3
"""Z-103/Z-104: kontrola, že se hra po přestavbě kódu chová a vypadá stejně.

Nahraje pevné stavy, zastaví čas (Playwright clock) a nahradí Math.random
pevnou řadou, takže každé spuštění vykreslí přesně stejné obrazovky. Pro každou
scénu uloží screenshot (.png) a obsah stránky (.html, bez čísla verze).

Spuštění:
  python3 tests/visual_check.py --root . --out tests/out/visual          # nasnímat
  python3 tests/visual_check.py --compare tests/out/visual_base tests/out/visual   # porovnat
Porovnání vypíše scény, které se liší (pixely i HTML), návratový kód 1 při rozdílu.
"""
import argparse, asyncio, json, os, re, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T0 = 1764600000000  # pevný čas (1. 12. 2025 ~15:40 UTC)
DAY = 864e5

INIT = """(()=>{let s=42;Math.random=function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
try{window.AudioContext=undefined;window.webkitAudioContext=undefined}catch(e){}
HTMLMediaElement.prototype.play=function(){return Promise.resolve()};})()"""

FREEZE = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"


# herní den (Z-157: nový den ve 4:00 místního času) – testy nechtějí ranní okno ani okno nové budovy
GDAY = (__import__("datetime").datetime.now() - __import__("datetime").timedelta(hours=4)).strftime("%Y-%m-%d")


def city(ch=5, lv=24, **kw):
    now = T0
    c = {"v2": 1, "v3": 1, "v4": 1, "v5": 1, "v6": 1, "v7": 1, "v8": 1, "v9": 1, "v10": 1, "v11": 1, "v12": 1, "onb": 9, "ch": ch, "lv": lv, "part": "w", "coins": 500,
         "st": {}, "pet": {"kind": "dog", "name": "Rex", "t": now}, "b": {"shop": True},
         "slots": {"zoo": 1, "market": 5, "farm": 2, "shop": 3}, "goods": {}, "avatar": 1,
         "quiz": {"zoo": True, "zoo2": True, "market": True, "farm": True, "living": True, "body": True},
         "eco": {"t": now, "active": now, "bank": {"market": 12}, "stars": {}, "food": {"stock": 60, "cov": 1, "unit": "p"}, "tr": 1, "wbShown": 1},
         "zoo2": {"own": {"fox": 1}, "cards": {"fox": [1]}, "seen": {"fox": 1}, "t": now, "cv": 2}, "orders": [], "stSkip": 1,
         "morn": GDAY, "bOff": {k: GDAY for k in ("zoo", "market", "farm", "shop", "cafe")}}  # Z-157/Z-154 ranní okno a okno budovy dnes už viděné
    # Z-190 / Z-193: od kap. 8 stojí kavárna, od kap. 10 nádraží (jinak by vyskočila nabídka stavby)
    if ch >= 8:
        c["slots"]["cafe"] = 0
    if ch >= 10:
        c["slots"]["station"] = 7
        c["b"]["station"] = True
    c.update(kw)
    return c


def state(lang="en", c=None, **top):
    srs = {"fox": {"cs": "liška", "a": ["fox"], "b": 1, "d": T0 - 1000, "e": 0, "wk": 0, "s": 0, "n": 2},
           "bear": {"cs": "medvěd", "a": ["bear"], "b": 0, "d": T0, "e": 1, "wk": 1, "s": 0, "n": 3}}
    s = {"lang": lang, "langs": {}, "guideSeen": 1, "helpSeen": {lang: 1}, "langPicked": 1,
         "cityP": {"name": "Tester", "g": "m"}, "city2": {lang: c or city()}, "srs": {lang: srs}}
    s.update(top)
    return s


def act(a):
    return f"()=>{{const e=document.querySelector('[data-act={a}]');if(e)e.dispatchEvent(new MouseEvent('click',{{bubbles:true}}))}}"


def go(v):
    return f"()=>window.CityDebug.go('{v}')"


CLICK = "s=>{const e=document.querySelector(s);if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true}))}"
FIRSTBTN = "()=>{const e=document.querySelector('#cmodal:not([hidden]) .btn:not(.ghost), #cityBody .btn:not(.ghost)');if(e)e.click()}"

# scéna: (jméno, stav nebo None, [kroky]); krok = JS funkce (string) nebo ("click", selektor)
SC = [
    ("start_jazyk", None, []),
    ("trener", state(), ["()=>document.querySelector('#hTrainer')?.click()"]),
    ("trener_karty", state(), ["()=>document.querySelector('#hTrainer')?.click()", "()=>document.querySelector('#tlist button, #tlist .tcard')?.click()"]),
    ("slovnik", state(), ["()=>document.querySelector('#hDict')?.click()"]),
    ("start_jmeno", None, ["()=>{const b=document.querySelector('#hPlay');if(b)b.click()}", ("click", "[data-cpick=en]")]),
    ("mapa_ch1", state(c=city(ch=1, lv=1, pet=None, b={}, slots={}, quiz={}, zoo2={}, onb=1)), []),
    ("mapa_ch5", state(), []),
    ("mapa_ch10", state(c=city(ch=10, lv=60, coins=3000)), []),
    ("mapa_es", state("es", c=city()), []),
    ("panel_budov", state(), [act("shop")]),
    ("dum", state(), [go("house")]),
    ("ja", state(), [go("me")]),
    ("mazlicek", state(), [go("petv")]),
    ("zoo", state(), [go("zoo")]),
    ("farma", state(), [go("farm")]),
    ("trh", state(), [go("market")]),
    ("obchod", state(), [go("store")]),
    ("obchod_budovy", state(), [go("shopb")]),
    ("lekce", state(), [act("main")]),
    ("lekce_krok2", state(), [act("main"), FIRSTBTN]),
    ("lekce_es", state("es", c=city()), [act("main")]),
    ("nastaveni", state(), [act("settings")]),
    ("denni", state(), [act("daily")]),
    ("opakovani", state(), [act("srs")]),
    ("ekonomika", state(), [act("eco")]),
    ("pruvodce", state(), ["()=>document.querySelector('#cGuide')?.click()"]),
    ("startovni_slova", state(c=city(ch=1, lv=1, stSkip=0, pet=None, b={}, slots={}, onb=9)), [act("main")]),
    ("slova_kapitoly", state(c=city(ch=2, lv=7)), [go("chw")]),
    ("rozbity_stav", state(c={"ch": 2, "lv": 9, "part": "w", "coins": 100}), []),
    ("city2_pole", {**state(), "city2": []}, []),
]
# vypočtené styly všech prvků hry (i skrytých oken): změna pořadí nebo rozdělení CSS se tu projeví
STYLES = """(all)=>{const out=[];const root=all?[document.body]:[document.querySelector('#city'),document.querySelector('#cmodal')].filter(Boolean);
 const path=e=>{let p=[];while(e&&e.nodeType===1&&e!==document.body){let i=0,s=e;while((s=s.previousElementSibling))i++;p.unshift(e.tagName.toLowerCase()+i);e=e.parentElement}return p.join('>')};
 for(const r of root)for(const e of [r,...r.querySelectorAll('*')]){if(/^(SCRIPT|STYLE|LINK)$/.test(e.tagName))continue;const cs=getComputedStyle(e);const a=[];for(let i=0;i<cs.length;i++){const k=cs[i];if(k==='--vvh')continue;a.push(k+':'+cs.getPropertyValue(k))}
  for(const ps of ['::before','::after']){const c2=getComputedStyle(e,ps);if(c2.content&&c2.content!=='none'){for(let i=0;i<c2.length;i++){const k=c2[i];a.push(ps+k+':'+c2.getPropertyValue(k))}}}
  const s=a.sort().join(';');
  out.push(path(e)+' '+s.replace(/\\?v=\\d+/g,''))}
 return out.join('\\n')}"""
DEVICES = {"390": {"width": 390, "height": 844}, "360": {"width": 360, "height": 740}}


async def snap_all(root, out, only=None):
    from playwright.async_api import async_playwright
    url = "file://" + os.path.join(os.path.abspath(root), "index.html") + "?tod=day"
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        os.remove(os.path.join(out, f))
    errs_all = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for dev, vp in DEVICES.items():
            for name, st, steps in SC:
                if only and name not in only:
                    continue
                if dev == "360" and name not in ("mapa_ch1", "mapa_ch5", "panel_budov", "lekce", "lekce_krok2", "zoo", "dum", "startovni_slova"):
                    continue
                tag = f"{dev}_{name}"
                ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True, device_scale_factor=1)
                await ctx.clock.install(time=T0 / 1000)
                await ctx.add_init_script(INIT)
                pg = await ctx.new_page()
                errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(url)
                await pg.clock.run_for(200)
                await pg.evaluate("s=>{localStorage.clear();if(s)localStorage.setItem('frazovy-trener-v1',s)}", json.dumps(st) if st else "")
                await pg.reload()
                await pg.clock.run_for(300)
                if st and not name.startswith(("trener", "slovnik")):
                    await pg.evaluate("()=>{const b=document.querySelector('#hPlay');if(b)b.click()}")
                    await pg.clock.run_for(1200)
                for s in steps:
                    if isinstance(s, tuple):
                        await pg.evaluate(CLICK, s[1])
                    else:
                        await pg.evaluate(s)
                    await pg.clock.run_for(900)
                await pg.clock.run_for(2500)
                await pg.evaluate("()=>document.getAnimations().forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}});document.querySelectorAll('svg').forEach(s=>{try{s.pauseAnimations();s.setCurrentTime(0)}catch(e){}})")
                await pg.add_style_tag(content=FREEZE)
                await pg.evaluate("()=>document.fonts.ready")
                await pg.evaluate("""()=>Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))""")
                await pg.screenshot(path=os.path.join(out, tag + ".png"), full_page=True)
                html = await pg.evaluate("""()=>{const m=document.querySelector('#cmodal');return document.querySelector('#city')?.outerHTML+'\\n<!--modal-->\\n'+(m&&!m.hidden?m.outerHTML:'')+'\\n<!--body-->\\n'+document.body.className+' '+(document.body.dataset.screen||'')}""")
                sty = await pg.evaluate(STYLES, name.startswith(("start", "trener", "slovnik")))
                sty = sty.replace("file://" + os.path.abspath(root) + "/", "ROOT/")
                with open(os.path.join(out, tag + ".css.txt"), "w") as f:
                    f.write(sty)
                html = re.sub(r"\?v=\d+", "", html)
                html = re.sub(r">\s+<", "><", html)
                with open(os.path.join(out, tag + ".html"), "w") as f:
                    f.write(html)
                if errs:
                    errs_all[tag] = errs
                await ctx.close()
        await b.close()
    with open(os.path.join(out, "errors.json"), "w") as f:
        json.dump(errs_all, f, ensure_ascii=False, indent=1)
    print(f"Nasnímáno do {out}; chyby stránky: {sum(len(v) for v in errs_all.values())}")


def compare(a, b):
    from PIL import Image, ImageChops
    names = sorted({f[:-4] for f in os.listdir(a) if f.endswith(".png") and ".diff" not in f} | {f[:-4] for f in os.listdir(b) if f.endswith(".png") and ".diff" not in f})
    bad = []
    for n in names:
        pa, pb = os.path.join(a, n + ".png"), os.path.join(b, n + ".png")
        if not (os.path.exists(pa) and os.path.exists(pb)):
            bad.append(f"{n}: chybí v jedné sadě")
            continue
        ia, ib = Image.open(pa).convert("RGB"), Image.open(pb).convert("RGB")
        msg = []
        if ia.size != ib.size:
            msg.append(f"rozměr {ia.size} → {ib.size}")
        else:
            d = ImageChops.difference(ia, ib)
            bbox = d.getbbox()
            if bbox:
                px = sum(1 for v in d.convert("L").get_flattened_data() if v > 8)
                if px:
                    msg.append(f"{px} px jinak v oblasti {bbox}")
                    d.point(lambda v: 255 if v > 8 else 0).save(os.path.join(b, n + ".diff.png"))
        ca, cb = os.path.join(a, n + ".css.txt"), os.path.join(b, n + ".css.txt")
        if os.path.exists(ca) and os.path.exists(cb):
            la, lb = open(ca).read().split("\n"), open(cb).read().split("\n")
            dif = [(x, y) for x, y in zip(la, lb) if x != y]
            if len(la) != len(lb) or dif:
                ex = ""
                if dif:
                    x, y = dif[0]
                    px, py = dict(kv.split(":", 1) for kv in x.split(" ", 1)[1].split(";") if ":" in kv), dict(kv.split(":", 1) for kv in y.split(" ", 1)[1].split(";") if ":" in kv)
                    ex = x.split(" ", 1)[0] + " " + ", ".join(f"{k}: {px.get(k)} → {py.get(k)}" for k in sorted(set(px) | set(py)) if px.get(k) != py.get(k))[:300]
                msg.append(f"styly: {len(dif)} prvků jinak ({len(la)}/{len(lb)}) {ex}")
        ha, hb = open(os.path.join(a, n + ".html")).read(), open(os.path.join(b, n + ".html")).read()
        if ha != hb:
            i = next((k for k in range(min(len(ha), len(hb))) if ha[k] != hb[k]), min(len(ha), len(hb)))
            msg.append(f"HTML se liší od znaku {i}: …{ha[max(0,i-60):i+60]!r} ≠ …{hb[max(0,i-60):i+60]!r}")
        if msg:
            bad.append(f"{n}: " + "; ".join(msg))
    ea = json.load(open(os.path.join(a, "errors.json"))) if os.path.exists(os.path.join(a, "errors.json")) else {}
    eb = json.load(open(os.path.join(b, "errors.json"))) if os.path.exists(os.path.join(b, "errors.json")) else {}
    if ea != eb:
        bad.append(f"chyby stránky se liší: {ea} → {eb}")
    print(f"Porovnáno {len(names)} scén: " + ("✅ beze změny" if not bad else f"❌ {len(bad)} rozdílů"))
    for x in bad:
        print(" -", x[:600])
    return 1 if bad else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=ROOT)
    ap.add_argument("--out", default=os.path.join(ROOT, "tests", "out", "visual"))
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--compare", nargs=2)
    a = ap.parse_args()
    if a.compare:
        sys.exit(compare(*a.compare))
    asyncio.run(snap_all(a.root, a.out, a.only))
