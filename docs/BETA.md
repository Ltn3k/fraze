Beta test 16. 12. 2026 12:39, verze 12151657, commit 374164f

Průchod (en a es na Pixel 5, en na 360×740) prošel všech 11 kapitol a 11 testů bez automaticky zjištěných problémů a osnova má 0 nálezů, run_all je ale červený (3 kontroly ve screen_check). Z 34 úkolů HOTOVO je 31 OK a 3 vracím, k tomu 15 nových nálezů; nejvážnější je, že od dne 37 z plánu dne mizí gramatika.

## Ověření úkolů
Úkoly Z-141 až Z-184 ověřené 15. 12. jsem tentokrát kontroloval jen testy a průchodem hrou, cíleně jsem zkoušel ty tehdy vrácené a Z-185 až Z-193.
- Z-141 – OK
- Z-142 – OK
- Z-161 – OK
- Z-162 – OK
- Z-163 – OK
- Z-164 – OK
- Z-165 – OK
- Z-166 – OK
- Z-167 – OK
- Z-168 – OK
- Z-169 – OK
- Z-170 – OK (záložka „Furniture“ je celá; plán po A1 viz Z-188)
- Z-171 – OK
- Z-172 – OK
- Z-173 – OK
- Z-174 – OK (hra nabízí 21 z 25 balíčků, zbylé čekají na kartičky)
- Z-175 – OK
- Z-176 – OK (v L3 zůstávají ⬆️ 📏 ✂️, čekají na kartičky)
- Z-177 – OK
- Z-178 – OK
- Z-179 – OK (štítky přes „Učit se“ celé na třech velikostech)
- Z-180 – OK
- Z-181 – OK
- Z-182 – OK (na 1280×800 jdou cenovky farmy, zoo i trhu trefit)
- Z-183 – OK
- Z-184 – OK
- Z-185 – OK
- Z-186 – VRÁTIT: (c) v hlavičce zoo a farmy na Pixel 5 je čip s mincemi k vybrání zase useknutý pod 🎮 (čip končí na 311–314 px, 🎮 začíná na 291). (i) „Další“ připnuté dole teď na 1280×800 zakrývá štítky slov v kroku Uč se: ve všech levelech kavárny a nádraží a v části trhu, farmy a zoo (water, knife, hour…); na telefonu „cap“ a „smile“ u postavy. Zmenšit scénu tak, aby se vešla nad tlačítko. Ostatní body, které jsem zkoušel, sedí.
- Z-187 – OK (viz nález 8)
- Z-188 – VRÁTIT: plán dne se ořízne na 6 kroků (s.slice(0, 6) v dayPlan()). S kavárnou je to mazlíček + 3 budovy + 2 levely slov, takže krok Gramatika vypadne. Skokem ověřeno ve dnech 37, 38 a 42–45. Po splnění kroků (38, 43) se den uzavře a hlavní budova se zamkne, hráč tedy gramatiku ten den vůbec nedostane. Po A1 stejně vypadne Hra u truhly. Gramatiku nikdy neořezávat, raději ubrat ranní budovu nebo level slov; pace_sim to nevidí, plán počítá vlastní logikou.
- Z-189 – OK (vlak i auto jezdí, v klidu i přes náhled ?silnice=1)
- Z-190 – VRÁTIT: rozhovor se od druhé tvojí repliky nevejde na obrazovku. Na 1280×800 i Pixel 5 jsou možnosti, dlaždice nebo OK pod okrajem (v L1 chybí až 162 px) a samo se to neposune. Na počítači je u „Děkuji!“ vidět jen první možnost ze tří. Zmenšit okno bublin a v kroku Rozhovor vynechat 💡 rámeček. screen_check zkouší jen první repliku.
- Z-191 – OK (skok na dny 1–48 bez chyb, ?den=33 otevře okno s potvrzením)
- Z-193 – OK (obsah a průchod; nevejde se stejně jako Z-190)

Opravy brainstormu (seznam ze spuštění):
- Testovací účty One / Max / Bob – OK. Postup každého účtu i hosta zůstává zvlášť, odhlášení vrátí hosta.
- Truhla „Zahraj si minihru“ – OK, nabídne výběr z 5 miniher.
- Krmení po „Pokračovat hned“ – OK, mazlíček má hlad a on i zoo mají plný počet (8 + 8, s farmou 7 + 7 + 7; 7 + 7 otázek projito celých).
- Nápověda v levelu – OK, patří ke svému levelu a v krocích Napiš a Doplň není; v kroku Věty ale prozrazuje odpovědi (nález 1).
- Čísla do 100 – OK, vysvětlení je v obou jazycích, jedna nepřesnost je v nálezu 15.

## Nové nálezy
1. Krok Věty, 💡 nápověda – u 12 anglických a 10 španělských vět je v rámečku nad políčkem celá správná odpověď (nádraží L4 „When is the next train? = Kdy jede další vlak?“, kavárna L2 „Anything else?“, dům Čísla 1–10 „It is three.“). V kroku Věty vynechat poznámky, které obsahují odpověď.
2. Krok Doplň v kavárně a na nádraží – obrázek a zvýrazněný rámeček ukazují jiné slovo, než se doplňuje: u „Samozřejmě. – Of _“ svítí vidlička, u „Co si dáte?“ hrnek. Začátečník napíše fork. U frází bez vlastního slova obrázek i rámeček vypnout.
3. Kavárna L7 – zadání „Můžete mi přinést lžičku?“ nemá „prosím“, ale „Can I have a spoon?“ bez please je chyba, stejně jako doslovné „Can you bring me a spoon?“. Doplnit „prosím“ do češtiny a obě varianty uznat; týká se i rozhovoru „Volné místo“.
4. Nádraží L6 a kavárna L8 – „Jedu vlakem do hor.“ = „I go to the mountains by train.“ učí chybu, pro jednu cestu by bylo „I'm going“. Změnit češtinu na „Jezdím vlakem do hor.“, v rozhovoru „Jdu do parku“ na „Chodím do parku“ a „Pojedu vlakem“ na „Jezdím vlakem“.
5. Kroky Doplň a Věty na počítači (1280×800) – políčko leží po otevření pod okrajem (843–1031 px z 800), takže hráč vidí jen obrázek. Zmenšit scénu nebo posunout k políčku; v kroku Doplň je totéž na Pixel 5 (kavárna L1).
6. Rozhovor, „🔁 Přehrát celý“ – po klepnutí na „Další rozhovor“ se starý rozhovor přehrává dál a mluví přes nový. Časovače při odchodu zrušit a další repliku pouštět až po skončení předchozí, ne po pevných 2,2 s.
7. Rozhovor, „🔄 Hrát za…“ – když hráč klepne do 1,1 s po správné odpovědi, přeskočí se první replika nové role. Zrušit časovač při výměně.
8. Trh, zakázky – na tabuli bývají dvě na totéž zboží zároveň (2× „22× mrkve“, 2× „5× jablka“) a na počítači je konec odměny „+1 ⭐“ useknutý. Zboží v jedné vlně neopakovat a odměnu zalomit.
9. Test kap. 6 – u „před“ je v rámečku jen drobná kresba nahoře, skoro nečitelná; „za“ má stejnou kresbu. V .dqpic chybí velikost pro svg, doplnit jako u .dcpic.
10. Toast „👏 Výborně! Teď: …“ – na telefonu v průchodu zakryl poslední odpověď testu a tlačítko Další v kartě „Jak se to tvoří“. V lekci a testu ho neukazovat nebo dát nahoru.
11. Štítek levelu ve scéně – oranžový puntík leží přes „Level“ a název se lepí na číslo („Level 2/8Something…“, na 360 px i přes sebe). Přidat mezeru a delší název zkrátit dřív.
12. Španělština v nádraží a kavárně – „¿Cómo vas al colegio?“ neuzná „a la escuela“, přitom hlavní budova učí jako první „la escuela“. „Perdone“ je v rozhovorech místo naučeného „perdón / disculpe“. Doplnit varianty, nebo slovo vysvětlit v tipu.
13. Ranní okno a ranní úkol – „Dnes se naučíš: Slovesa · Kvíz · Kvíz“ nic neříká a „6 položek v hlavní budově“ se píše i bez kroku Gramatika. „Vyprav první vlak – dnes jsi na nádraží ty“ po L1 spustí rozhovor kamarádů o škole. U kvízu psát budovu, počet jen s krokem Gramatika a ranní úkol nádraží spustit až po L3.
14. Testy – screen_check padá 2× na zastaralém očekávání (po „Pokračovat hned“ má mazlíček od v12151655 záměrně hlad) a 1× na skutečném přetečení rozhovoru L4 na Pixel 5. Přidat kontrolu dayPlan() pro každý den (krok Gramatika, dokud není A1) a rozhovor projít celý.
15. Drobné texty – okno „Pokračovat hned“ tvrdí „Mazlíček má hlad zase až ráno“, ale má ho hned. Truhla píše „zopakuj 10 slov a vět“, i když jich krmení dá 7. Španělský tip k číslům „Desítky končí na -enta“ neplatí pro veinte a treinta, napsat „od 40“.
