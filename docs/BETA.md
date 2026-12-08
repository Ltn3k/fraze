Beta test 08. 12. 2026 15:43, verze 12081020, commit 98113a4 (kód hry stejný jako při běhu v 15:35)

Průchod (en a es na Pixel 5, en na 360×740) prošel všech 11 kapitol a 11 testů. Automaticky se nenašel žádný problém a run_all je celý zelený (kontrola osnovy 0, speak_check, screen_check i stavy OK). Všech 11 úkolů k ověření je OK a dnešních 5 změn brainstormu taky. Mám 15 nových nálezů, hlavně na mapě a v obchodě.

## Ověření úkolů
- Z-141 – OK. Hraje se 11 kapitol a 11 testů, po každém testu se posune den („dní: 12“), kap. 3 L1 je v logu.
- Z-142 – OK. Trh má pod scénou přepínač levelů a učení (telefon i monitor 905).
- Z-161 – OK. pace_sim: zoo den 4, dny 4–15 mají gramatiku a aspoň 1 level slov.
- Z-162 – OK. speak_check prošel. Rušivé možnosti v testu jsou stejného druhu (můj → his / her / our / my).
- Z-163 – OK.
- Z-164 – OK. Roční období na kalendáři (902) se nepřekrývají, „Stavba začala“ se přes ranní okno neukáže.
- Z-165 – OK. Vrácená část je opravená v Z-167 a: scéna Já při učení používá me-boy.webp bez outfitu.
- Z-166 – OK. Výřezy jdou míchat (pohovka s3, TV s2, lampa s2) a podlaha walnut se tónuje. Bez stolu se stůl v L1 ukáže průsvitně. „Zařídit“ (Arrange) i nabídka místa (styly a Odebrat) fungují, nákup jde přes rozhovor („I want to buy a green sofa“). Drobnosti jsou v nálezech 8 a 9.
- Z-167 – OK. Modrý obojek je ve scéně a v pokoji jde přepínat. Na mapě je kluk v zimním a v lekci Já bez outfitu. V obchodě je jen zimní oblečení a lišta záložek má ikony. Jak to vypadá u holky, je v nálezu 4.
- Z-168 – OK. Dveře a střed domu otevřou dům (proklepáno po 8 px), štítky floor / chair / table se nedotýkají a log je bez dvojitých řádků. Oslava „Nový parťák“ na snímku 007 přes lekci vzniká jen v testu: dev tlačítko otevře lekci pod běžící oslavou, hráč to přes oslavu udělat nemůže. Nové překryvy na mapě jsou v nálezech 1–3.
- Z-169 – OK. Přídavná jména v kap. 7 jsou bez obrázku, je „Colors“, u barev na trhu není výklad množného čísla, trh L3 má „It is a kilo.“

Dnešní změny brainstormu (ověřeno vlastním skriptem na Pixel 5):
- Ranní krmení – OK. Okno má 10 položek (🔁 1/10 … 10/10): 6 slov a 4 věty, věty mají v záhlaví „· věta“ („To je dům.“, „Jsou to psi?“). Když hráč umí méně než 3 slova, mazlíček se nakrmí bez opakování.
- 🔇 Nemůžu poslouchat – OK. V Poznej větu se po klepnutí ukáže česky „Ty jsi holka.“ a pokyn „Přečti si, co věta znamená…“. Platí pro další otázky lekce a po návratu na mapu se vypne (NOHEAR false). U poslechu slova se ukáže slovo („she“). Výhrada je v nálezu 15.
- ‹ Zpět z Napiš – OK. Se „🙊 Teď nemůžu mluvit“ i v prohlížeči bez rozpoznávání řeči vede Zpět ze 7/7 Napiš na 5/7 Slož. Se zapnutým mluvením vede na 6/7 Řekni.
- Test kapitoly uzavírá den – OK. Po testu kap. 2 (bez devNoDay) přijde okno „Nová budova: Trh“, pak oslava „Stavba začala“ a pak karta „🌙 Pro dnešek hotovo“ (dayS().lock = 1). Ráno je trh postavený.
- Hra dne jen u truhly – OK. V okně truhly je „🎮 Hra dne“, ranní plán ani mapa krok „Hra dne“ nemají a u domu chybí 🎮 dayfun. Odznaky her u budov zůstávají (nález 3).

## Nové nálezy
1. Mapa: psí bouda – koupená bouda (map.js, x 78 y 166) leží celá pod odznakem 🎮 mazlíčka a pod bublinou „🐶 Nakrmit: Rex“, takže ji hráč za 120 🪙 vůbec neuvidí. Boudu posunout vlevo nahoru, nebo odznak a bublinu mazlíčka odsunout od ní.
2. Mapa: mince obchodu přes dům – obchod postavený pod domem má bublinu mincí („32“, collect-shop) přes pravou dolní část domu. Klepnutí tam vybere mince obchodu a dům neotevře. Bublinu mincí dávat jen nad vlastní budovu, ne přes jinou.
3. Mapa po kap. 6 (snímky 076, 091, 143) – je tam 6 odznaků 🎮 (dům, mazlíček, postava, zoo, trh, farma), 4–5 bublin s mincemi a bublina úkolu. Zoo za domem téměř není vidět, bublina úkolu i mince 100–915 leží přes ni (021). Začátečník neví, kam klepnout. Návrh: hry nechat jen u truhly (ne 🎮 u každé budovy) a bubliny mincí zmenšit nebo sloučit.
4. Obchod u holky – záložka „Clothes“ je prázdná, ukazuje jen šipky ‹ ›, protože zimní oblečení je jen pro kluka (clothesFor). Záložku holce skrýt, nebo do ní napsat „Oblečení pro tebe brzy“.
5. Obchod na telefonu – záložky „Food“ a „For your pet“ jsou mimo obrazovku vpravo a nic neukazuje, že se lišta dá posunout. „Food“ je navíc pořád 🔒 bez vysvětlení. Přidat přechod nebo šipku u okraje lišty a u zámku popisek (např. „brzy“), nebo Food skrýt.
6. Kap. 5, příběh (curriculum.js:508–510) – „Then a pet and a shop! / Pak mazlíček a obchod!“ už neplatí: mazlíček je od 1. dne a obchod přijde po kap. 6. Text upravit, např. „Then a shop for your home!“.
7. Test kap. 11 (snímek 142) – okno píše „Za úspěšný test se otevře další kapitola a nové budovy“, ale jde o poslední kapitolu A1. Pro poslední test napsat „Za úspěšný test máš hotovou úroveň A1!“. Po A1 (145) ranní plán ukazuje jen krmení a hráč neví, co dál – přidat kartu „A1 hotovo – co teď“.
8. Pravopis grey/gray – nábytek (grey sofa, grey rug, grey wood floor), barvy zvířat v zoo (animals.js) i seznam barev mají britské „grey“, zbytek hry je americký (Colors). „gray“ se nikde neuznává. Hlavní tvar dát gray a grey uznávat.
9. Španělština v nábytku (content/rooms.js) – „mesa rosa y sillas“ opravit na „mesa y sillas rosas“ (jako blancas), „cuadro del castillo“ na „cuadro de un castillo“.
10. Obchod, Nábytek – nadpis stránky je jen česky („záclony“, „obraz“, „kytka“), všude jinde je nahoře angličtina a pod ní čeština. Dát „curtains / záclony“. Výřezy záclon s2 a s3 mají po okrajích kousky okna a listí, v náhledu v obchodě to vypadá jako špína. Ořezat je.
11. Obrázky v testech – „tvůj“ (test 5) i „tam“ (test 10) mají stejný obrázek 👉, „můj“ má 🙋. U zájmen a příslovcí obrázek vynechat jako u přídavných jmen (EMO_SAFE).
12. Kalendář na monitoru (902) – vodicí čáry od štítků April, July, October a January vedou přes číslice 4, 7, 10 a 1, které pak vypadají přeškrtnuté. Bod štítku dát na okraj čtverečku s číslem, ne doprostřed.
13. Kap. 3 L1 (snímek 038) – věta „Jsem muž? / Am I a man?“ je jako cvičná otázka nepřirozená. Nahradit ji např. „Jsi kamarád? / Are you a friend?“.
14. Obývák L1 (snímek 012) – štítky „chair“ a „table“ jsou od sebe asi 2 px a zakrývají obě židle. Štítek „chair“ posunout víc doleva nebo nahoru.
15. Poznej větu s „🔇 Nemůžu poslouchat“ (kap. 1 L3) – bez zvuku se z úlohy stane „česky → vyber anglickou větu“. Chyták „You are the girl.“ je pak k „Ty jsi holka.“ taky správný a členy přijdou až v kap. 2. V tomto režimu nenabízet chytáky, které se liší jen členem a/the, nebo uznat obě věty.
