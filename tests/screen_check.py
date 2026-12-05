#!/usr/bin/env python3
"""Z-106 / Z-107 / Z-111: obrazovka se neposouvá a důležité věci jdou klepnout prstem.

Na Pixel 5 a 360×740:
- stránka se neposouvá (document.scrollingElement.scrollHeight == innerHeight) na mapě, ve farmě, zoo, domě,
  trhu, postavě a u mazlíčka; mapa a scény budov se nesmí posouvat ani uvnitř,
- ukazatel seznámení („Klepni sem“, „Tohle jsi ty!“) jde klepnout a otevře budovu / postavu,
- mince u budovy jdou vybrat klepnutím i během seznámení,
- zamčená budova vpravo dole po klepnutí ukáže bublinu „… – otevře se po kapitole N“,
- Z-116 c: dokončený level domu se uloží hned – poslední věta, okamžitě Zpět a zavření hry, po návratu je to L2.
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
        c["tips"] = {"coin": 1, "chest": 1, "srs": 1, "games": 1}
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
                # Z-124 a: titulek obrazovky není useknutý; scéna budovy přes celou šířku
                cut = await pg.evaluate("""()=>{const b=document.querySelector('#cityBody .thead .tt b');if(!b)return '';
                  return b.scrollWidth>b.clientWidth+1?b.textContent:''}""")
                ok(not cut, f"[{dev}] {v}: titulek celý{' – useknutý „' + cut + '“' if cut else ''}")
                sw = await pg.evaluate("()=>{const s=document.querySelector('#cityBody .bscene');if(!s)return innerWidth;const i=s.querySelector('.bldhead,.fsvg')||s;return Math.round(Math.max(s.getBoundingClientRect().width,i.getBoundingClientRect().width))}")
                vw = await pg.evaluate("()=>innerWidth")
                ok(sw >= vw - 1, f"[{dev}] {v}: scéna {sw} / {vw} px")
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
            # Z-118: onb 1 = po startovních slovech a prohlídce ukazatel „Kapitola 1“; onb 2 = postava (Z-117)
            ST_ALL = "Object.fromEntries(STARTER.map(g=>[g.id,1]))"
            for o, act, want in [(1, "main", ("lesson", "starter", "chw", "learn")), (2, "me", ("me",))]:
                kw = {**NEW, "lv": 1, "onb": 1, "tour": 1} if o == 1 else {**NEW, "lv": 2, "onb": 1}
                if o == 1:
                    kw["stSkip"] = 0
                ctx, pg = await page(b, dev, st(**kw))
                if o == 1:
                    await pg.evaluate(f"()=>{{C().starter={ST_ALL};save();render()}}")
                    await pg.wait_for_timeout(600)
                    me = await pg.evaluate("()=>!!document.querySelector('#cityBody svg [data-act=me]')")
                    ok(not me, f"[{dev}] seznámení 1: postava na mapě ještě není")
                else:
                    me = await pg.evaluate("()=>!!document.querySelector('#cityBody svg [data-act=me]')")
                    o2 = await pg.evaluate("()=>C().onb")
                    t2 = await pg.evaluate("()=>document.querySelector('.onbtip')?.textContent||''")
                    ok(me and o2 == 2 and "Tohle jsi ty" in t2 and "oblečení" in t2,
                       f"[{dev}] seznámení 2: po 1. levelu kapitoly 1 se objeví postava (onb {o2}) s bublinou „{t2.strip()[:40]}…“")
                    # Z-106 c: bublina u postavy (šipka na ni), nezakrývá mince
                    g = await pg.evaluate("""()=>{const a=document.querySelector('#cityBody svg [data-act=me]').getBoundingClientRect(),
                      b=document.querySelector('.onbtip').getBoundingClientRect(),
                      gap=Math.max(a.left-b.right,b.left-a.right,a.top-b.bottom,b.top-a.bottom,0),
                      cov=[...document.querySelectorAll('#cityBody .micoin')].some(q=>{q=q.getBoundingClientRect();return q.left<b.right&&q.right>b.left&&q.top<b.bottom&&q.bottom>b.top});
                      return {gap:Math.round(gap),cov}}""")
                    ok(g["gap"] <= 40 and not g["cov"], f"[{dev}] seznámení 2: bublina u postavy (mezera {g['gap']} px, mince {'zakryté' if g['cov'] else 'volné'})")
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
                    if o == 1:  # Z-118 (3) okno kapitoly 1 až teď, „Začít“ spustí lekci
                        mo = await pg.evaluate("()=>!document.querySelector('#cmodal').hidden && document.querySelector('#cmodal h2').textContent")
                        ok(mo and "1" in mo, f"[{dev}] seznámení 1: otevře se okno „{mo}“")
                        if mo:
                            await pg.click("#iok")
                            await pg.wait_for_timeout(900)
                    v = await pg.evaluate("()=>CityDebug.view()")
                    ok(v in want, f"[{dev}] seznámení {o}: klepnutí na ukazatel otevře {v}")
                    await pg.evaluate("()=>CityDebug.go('map')")
                    await pg.wait_for_timeout(700)
                    gone = await pg.evaluate("()=>!document.querySelector('.onbtip')")
                    ok(gone, f"[{dev}] seznámení {o}: po vstupu ukazatel zmizel")
                await ctx.close()
        # Z-118 prohlídka prostředí po startovních slovech: bubliny „Rozumím“, pak ukazatel na kapitolu 1
        for dev in ("pixel5", "small"):
            kw = {**NEW, "lv": 1, "onb": 1, "stSkip": 0}
            ctx, pg = await page(b, dev, st(**kw))
            me = await pg.evaluate("()=>!!document.querySelector('#cityBody svg [data-act=me]')")
            ok(not me, f"[{dev}] začátek: postava na mapě není")
            await pg.evaluate("()=>{C().starter=Object.fromEntries(STARTER.map(g=>[g.id,1]));save();render()}")
            await pg.wait_for_timeout(900)
            n, bad = 0, []
            for _ in range(12):
                box = await pg.evaluate("""()=>{const b=document.querySelector('.tourb');if(!b)return null;const r=b.getBoundingClientRect();
                  return {t:b.querySelector('p').textContent,in:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}}""")
                if not box:
                    break
                n += 1
                if not box["in"]:
                    bad.append(box["t"][:20])
                c = await center(pg, "#tourok")
                await pg.touchscreen.tap(c[0], c[1])
                await pg.wait_for_timeout(350)
            tour = await pg.evaluate("()=>C().tour")
            ok(n == 2 and tour == 1 and not bad, f"[{dev}] úvodní prohlídka jen z toho, co na mapě je: {n} bubliny „Rozumím“, celé na obrazovce{' – mimo: ' + ', '.join(bad) if bad else ''}")
            await pg.wait_for_timeout(500)
            t1 = await pg.evaluate("()=>document.querySelector('.onbtip')?.textContent||''")
            ok("Kapitola 1" in t1, f"[{dev}] po prohlídce ukazatel „{t1.strip()}“")
            await ctx.close()
        # Z-129 postava s puntíkem: klepnutí (tap) na střed postavy i na puntík otevře postavu
        for dev in ("pixel5", "small"):
            for where in ("svg [data-act=me]", ".mico[data-act=me]"):
                ctx, pg = await page(b, dev, st(**{**NEW, "lv": 2, "onb": 1}))
                await pg.evaluate("()=>{C().onbSeen={1:1,2:1,c1:1};render()}")
                await pg.wait_for_timeout(700)
                c = await center(pg, "#cityBody " + where)
                if not c:
                    ok(where.startswith(".mico"), f"[{dev}] postava: {where} chybí")
                else:
                    hit = await pg.evaluate("""()=>{const r=document.querySelector('#cityBody .mhit[data-act=me]')?.getBoundingClientRect();return r?[r.width,r.height]:[0,0]}""")
                    await pg.touchscreen.tap(c[0], c[1])
                    await pg.wait_for_timeout(900)
                    v = await pg.evaluate("()=>CityDebug.view()")
                    ok(v == "me" and hit[0] >= 88, f"[{dev}] klepnutí na {'postavu' if 'svg' in where else 'puntík'} otevře {v} (plocha {round(hit[0])}×{round(hit[1])} px)")
                await ctx.close()
        # Z-118 (1) po zadání jména žádné okno kapitoly – nejdřív startovní slova
        s0 = st(lv=1, onb=1, stSkip=0)
        s0["cityP"]["name"] = ""
        ctx, pg = await page(b, "pixel5", s0)
        await pg.fill("#avName", "Test")
        await pg.click("#avGo")
        await pg.wait_for_timeout(1000)
        mo = await pg.evaluate("()=>!document.querySelector('#cmodal').hidden && document.querySelector('#cmodal').textContent")
        ok(not mo, f"[pixel5] po zadání jména žádné okno kapitoly{' – ' + mo[:40] if mo else ''}")
        await ctx.close()
        # Z-148 v levelu, testu a opakování žádné mince
        ctx, pg = await page(b, "pixel5", st(ch=1, lv=5, onb=3))
        for nm, js in (("level domu", "()=>CityDebug.go('house')"), ("test kapitoly", "()=>startTest(true)"), ("lekce", "()=>{view='map';render();startLesson(true)}")):
            await pg.evaluate(js)
            await pg.wait_for_timeout(600)
            n = await pg.evaluate("()=>document.querySelectorAll('#cityBody .coin, #hudcoin').length")
            ok(n == 0, f"[pixel5] {nm}: žádný čip mincí ({n})")
        # Z-146 obrázek v zadání aspoň 120 px (test kapitoly, Poznej, Poskládej)
        sz = []
        for _ in range(6):
            await pg.evaluate("()=>startTest(true)")
            await pg.wait_for_timeout(400)
            s = await pg.evaluate("()=>{const e=document.querySelector('#cityBody .tqcz .cpic.sm, #cityBody .dqpic');return e?Math.round(e.getBoundingClientRect().width):0}")
            if s:
                sz.append(s)
        await pg.evaluate("""()=>{view='map';render();const it=stItems(STARTER[0]).slice(0,4);
          const el=document.getElementById('cityBody');drillRecog(el,'',it,[],()=>{}, {modes:['b']})}""")
        await pg.wait_for_timeout(400)
        s = await pg.evaluate("()=>{const e=document.querySelector('#cityBody .dqpic');return e?Math.round(e.getBoundingClientRect().width):0}")
        if s:
            sz.append(s)
        ok(sz and min(sz) >= 120, f"[pixel5] obrázek v zadání ≥ 120 px: {sz}")
        # Z-149 Poskládej: dlaždice, bez klávesnice, po 2 chybách svítí správná, dokončení → done
        r = await pg.evaluate("""async()=>{view='map';render();const el=document.getElementById('cityBody');let fin=0;
          const it=[{cs:'pes',w:['dog'],pic:null},{cs:'hroch',w:['hippopotamus']}];
          drillSpell(el,'',it,()=>fin=1);const inp=el.querySelectorAll('input,textarea').length;
          const parts=spellParts('dog'),T=[...el.querySelectorAll('.tile')];
          const wrong=T.find(b=>b.textContent!==parts[0]);wrong.click();wrong.click();
          const glow=el.querySelector('.tile.glow')?.textContent;
          for(const p of parts){[...el.querySelectorAll('.tile:not(.used)')].find(b=>b.textContent===p).click()}
          await new Promise(r=>setTimeout(r,1100));
          const syl=[...el.querySelectorAll('.tile')].map(b=>b.textContent);
          for(const p of spellParts('hippopotamus')){[...el.querySelectorAll('.tile:not(.used)')].find(b=>b.textContent===p).click()}
          await new Promise(r=>setTimeout(r,1100));
          return {inp,glow,first:parts[0],syl:syl.length,fin}}""")
        ok(r["inp"] == 0 and r["glow"] == r["first"] and r["syl"] == 5 and r["fin"] == 1, f"[pixel5] Poskládej: bez klávesnice, po 2 chybách svítí „{r['glow']}“, dlouhé slovo {r['syl']} slabik, dokončeno {r['fin']}")
        # Z-152 velký výklad před první lekcí tématu (kap. 3 „Jeden a víc“): přeskočit až od Shrnutí, pak lekce
        rx = await pg.evaluate("""async()=>{const c=C();c.ch=3;c.lv=LV.findIndex(l=>gKey(l)==='3_2')+1;c.learned={};c.xpl={};save();
          startLesson(false);await new Promise(r=>setTimeout(r,400));const B=document.getElementById('cityBody');
          const has=!!B.querySelector('.xpl'),skip0=!!B.querySelector('#xx');let n=0;
          while(!B.querySelector('#xx')&&n<10){B.querySelector('#xnext').click();n++;await new Promise(r=>setTimeout(r,60))}
          const sumK=B.querySelector('.xkick').textContent;B.querySelector('#xx').click();await new Promise(r=>setTimeout(r,300));
          return {has,skip0,sumK,gone:!B.querySelector('.xpl'),seen:!!C().xpl.plural,bulb:!!B.querySelector('.gbulb')}}""")
        ok(rx["has"] and not rx["skip0"] and "Shrnutí" in rx["sumK"] and rx["gone"] and rx["seen"] and rx["bulb"], f"[pixel5] výklad „Jak se to tvoří“ před 1. lekcí množného čísla: {rx}")
        await ctx.close()
        # Z-139 přepínač levelů v každé budově nejvýš 64 px (Pixel 5, en i es)
        for lang in ("en", "es"):
            ctx, pg = await page(b, "pixel5", st(lang, ch=10, lv=60, coins=3000))
            for v in ("house", "zoo", "farm", "market", "me", "petv"):
                await pg.evaluate(f"()=>CityDebug.go('{v}')")
                await pg.wait_for_timeout(500)
                h = await pg.evaluate("()=>{const n=document.querySelector('#cityBody .lvnav');if(!n)return -1;const l=document.querySelector('#cityBody .lockban');return Math.round(n.getBoundingClientRect().height)}")
                if h > 0:
                    ok(h <= 64, f"[pixel5 {lang}] {v}: přepínač levelů {h} px (≤ 64)")
            await ctx.close()
        # Z-138 po L1 domu odznak 🎮 na mapě a bublina „Tady jsou hry!“ jen jednou
        tips = {"main": 1, "guide": 1, "hint": 1, "hudcoin": 1, "house": 1, "coin": 1, "chest": 1, "srs": 1}
        sg = st(ch=1, lv=5, onb=3, quiz={"living": True}, tour=1)
        for cc in sg["city2"].values():
            cc["tips"] = tips
        ctx, pg = await page(b, "pixel5", sg)
        await pg.wait_for_timeout(2500)
        badge = await pg.evaluate("()=>!!document.querySelector('#cityBody .mgame[data-gb=house]')")
        bub = await pg.evaluate("()=>document.querySelector('.tourb p')?.textContent||''")
        ok(badge and "Tady jsou hry" in bub, f"[pixel5] po L1 domu odznak 🎮 ({badge}) a bublina „{bub[:30]}“")
        if bub:
            await pg.click("#tourok")
            await pg.wait_for_timeout(300)
        await pg.reload()
        await pg.wait_for_timeout(2500)
        bub2 = await pg.evaluate("()=>document.querySelector('.tourb p')?.textContent||''")
        ok("Tady jsou hry" not in bub2, f"[pixel5] bublina her podruhé ne{' – ' + bub2[:30] if bub2 else ''}")
        await ctx.close()
        # Z-116 c: dokončit L1 domu → hned Zpět a zavřít hru (časovače se ztratí) → znovu vstoupit = L2
        ctx, pg = await page(b, "pixel5", st(ch=1, lv=4, quiz={}, qs={}))
        await pg.evaluate("()=>{const c=C();c.qs={living:{step:5}};TOPIC.living[0].sents.forEach(x=>st(x.id).c=NEED-1);save();CityDebug.go('house')}")
        await pg.wait_for_timeout(900)
        n = await pg.evaluate("""()=>{const cards=[...document.querySelectorAll('#sl .card.cc')];const T=TOPIC.living[0];
          cards.forEach(cel=>{const cs=cel.querySelector('.cs').textContent;const it=T.sents.find(s=>cs.startsWith(tx(s,'cs')));const a=tx(it,L())[0];
            const i=cel.querySelector('textarea');i.focus();i.value=a;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});return cards.length}""")
        await pg.evaluate("()=>document.querySelector('[data-go=tomap]')?.click()")
        await pg.reload()
        await pg.wait_for_timeout(300)
        await pg.evaluate("()=>document.querySelector('#hPlay').click()")
        await pg.wait_for_timeout(900)
        await pg.evaluate("()=>CityDebug.go('house')")
        await pg.wait_for_timeout(700)
        cur = await pg.evaluate("()=>tCur('living')+1")
        ok(n > 0 and cur == 2, f"[pixel5] dům: L1 dokončený ({n} vět), hned Zpět a zavření hry → po návratu level {cur}")
        await ctx.close()
        # Z-151 počítač: na všech obrazovkách stejný rám (±2 px) a stránka bez svislého posuvníku
        SCR = [("mapa", "()=>CityDebug.go('map')"), ("zoo", "()=>CityDebug.go('zoo')"), ("farma", "()=>CityDebug.go('farm')"), ("dům", "()=>CityDebug.go('house')"),
               ("trh", "()=>CityDebug.go('market')"), ("postava", "()=>CityDebug.go('me')"), ("mazlíček", "()=>CityDebug.go('petv')"), ("obchod", "()=>CityDebug.go('shopb')"),
               ("lekce", "()=>{view='map';render();startLesson(true)}"), ("výklad", "()=>{CityDebug.go('map');explainOpen('plural')}")]
        for W, H in ((1366, 768), (1920, 1080)):
            ctx = await b.new_context(viewport={"width": W, "height": H})
            pg = await ctx.new_page()
            await pg.goto("file://" + os.path.join(ROOT, "index.html"))
            await pg.evaluate("s=>{localStorage.clear();localStorage.setItem('frazovy-trener-v1',s)}", json.dumps(st(ch=6, lv=24, b={"zoo": 1, "farm": 1, "market": 1, "shop": 1}, onb=3)))
            await pg.reload()
            await pg.wait_for_timeout(300)
            await pg.evaluate("()=>document.querySelector('#hPlay').click()")
            await pg.wait_for_timeout(1200)
            rs = {}
            for nm, js in SCR:
                await pg.evaluate("()=>{closeModal();const x=document.getElementById('xov');if(x){x.hidden=true;x.innerHTML=''}}")
                await pg.evaluate(js)
                await pg.wait_for_timeout(500)
                rs[nm] = await pg.evaluate("()=>{const r=document.getElementById('city').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),document.documentElement.scrollHeight>innerHeight+1]}")
            w0, h0 = rs["mapa"][0], rs["mapa"][1]
            badr = {k: v for k, v in rs.items() if abs(v[0] - w0) > 2 or abs(v[1] - h0) > 2 or v[2]}
            ok(not badr and abs(w0 / h0 - 16 / 9) < 0.01, f"[{W}×{H}] rám hry {w0}×{h0} na všech obrazovkách, bez posuvníku stránky{': ' + str(badr) if badr else ''}")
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
