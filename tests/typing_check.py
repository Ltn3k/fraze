#!/usr/bin/env python3
"""Z-78: na telefonu musí jít psát i s otevřenou klávesnicí.

Telefon 390×844 i 360×740 s dotykem. V každém poli: klepnout do pole, zmenšit okno na 390×360 (užší než vysoké už není)
(tak se chová otevřená klávesnice s interactive-widget=resizes-content), napsat text,
ověřit, že pole pořád existuje, má fokus a obsahuje napsané. Pak okno vrátit.
Pole: jméno na začátku hry, psaní v levelu budovy, doplnění karty zvířete,
sklizeň na farmě a nákup zvířete v zoo.
Výstup: tests/out/typing.md, návratový kód 1 při chybě.
Spuštění: python3 tests/typing_check.py
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
URL = "file://" + os.path.join(ROOT, "index.html") + "?tod=day"


def state():
    now = int(time.time() * 1000)
    c = {"v2": 1, "v3": 1, "v4": 1, "v5": 1, "v6": 1, "v7": 1, "v12": 1, "morn": (__import__("datetime").datetime.now() - __import__("datetime").timedelta(hours=4)).strftime("%Y-%m-%d"), "ch": 6, "lv": 40, "part": "w", "coins": 5000, "st": {},
         "pet": {"kind": "dog", "name": "Rex", "fed": 9e15}, "b": {"shop": True}, "cv": 3, "tour": 1, "tips": {k: 1 for k in ("main", "guide", "hint", "games", "coin", "hudcoin", "chest", "srs", "house")},
         "slots": {"zoo": 1, "market": 5, "farm": 2, "shop": 3}, "goods": {}, "avatar": 1, "orders": [],
         "quiz": {"zoo": True, "zoo2": True, "farm": True, "farm2": True},
         "zoo2": {"own": {"fox": 1}, "cards": {"fox": [1]}, "seen": {"fox": 1, "bear": 1}, "t": now, "cv": 3},
         "farm2": {"fields": [{"crop": "potato", "t": now - 30 * 864e5}] + [{} for _ in range(7)], "anim": {}, "seen": {}, "wool": 0}}
    return {"lang": "en", "langs": {}, "guideSeen": 1, "helpSeen": {"en": 1}, "dev": False, "speakOn": False,
            "cityP": {"name": "Tester", "g": "m"}, "city2": {"en": c}, "srs": {"en": {}}}


NEXT = "()=>{const b=[...document.querySelectorAll('#cmodal button')].find(x=>/napiš|escríbe|write/i.test(x.textContent));b&&b.click()}"
CLICK = "s=>{const e=document.querySelector(s);if(!e)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true}"


VW = [390, 844]
VIS = "m=>!!m&&!m.hidden&&getComputedStyle(m).display!=='none'&&getComputedStyle(m).visibility!=='hidden'"


async def typing(pg, sel, name, res):
    el = await pg.query_selector(sel)
    if os.environ.get("TDBG"):
        await pg.screenshot(path=f"/tmp/t_{len(res)}.png")
    if not el:
        res.append((name, False, f"pole {sel} nenalezeno"))
        return
    try:
        await el.tap(timeout=3000)
    except Exception:
        await el.focus()
    await pg.wait_for_timeout(150)
    await pg.set_viewport_size({"width": VW[0], "height": 360})  # „klávesnice“
    await pg.wait_for_timeout(500)
    await pg.keyboard.type("Lucie", delay=40)
    await pg.wait_for_timeout(400)
    # Z-101 b: pole musí být navrchu (nic ho nezakrývá) a hodnota v něm opravdu je
    st = await pg.evaluate("""s=>{const e=document.querySelector(s);if(!e)return {ex:false};e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.left+Math.min(20,r.width/2),y=r.top+r.height/2,t=document.elementFromPoint(x,y);
      return {ex:true,focus:document.activeElement===e,val:e.value,top:!!t&&(t===e||e.contains(t)),cover:t&&t!==e?(t.id||t.className||t.tagName):''}}""", sel)
    await pg.set_viewport_size({"width": VW[0], "height": VW[1]})
    await pg.wait_for_timeout(300)
    ok = st["ex"] and st["focus"] and st["val"].endswith("Lucie") and st["top"]
    res.append((f"{name} [{VW[0]}×{VW[1]}]", ok, f"pole {'je' if st['ex'] else 'zmizelo'}, fokus {'ano' if st.get('focus') else 'NE'}, navrchu {'ano' if st.get('top') else 'NE – zakrývá ' + str(st.get('cover'))}, hodnota „{st.get('val', '')}“"))


async def main():
    res, errs = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for size in ([390, 844], [360, 740]):
            VW[:] = size
            await one(b, res, errs)
        await b.close()
    bad = [r for r in res if not r[1]]
    os.makedirs(OUT, exist_ok=True)
    lines = [f"- {'✅' if ok else '❌'} {n}: {d}" for n, ok, d in res] + [f"- ❌ JS chyba: {e}" for e in errs]
    open(os.path.join(OUT, "typing.md"), "w").write("# Psaní s klávesnicí na telefonu (Z-78, Z-101)\n\n" + "\n".join(lines) + "\n")
    print("\n".join(lines))
    sys.exit(1 if bad or errs else 0)


async def one(b, res, errs):
    if True:
        ctx = await b.new_context(viewport={"width": VW[0], "height": VW[1]}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        # 1) jméno
        await pg.goto(URL)
        await pg.evaluate("()=>localStorage.clear()")
        await pg.reload()
        await pg.click("#hPlay")
        await pg.wait_for_timeout(800)
        for _ in range(6):  # případný výběr jazyka / průvodce a jiná úvodní okna
            open_ = await pg.evaluate("()=>(" + VIS + ")(document.getElementById('cmodal'))")
            if not open_ and await pg.query_selector("#avName"):
                break
            await pg.evaluate("()=>{const l=document.querySelector('[data-cpick=\"en\"]');if(l){l.click();return}const m=document.getElementById('cmodal');const b=m&&[...m.querySelectorAll('button')].pop();b&&b.click()}")
            await pg.wait_for_timeout(400)
        await typing(pg, "#avName", "jméno na začátku hry", res)
        # rozehraná hra
        await pg.evaluate('s=>localStorage.setItem("frazovy-trener-v1",s)', json.dumps(state()))
        await pg.reload()
        await pg.click("#hPlay")
        await pg.wait_for_timeout(800)
        # 2) psaní v levelu budovy (zoo L3, krok psaní)
        await pg.evaluate("()=>{const c=window.CityDebug.state();c.tsel={zoo:2};c.qs={zoo3:{step:3,ts:1}}}")
        await pg.evaluate("window.CityDebug.go('zoo')")
        await pg.wait_for_timeout(400)
        await pg.evaluate(CLICK, ".slab")
        await pg.wait_for_timeout(300)
        await typing(pg, "#learnfs textarea, #learnfs input", "psaní v levelu (zoo)", res)
        await pg.evaluate(CLICK, "[data-act=lfclose]")
        # 3) karta zvířete – doplnit větu
        enc = await pg.evaluate("window.CityDebug.ZA.find(a=>a.id==='fox').encl")
        await pg.evaluate(CLICK, f'[data-encl="{enc}"]')
        await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const x=[...document.querySelectorAll('#cmodal button')].find(x=>/Kart|📋/.test(x.textContent));x&&x.click()})()")
        await pg.wait_for_timeout(300)
        await pg.evaluate(CLICK, "#cmodal [data-fill]")
        await pg.wait_for_timeout(300)
        await typing(pg, "#cmodal textarea, #cmodal input", "doplnění karty zvířete", res)
        await pg.evaluate("()=>{const m=document.getElementById('cmodal');if(m)m.hidden=true}")
        # 4) nákup zvířete (prázdný výběh)
        await pg.evaluate("window.CityDebug.go('zoo')")
        await pg.wait_for_timeout(300)
        await pg.evaluate(CLICK, f'[data-encl="{enc}"]')
        await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const x=[...document.querySelectorAll('#cmodal button')].find(x=>/Buy|Comprar|Koupit/.test(x.textContent)&&!x.disabled);x&&x.click()})()")
        await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const x=document.querySelector('#cmodal [data-buy]')||[...document.querySelectorAll('#cmodal button')].find(x=>/🪙/.test(x.textContent)&&!x.disabled);x&&x.click()})()")
        await pg.wait_for_timeout(300)
        await pg.evaluate(NEXT)
        await pg.wait_for_timeout(300)
        await typing(pg, "#cmodal textarea, #cmodal input", "nákup zvířete", res)
        await pg.evaluate("()=>{const m=document.getElementById('cmodal');if(m)m.hidden=true}")
        # 5) sklizeň
        await pg.evaluate("window.CityDebug.go('farm')")
        await pg.wait_for_timeout(400)
        await pg.evaluate(CLICK, '[data-fld="0"]')
        await pg.wait_for_timeout(400)
        await pg.evaluate(NEXT)
        await pg.wait_for_timeout(300)
        await typing(pg, "#cmodal textarea, #cmodal input", "sklizeň na farmě", res)
        await ctx.close()


asyncio.run(main())
