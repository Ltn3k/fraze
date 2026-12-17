#!/usr/bin/env python3
"""17. 12.: Obrázek × očekávaná odpověď – přehled pro beta testera (lidskou / AI kontrolu očima).

Automat neumí poznat, že kartička ukazuje hnědé dveře, ale kvíz čeká „green“. Tenhle skript proto
pro každou otázku kvízu (a každý krok Doplň), u které hra ukazuje kartičku, vykreslí řádek:
  obrázek kartičky | otázka (cs + cizí jazyk) | co hra přijme.
Výstup: tests/out/quiz_sheet-01.png … (po 12 řádcích) a tests/out/quiz_sheet.md (seznam + chybějící obrázky).
Beta tester listy prohlédne a u každého řádku ověří: jde na otázku odpovědět jen z obrázku a sedí odpověď na obrázek?
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")

JS = r"""
() => {
  // Z-200: všechny varianty – pes i kočka, kluk i holka; Doplň jen tam, kde hra kartičku ukáže (gapOwn, bez NP)
  const out = [], seen = new Set();
  const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]).map(String);
  for (const ctx of [{ pet: 'dog', g: 'm' }, { pet: 'cat', g: 'f' }]) {
    const val = (v) => { try { return typeof v === 'function' ? v(ctx) : v; } catch (e) { return null; } };
    for (const k of Object.keys(TOPIC)) {
      (TOPIC[k] || []).forEach((T, i) => {
        const tg = typeof T.targets === 'function' ? T.targets(k === 'pet' ? ctx.pet : ctx.g) : T.targets;
        if (!Array.isArray(tg)) return;
        const lvl = (T.t && (T.t.cs || T.t.en)) || '';
        const v = k === 'pet' ? ` (${ctx.pet === 'cat' ? 'kočka' : 'pes'})` : k === 'body' ? ` (${ctx.g === 'f' ? 'holka' : 'kluk'})` : '';
        const add = (r) => { const key = JSON.stringify([r.kind, r.b, r.lv, r.id, r.card, r.q, r.a]); if (seen.has(key)) return; seen.add(key); r.lvl += v; out.push(r); };
        (T.qa || []).forEach((q) => {
          if (q.ti == null) return;
          const t = tg[q.ti] || {};
          const Q = val(q.q) || {};
          add({ kind: 'kvíz', b: k, lv: i + 1, lvl, id: q.id, card: t.en || '', cs: t.cs || '', src: cardSrc(t.en),
            q: { cs: Q.cs + (Q.lb ? ' [' + Q.lb + ']' : ''), en: Q.en, es: Q.es }, a: { en: arr(val(q.a.en)).slice(0, 3), es: arr(val(q.a.es)).slice(0, 3) } });
        });
        (T.sents || []).forEach((s) => {
          if (s.ti == null || !s.g || s.np) return;
          const t = tg[s.ti] || {};
          const g = (L) => { const x = val(s.g[L]); return Array.isArray(x) ? x : null; };
          const ge = g('en'), gs = g('es');
          if (ge && !gapOwn(t, ge[1], 'en')) return; // hra kartičku neukáže
          add({ kind: 'doplň', b: k, lv: i + 1, lvl, id: s.id || '', card: t.en || '', cs: t.cs || '', src: cardSrc(t.en),
            q: { cs: val(s.cs), en: ge ? ge[0] : '', es: gs ? gs[0] : '' },
            a: { en: ge ? arr(ge[1]) : [], es: gs ? arr(gs[1]) : [] } });
        });
      });
    }
  }
  return out;
}
"""


def font(sz):
    for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto("file://" + os.path.join(ROOT, "index.html"))
        await pg.wait_for_function("typeof TOPIC==='object' && typeof cardSrc==='function'", timeout=20000)
        rows = await pg.evaluate(JS)
        await b.close()
    F, Fb = font(17), font(20)
    W, H, IM = 1400, 190, 170
    md = ["# Obrázek × odpověď (kvíz a Doplň)", "", f"{len(rows)} řádků. U každého: jde na otázku odpovědět jen z obrázku a sedí odpověď na obrázek?", ""]
    miss = [r for r in rows if not r["src"]]
    if miss:
        md += ["## Bez obrázku kartičky", ""] + [f"- {r['b']} L{r['lv']} {r['kind']} {r['id']}: „{r['card']}“" for r in miss] + [""]
    # 17. 12. (Jakub): otázky na barvu a počet musí být z obrázku jednoznačné – vypsat zvlášť
    import re
    CP = re.compile(r"(colou?r|how many|qué color|cuánt|barv|kolik)", re.I)
    cp = [i for i, r in enumerate(rows) if CP.search(" ".join(str(v or "") for v in r["q"].values()))]
    md += ["## ⚠️ Barva a počet – zkontrolovat zvlášť", "", "Kartička musí ukazovat právě tu barvu / ten počet, který hra čeká, a nic jiného, co by šlo říct.", ""]
    md += [f"- #{i + 1} {rows[i]['b']} L{rows[i]['lv']} {rows[i]['id']}: kartička {rows[i]['card']} — {rows[i]['q'].get('cs')} → {' / '.join(rows[i]['a']['en'][:2])}" for i in cp] + [""]
    md += ["## Seznam", ""]
    per = 12
    for n in range(0, len(rows), per):
        part = rows[n : n + per]
        img = Image.new("RGB", (W, H * len(part)), "white")
        d = ImageDraw.Draw(img)
        for j, r in enumerate(part):
            y = j * H
            d.line([(0, y), (W, y)], fill="#999", width=2)
            if r["src"]:
                pth = os.path.join(ROOT, r["src"].split("?")[0])
                try:
                    c = Image.open(pth).convert("RGB")
                    c.thumbnail((IM, IM))
                    img.paste(c, (10, y + 10))
                except Exception:
                    d.text((10, y + 70), "obrázek chybí", font=F, fill="red")
            else:
                d.text((10, y + 70), "bez kartičky", font=F, fill="red")
            x = IM + 30
            if CP.search(" ".join(str(v or "") for v in r["q"].values())):
                d.rectangle([0, y + 2, 6, y + H - 2], fill="#e33")
            d.text((x, y + 8), f"#{n + j + 1}  {r['b']} L{r['lv']} · {r['kind']} · {r['id']} · kartička: {r['card']} ({r['cs']})", font=F, fill="#555")
            d.text((x, y + 38), f"{r['q'].get('cs') or ''}", font=Fb, fill="black")
            d.text((x, y + 68), f"EN: {r['q'].get('en') or ''}   →   {' / '.join(r['a']['en'])}", font=F, fill="#0a5")
            d.text((x, y + 98), f"ES: {r['q'].get('es') or ''}   →   {' / '.join(r['a']['es'])}", font=F, fill="#06a")
        img.save(os.path.join(OUT, f"quiz_sheet-{n // per + 1:02d}.png"))
    for i, r in enumerate(rows):
        md.append(f"{i + 1}. {r['b']} L{r['lv']} {r['kind']} — kartička **{r['card']}** — {r['q'].get('cs')} — EN: {r['q'].get('en')} → {' / '.join(r['a']['en'])} — ES: {r['q'].get('es')} → {' / '.join(r['a']['es'])}")
    open(os.path.join(OUT, "quiz_sheet.md"), "w").write("\n".join(md) + "\n")
    print(f"quiz_sheet: {len(rows)} řádků, {(len(rows) + per - 1) // per} listů, bez obrázku {len(miss)}")


asyncio.run(main())
