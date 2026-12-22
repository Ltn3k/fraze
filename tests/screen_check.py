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
        c.setdefault("htour", {"me": 1})  # 14. 12. okno „Co tu najdeš“ zvlášť
    return s


NEW = dict(ch=1, lv=3, pet={"kind": "dog", "name": "Rex", "t": 0}, b={}, slots={}, quiz={}, zoo2=None, stSkip=1, pend={"main": 5})
VIEWS = ["map", "farm", "zoo", "house", "market", "me", "petv"]
INNER0 = {"map", "farm", "zoo"}  # tady se nesmí posouvat ani obsah (trh má od Z-142 f učení pod scénou)


async def page(b, dev, s):
    if dev == "pixel5":
        d = dict(b._pw.devices["Pixel 5"])
        d.pop("default_browser_type", None)
        ctx = await b.new_context(**d)
    elif dev == "desk":  # Z-180 počítač
        ctx = await b.new_context(viewport={"width": 1280, "height": 800})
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
            # Z-168 a: dům a hlavní budova jsou na mapě jeden objekt → prohlídka má 1 bublinu
            ok(n == 1 and tour == 1 and not bad, f"[{dev}] úvodní prohlídka jen z toho, co na mapě je: {n} bublina „Rozumím“, celá na obrazovce{' – mimo: ' + ', '.join(bad) if bad else ''}")
            await pg.wait_for_timeout(500)
            t1 = await pg.evaluate("()=>document.querySelector('.onbtip')?.textContent||''")
            ok("Kapitola 1" in t1, f"[{dev}] po prohlídce ukazatel „{t1.strip()}“")
            await ctx.close()
        # Z-129 postava s puntíkem: klepnutí (tap) na střed postavy i na puntík otevře postavu
        for dev in ("pixel5", "small"):
            for where in ("svg [data-act=me]", ".mico[data-act=me]"):
                ctx, pg = await page(b, dev, st(**{**NEW, "lv": 2, "onb": 1, "slots": {"zoo": 1}}))  # Z-161 po kap. 1 by se jinak vybírala parcela pro zoo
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
                    # Z-168 a: plocha postavy je záměrně úzká (≈40 px), ať nebere klepnutí na pravý okraj domu
                    if "svg" in where:
                        ok(v == "me" and 32 <= hit[0] <= 60 and hit[1] >= 60, f"[{dev}] klepnutí na postavu otevře {v} (plocha {round(hit[0])}×{round(hit[1])} px)")
                    else:  # 13. 12. (bf840f2): neviditelná ikonka úkolu klepnutí nechytá – klepe se na samotnou postavu / budovu
                        pe = await pg.evaluate("()=>getComputedStyle(document.querySelector('#cityBody .mico[data-act=me]')).pointerEvents")
                        ok(pe == "none" or v == "me", f"[{dev}] neviditelná ikonka u postavy nechytá klepnutí (pointer-events {pe}, otevře {v})")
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
        # Z-157 ranní okno: dnešní postup max. 5 kroků (Z-174 a: krmení, krmení budovy, 2 sloty, gramatika), bez posouvání; po zavření jiskry jen u prvního kroku
        mo = await pg.evaluate("""async()=>{const c=C();closeModal();c.pet.fed='2000-01-01';delete c.morn;c.ch=3;c.lv=13;save();view='map';render();
          await new Promise(r=>setTimeout(r,1300));const m=document.querySelector('#cmodal:not([hidden]) .morn');if(!m)return {};
          const box=document.getElementById('cmodalBody');const steps=m.querySelectorAll('.mplan li').length,scroll=box.scrollHeight>box.clientHeight+2;
          m.querySelector('[data-close]').click();await new Promise(r=>setTimeout(r,900));
          return {steps,scroll,spk:document.querySelectorAll("#cityBody .spk[data-pts]").length,bub:document.querySelector('#cityBody .gbub')?.textContent||''}}""")
        # 13. 12. (Jakub): průvodce dnem jen jiskrami, bez bubliny s textem
        ok(mo.get("steps", 0) in (2, 3, 4, 5) and not mo.get("scroll") and mo.get("spk") == 1 and not mo.get("bub"), f"[pixel5] ranní okno: {mo}")
        # Z-159 karta konce dne na jednu obrazovku, bez Cesty městem, minihry bez odměny, truhla nahoře
        de = await pg.evaluate("""async()=>{closeModal();const d=dayS();d.lock=1;d.fg=1;save();view='map';render();dayEndCard();await new Promise(r=>setTimeout(r,300));
          const m=document.querySelector('#cmodal:not([hidden]) .evw');if(!m)return {};const box=document.getElementById('cmodalBody');
          const r={scroll:box.scrollHeight>box.clientHeight+2,road:/Cesta městem/.test(m.textContent),free:/jen pro radost/.test(m.textContent),chest:!!m.querySelector('.dchest')};
          closeModal();d.lock=0;d.fg=0;save();return r}""")
        ok(de and not de.get("scroll") and not de.get("road") and de.get("free") and de.get("chest"), f"[pixel5] karta konce dne: {de}")
        # Z-154 odemčená nepostavená budova: okno „Postavit“, dvě postupně, další den připomínka
        bo = await pg.evaluate("""async()=>{const c=C();c.ch=6;c.slots={zoo:1,market:5};c.bOff={};closeModal();save();view='map';render();
          const w=(ms)=>new Promise(r=>setTimeout(r,ms));const h=()=>document.querySelector('#cmodal:not([hidden]) .boffer h2')?.textContent||'';
          buildOffer();const a=h();document.querySelector('#bolater').click();await w(500);const b2=h();document.querySelector('#bolater').click();await w(500);
          const none=h();for(const k in c.bOff)c.bOff[k]='2000-01-01';buildOffer();const rem=h();closeModal();return {a,b:b2,none,rem}}""")
        ok("Farma" in bo["a"] and "Obchod" in bo["b"] and not bo["none"] and "čeká" in bo["rem"], f"[pixel5] nová budova: okno „{bo['a']}“ → „{bo['b']}“, další den „{bo['rem']}“")
        # Z-155 zamčený level v budově: zešedlá scéna s důvodem, jen Procvičovat a Hry, 🔒 u šipky řekne důvod
        rl = await pg.evaluate("""async()=>{const c=C();c.ch=5;c.quiz=c.quiz||{};c.quiz[tKey('pet',0)]=1;delete c.quiz[tKey('pet',1)];c.tsel={};const d=dayS();d.nl=DAY_NEW;d.nm=DAY_MAIN;d.nb=DAY_BLD;save();LFS='pet';CityDebug.go('petv');
          await new Promise(r=>setTimeout(r,400));const g=document.getElementById('game');
          return {scene:!!g.querySelector('.lockv .scene svg'),why:g.querySelector('.lockov b')?.textContent||'',btns:[...g.querySelectorAll('.lockbtns .btn')].map(b=>b.textContent.trim()),
            arrow:(lockWhy('pet',2)||{}).t||''}}""")
        ok(rl.get("scene") and "hotové" in rl["why"] and len(rl["btns"]) == 2 and "level 2" in rl["arrow"], f"[pixel5] zamčený level mazlíčka: scéna zešedlá, „{rl['why']}“, tlačítka {rl['btns']}, šipka „{rl['arrow']}“")
        await pg.evaluate("()=>{const d=dayS();d.nl=0;d.nm=0;d.nb=0;save()}")
        # Z-152 velký výklad před první lekcí tématu (kap. 3 „Jeden a víc“): přeskočit až od Shrnutí, pak lekce
        rx = await pg.evaluate("""async()=>{const c=C();closeModal();c.ch=1;c.cw={1:1,2:1};c.lv=LV.findIndex(l=>gKey(l)==='2_1')+1;c.learned={};c.xpl={};const d=dayS();d.nl=0;d.lock=0;save();
          startLesson(false);await new Promise(r=>setTimeout(r,400));const B=document.getElementById('cityBody');
          const has=!!B.querySelector('.xpl'),skip0=!!B.querySelector('#xx');let n=0;
          while(!B.querySelector('#xx')&&n<10){B.querySelector('#xnext').click();n++;await new Promise(r=>setTimeout(r,60))}
          const sumK=B.querySelector('.xkick').textContent;B.querySelector('#xx').click();await new Promise(r=>setTimeout(r,300));
          return {has,skip0,sumK,gone:!B.querySelector('.xpl'),seen:!!C().xpl.plural,bulb:!!B.querySelector('.gbulb')}}""")
        ok(rx["has"] and not rx["skip0"] and "Shrnutí" in rx["sumK"] and rx["gone"] and rx["seen"] and rx["bulb"], f"[pixel5] výklad „Jak se to tvoří“ před 1. lekcí množného čísla: {rx}")
        await ctx.close()
        # Z-185 / Z-186 / Z-187 / Z-189 (beta 15. 12.): klikací vylepšení, štítky po ▶, záložky obchodu, lišta mapy,
        # Nakrmit nad kartou, tabule zakázek s odpočtem, silnice a doprava
        GO = """async([v,pre])=>{closeModal();const c=C();c.pet.fed=CLOCK.today();c.ddDay=CLOCK.today();c.quiz=c.quiz||{};eval(pre||'');save();
          LFS=null;document.body.classList.remove('lfs');CityDebug.go(v);await new Promise(r=>setTimeout(r,1100));closeModal();await new Promise(r=>setTimeout(r,300));}"""
        MK = "TOPIC.market.forEach((_,i)=>c.quiz[tKey('market',i)]=1);c.quiz.farm=1;eco().inv={apple:30,tomato:4};const z=zoo2();z.own=z.own||{};z.own.lion=1;(z.bought||(z.bought={})).lion=CLOCK.now()-3*864e5"
        for dev in ("desk", "pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=7, lv=29, coins=3000))
            for v in ("farm", "zoo", "market"):
                await pg.evaluate(GO, [v, MK])
                r = await pg.evaluate("""()=>{const u=[...document.querySelectorAll('.thead .upn')].filter(x=>x.getBoundingClientRect().width);const hit=u.map(x=>{const q=x.getBoundingClientRect();if(q.right>innerWidth||q.left<0)return 'mimo';const e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return !!(e&&e.closest('.upn'))});
                  const b=document.querySelector('.bfbub'),s=document.querySelector('.slab');let ov=false;if(b&&s){const p=b.getBoundingClientRect(),q=s.getBoundingClientRect();ov=p.left<q.right&&p.right>q.left&&p.top<q.bottom&&p.bottom>q.top}
                  const bc=document.querySelector('.bchips');return {n:u.length,ok:hit.filter(x=>x===true).length,hit,bfOverSlab:ov,chipsCut:bc?bc.scrollWidth>bc.clientWidth+1:false}}""")
                ok(r["n"] > 0 and r["ok"] >= 1 and r["hit"][0] is True and not r["bfOverSlab"] and (dev == "desk" or not r["chipsCut"]),
                   f"[{dev}] {v}: čip dalšího nákupu jde klepnout (Z-198 b), Nakrmit nezakrývá kartu levelu, čipy hlavičky celé: {r}")
                if v == "market":
                    o = await pg.evaluate("""()=>{const os=ordersTick().filter(o=>o.b==='market');const cb=document.getElementById('cityBody');
                      const t=[...document.querySelectorAll('.mkor .ordt')].map(x=>x.textContent);return {n:os.length,t,scroll:cb.scrollHeight>cb.clientHeight+2}}""")
                    ok(o["n"] == 0 or (len(o["t"]) == o["n"] and all("⏳" in x for x in o["t"])),
                       f"[{dev}] trh: každá zakázka na tabuli má odpočet ⏳: {o}")
            if dev != "desk":
                h = await pg.evaluate("""async()=>{closeModal();view='map';render();await new Promise(r=>setTimeout(r,900));closeModal();const L=[...document.querySelectorAll('.hud.l > *')].map(e=>e.getBoundingClientRect().right),R=[...document.querySelectorAll('.hud.r > *')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect().left);
                  return {l:Math.round(Math.max(...L)),r:Math.round(Math.min(...R))}}""")
                ok(h["r"] > h["l"], f"[{dev}] mapa: horní lišta – mince a sklad nepřekryjí ⚙️ a 🔊: {h}")
                await pg.evaluate(GO, ["store", "c.b=Object.assign(c.b||{},{shop:1})"])
                t = await pg.evaluate("()=>{const el=document.querySelector('.dmodes.cats');if(!el)return {};el.scrollLeft=0;const b=el.firstElementChild.getBoundingClientRect(),r=el.getBoundingClientRect();return {cut:b.left<r.left-1,first:el.firstElementChild.textContent.trim().slice(0,14)}}")
                ok(not t.get("cut"), f"[{dev}] obchod: první záložka není vlevo useknutá: {t}")
            # Z-185 d: štítky po ▶ Učit se (scéna se počítala ve skrytém okně)
            for v in ("me", "house"):
                lb = await pg.evaluate("""async(v)=>{closeModal();const c=C();c.quiz=c.quiz||{};c.quiz[tKey(v==='me'?'body':'living',0)]=1;save();LFS=null;document.body.classList.remove('lfs');CityDebug.go(v);await new Promise(r=>setTimeout(r,1000));closeModal();
                  const go=document.querySelector('.hubgo');if(!go)return {nohub:1};go.click();await new Promise(r=>setTimeout(r,1100));const sc=document.querySelector('#learnfs .scene');if(!sc)return {noscene:1};const R=sc.getBoundingClientRect();
                  const bad=[...sc.querySelectorAll('.frame')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.left<R.left-1||q.right>R.right+1)}).map(e=>e.textContent.trim().slice(0,10));
                  const nx=document.querySelector('#learnfs .gbtns button');const q=nx?nx.getBoundingClientRect():null;return {bad,next:q?Math.round(q.bottom)<=innerHeight:false}}""", v)
                ok(not lb.get("bad") and lb.get("next") and "nohub" not in lb, f"[{dev}] {v}: po ▶ Učit se štítky celé a „Další“ vidět: {lb}")
            # Z-189 náhled silnice: podklad se silnicí, vlak a auto pod budovami, nejsou klikací
            rd = await pg.evaluate("""async()=>{closeModal();A.S.silnice=true;view='map';render();await new Promise(r=>setTimeout(r,2500));closeModal();
              const img=document.querySelector('svg.map > image').getAttribute('href');const v=[...document.querySelectorAll('.traffic .veh')];const tr=document.querySelector('.traffic');
              const order=[...tr.parentNode.children].indexOf(tr);const r={road:/silnice/.test(img),veh:v.length,pe:getComputedStyle(tr).pointerEvents,order,train:v.filter(x=>x.id.startsWith('tr')&&x.style.opacity==='1').length};
              A.S.silnice=false;render();return r}""")
            ok(rd["road"] and rd["veh"] == 4 and rd["pe"] == "none" and rd["order"] == 1 and rd["train"] >= 3,
               f"[{dev}] silnice (?silnice=1): podklad se silnicí, vlak + auto pod budovami, neklikací: {rd}")
            await ctx.close()

        # Z-184 konec dne: zamčená mapa, dlaždice a večerní okno bez posouvání (počítač 1280×800, 1366×768, Pixel 5)
        for dev, vw in (("desk", None), ("desk", (1366, 768)), ("pixel5", None)):
            ctx, pg = await page(b, dev, st(ch=5, lv=20, coins=300))
            if vw:
                await pg.set_viewport_size({"width": vw[0], "height": vw[1]})
            nm = f"{vw[0]}×{vw[1]}" if vw else dev
            await pg.evaluate("""async()=>{closeModal();const c=C();c.pet.fed=CLOCK.today();c.pet.fedCal=calToday();c.ddDay=CLOCK.today();delete A.S.contCal;delete A.S.contN;
              const d=dayS();d.lock=1;d.fg=1;d.card=1;save();view='map';render();}""")
            await pg.wait_for_timeout(900)
            await pg.evaluate("()=>closeModal()")
            await pg.wait_for_timeout(300)
            lk = await pg.evaluate("""async()=>{const ban=document.querySelector('.dayban');if(!ban)return {};const r=ban.getBoundingClientRect();
              // klepnutí na budovu za dlaždicí (hlavní budova / zoo) nic neotevře
              const hb=document.querySelector('#cityBody [data-b],#cityBody .bld,#cityBody [data-act="main"]');let hit='';
              if(hb){const q=hb.getBoundingClientRect();const e=document.elementFromPoint(q.left+q.width/2,Math.min(q.top+q.height/2,r.top-4));hit=e?String(e.className.baseVal??e.className):''}
              const v0=view;document.elementFromPoint(innerWidth*0.12,innerHeight*0.3)?.dispatchEvent(new MouseEvent('click',{bubbles:true}));await new Promise(r=>setTimeout(r,300));
              const modal=!document.getElementById('cmodal').hidden;closeModal();
              const back=document.elementFromPoint(...(()=>{const q=document.querySelector('.hud.l .hb').getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})());
              return {lock:!!document.querySelector('.daylock'),view:view===v0,modal,hit,top:!!(back&&back.closest('.hud.l')),out:r.bottom>innerHeight||r.top<0,
                scroll:document.scrollingElement.scrollHeight>innerHeight+1,play:document.querySelector('.dayban .dbplay')?.getBoundingClientRect().height||0}}""")
            ok(lk.get("lock") and lk.get("view") and not lk.get("modal") and lk.get("top") and not lk.get("out") and not lk.get("scroll") and lk.get("play", 0) >= 40,
               f"[{nm}] konec dne: mapa zamčená, klepnutí mimo dlaždici nic neotevře, horní lišta jde, dlaždice celá: {lk}")
            ev = await pg.evaluate("""async()=>{document.querySelector('.dayban .dbplay').click();await new Promise(r=>setTimeout(r,500));
              const m=document.querySelector('#cmodal:not([hidden]) .evw');if(!m)return {};const box=document.getElementById('cmodalBody'),q=box.getBoundingClientRect();
              return {tiles:m.querySelectorAll('.evt3 .evt').length,scroll:box.scrollHeight>box.clientHeight+2,out:q.bottom>innerHeight+1||q.top<-1,
                cont:m.querySelector('#dcont')?.textContent||'',bonus:m.querySelector('[data-go="bonus"]')?.textContent||''}}""")
            ok(ev.get("tiles") == 3 and not ev.get("scroll") and not ev.get("out") and "2×" in ev.get("cont", "") and "/4" in ev.get("bonus", ""),
               f"[{nm}] večerní okno: 3 dlaždice, bez posouvání, Pokračovat 2×, bonus X/4: {ev}")
            if dev == "pixel5":
                c3 = await pg.evaluate("""async()=>{const r=[];for(let i=0;i<3;i++){closeModal();const d=dayS();d.lock=1;d.fg=1;d.card=1;save();r.push(contCan());if(contCan())contGo()}
                  closeModal();dayS().lock=1;dayS().fg=1;save();dayEndCard();await new Promise(r=>setTimeout(r,300));
                  const t=document.querySelector('#cmodal .evw .cont')?.textContent||'';closeModal();
                  const d=dayS();d.bn=3;const b4=!!bonusNext();d.bn=4;const b5=!!bonusNext();return {r,t,b4,b5}}""")
                ok(c3["r"] == [True, True, False] and "Zase zítra" in c3["t"] and c3["b4"] and not c3["b5"], f"[pixel5] 2× Pokračovat hned, potřetí „Zase zítra“, 4 bonusové balíčky denně: {c3}")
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
        # 8. 12. (Jakub): žádné 🎮 u budov – hry jsou jen u truhly
        badge = await pg.evaluate("()=>!!document.querySelector('#cityBody .mgame')")
        bub = await pg.evaluate("()=>document.querySelector('.tourb p')?.textContent||''")
        ok(not badge, f"[pixel5] na mapě žádný odznak 🎮 ({badge})")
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
        await pg.evaluate("()=>{const c=C();c.qs={living:{step:5}};TOPIC.living[0].sents.forEach(x=>st(x.id).c=NEED-1);save();LFS='living';CityDebug.go('house')}")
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
        # Z-172 návrat po pauze: velký hlad (karta mazlíčka, ranní okno) a Z-173 okno truhly před / po „Pokračovat hned“
        for dev in ("pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=3, lv=13))
            fit = """()=>{const box=document.getElementById('cmodalBody');const m=document.querySelector('#cmodal:not([hidden])');if(!m)return null;
              const out=[...m.querySelectorAll('button')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1)}).length;
              return {scroll:box.scrollHeight>box.clientHeight+2,out,txt:m.textContent}}"""
            pa = await pg.evaluate("""async()=>{const c=C();closeModal();c.pet={kind:'dog',name:'Rex',fed:'2000-01-01'};dayS();c.prevDay=addDays(CLOCK.today(),-3);delete c.morn;save();view='map';render();
              await new Promise(r=>setTimeout(r,1300));return {n:feedSize(),morn:document.querySelector('#cmodal:not([hidden]) .morn')?.textContent||''}}""")
            mf = await pg.evaluate(fit)
            ok(pa["n"] == 18 and "velký hlad" in pa["morn"] and mf and not mf["scroll"] and mf["out"] == 0, f"[{dev}] ranní okno po pauze: krmení {pa['n']}, „velký hlad“ {'ano' if 'velký hlad' in pa['morn'] else 'ne'}, {mf and {k: mf[k] for k in ('scroll', 'out')}}")
            fb = await pg.evaluate("""async()=>{closeModal();CityDebug.go('petv');await new Promise(r=>setTimeout(r,500));const f=document.querySelector('#cityBody .feedbar');if(!f)return null;
              const r=f.getBoundingClientRect();return {t:f.textContent,n:petN(),cut:r.right>innerWidth+1||f.scrollWidth>f.clientWidth+2}}""")
            ok(fb and f"{fb['n']} slov" in fb["t"] and fb["n"] > 10 and not fb["cut"], f"[{dev}] krmení po pauze v pokoji mazlíčka: {fb}")
            # truhla: den uzavřený → „Pokračovat hned“; po použití „Zase zítra“
            await pg.evaluate("""()=>{closeModal();const c=C();c.pet.fed=CLOCK.today();c.pet.fedCal=calToday();delete A.S.contCal;dayS().lock=1;dayS().fg=1;dayS().card=1;save();view='map';render();dailyModal()}""")
            await pg.wait_for_timeout(400)
            c1 = await pg.evaluate(fit)
            has = await pg.evaluate("()=>!!document.querySelector('#cmodal #dcont')")
            ok(has and c1 and not c1["scroll"] and c1["out"] == 0, f"[{dev}] truhla po uzavřeném dni: „⏩ Pokračovat hned“ {has}, {c1 and {k: c1[k] for k in ('scroll', 'out')}}")
            await pg.evaluate("()=>{const d0=daysDone();window.__d0=d0;contGo();}")
            await pg.wait_for_timeout(1500)
            st2 = await pg.evaluate("()=>({morn:!!document.querySelector('#cmodal:not([hidden]) .morn'),hungry:petHungry(),dd:daysDone()-window.__d0})")
            await pg.evaluate("()=>{closeModal();const d=dayS();d.lock=1;save();contGo();closeModal();dayS().lock=1;save();render();dailyModal()}")  # Z-184 c druhé Pokračovat hned
            await pg.wait_for_timeout(400)
            c2 = await pg.evaluate(fit)
            off = await pg.evaluate("()=>document.querySelector('#cmodal .cont.off')?.textContent||''")
            ok(st2["morn"] and st2["hungry"] and st2["dd"] == 0 and "Zase zítra" in off and c2 and not c2["scroll"] and c2["out"] == 0, f"[{dev}] po „Pokračovat hned“: ranní okno {st2['morn']}, hlad {st2['hungry']}, daysDone +{st2['dd']}, tlačítko „{off.strip()}“")
            await ctx.close()
        # Z-174 ranní okno s krmením budovy, 🍖 v zoo a na farmě, okno krmení a sklizně (telefon i malý telefon)
        for dev in ("pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=3, lv=13))
            fit = """()=>{const box=document.getElementById('cmodalBody');const m=document.querySelector('#cmodal:not([hidden])');if(!m)return null;
              const out=[...m.querySelectorAll('button,img')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1)}).length;
              return {scroll:box.scrollHeight>box.clientHeight+2,out,txt:m.textContent}}"""
            prep = """()=>{const c=C();closeModal();c.pet={kind:'dog',name:'Rex',fed:'2000-01-01'};c.slots=Object.assign(c.slots||{},{zoo:c.slots&&c.slots.zoo!=null?c.slots.zoo:0,farm:c.slots&&c.slots.farm!=null?c.slots.farm:2});
              c.bt={};const q=c.quiz||(c.quiz={});[['zoo',0],['farm',0],['farm',1]].forEach(([k,i])=>q[tKey(k,i)]=true);const z=zoo2();z.own.fox=1;z.bought={fox:CLOCK.now()-5*864e5};
              farm2().fields[0]={crop:'potato',t:CLOCK.now()-3*864e5};dayS();delete c.morn;delete c.gd;save();view='map';render()}"""
            await pg.evaluate(prep)
            await pg.wait_for_timeout(1300)
            mo = await pg.evaluate(fit)
            bf = await pg.evaluate("()=>{const g=C().gd;return g&&g.s.filter(x=>x.k==='bf').map(x=>x.bid)}")
            ok(mo and bf and sorted(bf) == ["farm", "zoo"] and "hlad" in mo["txt"] and not mo["scroll"] and mo["out"] == 0, f"[{dev}] ranní okno s krmením budovy {bf}: {mo and {k: mo[k] for k in ('scroll', 'out')}}")
            for bid in ("zoo", "farm"):
                r = await pg.evaluate(f"""async()=>{{closeModal();eco().fedB={{}};CityDebug.go('{bid}');await new Promise(r=>setTimeout(r,700));const f=document.querySelector('#cityBody .bfbub');
                  const ch=document.querySelector('#cityBody .bchip.feed');if(!f)return {{bar:false,chip:!!ch}};const r=f.getBoundingClientRect();return {{bar:true,chip:!!ch,cut:r.right>innerWidth+1||r.bottom>innerHeight+1||f.scrollWidth>f.clientWidth+2,t:f.textContent}}}}""")
                ok(r["bar"] and not r["chip"] and not r.get("cut"), f"[{dev}] {bid}: bublina 🍖 Nakrmit, bez zdvojeného čipu 🍖 (Z-198 c): {r}")
                await pg.evaluate(f"()=>bFeed('{bid}')")
                await pg.wait_for_timeout(500)
                m = await pg.evaluate(fit)
                img = await pg.evaluate("()=>!!document.querySelector('#cmodal:not([hidden]) .mpic')")
                ok(m and img and not m["scroll"] and m["out"] == 0, f"[{dev}] okno krmení {bid}: obrázek {img}, {m and {k: m[k] for k in ('scroll', 'out')}}")
            await pg.evaluate("()=>{closeModal();const w=bfCrops()[0];wordRun('🌾 Sklizeň',[w],()=>closeModal())}")
            await pg.wait_for_timeout(400)
            m = await pg.evaluate(fit)
            ok(m and "Sklizeň" in m["txt"] and not m["scroll"] and m["out"] == 0, f"[{dev}] okno sklizně na farmě: {m and {k: m[k] for k in ('scroll', 'out')}}")
            await ctx.close()
        # Z-176 scéna postavy: levely Já 1–4 (kluk i holka) – štítky se nepřekrývají a nevyčnívají ze scény
        BODYCHK = """async(i)=>{const c=C();closeModal();const q=c.quiz||(c.quiz={});for(let j=0;j<i;j++)q[tKey('body',j)]=true;c.tsel=c.tsel||{};c.tsel.body=i;save();LFS='body';CityDebug.go('me');
          await new Promise(r=>setTimeout(r,900));const fr=[...document.querySelectorAll('#game .scene .frame')].map(f=>f.getBoundingClientRect()).filter(r=>r.width);
          const sc=document.querySelector('#game .scene')?.getBoundingClientRect();let ov=[];for(let a=0;a<fr.length;a++)for(let b=a+1;b<fr.length;b++){const A=fr[a],B=fr[b];
          if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ov.push(a+'×'+b)}
          const out=sc?fr.filter(r=>r.left<sc.left-2||r.right>sc.right+2||r.top<sc.top-2||r.bottom>sc.bottom+2).length:-1;return {n:fr.length,ov,out}}"""
        for dev in ("pixel5", "small"):
            for g in ("m", "f"):
                ctx, pg = await page(b, dev, st(ch=7, lv=30))
                await pg.evaluate(f"()=>{{P().g='{g}';save()}}")
                for i in range(4):
                    r = await pg.evaluate(BODYCHK, i)
                    ok(r["n"] >= 6 and not r["ov"] and r["out"] == 0, f"[{dev}] postava ({'kluk' if g == 'm' else 'holka'}) L{i + 1}: {r['n']} štítků, překryvy {r['ov'] or 'žádné'}, mimo scénu {r['out']}")
                await ctx.close()
        # Z-179 dům, postava, mazlíček: úvodní obrazovka (scéna, ▶ Učit se, čipy, bez rolování) a cvičení v learnFS
        # bez karet, čipů a odkazů na nákup; krok plánu dne pro budovu → rovnou cvičení
        HUBCHK = """async(v)=>{closeModal();LFS=null;document.body.classList.remove('lfs');CityDebug.go(v);await new Promise(r=>setTimeout(r,700));const cb=document.getElementById('cityBody');
          const go=document.querySelector('.hubgo');const r=go?go.getBoundingClientRect():null;
          const hub={go:!!go&&r.bottom<=innerHeight+1&&r.top>=0,chips:document.querySelectorAll('.hubchips .hchip').length,scroll:cb.scrollHeight>cb.clientHeight+2};
          go&&go.click();await new Promise(r=>setTimeout(r,500));const f=document.getElementById('learnfs');
          const bad=f?f.querySelectorAll('.ccard,#hinfo,#minfo,#pinfo,.bchips,.hchip').length:-1;
          return {...hub,lfs:!!f&&!f.hidden,bad,game:!!f&&!!f.querySelector('#game svg, #game .scene, #game .card')}}"""
        for dev in ("pixel5", "small", "desk"):
            ctx, pg = await page(b, dev, st(ch=5, lv=21))
            await pg.evaluate("()=>{const c=C();c.pet=c.pet||{kind:'dog',name:'Rex'};const q=c.quiz||(c.quiz={});q[tKey('living',0)]=true;q[tKey('body',0)]=true;q[tKey('body',1)]=true;c.b.shop=true;save()}")
            for v in ("house", "me", "petv"):
                r = await pg.evaluate(HUBCHK, v)
                ok(r["go"] and not r["scroll"] and r["lfs"] and r["bad"] == 0 and r["game"], f"[{dev}] {v}: úvodní obrazovka (▶ Učit se, rolování {r['scroll']}) → cvičení přes celou obrazovku bez karet ({r['bad']})")
            # krok plánu dne pro dům → rovnou cvičení
            a = await pg.evaluate("""async()=>{closeModal();LFS=null;const c=C();c.gd={d:CLOCK.today(),on:1,s:[{k:'b0',act:'house',bk:'living',bi:tCur('living'),t:'x',e:'🏠'}]};HUB_AUTO.living=null;save();CityDebug.go('house');
              await new Promise(r=>setTimeout(r,500));const f=document.getElementById('learnfs');const a=!!f&&!f.hidden;
              document.querySelector('[data-act=lfclose]')?.click();CityDebug.go('house');await new Promise(r=>setTimeout(r,300));const f2=document.getElementById('learnfs');return {a,again:!!f2&&!f2.hidden}}""")
            ok(a["a"] and not a["again"], f"[{dev}] krok plánu u domu → rovnou cvičení, podruhé týž den úvodní obrazovka: {a}")
            await ctx.close()
        # Z-180 sklad: košík v liště a panel skladu (bez rolování), na trhu sklad pod zakázkami (telefon na rozkliknutí)
        INVPREP = """()=>{const c=C();closeModal();c.slots=Object.assign(c.slots||{},{farm:2,market:1});c.bt={};const q=c.quiz||(c.quiz={});for(let i=0;i<11;i++)q[tKey('market',i)]=true;q[tKey('farm',0)]=true;
          eco().inv={apple:12,tomato:5,potato:9,corn:3,egg:4,milk:2,wool:3,strawberry:6,carrot:7,onion:2,cabbage:4,grapes:5};eco().t=eco().active=CLOCK.now();invSync();
          c.orders=[{id:'o1',b:'market',who:'Eva',g:{id:'apple',e:'🍎',cs:'jablka',en:'apples',es:'manzanas'},n:3},{id:'o2',b:'market',who:'Petr',g:{id:'potato',e:'🥔',cs:'brambory',en:'potatoes',es:'patatas'},n:12}];c.orderT={market:CLOCK.now(),zoo:CLOCK.now()};save();view='map';render()}"""
        for dev in ("pixel5", "small", "desk"):
            ctx, pg = await page(b, dev, st(ch=5, lv=21))
            await pg.evaluate(INVPREP)
            await pg.wait_for_timeout(600)
            hb = await pg.evaluate("()=>{const x=[...document.querySelectorAll('.invbtn')].find(x=>x.getBoundingClientRect().width);if(!x)return null;const r=x.getBoundingClientRect();return {t:x.textContent.trim(),in:r.right<=innerWidth+1&&r.top>=-1&&r.width>0}}")
            ok(hb and hb["in"] and "62" in hb["t"], f"[{dev}] košík skladu v liště: {hb}")
            await pg.evaluate("()=>invPanel()")
            await pg.wait_for_timeout(400)
            m = await pg.evaluate("""()=>{const box=document.getElementById('cmodalBody');const n=document.querySelectorAll('#cmodal .invt').length;return {n,scroll:box.scrollHeight>box.clientHeight+2,first:document.querySelector('#cmodal .invt b')?.textContent}}""")
            ok(m["n"] == 12 and not m["scroll"] and m["first"] == "12", f"[{dev}] panel skladu: {m}")
            await pg.evaluate("()=>{closeModal();CityDebug.go('market')}")
            await pg.wait_for_timeout(900)
            if dev != "desk":
                await pg.evaluate("()=>document.querySelector('[data-mkinv]')?.click()")
                await pg.wait_for_timeout(500)
            r = await pg.evaluate("""()=>{const b=document.querySelector('.mkord');if(!b)return null;const R=b.getBoundingClientRect(),s=document.querySelector('.slab')?.getBoundingClientRect();
              const ov=s&&R.left<s.right&&s.left<R.right&&R.top<s.bottom&&s.top<R.bottom;const sc=document.scrollingElement.scrollHeight>innerHeight+2||(document.getElementById('cityBody')||{}).scrollHeight>((document.getElementById('cityBody')||{}).clientHeight||0)+2;
              return {chips:b.querySelectorAll('.invc').length,mas:[...b.querySelectorAll('.mkot small')].map(x=>x.textContent.split('·')[0].trim()),ov:!!ov,sc,top:R.top>=0}}""")
            ok(r and r["chips"] == 12 and not r["ov"] and not r["sc"] and r["top"] and r["mas"][0].startswith("máš 12/3"), f"[{dev}] trh: sklad pod zakázkami {r}")
            await ctx.close()
        # Z-177 levely s 8 slovy (farma L4–L6, zoo L8): štítky se nepřekrývají a nevyčnívají z obrázku
        L8CHK = """async([bb,i])=>{const c=C();closeModal();const q=c.quiz||(c.quiz={});for(let j=0;j<i;j++)q[tKey(bb,j)]=true;c.slots=Object.assign(c.slots||{},{farm:2,zoo:0,market:1,cafe:4,station:7});c.bt={};c.tsel=c.tsel||{};c.tsel[bb]=i;save();CityDebug.go(bb);
          await new Promise(r=>setTimeout(r,800));const e=[...document.querySelectorAll('[data-act]')].find(x=>/Level \\d/.test(x.textContent));if(e)e.click();await new Promise(r=>setTimeout(r,1000));
          const fr=[...document.querySelectorAll('.frame')].map(f=>f.getBoundingClientRect()).filter(r=>r.width);let ov=[];for(let a=0;a<fr.length;a++)for(let b=a+1;b<fr.length;b++){const A=fr[a],B=fr[b];if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ov.push(a+'×'+b)}
          const sc=document.querySelector('#game svg')?.getBoundingClientRect();return {n:fr.length,want:TOPIC[bb][i].targets.length,ov,out:sc?fr.filter(r=>r.left<sc.left-2||r.right>sc.right+2).length:-1}}"""
        for dev in ("pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=11, lv=44))
            for bb, i in (("farm", 3), ("farm", 4), ("farm", 5), ("zoo", 7), ("market", 3), ("market", 4), ("market", 5), ("market", 7), ("market", 9), ("cafe", 0), ("cafe", 1), ("cafe", 2), ("cafe", 3), ("cafe", 4), ("cafe", 5), ("cafe", 6), ("cafe", 7), ("station", 0), ("station", 1), ("station", 2), ("station", 3), ("station", 4), ("station", 5)):  # Z-178 trh L4–L10, Z-190 kavárna
                r = await pg.evaluate(L8CHK, [bb, i])
                ok(r["n"] == r["want"] and not r["ov"] and r["out"] == 0, f"[{dev}] {bb} L{i + 1} ({r['want']} slov): překryvy {r['ov'] or 'žádné'}, mimo obrázek {r['out']}")
            await ctx.close()
        # Z-190 kavárna: úvodní obrazovka a rozhovor (poslech, výběr / dlaždice / psaní, ranní úkol) bez posouvání, tmavý text na světlém
        DLG = """async([i,phase])=>{const c=C();closeModal();const q=c.quiz||(c.quiz={});for(let j=0;j<8;j++)delete q[tKey('cafe',j)];for(let j=0;j<i;j++)q[tKey('cafe',j)]=true;
          c.slots=Object.assign(c.slots||{},{cafe:4});c.bt={};c.tsel={cafe:i};(c.htour||(c.htour={})).cafe=1;(c.qs||(c.qs={}))[tKey('cafe',i)]={step:6};save();
          LFS='cafe';CF_AUTO=CLOCK.today()+i;view='cafe';render();await new Promise(r=>setTimeout(r,700));
          if(phase>1){const n=TOPIC.cafe[i].dlg[0].lines.length;for(let k=0;k<n;k++){document.querySelector('[data-dlg=next]').click();await new Promise(r=>setTimeout(r,60))}}
          await new Promise(r=>setTimeout(r,400));const f=document.getElementById('learnfs');
          const sc=f.scrollHeight>f.clientHeight+2||document.scrollingElement.scrollHeight>innerHeight+2;
          const col=x=>getComputedStyle(x).color.match(/\\d+/g).slice(0,3).reduce((a,v)=>a+ +v,0);
          const t=[...document.querySelectorAll('.dlgt,.dlgcs,.dlgopt')].map(col),bg=[...document.querySelectorAll('.dlgb,.dlgopt')].map(x=>getComputedStyle(x).backgroundColor);
          const vis=s=>{const e=document.querySelector(s);if(!e)return false;const R=e.getBoundingClientRect();return R.width>0&&R.bottom<=innerHeight+1&&R.top>=0};
          return {sc,dark:t.length>0&&t.every(v=>v<330),light:bg.every(b=>!/rgb\\((\\d{1,2}|1\\d\\d), /.test(b)),ph:document.querySelector('.dlgph .on')?.textContent,
            opts:document.querySelectorAll('[data-o]').length,tiles:document.querySelectorAll('.dlgans [data-t]').length,inp:!!document.querySelector('.dlgans .ain'),
            vis:vis('[data-dlg=next]')||vis('.dlgans .dlgopt:last-child')||vis('.dlgans .tiles')||vis('[data-dlg=ok]')}}"""
        DLGWALK = """async([i])=>{const c=C();closeModal();const q=c.quiz||(c.quiz={});for(let j=0;j<8;j++)delete q[tKey('cafe',j)];for(let j=0;j<i;j++)q[tKey('cafe',j)]=true;
 c.slots=Object.assign(c.slots||{},{cafe:4});c.bt={};c.tsel={cafe:i};(c.htour||(c.htour={})).cafe=1;(c.qs||(c.qs={}))[tKey('cafe',i)]={step:6};save();
 LFS='cafe';CF_AUTO=CLOCK.today()+i;view='cafe';render();await new Promise(r=>setTimeout(r,600));
 const n=TOPIC.cafe[i].dlg[0].lines.length;for(let k=0;k<n;k++){document.querySelector('[data-dlg=next]').click();await new Promise(r=>setTimeout(r,40))}
 const out=[];const vis=e=>{if(!e)return false;const R=e.getBoundingClientRect(),B=(document.querySelector(".learnfs")||document.body).getBoundingClientRect();return R.width>0&&R.bottom<=Math.min(innerHeight,B.bottom)+1&&R.top>=0};
 for(let g=0;g<12;g++){await new Promise(r=>setTimeout(r,500));
   const ans=[...document.querySelectorAll('.dlgans [data-o],.dlgans [data-t],.dlgans .ain,.dlgans [data-dlg=ok]')];
   if(!ans.length){const f=document.querySelector('[data-dlg=fin]');out.push({end:1,fin:vis(f)});break}
   out.push({k:g,all:ans.every(vis),bad:ans.filter(x=>!vis(x)).length,n:ans.length});
   const h=document.querySelector('.dlgl.mine .dlgb.hid');const ln=TOPIC.cafe[i].dlg[0].lines[+h.closest('.dlgl').dataset.i];const t=ln.en;
   const o=[...document.querySelectorAll('[data-o]')].find(b=>b.textContent===t);
   if(o){o.click()}else if(document.querySelector('.dlgans .ain')){const a=document.querySelector('.dlgans .ain');a.value=t;a.dispatchEvent(new Event('input'));document.querySelector('[data-dlg=ok]')?.click()}
   else{for(const w of t.split(/\\s+/)){const b=[...document.querySelectorAll('.dlgans [data-t]')].find(x=>x.textContent===w&&!x.disabled);b&&b.click();await new Promise(r=>setTimeout(r,30))}}
   await new Promise(r=>setTimeout(r,1300));}
 return out}"""
        for dev in ("desk", "pixel5"):
            ctx, pg = await page(b, dev, st(ch=11, lv=60))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.evaluate("async()=>{const c=C();closeModal();c.slots=Object.assign(c.slots||{},{cafe:4});c.bt={};(c.htour||(c.htour={})).cafe=1;c.quiz[tKey('cafe',0)]=true;save();LFS=null;CF_AUTO=CLOCK.today()+1;view='cafe';render();await new Promise(r=>setTimeout(r,700))}")
            h = await pg.evaluate("()=>{const s=document.querySelector('.slab'),t=document.querySelector('.cafechips .hchip'),i=document.querySelector('.bscene .bldhead');const R=s&&s.getBoundingClientRect();return {slab:!!R&&R.bottom<=innerHeight&&R.width>0,talk:!!t,img:i&&i.naturalWidth>0,sc:document.scrollingElement.scrollHeight>innerHeight+2}}")
            ok(h["slab"] and h["talk"] and h["img"] and not h["sc"], f"[{dev}] kavárna: úvodní obrazovka {h}")
            for i, phase, what in ((0, 1, "poslech"), (0, 2, "výběr ze 3"), (3, 2, "dlaždice"), (5, 2, "psaní")):
                r = await pg.evaluate(DLG, [i, phase])
                want = {"poslech": True, "výběr ze 3": r["opts"] == 3, "dlaždice": r["tiles"] >= 3, "psaní": r["inp"]}[what]
                ok(want and not r["sc"] and r["dark"] and r["light"] and r["vis"], f"[{dev}] kavárna L{i + 1} rozhovor – {what}: {r}")
            # Z-194 b: celý rozhovor – u každé repliky hráče jsou všechny možnosti / dlaždice / políčko vidět v okně
            for i in (0, 3, 5):
                w = await pg.evaluate(DLGWALK, [i])
                ok(all(x.get("all", True) and x.get("fin", True) for x in w) and w and w[-1].get("end"), f"[{dev}] kavárna L{i + 1} celý rozhovor – odpověď vždy vidět: {w}")
            await pg.evaluate("async()=>{LFS=null;view='map';render();await new Promise(r=>setTimeout(r,300));bFeed('cafe');await new Promise(r=>setTimeout(r,700))}")
            m = await pg.evaluate("()=>({opts:document.querySelectorAll('[data-o],.dlgans [data-t],.dlgans .ain').length>0,swap:!!document.querySelector('[data-dlg=swap]'),morn:!!document.querySelector('.dlgmorn'),sc:document.getElementById('learnfs').scrollHeight>document.getElementById('learnfs').clientHeight+2})")
            ok(m["opts"] and not m["swap"] and m["morn"] and not m["sc"], f"[{dev}] kavárna: ranní úkol ☕ Obsluž první hosty {m}")
            ok(not errs, f"[{dev}] kavárna bez chyb v konzoli: {errs[:2]}")
            await ctx.close()
        # Z-194 e, f: v kroku Uč se „Další“ nezakrývá štítky slov (všechny levely budov); v Napiš / Doplň je políčko po otevření vidět
        LEARN = """async([k,i,step])=>{const c=C();closeModal();const q=c.quiz||(c.quiz={});for(let j=0;j<i;j++)q[tKey(k,j)]=true;
 c.slots=Object.assign(c.slots||{},{cafe:4,station:7});c.b.station=true;c.bt={};c.tsel={[k]:i};(c.htour||(c.htour={}))[k]=1;(c.qs||(c.qs={}))[tKey(k,i)]={step};save();
 LFS=k;view={living:'house',body:'me',pet:'petv'}[k]||k;render();await new Promise(r=>setTimeout(r,900));
 const nx=[...document.querySelectorAll('#learnfs button')].find(b=>/Další|Next|Hotovo/.test(b.textContent)&&b.getBoundingClientRect().width>0);
 const N=nx&&nx.getBoundingClientRect();const fr=[...document.querySelectorAll('#learnfs .frame, #learnfs .lbl, #learnfs [class*=label]')].filter(e=>e.getBoundingClientRect().width>0);
 const hid=N?fr.filter(e=>{const R=e.getBoundingClientRect();return R.bottom>N.top&&R.top<N.bottom&&R.right>N.left&&R.left<N.right}).map(e=>e.textContent.trim()):[];
 const inp=document.querySelector('#learnfs .ain, #learnfs input');const I=inp&&inp.getBoundingClientRect();
 const box=document.querySelector('#learnfs').getBoundingClientRect();
 return {next:N&&[Math.round(N.top),Math.round(N.bottom)],hid,frames:fr.length,inp:I&&[Math.round(I.top),Math.round(I.bottom)],vh:innerHeight,box:Math.round(box.bottom)}}"""
        OVL = """async([k,i,step])=>{const c=C();closeModal();const q=c.quiz||(c.quiz={});for(let j=0;j<20;j++)delete q[tKey(k,j)];for(let j=0;j<i;j++)q[tKey(k,j)]=true;
 c.slots=Object.assign(c.slots||{},{cafe:4,station:7});c.b.station=true;c.bt={};c.tsel={[k]:i};(c.htour||(c.htour={}))[k]=1;(c.qs||(c.qs={}))[tKey(k,i)]={step};save();
 LFS=k;view={living:'house',body:'me',pet:'petv'}[k]||k;render();await new Promise(r=>setTimeout(r,700));
 const fr=[...document.querySelectorAll('#learnfs .scene .frame')].filter(e=>{const R=e.getBoundingClientRect();return R.width>0&&getComputedStyle(e).display!=='none'&&!e.classList.contains('fdot')});
 const R=fr.map(e=>e.getBoundingClientRect());let n=0,ex=[];
 for(let a=0;a<R.length;a++)for(let b=a+1;b<R.length;b++){const A=R[a],B=R[b];const ox=Math.min(A.right,B.right)-Math.max(A.left,B.left),oy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(ox>3&&oy>3){n++;ex.push(fr[a].textContent.trim().slice(0,14)+'×'+fr[b].textContent.trim().slice(0,14))}}
 const sc=document.querySelector('#learnfs .scene');const fz=sc&&getComputedStyle(sc).getPropertyValue('--fz');
 return {n,ex:ex.slice(0,3),fz}}"""
        # Z-199 a: štítky se nepřekrývají (Uč se i Doplň, všechny levely, desk / pixel5 / 360 px)
        for dev in ("desk", "pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=11, lv=60))
            n = await pg.evaluate("()=>Object.fromEntries(['living','body','pet','zoo','market','farm','cafe','station'].map(k=>[k,TOPIC[k].length]))")
            bad = []
            for stp in (1, 4):
                for k, N in n.items():
                    for i in range(N):
                        r = await pg.evaluate(OVL, [k, i, stp])
                        if r["n"]:
                            bad.append((stp, k, i + 1, r["ex"]))
            ok(not bad, f"[{dev}] štítky ve scéně se nepřekrývají (Uč se, Doplň; {sum(n.values())} levelů) {bad[:4]}")
            await ctx.close()
        for dev in ("desk", "pixel5"):
            ctx, pg = await page(b, dev, st(ch=11, lv=60))
            n = await pg.evaluate("()=>Object.fromEntries(['living','body','pet','zoo','market','farm','cafe','station'].map(k=>[k,TOPIC[k].length]))")
            bad = []
            for k, N in n.items():
                for i in range(N):
                    r = await pg.evaluate(LEARN, [k, i, 1])
                    if r["hid"]:
                        bad.append((k, i + 1, r["hid"]))
            ok(not bad, f"[{dev}] Uč se: tlačítko Další nezakrývá štítky slov ({sum(n.values())} levelů) {bad[:4]}")
            bad = []
            for k, i in (("cafe", 0), ("cafe", 4), ("station", 2), ("market", 2), ("zoo", 3), ("farm", 1), ("living", 2), ("body", 1), ("pet", 1)):
                for stp in (3, 4):
                    r = await pg.evaluate(LEARN, [k, i, stp])
                    if r["inp"] and r["inp"][1] > min(r["vh"], r["box"]) + 1:
                        bad.append((k, i + 1, stp, r["inp"]))
            ok(not bad, f"[{dev}] Napiš / Doplň: políčko po otevření vidět {bad[:4]}")
            # Z-201 b: kvíz – otázka a políčko po otevření vidět (všechny budovy)
            qa = await pg.evaluate("()=>Object.entries(TOPIC).flatMap(([k,L])=>L.map((T,i)=>T.qa&&T.qa.length?[k,i]:null).filter(Boolean))")
            bad = []
            for k, i in qa:
                await pg.evaluate("([k])=>{const q=C().quiz||{};for(let j=0;j<20;j++)delete q[tKey(k,j)];save()}", [k])
                r = await pg.evaluate(LEARN, [k, i, 0])
                if not r["inp"] or r["inp"][1] > min(r["vh"], r["box"]) + 1:
                    bad.append((k, i + 1, r["inp"], r["box"]))
            ok(not bad, f"[{dev}] kvíz: políčko po otevření vidět ({len(qa)} kvízů) {bad[:4]}")
            await ctx.close()
        # Z-205 a, b: Přetáhni – všechna slova vidět bez posouvání; štítky – text nepřetéká ani se nepřekrývá a štítek nezakrývá svůj bod
        LBL = """()=>{const sc=document.querySelector('#learnfs .scene');if(!sc)return null;const svg=sc.querySelector('svg');const vb=svg.viewBox.baseVal;const S=svg.getBoundingClientRect();
const out=[];const fr=[...sc.querySelectorAll(':scope>.frame')].filter(f=>f.offsetParent);
const ins=(a,b)=>a.left>=b.left-1.5&&a.right<=b.right+1.5&&a.top>=b.top-1.5&&a.bottom<=b.bottom+1.5;
const ov=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1.5;
fr.forEach(f=>{const R=f.getBoundingClientRect();const ch=[];const tw=document.createTreeWalker(f,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){if(!n.textContent.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);const rr=rg.getBoundingClientRect();if(rr.width)ch.push({getBoundingClientRect:()=>rr})}
 ch.forEach(c=>{if(!ins(c.getBoundingClientRect(),R))out.push('ven:'+(f.innerText||'').replace(/\\s+/g,' ').slice(0,20))});
 const ovA=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))>0.4*Math.min(a.width*a.height,b.width*b.height);for(let i=0;i<ch.length;i++)for(let j=i+1;j<ch.length;j++)if(ovA(ch[i].getBoundingClientRect(),ch[j].getBoundingClientRect()))out.push('text:'+(f.innerText||'').replace(/\\s+/g,' ').slice(0,20));
 const t=TGT[+f.dataset.i];if(t&&t.ax!=null){const x=S.left+(t.ax-vb.x)/vb.width*S.width,y=S.top+(t.ay-vb.y)/vb.height*S.height;
  if(x>R.left+2&&x<R.right-2&&y>R.top+2&&y<R.bottom-2)out.push('obr:'+(f.innerText||'').replace(/\\s+/g,' ').slice(0,20))}});
return out}"""
        DRG = """()=>{const box=document.querySelector('#learnfs');const B=box.getBoundingClientRect();const bot=Math.min(innerHeight,B.bottom);
          const ch=[...document.querySelectorAll('#learnfs .tray .chipl')];return [ch.length,ch.filter(c=>{const r=c.getBoundingClientRect();return r.bottom>bot+1||r.top<B.top}).map(c=>c.textContent)]}"""
        for dev, lg, drag in (("desk", "en", 1), ("pixel5", "en", 1), ("small", "en", 1), ("pixel5", "es", 0)):
            ctx, pg = await page(b, dev, st(lg, ch=11, lv=60))
            lv = await pg.evaluate("()=>Object.entries(TOPIC).flatMap(([k,L])=>L.map((T,i)=>T.targets&&!T.qa?[k,i]:null).filter(Boolean))")
            bad_d, bad_l = [], []
            for k, i in lv:
                await pg.evaluate("([k])=>{const q=C().quiz||{};for(let j=0;j<20;j++)delete q[tKey(k,j)];save()}", [k])
                await pg.evaluate(LEARN, [k, i, 1])
                await pg.evaluate("([k,i])=>{window.TGT=(typeof TOPIC[k][i].targets==='function'?[]:TOPIC[k][i].targets)}", [k, i])
                r = await pg.evaluate(LBL)
                if r:
                    bad_l.append((k, i + 1, r[:2]))
                if drag:
                    await pg.evaluate(LEARN, [k, i, 2])
                    r = await pg.evaluate(DRG)
                    if r[1]:
                        bad_d.append((k, i + 1, r[1][:3]))
            ok(not bad_l, f"[{dev}/{lg}] Z-205 b štítky Uč se: text uvnitř, bez překryvu, nezakrývá svůj bod ({len(lv)} levelů) {bad_l[:4]}")
            if drag:
                ok(not bad_d, f"[{dev}] Z-205 a Přetáhni: všechna slova vidět bez posouvání ({len(lv)} levelů) {bad_d[:4]}")
            await ctx.close()
        # Z-205 f: hláška nahoře a po odchodu z mapy zmizí; zoo na počítači – 🍖 Nakrmit nezakrývá horní lištu
        for dev in ("desk", "pixel5"):
            ctx, pg = await page(b, dev, st(ch=8, lv=40))
            await pg.evaluate("()=>{closeModal();view='map';LFS=null;render();A.toast('Úkol dne splněn')}")
            await pg.wait_for_timeout(400)
            top = await pg.evaluate("()=>{const t=document.getElementById('toast');const R=t.getBoundingClientRect();return [t.classList.contains('on'),R.top<innerHeight/3]}")
            await pg.evaluate("()=>{C().b.zoo=true;save();view='zoo';render()}")
            await pg.wait_for_timeout(500)
            gone = await pg.evaluate("()=>!document.getElementById('toast').classList.contains('on')")
            bub = await pg.evaluate("""()=>{const b=document.querySelector('.bfbub');if(!b)return 'bez bubliny';const B=b.getBoundingClientRect();
              const hit=[...document.querySelectorAll('.thead .bchip,.thead .tt b,.thead .bstb')].filter(x=>{const R=x.getBoundingClientRect();return R.width&&R.right>B.left&&R.left<B.right&&R.bottom>B.top&&R.top<B.bottom}).map(x=>x.textContent.trim().slice(0,12));return hit}""")
            ok(top == [True, True] and gone and bub != "bez bubliny" and not bub, f"[{dev}] Z-205 f hláška nahoře {top}, po odchodu z mapy zmizí {gone}, 🍖 nezakrývá lištu {bub}")
            await ctx.close()
        # Z-203 c: chat s postavami – hlava na mapě nic nezakrývá; při psaní (klávesnice 300 px) zůstane řádek odpovědi,
        # Poslat a „Nevím“ vidět hned pod poslední zprávou a nic se samo nefokusuje
        for dev, lg in (("desk", "en"), ("pixel5", "es"), ("small", "en")):
            ctx, pg = await page(b, dev, st(lg, ch=1, lv=5))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.evaluate("()=>{const c=C();c.daysDone=3;c.pet=c.pet||{kind:'dog',name:'Rex'};c.pet.fed=CLOCK.today();c.chat={k:0,st:2,d:'',pos:0,log:[],h:0};save();closeModal();view='map';LFS=null;render()}")
            await pg.wait_for_timeout(500)
            hd = await pg.evaluate("""()=>{const h=document.querySelector('.chhead');if(!h)return 'chybí';const H=h.getBoundingClientRect();
              return [...document.querySelectorAll('#cityBody .hb,#cityBody .gchip,#cityBody .goal,#cityBody [data-act]:not(.chhead)')].filter(x=>{const R=x.getBoundingClientRect();return R.width&&R.right>H.left+2&&R.left<H.right-2&&R.bottom>H.top+2&&R.top<H.bottom-2}).map(x=>x.className.slice(0,20))}""")
            await pg.evaluate("()=>document.querySelector('.chhead').click()")
            for _ in range(8):
                await pg.wait_for_timeout(700)
                if await pg.evaluate("()=>!!document.querySelector('.chin')"):
                    break
                await pg.evaluate("()=>document.querySelector('#cgo')?.click()")
            foc = await pg.evaluate("()=>document.activeElement&&document.activeElement.classList.contains('chin')")
            W = 360 if dev == "small" else (393 if dev == "pixel5" else 1280)
            H = 440 if dev != "desk" else 800
            await pg.evaluate("()=>document.querySelector('.chin').focus()")
            await pg.set_viewport_size({"width": W, "height": H})
            await pg.wait_for_timeout(400)
            vis = await pg.evaluate("""()=>{const m=[...document.querySelectorAll('.chlog .chm')].pop().getBoundingClientRect();
              const r=['.chin','.chrow .btn','.chlink'].map(s=>{const R=document.querySelector(s).getBoundingClientRect();return R.top>=0&&R.bottom<=innerHeight+1});
              const gap=document.querySelector('.chrow').getBoundingClientRect().top-m.bottom;return [r,gap<200,scrollY]}""")
            ok(hd == [] and not foc and vis[0] == [True, True, True] and vis[1] and vis[2] == 0 and not errs,
               f"[{dev}/{lg}] Z-203 c chat: hlava nic nezakrývá {hd}, bez automatického fokusu {not foc}, při klávesnici odpověď/Poslat/Nevím vidět {vis} {errs[:1]}")
            await ctx.close()
        # Z-204 g: oznámení od postav – hlava a bublina nepřekrývají horní lištu, čip „Další“ ani budovy k klepnutí
        for dev, lg in (("desk", "en"), ("pixel5", "es"), ("small", "en")):
            ctx, pg = await page(b, dev, st(lg, ch=8, lv=40))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            r = await pg.evaluate("""async()=>{NEWS_OFF=false;closeModal();const c=C();c.morn=CLOCK.today();c.pet.fed=CLOCK.today();c.chat={k:9,st:1};
              const f=farm2();f.fields[0]={crop:'carrot',t:CLOCK.now()-30*36e5};c.ann=null;annS().mk=annS().d;save();view='map';LFS=null;render();
              await new Promise(r=>setTimeout(r,1500));const h=document.getElementById('annh');if(!h)return 'chybí';
              const hit=(A)=>[...document.querySelectorAll('#cityBody .hud .hb,#cityBody .goal,#cityBody [data-act^="b-"],#cityBody g[data-act],#cityBody .bld,#cityBody .chhead')].filter(x=>{const R=x.getBoundingClientRect();
                return R.width&&R.right>A.left+2&&R.left<A.right-2&&R.bottom>A.top+2&&R.top<A.bottom-2}).map(x=>(x.getAttribute('data-act')||x.className.baseVal||x.className).toString().slice(0,16));
              const out=[];h.querySelectorAll('.annhd,.annb').forEach(e=>out.push(...hit(e.getBoundingClientRect())));
              const B=document.getElementById('cityBody').getBoundingClientRect(),H=h.getBoundingClientRect();
              if(H.left<B.left||H.right>B.right+1)out.push('mimo rám');return out}""")
            await pg.evaluate("()=>{view='farm';render()}")
            await pg.wait_for_timeout(1300)
            farm = await pg.evaluate("()=>!!document.getElementById('annh')")
            ok(r == [] and not farm and not errs, f"[{dev}/{lg}] Z-204 oznámení: hlava a bublina nic nezakrývají {r}, na farmě se úroda neoznamuje {not farm} {errs[:1]}")
            await ctx.close()
        # Z-202: mezikrok „Jeden → víc“ (farma L1) – vejde se bez posouvání, výběr / dlaždice / psaní dojdou do kroku Přetáhni
        for dev, lg in (("desk", "en"), ("pixel5", "es"), ("small", "en"), ("small", "es")):
            ctx, pg = await page(b, dev, st(lg, ch=11, lv=60))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.evaluate("()=>{const q=C().quiz||{};for(let j=0;j<20;j++)delete q[tKey('farm',j)];save()}")
            r1 = await pg.evaluate(LEARN, ["farm", 0, 1])
            sg = await pg.evaluate("()=>[...document.querySelectorAll('#learnfs .frame b')].map(x=>x.textContent)")
            await pg.evaluate(LEARN, ["farm", 0, 1.5])
            await pg.wait_for_timeout(300)
            scr, modes = [], []
            for j in range(5):
                mode = await pg.evaluate("()=>document.querySelector('.omopts')?'pick':document.querySelector('.omsl')?'tile':'write'")
                modes.append(mode)
                pl = await pg.evaluate("j=>{const T=TOPIC.farm[0].targets.filter(t=>t.n>1&&t.one&&omNoun(t.one[L()]).split('|')[0]!==omNoun(String(t[L()]).split('|')[0]));return String(T[j][L()]).split('|')[0]}", j)
                if mode == "pick":
                    await pg.evaluate("pl=>[...document.querySelectorAll('.omopt')].find(b=>b.textContent===pl).click()", pl)
                elif mode == "tile":
                    for _ in range(3):
                        if await pg.query_selector(".omwork #omN"):
                            break
                        await pg.evaluate("pl=>{const sl=[...document.querySelectorAll('.omsl .slot')];const k=sl.findIndex(x=>!x.textContent);const got=sl.map(x=>x.textContent);for(const t of document.querySelectorAll('.tile:not(.used)')){if(L()==='es'){if(pl.split(' ')[k]===t.textContent){t.click();break}}else{const v=[...got.slice(0,k),t.textContent].join('');if(k===1?pl===v:pl.startsWith(v)&&pl.length>v.length){t.click();break}}}}", pl)
                        await pg.wait_for_timeout(150)
                else:
                    await pg.fill("#omI", pl)
                await pg.wait_for_timeout(1500)
                scr.append(await pg.evaluate("()=>{const f=document.querySelector('#learnfs');return document.documentElement.scrollHeight>innerHeight||f.scrollHeight>f.clientHeight+1}"))
                if not await pg.query_selector("#omN"):
                    break
                await pg.click("#omN")
                await pg.wait_for_timeout(250)
            stp = await pg.evaluate("()=>C().qs[tKey('farm',0)].step")
            ok(stp == 2 and modes[0] == "pick" and "tile" in modes and modes[-1] == "write" and not any(scr) and not errs and any(x in sg for x in ("apple", "la manzana")),
               f"[{dev}/{lg}] Z-202 Uč se v jednotném čísle {sg[:2]}, mezikrok {modes}, bez posouvání {scr}, dál krok {stp} {errs[:1]}")
            await ctx.close()
        # Z-198: nákupy budovy jako čip v liště (nic přes výběhy, nepřekrývá nadpis); šatník – obléknout klepnutím i tažením
        for dev in ("desk", "pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=8, lv=40, coins=300))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            for v in ("zoo", "farm", "market"):
                await pg.evaluate("v=>{closeModal();const c=C();c.b.zoo=c.b.farm=c.b.market=true;LFS=null;view=v;render()}", v)
                await pg.wait_for_timeout(400)
                r = await pg.evaluate("""()=>{const c=[...document.querySelectorAll('.thead .upn')].find(x=>x.getBoundingClientRect().width);if(!c)return {c:0};const R=c.getBoundingClientRect(),h=document.querySelector('.thead').getBoundingClientRect();
                  const ov=[...document.querySelectorAll('.thead .tt b,.thead .bstb small,.thead .bchip,.thead .gbtn')].filter(x=>x!==c).filter(x=>{const Q=x.getBoundingClientRect();return Q.width&&Q.bottom>R.top+1&&Q.top<R.bottom-1&&Q.right>R.left+1&&Q.left<R.right-1}).map(x=>x.className||x.tagName);
                  return {c:1,ov,in:R.left>=h.left&&R.right<=h.right+1,bar:!!document.querySelector('#cityBody .upgbar'),meat:!!document.querySelector('.thead .bchip.feed')&&!!document.querySelector('.bfbub')}}""")
                ok(r["c"] and not r["ov"] and r["in"] and not r["bar"] and not r["meat"], f"[{dev}] {v}: čip dalšího nákupu v liště, bez pruhu přes scénu {r}")
            await pg.evaluate("()=>{closeModal();view='zoo';render();[...document.querySelectorAll('.thead .upn')].find(x=>x.getBoundingClientRect().width).click()}")
            await pg.wait_for_timeout(300)
            n = await pg.evaluate("()=>document.querySelectorAll('#cmodal .upglist .upgc, .upglist .upgc').length")
            ok(n >= 2, f"[{dev}] okno vylepšení zoo: {n} položek")
            await pg.evaluate("""()=>{closeModal();const c=C();const q=c.quiz||(c.quiz={});TOPIC.body.forEach((_,j)=>j<4&&(q[tKey('body',j)]=true));P().clo={jeans:1};P().outfit='';save();view='me';render();wardrobeModal()}""")
            await pg.wait_for_timeout(400)
            await pg.click(".wardr .wi[data-w='t-shirt']")
            await pg.click(".wfig")
            it = await pg.query_selector(".wardr .wi[data-w='jeans']")
            await it.scroll_into_view_if_needed()
            bb, fb = await it.bounding_box(), await (await pg.query_selector(".wfig")).bounding_box()
            await pg.mouse.move(bb["x"] + 20, bb["y"] + 20)
            await pg.mouse.down()
            await pg.mouse.move(bb["x"] + 50, bb["y"] + 30, steps=3)
            await pg.mouse.move(fb["x"] + fb["width"] / 2, fb["y"] + fb["height"] / 2, steps=5)
            await pg.mouse.up()
            await pg.wait_for_timeout(200)
            o = await pg.evaluate("()=>JSON.stringify(P().outfit)")
            ok(o == '{"top":"t-shirt","bottom":"jeans"}' and not errs, f"[{dev}] šatník: klepnutím i tažením obléknuto {o} {errs[:1]}")
            await ctx.close()
        # Z-197 okno jména zvířete, 📰 novinky a čip dalšího cíle (bez překrytí lišty, bez posouvání)
        for dev in ("desk", "pixel5", "small"):
            ctx, pg = await page(b, dev, st(ch=7, lv=30, coins=500))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.evaluate("""async()=>{NEWS_OFF=false;closeModal();const c=C();const z=zoo2();z.own.fox=1;z.own.lion=1;z.bought={fox:CLOCK.now()-5*864e5,lion:CLOCK.now()-5*864e5};
              z.cards={fox:[1,1,1,1]};c.morn=CLOCK.today();c.pet.fed=CLOCK.today();save();view='map';render();await new Promise(r=>setTimeout(r,700));closeModal()}""")
            g = await pg.evaluate("""()=>{const g=document.querySelector('.hb.goal');if(!g)return {ok:false};const R=g.getBoundingClientRect();
              const ov=[...document.querySelectorAll('.hud .hb, .hud .invbtn')].filter(x=>x!==g&&!g.contains(x)).filter(x=>{const Q=x.getBoundingClientRect();return Q.width&&Q.bottom>R.top&&Q.top<R.bottom&&Q.right>R.left&&Q.left<R.right}).length;
              return {ok:true,ov,in:R.left>=0&&R.right<=innerWidth,txt:g.textContent}}""")
            ok(g["ok"] and not g["ov"] and g["in"], f"[{dev}] čip dalšího cíle nepřekrývá lištu: {g}")
            w = await pg.evaluate("""async()=>{goalsWin();await new Promise(r=>setTimeout(r,250));const m=document.querySelector('#cmodal .mbody, #mbody')||document.querySelector('#cmodal');const n=document.querySelectorAll('.goalc').length;
              const sc=[...document.querySelectorAll('#cmodal *')].some(e=>e.scrollHeight>e.clientHeight+2&&/auto|scroll/.test(getComputedStyle(e).overflowY));closeModal();return {n,sc}}""")
            ok(w["n"] >= 1 and not w["sc"], f"[{dev}] okno Co tě čeká bez posouvání: {w}")
            nm = await pg.evaluate("""async()=>{view='zoo';render();await new Promise(r=>setTimeout(r,1100));const i=document.querySelector('.nmin'),okb=document.querySelector('#nmok');
              if(!i)return {open:false};const dis=okb.disabled;i.value='Leo';i.dispatchEvent(new Event('input'));const en=!okb.disabled;okb.click();await new Promise(r=>setTimeout(r,300));
              const nm=Object.values(zoo2().names||{}).map(x=>x.n);closeModal();return {open:true,dis,en,nm}}""")
            ok(nm.get("open") and nm["dis"] and nm["en"] and "Leo" in nm["nm"], f"[{dev}] okno jména: prázdné nepustí, jméno se uloží {nm}")
            ns = await pg.evaluate("""async()=>{closeModal();view='map';render();await new Promise(r=>setTimeout(r,300));closeModal();newsMaybe(true);await new Promise(r=>setTimeout(r,300));
              const t=document.querySelector('.news .nwh'),i=document.querySelector('#cmodal .ain'),R=i&&i.getBoundingClientRect();return {t:t&&t.textContent,inp:!!R&&R.bottom<=innerHeight}}""")
            ok(ns["t"] and ns["inp"], f"[{dev}] 📰 Městské noviny: {ns}")
            ok(not errs, f"[{dev}] Z-197 bez chyb v konzoli: {errs[:2]}")
            await ctx.close()
        # Z-191 dev 📅 Skok na den N: po skoku na den 1, 12, 33, 44 jdou otevřít mapa i budovy bez chyb, stav sedí se simulací
        for dev in ("desk", "pixel5"):
            ctx, pg = await page(b, dev, st(ch=2, lv=9))
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            for n in (1, 12, 33, 44):
                r = await pg.evaluate("""async(n)=>{closeModal();const r=simJump(n);LFS=null;view='map';render();await new Promise(x=>setTimeout(x,500));closeModal();
                  const R=simPace(n,{after:1}),p=R.days[n-2]||{ch:0};const vs=['map','house','me','petv'].concat(['zoo','market','farm','cafe'].filter(k=>slots()[k]!=null&&bReady(k)));
                  const bad=[];for(const v of vs){try{LFS=null;view=v;render();await new Promise(x=>setTimeout(x,250));closeModal();if(!document.querySelector('#cityBody').children.length)bad.push(v)}catch(e){bad.push(v+': '+e.message)}}
                  view='map';render();return {r,simCh:p.ch,ch:C().ch,days:C().daysDone,bad,vs:vs.length}}""", n)
                ok(r["ch"] == max(r["simCh"], r["r"]["ch"]) and r["days"] == n - 1 and not r["bad"], f"[{dev}] 📅 skok na den {n}: {r['r']} · obrazovek {r['vs']} · chyby {r['bad'] or 'žádné'}")
            ok(not errs, f"[{dev}] 📅 skok bez chyb v konzoli: {errs[:2]}")
            u = await pg.evaluate("()=>{const ok=simUndo();return {ok,ch:C().ch}}")
            ok(u["ok"], f"[{dev}] ↩ Vrátit před skok: {u}")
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
