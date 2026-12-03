#!/usr/bin/env python3
"""Z-106 / Z-107 / Z-111: obrazovka se neposouvá a důležité věci jdou klepnout prstem.

Na Pixel 5 a 360×740:
- stránka se neposouvá (document.scrollingElement.scrollHeight == innerHeight) na mapě, ve farmě, zoo, domě,
  trhu, postavě a u mazlíčka; mapa a scény budov se nesmí posouvat ani uvnitř,
- ukazatel seznámení („Klepni sem“, „Tohle jsi ty!“) jde klepnout a otevře budovu / postavu,
- mince u budovy jdou vybrat klepnutím i během seznámení,
- zamčená budova vpravo dole po klepnutí ukáže bublinu „… – otevře se po kapitole N“.
Výstup tests/out/screen.md, návratový kód 1 při chybě.
"""
import asyncio, json, os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import visual_check as V
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
NOW = int(time.time() * 1000)


def st(lang="en", **kw):
    s = V.state(lang, c=V.city(**kw))
    for c in s["city2"].values():
        c["eco"]["t"] = c["eco"]["active"] = NOW
        c["tips"] = {"coin": 1, "chest": 1, "srs": 1}
    return s


NEW = dict(ch=1, lv=3, pet={"kind": "dog", "name": "Rex", "t": 0}, b={}, slots={}, quiz={}, zoo2=None, stSkip=1, pend={"main": 5})
VIEWS = ["map", "farm", "zoo", "house", "market", "me", "petv"]
INNER0 = {"map", "farm", "zoo", "market"}  # tady se nesmí posouvat ani obsah


async def page(b, dev, s):
    if dev == "pixel5":
        d = dict(b._pw.devices["Pixel 5"])
        d.pop("default_browser_type", None)
        ctx = await b.new_context(**d)
    else:
        ctx = await b.new_context(viewport={"width": 360, "height": 740}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.goto("file://" + os.path.join(ROOT, "index.html"))
    await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('frazovy-trener-v1',s)}", json.dumps(s))
    await pg.reload()
    await pg.wait_for_timeout(300)
    await pg.evaluate("()=>document.querySelector('#hPlay').click()")
    await pg.wait_for_timeout(1300)
    return ctx, pg


async def center(pg, sel):
    return await pg.evaluate(
        "s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}", sel
    )


async def main():
    res = []
    ok = lambda good, msg: res.append(("✅ " if good else "❌ ") + msg)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        b._pw = p
        for dev in ["pixel5", "small"]:
            # Z-107 bez posouvání
            ctx, pg = await page(b, dev, st())
            for v in VIEWS:
                await pg.evaluate("v=>window.CityDebug.go(v)", v)
                await pg.wait_for_timeout(900)
                r = await pg.evaluate(
                    "()=>{const se=document.scrollingElement,cb=document.querySelector('#cityBody');return [se.scrollHeight,innerHeight,cb.scrollHeight-cb.clientHeight]}"
                )
                good = r[0] == r[1] and (v not in INNER0 or r[2] <= 1)
                ok(good, f"[{dev}] {v}: stránka {r[0]} / okno {r[1]}" + (f", obsah přetéká o {r[2]} px" if r[2] > 1 else ""))
            # Z-111 zamčená budova vpravo dole
            await pg.evaluate("()=>{C().slots={};C().ch=1;save();CityDebug.go('map')}")
            await pg.wait_for_timeout(800)
            c = await center(pg, "#cityBody .bic.lock")
            if not c:
                ok(False, f"[{dev}] ikonka zamčené budovy chybí")
            else:
                await pg.touchscreen.tap(c[0], c[1])
                await pg.wait_for_timeout(400)
                t = await pg.evaluate("()=>document.querySelector('.tip1')?.textContent||''")
                ok("otevře se po kapitole" in t, f"[{dev}] zamčená budova po klepnutí: „{t.strip()}“")
            await ctx.close()
            # Z-106 ukazatel seznámení a mince
            for o, act, want in [(1, "main", ("lesson", "starter", "chw", "learn")), (2, "me", ("me",))]:
                ctx, pg = await page(b, dev, st(**{**NEW, "lv": 3 if o == 1 else 5, "onb": o}))
                c = await center(pg, "#cityBody .micoin")
                if c:
                    before = await pg.evaluate("()=>C().coins")
                    await pg.touchscreen.tap(c[0], c[1])
                    await pg.wait_for_timeout(900)
                    after = await pg.evaluate("()=>C().coins")
                    ok(after > before, f"[{dev}] seznámení {o}: mince u budovy klepnutím {before} → {after}")
                c = await center(pg, ".onbtip")
                if not c:
                    ok(False, f"[{dev}] seznámení {o}: ukazatel chybí")
                else:
                    ok(c[2] >= 48 and c[3] >= 48, f"[{dev}] seznámení {o}: ukazatel {round(c[2])}×{round(c[3])} px")
                    await pg.touchscreen.tap(c[0], c[1])
                    await pg.wait_for_timeout(1200)
                    v = await pg.evaluate("()=>CityDebug.view()")
                    ok(v in want, f"[{dev}] seznámení {o}: klepnutí na ukazatel otevře {v}")
                    await pg.evaluate("()=>CityDebug.go('map')")
                    await pg.wait_for_timeout(700)
                    gone = await pg.evaluate("()=>!document.querySelector('.onbtip')")
                    ok(gone, f"[{dev}] seznámení {o}: po vstupu ukazatel zmizel")
                await ctx.close()
        await b.close()
    os.makedirs(OUT, exist_ok=True)
    bad = [x for x in res if x.startswith("❌")]
    with open(os.path.join(OUT, "screen.md"), "w") as f:
        f.write("# Obrazovka bez posouvání a klepání (Z-106, Z-107, Z-111)\n\n" + "\n".join("- " + x for x in res) + f"\n\nChyb: **{len(bad)}**\n")
    print("\n".join(res))
    print(f"Chyb: {len(bad)} → {os.path.join(OUT, 'screen.md')}")
    return len(bad)


if __name__ == "__main__":
    sys.exit(1 if asyncio.run(main()) else 0)
