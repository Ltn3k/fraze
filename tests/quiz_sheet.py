#!/usr/bin/env python3
"""Obrázek × očekávaná odpověď – přehled pro beta testera (kontrola očima).

Z-205 e (21. 12.): kartička se fotí PŘÍMO Z HRY (prvek .ktask na telefonu Pixel 5), takže list ukazuje
přesně to, co hráč vidí: emoji, čísla, hodiny, barevné skvrny i počet kusů u množného čísla.
Pro každou otázku kvízu a každý řádek kroku Doplň (pes i kočka, kluk i holka) se otevře ten level,
hra vykreslí jen ten řádek (window.QS_ROW) a vyfotí se celý pruh kartičky přes šířku obrazovky
(takže je vidět i přetečení kusů přes okraj).

Výstup: tests/out/quiz_sheet-01.png … (po 12 řádcích) a tests/out/quiz_sheet.md
  – „Bez kartičky“: řádky, kde hra kartičku schová (jen česká věta),
  – „⚠️ Počet“: česká věta má číslovku (dva, tři…), ale kartička ukazuje jiný počet kusů,
  – „Přetéká“: kusy na kartičce přesahují šířku obrazovky.
Spuštění: python3 tests/quiz_sheet.py [--quick]  (--quick = jen prvních 40 řádků)
"""
import asyncio, io, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
sys.path.insert(0, os.path.join(ROOT, "tests"))
import screen_check as S  # noqa: E402  (stav hry a zařízení jako ve screen_check)

ROWS = r"""
() => {
  const out = [];
  const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]).map(String);
  for (const ctx of [{ pet: 'dog', g: 'm' }, { pet: 'cat', g: 'f' }]) {
    const val = (v) => { try { return typeof v === 'function' ? v(ctx) : v; } catch (e) { return null; } };
    for (const k of Object.keys(TOPIC)) {
      if (ctx.pet === 'cat' && k !== 'pet' && k !== 'body') continue; // varianta jen tam, kde se liší
      (TOPIC[k] || []).forEach((T, i) => {
        const lvl = (T.t && (T.t.cs || T.t.en)) || '';
        const v = k === 'pet' ? (ctx.pet === 'cat' ? ' (kočka)' : ' (pes)') : k === 'body' ? (ctx.g === 'f' ? ' (holka)' : ' (kluk)') : '';
        (T.qa || []).forEach((q, j) => {
          if (q.ti == null) return;
          const Q = val(q.q) || {};
          out.push({ kind: 'kvíz', b: k, lv: i + 1, lvl: lvl + v, j, ctx, id: q.id || '',
            cs: (Q.cs || '') + (Q.lb ? ' [' + Q.lb + ']' : ''), en: Q.en || '', es: Q.es || '', a: arr(val(q.a.en)).slice(0, 3) });
        });
        (T.sents || []).forEach((s, j) => {
          if (s.ti == null || !s.g) return;
          const ge = val(s.g.en);
          out.push({ kind: 'doplň', b: k, lv: i + 1, lvl: lvl + v, j, ctx, id: s.id || '',
            cs: String(val(s.cs) || ''), en: Array.isArray(ge) ? ge[0] : '', es: '', a: Array.isArray(ge) ? arr(ge[1]) : [] });
        });
      });
    }
  }
  return out;
}
"""

LEARN = """async([k,i,step,row,pet,g])=>{const c=C();closeModal();window.QS_ROW=row;P().g=g;if(c.pet)c.pet.kind=pet;else c.pet={kind:pet,name:'Rex'};
 const q=c.quiz||(c.quiz={});for(let j=0;j<20;j++)delete q[tKey(k,j)];for(let j=0;j<i;j++)q[tKey(k,j)]=true;
 c.slots=Object.assign(c.slots||{},{cafe:4,station:7});c.b.station=true;c.bt={};c.tsel={[k]:i};(c.htour||(c.htour={}))[k]=1;(c.qs||(c.qs={}))[tKey(k,i)]={step};save();
 LFS=k;view={living:'house',body:'me',pet:'petv'}[k]||k;render();await new Promise(r=>setTimeout(r,700));
 const t=document.querySelector('#learnfs .ktask');if(!t)return {none:1};
 const R=t.getBoundingClientRect(),PS=[...t.querySelectorAll('.kpic')];
 const right=Math.max(R.right,...PS.map(p=>p.getBoundingClientRect().right));
 return {nopic:t.classList.contains('nopic')||!t.querySelector('.kpic, img, svg, .kemo, span'),n:PS.length,top:R.top,h:R.height,over:right>innerWidth+1,qs:window.QS_ROW}}"""

NUM = {"dva": 2, "dvě": 2, "tři": 3, "čtyři": 4, "pět": 5, "šest": 6}


def font(sz):
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


async def main():
    os.makedirs(OUT, exist_ok=True)
    quick = "--quick" in sys.argv
    async with async_playwright() as p:
        b = await p.chromium.launch()
        b._pw = p
        ctx, pg = await S.page(b, "pixel5", S.st("en", ch=11, lv=60))
        rows = await pg.evaluate(ROWS)
        if quick:
            rows = rows[:40]
        for r in rows:
            step = 0 if r["kind"] == "kvíz" else 4
            res = await pg.evaluate(LEARN, [r["b"], r["lv"] - 1, step, r["j"], r["ctx"]["pet"], r["ctx"]["g"]])
            r["res"] = res
            if res.get("none") or res.get("nopic"):
                continue
            vw = await pg.evaluate("innerWidth")
            png = await pg.screenshot(clip={"x": 0, "y": max(0, res["top"] - 4), "width": vw, "height": res["h"] + 8})
            r["img"] = Image.open(io.BytesIO(png)).convert("RGB")
        await ctx.close()
        await b.close()
    shown = [r for r in rows if r.get("img")]
    hidden = [r for r in rows if not r.get("img")]
    bad_n, over = [], []
    EN = {"two": 2, "three": 3, "four": 4, "five": 5, "six": 6}
    for r in shown:
        # číslovka těsně před doplňovaným slovem (I have six _ / three _): kartička musí ukázat přesně tolik kusů
        pre = (r["en"].split("_")[0].strip().split() or [""])[-1].lower() if "_" in r["en"] else ""
        if pre in EN and r["res"]["n"] != EN[pre]:
            bad_n.append(r)
        if r["res"].get("over"):
            over.append(r)
    lab = lambda r: f"{r['b']} L{r['lv']} {r['kind']} {r['id']}{r['lvl'][-8:] if '(' in r['lvl'] else ''}"
    md = ["# Obrázek × odpověď (kvíz a Doplň) – kartičky vyfocené ze hry (Pixel 5)", "",
          f"{len(rows)} řádků, s kartičkou {len(shown)}. U každého: jde na otázku odpovědět jen z obrázku a sedí odpověď na obrázek (druh, barva, počet)?", ""]
    md += ["## ⚠️ Počet kusů nesedí na číslovku před doplňovaným slovem", ""] + [f"- {lab(r)}: „{r['cs']}“ – na kartičce {r['res']['n']}" for r in bad_n] + ["" if bad_n else "- žádný", ""]
    md += ["## Přetéká přes okraj obrazovky", ""] + [f"- {lab(r)}: „{r['cs']}“" for r in over] + ["" if over else "- žádný", ""]
    md += ["## Bez kartičky (hra ukáže jen českou větu)", ""] + [f"- {lab(r)}: „{r['cs']}“" for r in hidden] + [""]
    md += ["## Seznam s kartičkou", ""]
    F, Fb = font(17), font(20)
    W, H, IM = 1400, 200, 520
    per = 12
    for n in range(0, len(shown), per):
        part = shown[n : n + per]
        img = Image.new("RGB", (W, H * len(part)), "white")
        d = ImageDraw.Draw(img)
        for j, r in enumerate(part):
            y = j * H
            d.line([(0, y), (W, y)], fill="#999", width=2)
            c = r["img"].copy()
            c.thumbnail((IM, H - 16))
            img.paste(c, (8, y + 8))
            x = IM + 24
            if r in bad_n or r in over:
                d.rectangle([0, y + 2, 6, y + H - 2], fill="#e33")
            d.text((x, y + 8), f"#{n + j + 1}  {r['b']} L{r['lv']} · {r['kind']} · {r['id']} · {r['lvl'][-10:]}", font=F, fill="#555")
            d.text((x, y + 40), r["cs"][:70], font=Fb, fill="black")
            d.text((x, y + 74), f"EN: {r['en'][:60]}", font=F, fill="#0a5")
            d.text((x, y + 102), f"→ {' / '.join(r['a'])[:70]}", font=F, fill="#0a5")
            d.text((x, y + 136), f"kusů na kartičce: {r['res']['n']}", font=F, fill="#555")
        img.save(os.path.join(OUT, f"quiz_sheet-{n // per + 1:02d}.png"))
    for i, r in enumerate(shown):
        md.append(f"{i + 1}. {lab(r)} — {r['cs']} — EN: {r['en']} → {' / '.join(r['a'])} — kusů {r['res']['n']}")
    open(os.path.join(OUT, "quiz_sheet.md"), "w").write("\n".join(md) + "\n")
    print(f"quiz_sheet: {len(rows)} řádků, s kartičkou {len(shown)}, {(len(shown) + per - 1) // per} listů, počet nesedí {len(bad_n)}, přetéká {len(over)}")


asyncio.run(main())
