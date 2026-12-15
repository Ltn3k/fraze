#!/usr/bin/env python3
"""Z-77: slova, která mají obrázek v img/cards, se nesmí nikde ukazovat jako emoji.

Projde všechny levely budov (dům, postava, mazlíček, zoo, farma, trh) a v každém levelu
kroky 1–5 (ukázka, přetahování/klepání, psaní, doplňování, věty), pak všechny minihry
u všech budov. Na každé obrazovce posbírá viditelná emoji (text i SVG <text>),
přeloží je přes emoCard na slovo a když pro to slovo existuje obrázek (cardSrc),
nahlásí to. Emoji bez obrázku (UI, barvy, věci bez kartičky) jsou v pořádku.
Výstup: tests/out/emoji.md, návratový kód 1 při nálezu.
Spuštění: python3 tests/emoji_check.py
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
VIEW = {"living": "house", "body": "me", "pet": "petv", "zoo": "zoo", "farm": "farm", "market": "market", "cafe": "cafe", "station": "station"}  # Z-190, Z-193

SCAN = r"""() => {
  const D = window.CityDebug, UI = new Set(["💡"]), re = /\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*/gu, out = [];
  const roots = [document.getElementById("cityBody"), document.getElementById("cmodal")].filter(Boolean);
  const vis = el => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false;
    for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || e.hidden) return false } return true };
  const skip = el => el.closest(".thead,.lvnav,.hud,#devbar,.lfh,.steps,.stepbar,.gbtns,.slab,.tiph,.tipc summary");
  for (const root of roots) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const el = n.parentElement; if (!el || skip(el) || !vis(el)) continue;
    for (const m of n.nodeValue.matchAll(re)) { if (UI.has(m[0])) continue; const word = D.emoCard(m[0]); if (word && D.cardSrc(word)) out.push(m[0] + " = " + word + "  [" + (el.className && el.className.baseVal != null ? el.className.baseVal : el.className || el.tagName) + "]") } } }
  return [...new Set(out)];
}"""


def state():
    c = {"v2": 1, "v3": 1, "v4": 1, "v5": 1, "v6": 1, "v7": 1, "v12": 1, "morn": (__import__("datetime").datetime.now() - __import__("datetime").timedelta(hours=4)).strftime("%Y-%m-%d"), "ch": 10, "lv": 999, "part": "w", "coins": 5000, "st": {},
         "pet": {"kind": "dog", "name": "Rex", "fed": 9e15}, "b": {"shop": True, "station": True}, "tour": 1, "htour": {"me": 1}, "tips": {k: 1 for k in ("main", "guide", "hint", "games", "coin", "hudcoin", "chest", "srs", "house")},
         "slots": {"zoo": 1, "market": 5, "farm": 2, "shop": 3, "cafe": 0, "station": 7}, "goods": {}, "avatar": 1, "quiz": {}, "orders": []}
    return {"lang": "en", "langs": {}, "guideSeen": 1, "helpSeen": {"en": 1}, "dev": True,
            "cityP": {"name": "Tester", "g": "m"}, "city2": {"en": c}, "srs": {"en": {}}}


async def main():
    found = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e) + " | " + (e.stack or "").split("\n")[1].strip() if (e.stack or "").count("\n") else str(e)))
        await pg.goto("file://" + os.path.join(ROOT, "index.html") + "?tod=day")
        await pg.evaluate('s=>localStorage.setItem("frazovy-trener-v1",s)', json.dumps(state()))
        await pg.reload()
        await pg.click("#hPlay")
        await pg.wait_for_timeout(800)
        topics = await pg.evaluate("Object.fromEntries(Object.entries(window.CityDebug.TOPIC).map(([k,v])=>[k,v.length]))")
        for k, n in topics.items():
            if k not in VIEW:
                continue
            for i in range(n):
                for step in range(1, 6):  # krok Rozhovor (6) kontroluje screen_check
                    await pg.evaluate("""([k,i,step])=>{const c=window.CityDebug.state(),key=i?k+(i+1):k;c.quiz=c.quiz||{};
                        for(let j=0;j<8;j++){const kk=j?k+(j+1):k;if(j<i)c.quiz[kk]=true;else delete c.quiz[kk]}
                        c.tsel=c.tsel||{};c.tsel[k]=i;c.qs=c.qs||{};c.qs[key]={step}}""", [k, i, step])
                    await pg.evaluate(f"window.CityDebug.go('{VIEW[k]}')")
                    await pg.wait_for_timeout(120)
                    await pg.evaluate("()=>{const f=document.getElementById('learnfs');if(f)f.hidden=false}")
                    for e in await pg.evaluate(SCAN):
                        found.append(f"{k} L{i + 1} krok {step}: {e}")
        # výběhy zoo (nákup zvířat) a karty zvířat
        await pg.evaluate("()=>{const c=window.CityDebug.state();c.quiz={zoo:true,zoo2:true,zoo3:true,zoo4:true,zoo5:true,zoo6:true,zoo7:true};c.qs={}}")
        await pg.evaluate("window.CityDebug.go('zoo')")
        for g in range(8):
            await pg.evaluate(f"()=>{{const e=document.querySelector('[data-encl=\"{g}\"]');if(e)e.dispatchEvent(new MouseEvent('click',{{bubbles:true}}))}}")
            await pg.wait_for_timeout(150)
            for e in await pg.evaluate(SCAN):
                found.append(f"zoo výběh {g + 1}: {e}")
            await pg.evaluate("()=>document.querySelector('#cmodal [data-close]')?.click()")
        await pg.evaluate("()=>{const c=window.CityDebug.state();c.quiz={};c.qs={}}")
        for bid in ["zoo", "farm", "market", "house", "shop", "me", "pet"]:
            games = await pg.evaluate(f"window.CityDebug.gAvail('{bid}',true).map(g=>g.id)")
            for gid in games:
                await pg.evaluate(f"window.CityDebug.gStart('{gid}','{bid}',true)")
                await pg.wait_for_timeout(250)
                for e in await pg.evaluate(SCAN):
                    found.append(f"minihra {gid} ({bid}): {e}")
                await pg.evaluate("window.CityDebug.go('map')")
        await b.close()
    found = sorted(set(found))
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "emoji.md"), "w") as f:
        f.write("# Emoji místo obrázku (Z-77)\n\n" + ("\n".join("- " + x for x in found) if found else "Nic – všechna slova s obrázkem ho používají.") + "\n")
        if errs:
            f.write("\n## Chyby JS\n" + "\n".join("- " + e for e in errs) + "\n")
    print("\n".join(found) if found else "OK: žádné emoji místo obrázku")
    if errs:
        print("JS chyby:", errs)
    sys.exit(1 if found or errs else 0)


asyncio.run(main())
