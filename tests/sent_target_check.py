#!/usr/bin/env python3
"""Každá věta v budovách (SX ti) ukazuje obrázek, o kterém mluví (13. 12. – posun indexů u mazlíčka a trhu)."""
import asyncio,json,os,sys
sys.path.insert(0,'tests'); from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await (await b.new_context()).new_page()
    await pg.goto('file://'+os.getcwd()+'/index.html'); await pg.wait_for_timeout(800)
    r=await pg.evaluate("""()=>{const out=[];for(const k in TOPIC){(TOPIC[k]||[]).forEach((lv,li)=>{if(!lv||!lv.sents)return;for(const kind of ['dog','cat','boy','girl',undefined]){let tg;try{tg=typeof lv.targets==='function'?lv.targets(kind):lv.targets}catch(e){continue}if(!tg)continue;const c={pet:kind==='cat'?'cat':'dog',g:kind};lv.sents.forEach(s=>{if(s.ti==null)return;const t=tg[s.ti];let en;try{en=typeof s.en==='function'?s.en(c):s.en}catch(e){return}en=[].concat(en).join(' | ');if(!t){out.push([k,li,s.id,kind,'NO TARGET',s.ti,en]);return}const w=(t.en||'').toLowerCase().replace(/^(the|a|an) /,'');const ws=w.split(/[ |\\/]/).filter(x=>x.length>2);const PL={tooth:'teeth',fly:'flies'};const low=en.toLowerCase();if(ws.length&&!ws.some(x=>low.includes(x.replace(/s$/,''))||(PL[x]&&low.includes(PL[x]))))out.push([k,li,s.id,kind,t.en,en])})}})}return [...new Set(out.map(x=>JSON.stringify(x)))]}""")
    print('\n'.join(r) or 'OK: každá věta ukazuje svůj obrázek'); sys.exit(1 if r else 0)
    await b.close()
asyncio.run(main())
