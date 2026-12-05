Beta test 05. 12. 2026 01:47, verze 12050113, commit 122a19e

Všechny testy jsou zelené (osnova 0 nálezů, CI zelená), ale průchod hrou ve skutečnosti odehraje jen kapitoly 1–3, ostatní přeskočí přes dev, takže „10 kapitol prošlo“ neplatí. Z 21 úkolů k ověření je 18 OK a 3 vracím (Z-132, Z-133, Z-138), k tomu mám 14 nových nálezů.

## Ověření úkolů
- Z-106 – OK (bublina „Tohle jsi ty!“ je pod postavou, šipka míří na ni, mince nezakrývá – en i es)
- Z-118 – OK (po zadání jména žádné okno, úvodní bubliny jen hlavní budova a 📖)
- Z-121 – OK
- Z-122 – OK (Rodina 7 slov)
- Z-123 – OK
- Z-124 – OK (titulky se neusekávají, Čísla 1–10 mají tečky vedle číslic, viz ale nález 4)
- Z-125 – OK
- Z-126 – OK
- Z-127 – OK (902 ukazuje dům, 903–905 zoo, obchod a trh)
- Z-128 – OK
- Z-129 – OK (screen_check klepá na postavu i puntík)
- Z-130 – OK
- Z-132 – VRÁTIT: (g) pace_sim nejdřív dodělá celou kapitolu a levely budov do denní porce vůbec nepočítá. Hra ale před každým testem chce hotové otevřené levely budov (před testem kap. 3 jsou to 4: House L3, Zoo L1, Market L1, Pet L2). Skutečné tempo je tak výrazně pomalejší, než ukazuje výpis (obchod „den 11“). Simulace má počítat i levely budov a bránu testu. Na kartě konce dne je navíc jen mužský tvar („Dnes ses naučil“, „nahlas řekl“), i když hráčka může mít dívku – tvar řídit podle postavy.
- Z-133 – VRÁTIT: obsah bonusových slov: „umbrella / deštník“ je v balíčku „V kuchyni“; „watermelon“ je česky „meloun“ stejně jako „melon“ na trhu L1; „boots“ ≠ „holínky“ (spíš „boty / kozačky“); lettuce i spinach mají stejný obrázek 🥬; pštros 🪶 a pásek 🪢 jsou z emoji nečitelné. Balíček „Věci doma“ se nabízí už první den, ještě než hráč dům vůbec otevřel (bonusOpen pro house vrací vždy true).
- Z-134 – OK
- Z-135 – OK
- Z-136 – OK (podle kódu: velikosti, „Dnes už ne“, poslední volba zvýrazněná). Automatický test ani screenshot ale chybí.
- Z-137 – OK (nábytek bez čtverců, viz ale nález 12)
- Z-138 – VRÁTIT: odznaky 🎮 postavy a mazlíčka mají pevné místo (gpos me/pet), ale postava i mazlíček na mapě chodí. Odznak pak visí na prázdné parcele daleko od nich (Ch2 a Ch3 na Pixel 5, mapa na monitoru). Odznak u domu je velký zlatý kruh přímo přes obrázek domu. Odznak má jít za postavou a mazlíčkem (nebo být v jejich štítku) a být menší, vedle štítku budovy.
- Z-139 – OK (51 px, viz ale nález 3)
- Z-140 – OK (speak_check 7/7, viz ale nález 13)

## Nové nálezy
1. tests/playthrough.py – průchod (en, es i small) po kap. 3 vůbec nehraje: „budova pet/body/farm/market“ nemají ani jeden snímek, protože se budova neotevřela (open_view nenašla [data-act=pet], pravděpodobně kvůli chůzi postavy a mazlíčka nebo zavřenému oknu). dev_next pak klepe „›“ na mapě a přeskočí 12 levelů hlavní budovy, takže testy kap. 3–10 zůstanou zamčené (okna „Chapter 4–10 test“ se zámkem) a log přesto napíše „dokončeno 10 kapitol, žádné problémy“. – V do_building ověřit, že je budova opravdu otevřená, jinak zapsat problém. Test kapitoly počítat jako hotový, jen když opravdu proběhl, a na konci kontrolovat, že všech 10 testů prošlo.
2. Průchod a budovy „přes noc“ – průchod nikdy neposune den (devNoDay), takže zoo, trh, farma a obchod zůstanou do konce jako lešení „Hotovo zítra ráno“ a jejich levely i ranní přivítání nikdo netestuje. – V průchodu po stavbě klepnout ☀️ (další den) a projít ranní okna.
3. Budovy, zamčený další level (lockban) – pod textem „🔒 Level 2 · Otevře se po kapitole 4“ je přes celou šířku zelené tlačítko jen s ikonou 🏛️. Začátečník neví, co udělá (vrátí na mapu). – Malé tlačítko s textem „← Mapa“ na stejném řádku, nebo ho úplně vynechat (Zpět už je nahoře).
4. Mazlíček, hlavička – tlačítko „Krm…“ vedle jména Rex je z větší části schované pod čipem „🎮 4 · ⭐ 0/12“ (Pixel 5). – Čip her dát na samostatný řádek nebo zkrátit, krmení nesmí být překryté.
5. Mapa, horní lišta (od kap. 3) – čip mincí „0 +4/h“ přečnívá přes tlačítko zvuku 🔊 (vidět je jen půlka). – Čip zúžit nebo lištu zalomit, tlačítka se nesmí překrývat.
6. Mapa – štítek „Hotovo zítra ráno“ u lešení zakrývá bublina s mincemi („Hotovo zí“ + 150) a na monitoru i postava („tovo zítra ráno“). – Bublinu mincí a postavu odsunout od štítků lešení nebo štítek dát pod lešení.
7. Banner „New building: Market/Farm!“ – vedle ikony košíku a traktoru je prázdný bílý obdélník (vypadá jako nenačtený obrázek). V průchodu banner farmy visí přes mapu od kap. 3 do kap. 7. – Prázdné pole odstranit nebo do něj dát obrázek budovy. Banner zmenšit, když hráč stavbu odkládá.
8. Karta konce dne (Pixel 5) – karta je delší než obrazovka: „Hotovo“, „Opakovat“ a Bonusová slova jsou až pod okrajem a Cesta městem je useknutá vpravo („Obc…“) bez náznaku, že jde posunout. – Zkrátit (Cestu městem jen jako řádek s aktuálním a dalším milníkem), tlačítka připnout dole.
9. Trh na monitoru (905) – scéna stánku zabírá horní třetinu, pod ní je prázdná plocha a není vidět seznam levelů ani tlačítko „Učit se“, jen malý štítek „Level 1/3 Fruit“. – Pod scénu dát přepínač levelů a tlačítko jako u domu a postavy.
10. Kap. 3 L3 – „¿Somos niños? Sí, somos.“ španělsky nezní přirozeně, správně je „Sí, lo somos.“ (nebo jen „Sí.“). – Hlavní odpověď změnit na „Sí, lo somos.“ a „Sí, somos.“ nechat jen jako uznávanou.
11. Kap. 5 „Kde je dívka? Je vedle domu.“ uznává i „It is next to the house.“ a kap. 6 „Je to dobrý kamarád.“ uznává „She is…“, i když je „kamarád“ mužský rod. – U dívky uznávat jen She, u kamaráda jen He. Pro She přidat větu „Je to dobrá kamarádka.“
12. Dům, obývák (Z-137) – zlatý přerušovaný ovál „koupeno“ u kytky je posunutý vlevo vedle kytky (ne kolem ní). Barva na zeď (např. modrá) obarví jen pruh u stropu nad zdí, ne zeď. – Opravit souřadnice ovalu kytky a polygon LIV_WALL podle obrázku scény.
13. 🎤 Řekni to v kap. 1–2 – mluví se i jednoslabičná slova jako „we“. Rozpoznávání je u nich nespolehlivé (we / wee / V), takže začátečník zbytečně dostane „Slyšel jsem…“. – Mluvicí krok vybírat až od dvou slabik nebo z krátkých frází (Hello, Thank you, I am a boy).
14. Kartičky „Chapter 3: words“ – pod „we“ je česky „my“ bez označení, začátečník si ho splete s anglickým „my“ (v pexesu už to řeší štítek ČESKY). – Na kartičkách i ve Spoj u slov, která existují v obou jazycích (my, to, pes…), přidat malý štítek „česky“.
