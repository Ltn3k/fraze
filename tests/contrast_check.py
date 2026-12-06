#!/usr/bin/env python3
"""Z-128 čitelnost textu: projde obrazovky (stejné scény jako visual_check, telefon 393 px i desktop 1280,
en i es) a selže, když má text kontrast pod 4.5:1 vůči skutečnému pozadí, nebo zadání (.qtext, .gq2, .zq, .qq)
méně než 20 px. Také tmavý režim. Výsledek: tests/out/contrast.md. Kontrolu (tests/contrast.js) volá i playthrough.py.
  python3 tests/contrast_check.py
"""
import asyncio, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import visual_check as V  # noqa: E402

AUDIT = open(os.path.join(HERE, "contrast.js")).read()
DEV = {"phone": dict(viewport={"width": 393, "height": 851}, has_touch=True, is_mobile=True), "desktop": dict(viewport={"width": 1280, "height": 800})}
# lekce a hry, kde je zadání k přeložení (Z-128): gramatika (dlaždice, tvar), zoo karta, test
EXTRA = [
    ("gram_tvar", V.state(c=V.city(ch=1, lv=3)), ["()=>gramOpen(LV[2])", "()=>document.querySelector('#gnx')?.click()"]),
    ("gram_dlazdice", V.state(c=V.city(ch=1, lv=3)), ["()=>gramOpen(LV[2])", "()=>document.querySelector('#gnx')?.click()", "()=>document.querySelector('#gnx')?.click()"]),
    ("test_kapitoly", V.state(c=V.city(ch=1, lv=5)), ["()=>startTest(true)"]),
    # Z-157 ranní okno, Z-159 konec dne, Z-154 nová budova, Z-155 zamčený level
    ("ranni_okno", V.state(c=V.city(ch=3, lv=13, morn="x")), ["()=>{C().pet.fed='x';closeModal();morningWin()}"]),
    ("konec_dne", V.state(c=V.city(ch=3, lv=13)), ["()=>{const d=dayS();d.lock=1;d.fg=1;closeModal();dayEndCard()}"]),
    ("nova_budova", V.state(c=V.city(ch=6, lv=21, slots={"zoo": 1, "market": 5}, bOff={})), ["()=>{closeModal();view='map';render();buildOffer()}"]),
    ("zamceny_level", V.state(c=V.city(ch=5, lv=21, quiz={"pet": True})), ["()=>{const d=dayS();d.nl=DAY_NEW;d.nm=DAY_MAIN;d.nb=DAY_BLD;save();CityDebug.go('petv')}"]),
    # Z-152 velký výklad: pravidlo, shrnutí, vyzkoušej si
    ("vyklad_pravidlo", V.state(c=V.city(ch=3, lv=10)), ["()=>explainOpen('plural')", "()=>document.querySelector('#xnext')?.click()"]),
    ("vyklad_shrnuti", V.state(c=V.city(ch=3, lv=10)), ["()=>explainOpen('plural')"] + ["()=>document.querySelector('#xnext')?.click()"] * 5),
    ("vyklad_vyzkousej", V.state(c=V.city(ch=3, lv=10)), ["()=>explainOpen('plural')"] + ["()=>document.querySelector('#xnext')?.click()"] * 6),
]


async def main():
    from playwright.async_api import async_playwright
    url = "file://" + os.path.join(os.path.dirname(HERE), "index.html") + "?tod=day"
    bad, n = [], 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for dev, opt in DEV.items():
            for scheme in ("light", "dark"):
                for name, st, steps in V.SC + EXTRA:
                    if name.startswith(("rozbity", "city2")):
                        continue
                    if scheme == "dark" and dev == "desktop":
                        continue
                    ctx = await b.new_context(color_scheme=scheme, **opt)
                    await ctx.add_init_script(V.INIT)
                    pg = await ctx.new_page()
                    await pg.goto(url)
                    # 6. 12.: vzhled je napevno (A.S.theme), systémový režim už nerozhoduje – tmavý se zapne v uloženém stavu
                    sj = json.dumps(st) if st else ""
                    if scheme == "dark":
                        o = json.loads(sj) if sj else {"lang": "en", "langs": {}}
                        o["theme"] = "dark"
                        sj = json.dumps(o)
                    await pg.evaluate("s=>{localStorage.clear();if(s)localStorage.setItem('frazovy-trener-v1',s)}", sj)
                    await pg.reload()
                    await pg.wait_for_timeout(300)
                    if st and not name.startswith(("trener", "slovnik")):
                        await pg.evaluate("()=>{const b=document.querySelector('#hPlay');if(b)b.click()}")
                        await pg.wait_for_timeout(900)
                    for s in steps:
                        if isinstance(s, tuple):
                            await pg.evaluate(V.CLICK, s[1])
                        else:
                            await pg.evaluate(s)
                        await pg.wait_for_timeout(700)
                    await pg.wait_for_timeout(1200)
                    res = await pg.evaluate(AUDIT)
                    n += 1
                    for r in res:
                        bad.append(f"{dev}/{scheme} {name}: {r}")
                    await ctx.close()
        await b.close()
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    rep = os.path.join(HERE, "out", "contrast.md")
    with open(rep, "w") as f:
        f.write(f"# Čitelnost textu (Z-128)\n\nObrazovek: {n}, problémů: {len(bad)}\n\n" + "\n".join("- ❌ " + x for x in bad) + "\n")
    print("\n".join(bad[:60]))
    print(f"Obrazovek {n}, problémů: {len(bad)} → {rep}")
    sys.exit(1 if bad else 0)


asyncio.run(main())
