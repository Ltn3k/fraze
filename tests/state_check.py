#!/usr/bin/env python3
"""Z-97: hra nesmí spadnout na prázdnou plochu kvůli poškozenému uloženému stavu.

Nahraje několik starých, neúplných nebo ručně pokažených stavů, vstoupí do hry
a ověří, že se ukáže mapa (nebo aspoň okno „Něco se pokazilo“), ne prázdná plocha.
Výstup: tests/out/state.md, návratový kód 1 při chybě.
Spuštění: python3 tests/state_check.py
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
URL = "file://" + os.path.join(ROOT, "index.html") + "?tod=day"


def base(**c):
    city = {"ch": 2, "lv": 9, "part": "w", "coins": 100}
    city.update(c)
    return {"lang": "en", "langs": {}, "guideSeen": 1, "helpSeen": {"en": 1}, "langPicked": 1,
            "cityP": {"name": "Tester", "g": "m"}, "city2": {"en": city}, "srs": {"en": {}}}


CASES = {
    "bez slots a b (chyba „reading 'shop'“)": base(),
    "prázdný stav města": {**base(), "city2": {"en": {}}},
    "slots a b jako null": base(slots=None, b=None, st=None),
    "rozbitá ekonomika": base(eco={"bank": "x", "stars": None, "food": 5}),
    "mazlíček jako text, zakázky jako objekt": base(pet="dog", orders={"a": 1}),
    "lv a ch jako text": base(lv="abc", ch=None, coins="lots"),
    "chybí cityP": {**base(), "cityP": None},
    "city2 jako pole": {**base(), "city2": []},
}


async def main():
    res = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, st in CASES.items():
            ctx = await b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
            pg = await ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(URL)
            await pg.evaluate('s=>localStorage.setItem("frazovy-trener-v1",s)', json.dumps(st))
            await pg.reload()
            await pg.wait_for_timeout(300)
            try:
                await pg.click("#hPlay", timeout=3000)
            except Exception:
                pass
            await pg.wait_for_timeout(900)
            r = await pg.evaluate("""()=>{const cb=document.getElementById('cityBody');const t=cb?cb.innerText.trim():'';return {map:!!document.querySelector('#cityBody .mapwrap, #cityBody .setup, #cityBody .lpick'),crash:!!document.querySelector('#cityBody .crash'),txt:t.length}}""")
            ok = (r["map"] or r["crash"]) and r["txt"] > 0
            res.append((name, ok, ("mapa" if r["map"] else "okno „Něco se pokazilo“" if r["crash"] else "PRÁZDNÁ PLOCHA") + (f" · zachycené chyby: {len(errs)}" if errs else "")))
            await ctx.close()
        await b.close()
    lines = [f"- {'✅' if ok else '❌'} {n}: {d}" for n, ok, d in res]
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, "state.md"), "w").write("# Poškozené uložené stavy (Z-97)\n\n" + "\n".join(lines) + "\n")
    print("\n".join(lines))
    sys.exit(0 if all(r[1] for r in res) else 1)


asyncio.run(main())
