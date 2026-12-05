#!/usr/bin/env python3
"""Z-140 mluvicí krok „🎤 Řekni to“ s podvrženým SpeechRecognition (vrátí zadaný text):
správně, špatně („Slyšel jsem…“), „🙊 Teď nemůžu mluvit“ (přepne na psaní, vypne mluvení na hodinu), po 3 chybách
„✍️ Napsat místo toho“ a prohlížeč bez podpory (žádný mluvicí krok, jen psaní). Výsledek: tests/out/speak.md.
  python3 tests/speak_check.py
"""
import asyncio, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import screen_check as S  # noqa: E402

FAKE = """window.__speakForce = 1; window.__say = [];
class FakeSR { constructor(){ this.lang=''; this.maxAlternatives=1; }
  start(){ setTimeout(()=>{ const alts=(window.__say||[]).map(t=>({transcript:t})); const r=[alts]; r[0]=alts;
    this.onresult && this.onresult({results:[alts]}); this.onend && this.onend(); }, 60); }
  abort(){} stop(){} }
window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR;"""
NOSR = "window.__speakForce = 1; delete window.SpeechRecognition; delete window.webkitSpeechRecognition; try { Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }) } catch (e) {}"  # bez SR i bez mikrofonu pro Whisper
res = []


def ok(c, m):
    res.append(("✅" if c else "❌") + " " + m)


async def lesson(b, init):
    s = S.st(lv=2, onb=3, ch=1)
    for c in s["city2"].values():
        c["pet"] = {"kind": "dog", "name": "Rex", "fed": "2999-01-01"}
    ctx, pg = await S.page(b, "pixel5", s)
    await pg.add_init_script(init)
    await pg.reload()
    await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{const b=document.querySelector('#hPlay');if(b)b.click()}")
    await pg.wait_for_timeout(700)
    # kolo je náhodné: v kap. 1–2 smí mluvit jen víceslabičné slovo, tak kolo případně zopakovat
    for _ in range(8):
        await pg.evaluate("()=>{A.S.speakPriv=1;save();startLesson(false);LS.learn=0;render()}")
        await pg.wait_for_timeout(500)
        if init == NOSR or await pg.evaluate("()=>!!document.querySelector('.spkp')"):
            break
        await pg.evaluate("()=>{view='map';render()}")
    return ctx, pg


ANS = "()=>{const cs=[...document.querySelectorAll('#lList .card')];const i=cs.findIndex(c=>c.querySelector('.spkp'));return i<0?null:tx(LS.items[i],L())[0]}"


async def main():
    from playwright.async_api import async_playwright

    async with async_playwright() as p:
        b = await p.chromium.launch()
        b._pw = p
        # správně
        ctx, pg = await lesson(b, FAKE)
        a = await pg.evaluate(ANS)
        ok(a is not None, f"kap. 1: v levelu je mluvicí krok (odpověď „{a}“)")
        if a:
            await pg.evaluate(f"()=>window.__say=['uh', {json.dumps(a.lower() + '.')}]")
            await pg.click(".spkbtn")
            await pg.wait_for_timeout(500)
            st = await pg.evaluate("()=>{const c=document.querySelector('.spkp').closest('.card');return [c.classList.contains('ok'), (C().day||{}).spoke||0]}")
            ok(st[0] and st[1] == 1, f"správně (druhá z alternativ, bez interpunkce) = hotovo, řečeno nahlas {st[1]}")
        await ctx.close()
        # špatně, 3× → Napsat místo toho
        ctx, pg = await lesson(b, FAKE)
        await pg.evaluate("()=>window.__say=['beer']")
        await pg.click(".spkbtn")
        await pg.wait_for_timeout(400)
        m = await pg.evaluate("()=>document.querySelector('.spkmsg').textContent")
        ok("Slyšel jsem: beer" in m, f"špatně ukáže, co slyšel: „{m[:50]}“")
        for _ in range(2):
            await pg.click(".spkbtn")
            await pg.wait_for_timeout(400)
        tb = await pg.evaluate("()=>!!document.querySelector('.spkp [data-x=type]')")
        ok(tb, "po 3 chybách „✍️ Napsat místo toho“")
        await pg.click(".spkp [data-x=type]")
        await pg.wait_for_timeout(300)
        vis = await pg.evaluate("()=>{const c=[...document.querySelectorAll('#lList .card')].find(c=>!c.querySelector('.spkp')&&!c.classList.contains('spkon'));return !!document.querySelector('#lList .card .field') && !document.querySelector('.spkon')}")
        ok(vis, "přepnuto na psaní (pole je vidět)")
        await ctx.close()
        # Teď nemůžu mluvit
        ctx, pg = await lesson(b, FAKE)
        await pg.click(".spkp [data-x=mute]")
        await pg.wait_for_timeout(300)
        r = await pg.evaluate("()=>[!document.querySelector('.spkp'), A.S.speakMute>CLOCK.now()+3e6, speakCan()]")
        ok(r[0] and r[1] and not r[2], "„🙊 Teď nemůžu mluvit“: krok je psaní a mluvení je hodinu vypnuté")
        await ctx.close()
        # bez podpory
        ctx, pg = await lesson(b, NOSR)
        r = await pg.evaluate("()=>[!!document.querySelector('.spkp'), document.querySelectorAll('#lList textarea').length]")
        ok(not r[0] and r[1] > 0, f"prohlížeč bez rozpoznávání řeči: žádný mluvicí krok, {r[1]} polí k psaní")
        await ctx.close()
        await b.close()
    bad = [r for r in res if r.startswith("❌")]
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    open(os.path.join(HERE, "out", "speak.md"), "w").write("# Mluvicí krok (Z-140)\n\n" + "\n".join("- " + r for r in res) + "\n")
    print("\n".join(res))
    sys.exit(1 if bad else 0)


asyncio.run(main())
