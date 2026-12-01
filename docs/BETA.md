Beta test 01. 12. 2026 20:38, verze 12011945, commit f478dce

Hra prošla všech 10 kapitol (en) bez JS chyb a kontrola osnovy hlásí 0 nálezů. Z 50 úkolů k ověření je 48 OK a 2 vracím (Z-91, Z-95). K tomu mám 16 nových nálezů, nejvážnější je useknutý text na textových kartičkách ve startovních slovech.

## Ověření úkolů
- Z-26 – OK (fmt() jen celá čísla / „<1“, vylepšení s ×1.5 jsou vypnutá)
- Z-27 – OK (kód: kvíz drží .qq + ktask, lekce má scroll-margin-top; typing.md 5× ✅; na skutečném telefonu neověřeno)
- Z-33 – OK („＋ Buy an animal · kup zvíře“, španělská hláška po výsevu bere cr.es1)
- Z-36 – OK („in the day / de día / ve dne“, žirafa „leaves“)
- Z-46 – OK (ECO.FARM.ROT = 0, hláška o −20 % zmizela)
- Z-51 – OK
- Z-52 – OK (postava 3:4 se štítky, shot 014)
- Z-53 – OK
- Z-54 – OK
- Z-55 – OK
- Z-56 – OK
- Z-57 – OK
- Z-58 – OK
- Z-59 – OK
- Z-60 – OK (na mapě po A1 zůstávají dva zámky, viz nález 9)
- Z-61 – OK (truhla ukazuje x/3)
- Z-62 – OK (Nákup bere kapitolu z needLv, dolphins, tortoise, „Small animals“, „Reptiles and frogs“)
- Z-63 – OK
- Z-64 – OK (kap. 8 má „every day“)
- Z-65 – OK
- Z-66 – OK
- Z-67 – OK
- Z-68 – OK
- Z-69 – OK
- Z-70 – OK
- Z-71 – OK
- Z-72 – OK
- Z-73 – OK (stavový štítek u brány zoo, shot 903)
- Z-74 – OK
- Z-75 – OK
- Z-76 – OK
- Z-77 – OK (emoji.md: nic)
- Z-78 – OK (jméno, psaní v zoo, karta zvířete, nákup a sklizeň: na 390×844 → 390×360 i 360×740 → 360×330 pole zůstane, má fokus, napsaný text je v něm a pole je vidět; slabina testu viz nález 15)
- Z-79 – OK (volba EN/ES na úvodu i při prvním vstupu („Co se chceš učit?“). V ⚙️ Nastavení přepnutí en kap. 3 → es začne od kap. 1 „Capítulo 1: Yo y tú“ a zpět na en je pořád kap. 3)
- Z-80 – OK (Kartičky → Poznej → Spoj → Doplň → Napiš; délka viz nález 5)
- Z-81 – OK (karta „Jak se to tvoří“ se vzorem, shot 019)
- Z-82 – OK
- Z-83 – OK
- Z-84 – OK
- Z-85 – OK (7 skupin, nic se nepíše)
- Z-86 – OK („Chapter 1: words“, holá slova)
- Z-87 – OK (kód: popisek vpravo, bublina .hbub nad řádkem, skrytí po 1,5 s; dlouhý stisk na telefonu jsem nenasimuloval)
- Z-88 – OK (motýl za 8 s, klepnutí = bublina „butterfly · motýl“; trasa viz nález 8)
- Z-89 – OK (💡 Nápověda v Poznej zvýrazní správnou kartu)
- Z-90 – OK (dog/cat v kap. 1, po postavě L1 přijde výběr mazlíčka a jméno)
- Z-91 – VRÁTIT: (1) při prvním vstupu se hned otevře dlouhý průvodce „📖 Vítej ve hře“ (celá obrazovka textu) přes volbu „Co se chceš učit?“, místo aby šlo jen o hlavní budovu, a průvodce má zůstat jen pro dohledání. (2) Bublina „Tady čekají tvoje mince…“ vyskočí ve stejnou chvíli jako okno výběru mazlíčka a leží přes něj (shot 015). Bubliny seznámení se mají ukazovat až po zavření okna.
- Z-92 – OK (skupina „Ve hře“ 11 slov, kartičky → poslouchej → pexeso → chytej; obrázky viz Z-95)
- Z-93 – OK (curriculum_check 0, kap. 1 holá slova)
- Z-94 – OK (ui-level/-b, ui-chest/-b v sounds/, „🔊 Ukázky zvuků“ v Nastavení)
- Z-95 – VRÁTIT: (a) animace jsou OK. (b) Textové kartičky (hello, bye, thank you…) jsou useknuté vlevo, vidět je „ello“, „ank you“. Příčina: span má třídu „tcard“ a dědí z index.html:60/66 pravidlo kapitolových karet `grid-template-columns:52px minmax(0,1fr)`, takže text skončí v 52px sloupci s overflow:hidden. Třídu přejmenovat (např. „txcard“). Ve „Ve hře“ mají navíc building i house stejný obrázek map:house a level/task nejasné ikony (play, done), místo nich mají být textové kartičky.

## Nové nálezy
1. Startovní slova a kartičky (index.html:60/66 × .dcpic.tcard) – kolize tříd usekává každou textovou kartičku na telefonu (viz Z-95). – Přejmenovat třídu a ověřit na 360 a 390 px.
2. Ve hře / Poznej (city.js:1319) – „building“ a „house“ mají stejný obrázek, takže v „klepni na správný obrázek“ jsou dvě stejné odpovědi. – Building dát jako text, nebo mu dát jiný obrázek (např. obchod).
3. První vstup do hry – průvodce 📖 se otevře sám a je přes výběr jazyka („Co se chceš učit?“ je vidět jen nahoře). – Průvodce automaticky neotevírat, nejdřív jazyk, jméno a „Klepni sem“.
4. Výběr mazlíčka (city.js:1607) – odměnu musí začátečník napsat anglicky („dog“/„cat“) a dá se zavřít tlačítkem Close, takže si mazlíčka nevybere. – Obrázky psa a kočky udělat klikací (psaní nechat jako volbu) a Close skrýt nebo nechat odměnu čekat na mapě.
5. Slova kapitoly, krok Poznej – 12 slov = 36 kol („1/36“), k tomu Spoj, Doplň a Napiš. Pro začátečníka je to zdlouhavé. – Snížit na 2 kola na slovo (24), nebo kolo rozdělit na dvě části s průběžnou pochvalou.
6. Kap. 8 L1 „Time“ (curriculum.js:69) – ve španělštině je „zítra = mañana“ i „ráno = la mañana“ ve stejném levelu, takže ve Spoj a Poznej jsou dvě skoro stejné odpovědi. Tip kap. 8 L4 pořád uvádí „¿Trabajas mañana?“. – Ráno dát jako „por la mañana“ s vysvětlením, příklad v tipu změnit na „¿Trabajas todos los días?“.
7. Mapa na telefonu, start (Pixel 5) – pulzující kroužek leží přes text „Klepni sem“ a ukazatel zakrývá dveře hlavní budovy. Ruka 👆 z popisu úkolu není vidět. – Bublinu posunout pod budovu a puntík nechat jen u budovy.
8. Zvířátka na mapě (Z-88) – motýl letí přes cestu a přes parcely uvnitř okruhu a bublina „butterfly · motýl“ je u levého okraje useknutá. – Trasy dát jen na louku mimo okruh a bublinu držet v obrazovce.
9. Mapa po A1 (shot 901) – u hlavní budovy zůstávají dva šedé zámky, i když jsou všechny budovy postavené, a není jasné, k čemu patří. – Zámek ukazovat jen u stavby, kterou jde odemknout, a při klepnutí říct proč.
10. Panel budov na mapě (telefon) – ikona 🔒 leží přes text „Otevře se po kapitole 2“ a poslední dlaždice („Fa…“) je useknutá. – Zámek posunout do rohu obrázku, panel odsadit od okraje.
11. Postava/Slova kapitoly – „man“ je kreslený jako dítě (stejný styl jako boy), takže se plete s boy. – Použít obrázek dospělého muže.
12. Gramatická karta kap. 2 L3 (shot 019) – legenda „kdo · tvar · česky“ nesedí, modře je „Where“ a „The school“, ne „kdo“. – Legendu u otázek měnit na „otázka / co“.
13. Testy (tests/playthrough.py:153) – stránka se otevírá bez isMobile, a tak hra kreslí mapu naležato (shoty mají pod mapou 500 px prázdna) a screenshoty neodpovídají telefonu. – Použít p.devices["Pixel 5"] nebo is_mobile=True. Průchod navíc testuje jen en, es by měl běžet taky.
14. Konzole v testu – „ERR_TUNNEL_CONNECTION_FAILED“ je načítání Google Fonts v sandboxu, ve hře to chybou není. – Písmo dát lokálně (img/fonts), ať hra funguje i offline.
15. tests/typing_check.py:71 – otevřené okno se hledá přes `offsetParent`, ale #cmodal je position:fixed, takže offsetParent je vždy null. Test proto okno průvodce nezavře a „jméno“ píše pod průvodcem (screenshot ukazuje „Vítej ve hře“ přes pole), a přesto hlásí ✅. – Viditelnost zjišťovat přes `!m.hidden && getComputedStyle(m).display!=='none'` a test spouštět i na 360×740.
16. Načtení uloženého stavu (city.js, migrace) – stav bez `slots` / `b` (např. ručně upravený nebo hodně starý) skončí chybou „Cannot read properties of undefined (reading 'shop')“ a hra je jen prázdná zelená obrazovka. – Při načtení doplnit chybějící objekty výchozími hodnotami, aby hra nikdy nespadla na prázdnou obrazovku.
