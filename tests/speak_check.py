#!/usr/bin/env python3
"""Z-140/Z-162 mluvení s podvrženým SpeechRecognition (vrátí zadaný text): krok učení 🎤 Řekni (před Napiš) –
správně, špatně („Slyšel jsem…“), po 3 chybách „✍️ Napsat místo toho“, „🙊 Teď nemůžu mluvit“; v Napiš 1. kolo
zelený mikrofon vedle pole (.micsq), 2. kolo jen psaní (přeškrtnutý mikrofon); prohlížeč bez podpory. tests/out/speak.md.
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


async def lesson(b, init, step=None, round2=False):
    """Level kap. 1 L2. step = krok učení (None = rovnou karty lekce, tj. Napiš po učení)."""
    s = S.st(lv=2, onb=3, ch=0)
    for c in s["city2"].values():
        c["pet"] = {"kind": "dog", "name": "Rex", "fed": "2999-01-01"}
    ctx, pg = await S.page(b, "pixel5", s)
    await pg.add_init_script(init)
    await pg.reload()
    await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{const b=document.querySelector('#hPlay');if(b)b.click()}")
    await pg.wait_for_timeout(700)
    rnd = "LS.items.forEach(i=>st(i.id).c=Math.max(st(i.id).c,1));C().lrv={k:C().lv+C().part,m:Object.fromEntries(LS.items.map(i=>[i.id,1]))};save();" if round2 else ""  # i opakovací věty (lrv)
    if step is None:
        await pg.evaluate(f"()=>{{A.S.speakPriv=1;save();startLesson(false);LS.learn=0;{rnd}render()}}")
    else:
        await pg.evaluate(f"()=>{{A.S.speakPriv=1;save();startLesson(false);LS.learn={step};render()}}")
    await pg.wait_for_timeout(600)
    return ctx, pg


# 🎤 Řekni: odpověď k české větě v zadání (.dqcs)
ANS = "()=>{const cs=document.querySelector('.dqcs')?.textContent;const it=LV[C().lv-1].w.find(i=>tx(i,'cs')===cs);return it?tx(it,L())[0]:null}"
SPKSTEP = "()=>{const n=LV[C().lv-1].w[0].t==='s'?7:6;return n-1}"


async def main():
    from playwright.async_api import async_playwright

    async with async_playwright() as p:
        b = await p.chromium.launch()
        b._pw = p
        # krok učení 🎤 Řekni (předposlední, před Napiš)
        ctx, pg = await lesson(b, FAKE, 1)
        spk = await pg.evaluate(SPKSTEP)
        await ctx.close()
        ctx, pg = await lesson(b, FAKE, spk)
        bar = await pg.evaluate("()=>document.querySelector('.stepbar span')?.textContent||''")
        ok("Řekni" in bar and await pg.locator(".dspk .spkbtn").count() == 1, f"krok učení {spk}: 🎤 Řekni s mikrofonem („{bar.strip()}“)")
        a = await pg.evaluate(ANS)
        n0 = await pg.evaluate("()=>document.querySelector('.dhint b')?.textContent")
        if a:
            await pg.evaluate(f"()=>window.__say=['uh', {json.dumps(a.lower() + '.')}]")
            await pg.click(".spkbtn")
            await pg.wait_for_timeout(1300)
            n1 = await pg.evaluate("()=>document.querySelector('.dhint b')?.textContent||'konec'")
            sp = await pg.evaluate("()=>(C().day||{}).spoke||0")
            ok(n1 != n0 and sp >= 1, f"správně (druhá alternativa, bez interpunkce) → další položka {n0} → {n1}, řečeno nahlas {sp}")
        else:
            ok(False, "Řekni: nenašel jsem odpověď k zadání")
        # špatně → Slyšel jsem…, po 3 chybách Napsat místo toho
        await pg.evaluate("()=>window.__say=['beer']")
        await pg.click(".spkbtn")
        await pg.wait_for_timeout(400)
        m = await pg.evaluate("()=>document.querySelector('.spkmsg')?.textContent||''")
        ok("Slyšel jsem: beer" in m, f"špatně ukáže, co slyšel: „{m[:50]}“")
        for _ in range(2):
            await pg.click(".spkbtn")
            await pg.wait_for_timeout(400)
        ok(await pg.locator(".spkp [data-x=type]").count() == 1, "po 3 chybách „✍️ Napsat místo toho“")
        await ctx.close()
        # Teď nemůžu mluvit → krok se přeskočí na Napiš, mluvení hodinu vypnuté
        ctx, pg = await lesson(b, FAKE, spk)
        await pg.click(".spkp [data-x=mute]")
        await pg.wait_for_timeout(500)
        r = await pg.evaluate("()=>[!document.querySelector('.spkp'), A.S.speakMute>CLOCK.now()+3e6, speakCan(), !document.querySelector('.dspk')]")
        ok(r[0] and r[1] and not r[2] and r[3], "„🙊 Teď nemůžu mluvit“: Řekni skončí, mluvení je hodinu vypnuté")
        await ctx.close()
        # Napiš, 1. kolo: mikrofon vedle pole (.micsq) vyplní pole
        ctx, pg = await lesson(b, FAKE)
        nm = await pg.locator("#lList .card .micsq").count()
        nf = await pg.locator("#lList .card textarea").count()
        ok(nm > 0 and nm == nf, f"1. kolo: u každého pole zelený mikrofon ({nm} z {nf})")
        a = await pg.evaluate("()=>{const c=document.querySelector('#lList .card');const i=[...document.querySelectorAll('#lList .card')].indexOf(c);return tx(LS.items[i],L())[0]}")
        await pg.evaluate(f"()=>window.__say=[{json.dumps(a)}]")
        await pg.click("#lList .card .micsq")
        await pg.wait_for_timeout(700)
        v = await pg.evaluate("()=>{const c=document.querySelector('#lList .card');return [c.querySelector('textarea')?.value||'', c.classList.contains('ok')]}")
        ok(v[0].lower().strip(" .") == a.lower().strip(" .") or v[1], f"mikrofon u pole: řečeno „{a}“ → pole „{v[0]}“")
        await ctx.close()
        # 2. kolo: jen psát – přeškrtnutý mikrofon, žádné .micsq
        ctx, pg = await lesson(b, FAKE, round2=True)
        r = await pg.evaluate("()=>[document.querySelectorAll('#lList .card .micsq').length, document.querySelectorAll('#lList .card .nomicimg').length, document.querySelectorAll('#lList .card textarea').length]")
        ok(r[0] == 0 and r[1] > 0, f"2. kolo: bez mikrofonu, přeškrtnutý mikrofon u {r[1]} karet z {r[2]}")
        await ctx.close()
        # bez podpory: krok Řekni se přeskočí, u polí žádný mikrofon
        ctx, pg = await lesson(b, NOSR, spk)
        r = await pg.evaluate("()=>[!!document.querySelector('.spkp'), (document.querySelector('.stepbar span')?.textContent||'').includes('Řekni')]")
        ok(not r[0] and not r[1], "prohlížeč bez rozpoznávání řeči: krok Řekni se přeskočí")
        await ctx.close()
        ctx, pg = await lesson(b, NOSR)
        r = await pg.evaluate("()=>[document.querySelectorAll('#lList .micsq').length, document.querySelectorAll('#lList textarea').length]")
        ok(r[0] == 0 and r[1] > 0, f"bez podpory: {r[1]} polí k psaní, žádný mikrofon")
        await ctx.close()
        await b.close()
    bad = [r for r in res if r.startswith("❌")]
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    open(os.path.join(HERE, "out", "speak.md"), "w").write("# Mluvení (Z-140, Z-162)\n\n" + "\n".join("- " + r for r in res) + "\n")
    print("\n".join(res))
    sys.exit(1 if bad else 0)


asyncio.run(main())
