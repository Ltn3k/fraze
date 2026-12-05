Beta test 05. 12. 2026 01:59, verze 12050113, commit 122a19e

Všechny automatické testy jsou zelené (osnova 0 nálezů, CI zelená), ale průchod hrou ve skutečnosti odehraje jen kapitoly 1–3, ostatní přeskočí přes dev, takže „10 kapitol prošlo“ neplatí. Z 21 úkolů je 18 OK a 3 vracím (Z-132, Z-133, Z-138). Opravy brainstormu ze 4.–5. 12. fungují až na jednu chybu v tmavém režimu. K tomu mám 15 nových nálezů. (Testy běžely na Pixel 5 a desktopu 1280×800, en i es, světlý i tmavý režim. Denní porci, závěrečnou hru, bonusy, pexeso a klávesnici jsem ověřil vlastním playwright skriptem.)

## Ověření úkolů
- Z-106 – OK (bublina „Tohle jsi ty!“ je pod postavou, šipka míří na ni, mince nezakrývá – en i es)
- Z-118 – OK (po zadání jména žádné okno, úvodní bubliny jen hlavní budova a 📖)
- Z-121 – OK
- Z-122 – OK (Rodina 7 slov)
- Z-123 – OK
- Z-124 – OK (titulky se neusekávají, Čísla 1–10 mají tečky vedle číslic, viz ale nález 5)
- Z-125 – OK
- Z-126 – OK
- Z-127 – OK (902 ukazuje dům, 903–905 zoo, obchod a trh)
- Z-128 – OK
- Z-129 – OK (screen_check klepá na postavu i puntík)
- Z-130 – OK
- Z-132 – VRÁTIT: (g) pace_sim nejdřív dodělá celou kapitolu a levely budov do denní porce vůbec nepočítá. Hra ale před každým testem chce hotové otevřené levely budov (před testem kap. 3 jsou to 4: House L3, Zoo L1, Market L1, Pet L2). Skutečné tempo je tak výrazně pomalejší, než ukazuje výpis (obchod „den 11“). Simulace má počítat i levely budov a bránu testu. Karta konce dne má jen mužský tvar („Dnes ses naučil“, „nahlas řekl“) i pro hráčku s dívkou – tvar řídit podle postavy. Zbytek funguje: zámek po 2 levelech, den 1 bez limitu, háček „přes noc“ na kartě.
- Z-133 – VRÁTIT: obsah bonusových slov: „umbrella / deštník“ je v balíčku „V kuchyni“; „watermelon“ je česky „meloun“ stejně jako „melon“ na trhu L1; „boots“ ≠ „holínky“ (spíš „boty / kozačky“); lettuce i spinach mají stejný obrázek 🥬; pštros je v Poznej jen pírko 🪶 a pásek uzel 🪢. Balíček „Věci doma“ se nabízí už první den, ještě než hráč dům otevřel (bonusOpen pro house vrací vždy true). Minihry a průchod balíčkem (kartičky → poznej → spoj → napiš) fungují.
- Z-134 – OK
- Z-135 – OK
- Z-136 – OK (nabídka Malá/Střední/Velká, „Dnes už ne“, Střední = pexeso 10 dvojic, poslední volba zvýrazněná). Chyba v tmavém režimu viz nález 2. Automatický test chybí.
- Z-137 – OK (nábytek bez čtverců, viz ale nález 13)
- Z-138 – VRÁTIT: odznaky 🎮 postavy a mazlíčka mají pevné místo (gpos me/pet), ale postava i mazlíček na mapě chodí. Odznak pak visí na prázdné parcele daleko od nich (Ch2 a Ch3 na Pixel 5, mapa na monitoru). Odznak u domu je velký zlatý kruh přímo přes obrázek domu. Odznak má jít za postavou a mazlíčkem (nebo být v jejich štítku) a být menší, vedle štítku budovy.
- Z-139 – OK (51 px, viz ale nález 4)
- Z-140 – OK (speak_check s podvrženým SpeechRecognition 7/7: správně, špatně, 3× chyba, „Teď nemůžu mluvit“, bez podpory). Viz ale nález 14.
- Brainstorm 5. 12. – nápověda v políčku – OK (část slova i celé slovo vpravo v políčku, nic neposkočí; s klávesnicí – okno 393×470 – je políčko na 242–293 px a OK na 363–409 px, oboje vidět; 💡 nebere fokus). Ve španělštině viz nález 3.
- Brainstorm 5. 12. – tmavý režim – OK (psaný text v políčku po nápovědě světlý na tmavém, truhla, karty bonusů, pexeso i hlavní tlačítko s tmavým písmem). Jediná výjimka viz nález 2.
- Brainstorm 5. 12. – pexeso bez emoji u zájmen a tázacích slov – OK (I, you, we, who, what, where i yo, tú, quién… jsou dvojice slovo ↔ ČESKY se štítkem, viz ale nález 15)
- Brainstorm 4. 12. – 💡 v okně psaní (krmení) – OK (slovo k opsání v políčku, „Výborně! A teď ještě jednou zpaměti.“, pak se okno zavře)
- Brainstorm 4. 12. – větší postava a mazlíček na mapě, ✨ místo 👆 v bublině – OK
- Brainstorm 5. 12. – ikona reproduktoru v Poznej – OK (36 px, vidět ve všech režimech)
- Brainstorm 5. 12. – hra „Kam to patří?“ odstraněná – OK (GAMES: pexeso, listen, spell, find, catch, clock)

## Nové nálezy
1. tests/playthrough.py – průchod (en, es i small) po kap. 3 vůbec nehraje: „budova pet/body/farm/market“ nemají ani jeden snímek, protože se budova neotevřela (open_view nenašla [data-act=pet], pravděpodobně kvůli chůzi postavy a mazlíčka). dev_next pak klepe „›“ na mapě a přeskočí 12 levelů hlavní budovy, takže testy kap. 3–10 zůstanou zamčené (okna „Chapter 4–10 test“ se zámkem) a log přesto napíše „dokončeno 10 kapitol, žádné problémy“. Den se navíc nikdy neposune (devNoDay), takže zoo, trh, farma a obchod zůstanou lešením a ranní přivítání nikdo netestuje. – V do_building ověřit, že je budova otevřená, jinak zapsat problém. Na konci kontrolovat, že prošlo všech 10 testů. Po stavbě klepnout ☀️.
2. Závěrečná hra dne v tmavém režimu – „✨ Dnes nová hra: 🃏 Pexeso!“ je světle šedé písmo na krémovém štítku (.newgame), skoro nečitelné. contrast_check tohle okno nekontroluje. – .newgame dát barvu přes :where() jako ostatní světlé karty a okno přidat do auditu kontrastu.
3. Nápověda části slova ve španělštině – u slov se členem ukáže jen člen („el …“, „la …“), takže hráči nic neprozradí. – U španělštiny počítat část slova až za členem („el ko…“).
4. Budovy, zamčený další level (lockban) – pod „🔒 Level 2 · Otevře se po kapitole 4“ je přes celou šířku zelené tlačítko jen s 🏛️ a začátečník neví, co udělá (vrátí na mapu). – Malé tlačítko „← Mapa“ na stejném řádku, nebo ho vynechat (Zpět je nahoře).
5. Mazlíček, hlavička – tlačítko „Krm…“ vedle jména Rex je z větší části schované pod čipem „🎮 4 · ⭐ 0/12“ (Pixel 5). – Čip her dát na samostatný řádek nebo zkrátit, krmení nesmí být překryté.
6. Mapa, překryvy – od kap. 3 čip mincí „0 +4/h“ přečnívá přes tlačítko zvuku 🔊. Štítek „Hotovo zítra ráno“ zakrývá bublina s mincemi („Hotovo zí“ + 150) a na monitoru i postava. – Čip zúžit, bublinu mincí a postavu odsunout od štítků lešení.
7. Karta konce dne – je delší než obrazovka: „Hotovo“ je na Pixel 5 na 884 px při výšce 727 px a i na monitoru 1280×800 je pod okrajem (849 px). Cesta městem je useknutá vpravo („Obc…“) bez náznaku, že jde posunout. – Zkrátit (Cestu městem jen jako aktuální a další milník), tlačítka připnout dole.
8. Banner „New building: Market/Farm!“ – vedle ikony košíku a traktoru je prázdný bílý obdélník (vypadá jako nenačtený obrázek). V průchodu banner farmy visí přes mapu od kap. 3 do kap. 7. – Prázdné pole odstranit nebo do něj dát obrázek budovy. Banner zmenšit, když hráč stavbu odkládá.
9. Trh na monitoru (905) – scéna stánku zabírá horní třetinu, pod ní je prázdno a není vidět přepínač levelů ani tlačítko k učení, jen malý štítek „Level 1/3 Fruit“. – Doplnit přepínač levelů a tlačítko jako u domu a postavy.
10. Uznávané odpovědi – „¿Somos niños? Sí, somos.“ není přirozená španělština (správně „Sí, lo somos.“). „Kde je dívka? Je vedle domu.“ uznává „It is…“. „Je to dobrý kamarád.“ uznává „She is…“, i když je kamarád mužský rod. – Hlavní odpověď „Sí, lo somos.“, u dívky jen She, u kamaráda jen He (pro She přidat „Je to dobrá kamarádka.“).
11. Kartičky „Chapter 3: words“ – pod „we“ je česky „my“ bez označení a začátečník si ho splete s anglickým „my“ (v pexesu už to řeší štítek ČESKY). – U slov, která existují v obou jazycích (my, to…), přidat i na kartičky a do Spoj malý štítek „česky“.
12. Kap. 1, test – volba překladu „ty“ má možnosti girl / house / man / you, takže zájmeno je jen jedno a odpověď se dá uhodnout. – Rušivé možnosti brát ze stejné skupiny (I, he, she, you).
13. Dům, obývák (Z-137) – zlatý přerušovaný ovál „koupeno“ u kytky je posunutý vlevo vedle kytky. Barva na zeď (např. modrá) obarví jen pruh u stropu, ne zeď. – Opravit souřadnice oválu a polygon LIV_WALL podle obrázku scény.
14. 🎤 Řekni to v kap. 1–2 – mluví se i jednoslabičná slova jako „we“, a ta rozpoznávání bere nespolehlivě (we / wee / V). Začátečník pak zbytečně dostane „Slyšel jsem…“. – Mluvicí krok vybírat až od dvou slabik nebo z krátkých frází (Hello, Thank you, I am a boy).
15. Pexeso – hello ↔ „ahoj“ a bye ↔ „ahoj (na rozloučenou)“ jsou ve stejné hře, ve španělštině hola / adiós stejně. Na malé kartě je doplněk skoro nečitelný, takže dvojice jsou zaměnitelné. – Zapsat je do CONFUSE (nedávat do jedné hry), nebo „bye“ přeložit jako „na shledanou“.
