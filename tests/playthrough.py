#!/usr/bin/env python3
"""Průchod hrou jako nový hráč (beta test).

Začne s prázdným uložením, projde úvodní stránku, průvodce, zadání jména a pak
pomocí vývojářského režimu postupuje hrou: hlavní budova, budovy, stavění
(přetažení na mapu), mazlíček, testy kapitol. Ukládá screenshoty každé nové
obrazovky a hlídá chyby.

Výstup: tests/out/playthrough.md + tests/out/shots/*.png (en, Pixel 5); jiný jazyk / zařízení: playthrough-<lang>-<device>.md
Spuštění: python3 tests/playthrough.py [--lang en|es] [--device pixel5|small] [--chapters N]
Bez --chapters hraje všechny kapitoly osnovy.
"""
import argparse, asyncio, json, os, re, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
SHOTS = os.path.join(OUT, "shots")

log, problems, seen = [], [], set()
CONTRAST = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "contrast.js")).read()
LANG = ["en"]
shot_n = 0


def note(msg):
    log.append(msg)
    print(msg, flush=True)


async def snap(pg, tag, force=False):
    """Screenshot nové obrazovky + kontrola přetečení."""
    global shot_n
    key = await pg.evaluate("""()=>{const v=document.querySelector('#city')?.dataset.v||'';
      const t=(document.querySelector('#cityBody .thead .tt b')?.textContent||'')+'|'+(document.querySelector('#devbar span')?.textContent||'');
      return document.body.dataset.screen+'|'+v+'|'+t.replace(/\\d+\\/\\d+/g,'')}""")
    ov = await pg.evaluate("()=>document.documentElement.scrollWidth-window.innerWidth")
    if ov > 2:
        who = await pg.evaluate("""()=>{const W=innerWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>W+2&&r.width<3000&&getComputedStyle(e).position!=='fixed'}).slice(0,3).map(e=>e.tagName.toLowerCase()+'.'+String(e.className.baseVal??e.className).split(' ').join('.')).join(', ')}""")
        problems.append(f"Vodorovné přetečení o {ov}px na obrazovce: {tag} ({key}) – {who}")
    if key in seen and not force:
        return
    seen.add(key)
    # Z-128 čitelnost: kontrast ≥ 4.5:1 a zadání ≥ 20 px na každé nové obrazovce
    for r in await pg.evaluate(CONTRAST):
        problems.append(f"Čitelnost ({tag}): {r}")
    shot_n += 1
    fn = f"{shot_n:03d}_{re.sub(r'[^a-z0-9]+', '_', tag.lower())[:40]}.png"
    await pg.screenshot(path=os.path.join(SHOTS, fn), full_page=True)
    note(f"  📸 {fn} — {tag}")


async def close_modals(pg, tag=""):
    """Odklikne okna (story, test, pes/kočka, jméno…), jak by to udělal hráč."""
    for _ in range(6):
        vis = await pg.evaluate("()=>!document.querySelector('#cmodal').hidden")
        if not vis:
            return
        await snap(pg, "okno " + tag)
        txt = (await pg.inner_text("#cmodal"))[:80].replace("\n", " ")
        inp = pg.locator("#cmodal input.tin, #cmodal input[type=text], #cmodal textarea")
        if await inp.count():
            iid = await inp.first.get_attribute("id") or ""
            full = await pg.inner_text("#cmodal")
            es = LANG[0] == "es"
            ans = "Rex" if iid == "petName" else "Tester" if iid == "avName" else \
                  ("niño" if es else "boy") if ("chlapec" in full or "kluk" in full) else ("hombre" if es else "man") if "muž" in full else ("perro" if es else "dog") if "pes" in full else ("perro" if es else "dog")
            await inp.first.fill(ans)
            await pg.wait_for_timeout(300)
            if await pg.evaluate("()=>document.querySelector('#cmodal').hidden"):
                return  # správná odpověď okno zavřela sama
        chk = pg.locator("#cmodal input[type=checkbox]:visible")
        if await chk.count():
            await chk.first.check()
        btn = pg.locator("#cmodal .btn:not(.ghost)")
        if not await btn.count():
            btn = pg.locator("#cmodal .btn, #cmodal [data-close]")
        if not await btn.count():
            problems.append(f"Okno bez tlačítka: „{txt}“")
            return
        await btn.last.click(force=True)
        await pg.wait_for_timeout(350)


async def wait_party(pg):
    for _ in range(30):
        if not await pg.locator("#lvl").count():
            return
        await pg.wait_for_timeout(250)


async def dev_next(pg):
    await pg.click('#devbar [data-dev="1"]', force=True)
    await pg.wait_for_timeout(300)
    await wait_party(pg)
    await close_modals(pg)


async def drag_building(pg):
    t = pg.locator(".buildhint [data-bdrag], [data-bdrag]").first
    bb = await t.bounding_box()
    await t.scroll_into_view_if_needed()
    await pg.evaluate("()=>document.querySelector('.buildhint')?.scrollIntoView({block:'start'})")
    await pg.wait_for_timeout(200)
    pos = await pg.evaluate("""()=>{const v=[...document.querySelectorAll('#cityBody .drop')].map(g=>g.getBoundingClientRect()).filter(r=>r.width&&r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight);if(!v.length)return null;const r=v[0];return [r.x+r.width/2,r.y+r.height/2]}""")
    bb = await t.bounding_box()
    if not pos or not bb:
        problems.append("Stavění: nenašel jsem budovu nebo volné místo na mapě")
        return False
    await pg.mouse.move(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)
    await pg.mouse.down()
    for i in range(1, 12):
        await pg.mouse.move(bb["x"] + (pos[0] - bb["x"]) * i / 11, bb["y"] + (pos[1] - bb["y"]) * i / 11)
        await pg.wait_for_timeout(15)
    await pg.mouse.up()
    await pg.wait_for_timeout(400)
    await wait_party(pg)
    return True


async def open_view(pg, act):
    await pg.evaluate(f"""()=>{{const v=window.CityDebug.view();if(v!=='map')document.querySelector('#cityBody .thead .ib')?.click()}}""")
    await pg.wait_for_timeout(250)
    await pg.evaluate(f"""()=>document.querySelector('#cityBody [data-act="{act}"],#cityBody [data-go="{act}"]')?.dispatchEvent(new MouseEvent('click',{{bubbles:true}}))""")
    await pg.wait_for_timeout(400)
    await close_modals(pg)


VIEWS = {"living": "house", "body": "me", "pet": "petv", "zoo": "zoo", "farm": "farm", "market": "market", "shop": "shopb"}


async def do_building(pg, k):
    act = {"living": "house", "body": "me", "pet": "pet"}.get(k, k)
    await open_view(pg, act)
    # Z-141 a: budova se musí opravdu otevřít, jinak problém (a dál přes CityDebug.go, ať se netlačí › na mapě)
    want = VIEWS.get(k, k)
    got = await pg.evaluate("()=>window.CityDebug.view()")
    if got != want:
        problems.append(f"Budova {k}: klepnutí na mapě ji neotevřelo (obrazovka {got})")
        await pg.evaluate(f"()=>window.CityDebug.go('{want}')")
        await pg.wait_for_timeout(400)
        if await pg.evaluate("()=>window.CityDebug.view()") != want:
            problems.append(f"Budova {k}: neotevřela se ani přes CityDebug")
            return
    if k == "shop":
        # obchod: klikni na aktuální level a projdi ho
        b = pg.locator('#cityBody [data-act^="shopl-"]:not(.ghost)')
        if await b.count():
            await b.first.click(force=True)
            await pg.wait_for_timeout(400)
            await close_modals(pg, "obchod")
    await snap(pg, f"budova {k}")
    # Z-179 dům, postava, mazlíček: úvodní obrazovka → ▶ Učit se → cvičení přes celou obrazovku
    if k in ("living", "body", "pet"):
        go = pg.locator(f'#cityBody [data-act="learn-{k}"]')
        if await go.count() and await pg.evaluate("()=>document.getElementById('learnfs')?.hidden !== false"):
            await go.first.click(force=True)
            await pg.wait_for_timeout(400)
        if not await pg.evaluate("()=>document.getElementById('learnfs') && !document.getElementById('learnfs').hidden"):
            problems.append(f"Budova {k}: „Učit se“ neotevřelo cvičení")
    for _ in range(12):
        todo = await pg.evaluate("()=>window.CityDebug.todo().map(t=>t.k+':'+t.i)")
        before = [t for t in todo if t.startswith(k + ":")]
        if not before:
            break
        if await pg.evaluate("()=>window.CityDebug.view()") == "map":
            problems.append(f"Budova {k}: během levelů se vrátil na mapu, › by přeskakoval")
            break
        await dev_next(pg)
        await snap(pg, f"budova {k} krok")
    await pg.evaluate("()=>{if(window.CityDebug.view()!=='map')document.querySelector('#cityBody .thead .ib')?.click()}")
    await pg.wait_for_timeout(300)
    await close_modals(pg)


async def run(args):
    global SHOTS
    LANG[0] = args.lang
    # Z-101 výstup zvlášť pro jazyk a zařízení (default: en + Pixel 5 = tests/out/playthrough.md)
    suf = "" if (args.lang == "en" and args.device == "pixel5") else f"-{args.lang}-{args.device}"
    SHOTS = os.path.join(OUT, "shots" + suf)
    os.makedirs(SHOTS, exist_ok=True)
    for f in os.listdir(SHOTS):
        os.remove(os.path.join(SHOTS, f))
    url = "file://" + os.path.join(ROOT, "index.html") + "?tod=day"
    t0 = time.time()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # Z-101 skutečný telefon: Pixel 5 (393×851, isMobile, dotyk) nebo malý telefon 360×740
        dev = dict(p.devices["Pixel 5"]) if args.device == "pixel5" else {**p.devices["Pixel 5"], "viewport": {"width": 360, "height": 740}, "screen": {"width": 360, "height": 740}}
        dev.pop("default_browser_type", None)
        ctx = await b.new_context(**dev)
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: problems.append(f"JS chyba: {e} @ {(getattr(e, 'stack', '') or '')[:300]}"))
        pg.on("console", lambda m: m.type == "error" and problems.append(f"Konzole: {m.text[:200]}"))
        await pg.goto(url)
        await pg.evaluate("()=>localStorage.clear()")
        await pg.reload()
        await pg.wait_for_timeout(500)
        note("## Úvod")
        await snap(pg, "úvodní stránka")
        await pg.click("#hPlay")
        await pg.wait_for_timeout(600)
        await close_modals(pg, "průvodce")
        if await pg.locator("[data-cpick]").count():  # Z-79 první vstup: výběr jazyka
            await snap(pg, "výběr jazyka")
            await pg.click(f'[data-cpick="{args.lang}"]')
            await pg.wait_for_timeout(400)
        else:
            problems.append("Z-79: při prvním vstupu do hry chybí výběr jazyka")
        await snap(pg, "zadání jména")
        if await pg.locator("#avName").count():
            await pg.fill("#avName", "Tester")
            await pg.click("#avGo")
            await pg.wait_for_timeout(400)
        await close_modals(pg, "příběh")
        # jazyk + vývojářský režim
        await pg.evaluate(f"""()=>{{const S=JSON.parse(localStorage.getItem('frazovy-trener-v1'));S.dev=true;S.devNoDay=true;S.lang='{args.lang}';localStorage.setItem('frazovy-trener-v1',JSON.stringify(S))}}""")
        await pg.reload()
        await pg.click("#hPlay")
        await pg.wait_for_timeout(500)
        await close_modals(pg)
        await snap(pg, "mapa start", force=True)
        # Z-141 (beta 7. 12.): bez --chapters hraje celou osnovu (dnes 11 kapitol), méně jen výslovně
        total = await pg.evaluate("()=>CHEND.length")
        if args.chapters <= 0:
            args.chapters = total
        elif args.chapters < total:
            note(f"Zkrácený průchod: {args.chapters} z {total} kapitol osnovy")
        elif args.chapters > total:
            problems.append(f"--chapters {args.chapters}, ale osnova má jen {total} kapitol")

        counts = {}
        tests_run = set()
        days = 0
        fed_checked = False
        bf_checked = False
        want_day = False  # Z-168 e: po každém testu kapitoly nový den (ranní okno, hlad, stavby přes noc)
        noted = set()
        for step in range(900):
            # Z-141 c: stavba přes noc → posunout den (dev ☀️), ověřit ranní přivítání a krmení mazlíčka
            if await pg.evaluate("()=>window.CityDebug.view()==='map'") and (want_day or await pg.evaluate("()=>Object.keys(C().bt||{}).some(id=>!bReady(id))")):
                await pg.click('#devbar [data-dev="day"]', force=True)
                days += 1
                await pg.wait_for_timeout(1400)
                note(f"- ☀️ další den ({days}){' – po testu kapitoly' if want_day else ''}")
                want_day = False
                await snap(pg, f"ráno den {days}", force=True)
                await wait_party(pg)
                await close_modals(pg, "ráno")
                still = await pg.evaluate("()=>Object.keys(C().bt||{}).filter(id=>!bReady(id))")
                if still:
                    problems.append(f"Po ☀️ zůstalo lešení: {', '.join(still)}")
                if not fed_checked and await pg.evaluate("()=>petHungry()"):
                    fed_checked = True
                    # Z-141 (beta 7. 12.): opakování odpovídat psaním – › by posunul hlavní level (přeskočená kap. 3 L1)
                    await pg.evaluate("()=>{if(!window.__aw){window.__aw=askWord;window.askWord=(o)=>{window.__ans=o.answers;return window.__aw(o)}}}")
                    lv0 = await pg.evaluate("()=>C().lv")
                    await pg.evaluate("()=>petFeed()")
                    await pg.wait_for_timeout(500)
                    answered = 0
                    for _ in range(12):
                        if not await pg.locator("#cmodal .ain").count():
                            break
                        answered += 1
                        await pg.fill("#cmodal .ain", await pg.evaluate("()=>window.__ans[0]"))
                        await pg.evaluate("()=>document.querySelector('#cmodal #aok')?.click()")  # po správném slově se okno samo posune
                        await pg.wait_for_timeout(300)
                    await close_modals(pg)
                    if await pg.evaluate("()=>C().lv") != lv0:
                        problems.append("Krmení mazlíčka posunulo hlavní level")
                    if await pg.evaluate("()=>petHungry()"):
                        h2 = await pg.evaluate("()=>document.querySelector('#cmodal:not([hidden]) h2')?.textContent||''")
                        problems.append(f"Krmení mazlíčka (opakování 5 slov) ho nenakrmilo (odpovědí {answered}, okno „{h2}“)")
                    else:
                        note("- mazlíček nakrmen opakováním")
                # Z-174 f krmení zvířat budovy (zoo / farma) jednou opravdu psaním, pak už rovnou – ráno je opakování
                # napřed a jiná budova by jinak nabídla nejdřív krok krmení (13. 12.)
                bf = await pg.evaluate("()=>{const g=C().gd;const s=g&&g.d===CLOCK.today()&&(g.s||[]).find(x=>x.k==='bf'&&!bfDone(x.bid));return s?s.bid:null}")
                if bf and not bf_checked:
                    bf_checked = True
                    await pg.evaluate("()=>{if(!window.__aw){window.__aw=askWord;window.askWord=(o)=>{window.__ans=o.answers;return window.__aw(o)}}}")
                    await pg.evaluate(f"()=>{{if(C().pet&&petHungry()){{C().pet.fed=CLOCK.today();C().pet.fedCal=calToday()}};bFeed('{bf}')}}")
                    await pg.wait_for_timeout(500)
                    for _ in range(12):
                        if not await pg.locator("#cmodal .ain").count():
                            break
                        await pg.fill("#cmodal .ain", await pg.evaluate("()=>window.__ans[0]"))
                        await pg.evaluate("()=>document.querySelector('#cmodal #aok')?.click()")
                        await pg.wait_for_timeout(300)
                    await close_modals(pg)
                    if await pg.evaluate(f"()=>bfDone('{bf}')"):
                        note(f"- zvířata ({bf}) nakrmena opakováním")
                    else:
                        problems.append(f"Krmení zvířat ({bf}) je nenakrmilo")
                await pg.evaluate("()=>{const c=C();if(c.pet&&petHungry()){c.pet.fed=CLOCK.today();c.pet.fedCal=calToday()}const g=c.gd;if(g&&g.s)g.s.filter(x=>x.k==='bf').forEach(x=>bfFed()[x.bid]=CLOCK.today());save();render()}")
                continue
            st = await pg.evaluate("""()=>{const D=window.CityDebug,c=D.state();return {ch:c.ch||0,lv:c.lv,todo:D.todo().map(t=>t.k),pick:D.pick(),test:D.test(),pend:D.pending(),view:D.view(),g:!!(JSON.parse(localStorage.getItem('frazovy-trener-v1')).cityP||{}).g}}""")
            if st["ch"] >= args.chapters:
                note(f"Hotovo: dokončeno {st['ch']} kapitol, proběhlo {len(tests_run)} testů, dní: {days + 1}.")
                break
            sig = json.dumps(st)
            counts[sig] = counts.get(sig, 0) + 1
            if counts[sig] >= 6:
                problems.append(f"Zaseknuto: stav se nemění ({sig})")
                await snap(pg, "zaseknuto", force=True)
                break
            if st["view"] != "map":
                await pg.evaluate("()=>document.querySelector('#cityBody .thead .ib')?.click()")
                await pg.wait_for_timeout(300)
                continue
            if st["pick"]:
                note(f"- Kap. {st['ch']}: stavím {st['pick']} přetažením")
                await snap(pg, f"stavění {st['pick']}", force=True)
                await drag_building(pg)
                await close_modals(pg)
                if await pg.evaluate("()=>window.CityDebug.pick()") == st["pick"]:  # po kap. 2 se otevírají dvě budovy (Z-90)
                    problems.append("Stavění přetažením se nepovedlo, použito klepnutí na parcelu")
                    await pg.evaluate("()=>document.querySelector('#cityBody .drop')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))")
                    await pg.wait_for_timeout(400)
                    await wait_party(pg)
                    await close_modals(pg)
                continue
            if st["pend"] == "avatar":
                await pg.evaluate("()=>document.querySelector('[data-go=avatar]')?.click()")
                await pg.wait_for_timeout(400)
                await snap(pg, "výběr postavy")
                await pg.evaluate("()=>{const b=document.querySelector('#cmodal [data-g],#cityBody [data-g],#cmodal .avpick > *');b&&b.click()}")
                await pg.wait_for_timeout(300)
                await close_modals(pg, "postava")
                continue
            if st["pend"] == "pet":
                note(f"- Kap. {st['ch']}: mazlíček")
                await pg.evaluate("()=>document.querySelector('[data-go=pet-adopt]')?.click()")
                await pg.wait_for_timeout(400)
                await close_modals(pg, "mazlíček")
                continue
            if st["test"] and st["todo"]:
                for k in dict.fromkeys(st["todo"]):
                    note(f"- Před testem kap. {st['test']}: budova {k}")
                    await do_building(pg, k)
                continue
            if st["test"]:
                note(f"- Test kapitoly {st['test']}")
                tch = st["test"]
                await pg.evaluate("()=>document.querySelector('#cityBody [data-act=main],#cityBody [data-act=home]')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))")
                await pg.wait_for_timeout(300)
                await pg.evaluate("()=>document.querySelector('#cmodal #tgo')?.click()")
                await pg.wait_for_timeout(300)
                await close_modals(pg, "test info")
                await snap(pg, f"test {st['test']}")
                for _ in range(40):   # › v testu = další otázka
                    if await pg.evaluate("()=>window.CityDebug.view()") != "test":
                        break
                    await dev_next(pg)
                await snap(pg, f"po testu {st['test']}", force=True)
                if (await pg.evaluate("()=>window.CityDebug.state().ch||0")) >= tch:
                    tests_run.add(tch)
                    want_day = True
                continue
            # hlavní level: první level kapitoly projdi celý po krocích, ostatní dokonči ›
            lvinfo = await pg.evaluate("()=>{const D=window.CityDebug,c=D.state(),l=D.LV[c.lv-1];return l?{ch:l.ch,li:l.li,t:l.t.cs}:null}")
            if not lvinfo:
                break
            lk = (lvinfo["ch"], lvinfo["li"])
            if (lvinfo["li"] == 1 or lvinfo["li"] == 3) and lk not in noted:
                noted.add(lk)  # Z-168 e: každý level v logu jednou
                note(f"- Kap. {lvinfo['ch']} · L{lvinfo['li']} {lvinfo['t']} (celý průchod)")
                await pg.evaluate("()=>document.querySelector('#cityBody [data-act=main],#cityBody [data-act=home]')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))")
                await pg.wait_for_timeout(400)
                await close_modals(pg, "lekce")
                for _ in range(10):
                    await snap(pg, f"lekce k{lvinfo['ch']} l{lvinfo['li']}")
                    if await pg.evaluate("()=>window.CityDebug.view()") == "map":
                        break
                    await dev_next(pg)
            else:
                if lk not in noted:
                    noted.add(lk)
                    note(f"- Kap. {lvinfo['ch']} · L{lvinfo['li']} {lvinfo['t']}")
                await dev_next(pg)
            await snap(pg, "mapa")

        # Z-141 b: opravdu odehráno – kapitoly, testy a dny
        fin = await pg.evaluate("()=>window.CityDebug.state().ch||0")
        if fin < args.chapters:
            problems.append(f"Průchod skončil po {fin} z {args.chapters} kapitol")
        miss = [n for n in range(2, args.chapters + 1) if n not in tests_run]
        if miss:
            problems.append(f"Testy kapitol, které neproběhly: {', '.join(map(str, miss))}")
        if args.chapters >= 3 and days == 0:
            problems.append("Průchod neposunul ani jeden den, stavby přes noc neotestované")

        # obrazovky na monitoru
        note("## Monitor 1280×800")
        state = await pg.evaluate("()=>localStorage.getItem('frazovy-trener-v1')")
        pd = await b.new_page(viewport={"width": 1280, "height": 800})
        pd.on("pageerror", lambda e: problems.append(f"JS chyba (monitor): {e}"))
        await pd.goto(url)
        await pd.evaluate("s=>localStorage.setItem('frazovy-trener-v1',s)", state)
        await pd.reload()
        await pd.wait_for_timeout(400)
        await pd.screenshot(path=os.path.join(SHOTS, "900_desktop_home.png"))
        await pd.click("#hPlay")
        await pd.wait_for_timeout(500)
        await pd.screenshot(path=os.path.join(SHOTS, "901_desktop_map.png"))
        # Z-127 obrazovky opravdu otevřít (CityDebug.go) a ověřit, že jsou otevřené
        for i, (v, want) in enumerate([("house", "house"), ("zoo", "zoo"), ("store", "store"), ("market", "market")]):
            await pd.evaluate(f"()=>CityDebug.go('{v}')")
            await pd.wait_for_timeout(600)
            got = await pd.evaluate("()=>CityDebug.view()")
            if got != want:
                problems.append(f"Monitor: {v} se neotevřel (obrazovka {got})")
            h = await pd.evaluate("()=>document.documentElement.scrollHeight")
            if h > 800 * 1.6:
                problems.append(f"Monitor: obrazovka {v} je vysoká {h}px (nutné posouvání)")
            for r in await pd.evaluate(CONTRAST):
                problems.append(f"Čitelnost (monitor {v}): {r}")
            await pd.screenshot(path=os.path.join(SHOTS, f"90{2+i}_desktop_{v}.png"))
            await pd.evaluate("()=>CityDebug.go('map')")
            await pd.wait_for_timeout(300)
        await b.close()

    rep = ["# Průchod hrou", "", f"Jazyk: {args.lang} · zařízení: {args.device} · kapitol: {args.chapters} · čas: {int(time.time()-t0)} s · screenshotů: {shot_n}", "",
           "## Problémy", ""] + ([f"- {p}" for p in dict.fromkeys(problems)] or ["- žádné automaticky zjištěné"]) + ["", "## Průběh", ""] + log
    fn = os.path.join(OUT, f"playthrough{suf}.md")
    open(fn, "w").write("\n".join(rep) + "\n")
    print(f"\nProblémy: {len(set(problems))} → {fn}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--chapters", type=int, default=0)  # 0 = všechny kapitoly osnovy
    ap.add_argument("--lang", default="en", choices=["en", "es"])
    ap.add_argument("--device", default="pixel5", choices=["pixel5", "small"], help="pixel5 = Pixel 5, small = 360×740")
    asyncio.run(run(ap.parse_args()))
    sys.exit(1 if problems else 0)
