Beta test 07. 12. 2026 00:59, verze 12070002, commit 2afb631

Průchod hrou (en a es na Pixel 5, en na 360×740) prošel 10 kapitol a 10 testů, ale kapitola 11 se nehraje. Z 23 úkolů je 20 OK a 3 vracím. Mám 15 nových nálezů. Tři testy jsou červené: speak_check padá, osnova hlásí 1 nález a malý telefon hlásí chybu JS se schránkou.

## Ověření úkolů
- Z-132 – OK (pace_sim počítá levely budov i bránu testu, karta konce dne má „naučila / naučil“ podle postavy)
- Z-133 – OK (deštník, meloun, kozačky a ředkvička jsou opravené, bonus jen pro otevřené budovy; k emoji viz nález 12)
- Z-138 – OK (odznak 🎮 je u postavy a mazlíčka a u domu je menší; mince ho ale občas překrývají, viz nález 14)
- Z-141 – VRÁTIT: run_all.sh spouští `--chapters 10`, ale osnova má 11 kapitol, takže kap. 11 ani její test se nikdy nehrají. Kontrola „proběhly všechny testy“ to nepozná. Krmení mazlíčka v průchodu volá dev_next, a ten přeskočí kap. 3 L1 „Jsi…?“: v en i es se v logu objeví rovnou „Kap. 3 · L2“, takže L1 se nikdy neotestuje.
- Z-142 – VRÁTIT: (f) Trh na monitoru (905 a vlastní snímek 1366×768) má pořád jen scénu a malý štítek „Level 2/3 Colors“. Chybí přepínač levelů i učení jako u domu. Na telefonu je to samé: pod scénou je půl obrazovky prázdné a začátečník neví, co dělat. Čipy v hlavičce trhu na telefonu jsou useknuté. Body a–e jsou OK.
- Z-143 – OK (štítek „česky“ ve Spoj a Kartičkách, „Sí, lo somos.“, „dobrá kamarádka“; k větě „Je vedle domu.“ viz nález 6)
- Z-144 – OK
- Z-145 – OK (postava a mazlíček stojí a plocha 88 px sedí; ptáčka a veverku jsem viděl jen v kódu)
- Z-146 – OK (zadání 173 px)
- Z-147 – OK (záložka „For your pet“ v obchodě, u mazlíčka už se nenakupuje)
- Z-148 – OK
- Z-149 – OK
- Z-150 – OK
- Z-151 – VRÁTIT: (c) Dům, postava i mazlíček jsou na monitoru (1366×768) pořád jeden úzký sloupec uprostřed rozmazané mapy, ne dva sloupce (vlevo scéna, vpravo panel). U domu je spodní karta useknutá pod tlačítkem Next. (b) Trh viz Z-142. Rám 16:9 a žádný posuvník jsou OK.
- Z-152 – OK (výklad před množným číslem jde přeskočit až od Shrnutí; k obsahu výkladů viz nález 5)
- Z-153 – OK
- Z-154 – OK
- Z-155 – OK (u mazlíčka zešedlá scéna, Procvičovat a Hry)
- Z-156 – OK
- Z-157 – OK (4 kroky bez posouvání)
- Z-158 – OK (curriculum_check má 1 nález, viz nález 5)
- Z-159 – OK
- Z-160 – OK (unit testy i pace_sim prošly; k tempu viz nález 4)

## Nové nálezy
1. **tests/speak_check.py** – Test padá: `Timeout 30000ms` při čekání na `.spkbtn`, v druhém kontextu („špatně“). Tím je run_all červený a mluvení se neověří. – Po posledních změnách mikrofonu (2. kolo bez mikrofonu, nové tlačítko) upravit výběr levelu s mluvicím krokem nebo samotný test.
2. **Test kapitoly, Vyber překlad** – Rušivé možnosti jsou z jiných kategorií, takže odpověď se dá uhodnout. „to“ má možnosti it / My name is Tester. / Good morning! / Good afternoon!, „mezi“ má dresses / between / he / she. U „mezi“ je navíc obrázek ⇕. – Rušivé možnosti brát ze stejného druhu slov (zájmena, předložky, členy) a ⇕ u „mezi“ nahradit.
3. **Mazlíček L1 Body (pes)** – Štítek „paw / tlapka“ ukazuje na misku, ne na tlapku. Platí to na telefonu i na monitoru. – Opravit bod v content/buildings/pet.js:21 (65, 345) na přední tlapku.
4. **Tempo (pace_sim)** – Dny 4–6 mají jen 1 level gramatiky (6 vět, pár minut), protože mezi testem kap. 1 a koncem kap. 2 není otevřený žádný level budovy. Zoo a trh vyjdou až na den 8, farma na den 12 a obchod na den 24. – Otevřít jeden level budovy na bránu 1.25–1.5 (např. living L3 nebo pet L2), nebo pustit 2 levely gramatiky, když budovy nic nenabízejí.
5. **Pořadí látky** – Několik míst používá gramatiku nebo slova, která ještě nebyla:
   - pet L2: „The dog is brown and white.“ má „and“ (curriculum_check);
   - pet L1: hlavní tvar „It is the _.“ před členy v kap. 2;
   - výklad zájmen (1_2): příklady „I am a man“ před slovesem být (1_3);
   - výklad členů: „The dog is not a cat“ před záporem;
   - výklad množného čísla: fox a fish, které jsou ze zoo;
   - postava Looks: shoes a T-shirt před levelem Clothes.
   
   – Opravit tyto příklady a bránu pet L1 na „It is a _.“.
6. **Uznávané odpovědi (curriculum.js)**:
   - „Je to muž?“ uznává jen „Is he a man?“, i když „Je to…?“ jinde znamená „Is it…?“. Změnit na „Je on muž?“.
   - „Je vedle domu.“ uznává jen She. Bez kontextu to nejde poznat, takže dát „Ona je vedle domu.“.
   - „Kdo je tvoje matka?“ neuznává mum.
   - „Kolik psů je tam?“ je česky nepřirozený slovosled; má být „Kolik je tam psů?“.
   - „dívky“ se jinde nepoužívá; jinde jsou „holky“.
7. **Španělština** – Doplnit varianty:
   - „Dobrý den!“ v obchodě → přidat ¡Buenos días!;
   - „el mueble de cocina“ → el armario (de cocina);
   - „el váter“ → přidat el inodoro;
   - „el cuenco“ → přidat el comedero;
   - „Ella no es una mamá“ → přidat i „no es mamá“.
8. **Zoo L Numbers (content/zoo/levels.js)** – „They are nine dolphins.“ a „Yes, they are eight crabs.“ je nepřirozená angličtina. Rodilý mluvčí by řekl „There are…“, které přijde až v kap. 7. Čísla ve větách možná nesedí s počtem zvířat na obrázku. – Zkontrolovat, jestli sedí, a věty změnit (např. „I see nine dolphins.“), nebo level posunout za there is/are.
9. **Krmení mazlíčka (opakování)** – Jako položka k napsání vyjde „pes / kočka“ (otázka z výběru mazlíčka, snímek 033), takže začátečník neví, co psát. – Do opakování dávat jen slovo podle mazlíčka hráče (dog nebo cat).
10. **„Chapter 2: words“, „Chapter 8: words“** – Celý pětikrokový drill (Kartičky → … → Napiš) běží pro jediné slovo „not“ (v kap. 8 pro dvě slova, much…). To je zdlouhavé a „not = ne“ je zavádějící. – Při 1–2 slovech jen kartička, nebo slovo zařadit do první lekce. U „not“ psát „ne (zápor: není, nejsem)“.
11. **Výběr postavy po kap. 1 L1 (Pixel 5, snímek 005)** – Zadání je třikrát („Představ se…“, „Write in English / Napiš anglicky“) a podtitulek „Chlapec, nebo dívka?“ nesedí s kartami „kluk / holka“. Tlačítka Zavřít a OK jsou useknutá u spodního okraje. – Nechat jednu větu pokynu, použít „Kluk, nebo holka?“ a okno zkrátit, aby byla tlačítka vidět.
12. **Bonusová slova (content/bonus.js)** – Na 34 z 35 slov chybí obrázky. Emoji místo nich zavádějí: curtain 🪟 vypadá jako window, hoodie 👕 jako T-shirt, shelf je 📚, pot 🍲 a sweater 🧶. – Do vygenerování obrázků dát u těchto slov jen text (jako u pštrosa), nebo emoji, které se nedá splést.
13. **Dům, Kalendář na monitoru (902)** – Štítky se překrývají: spring je pod year, autumn pod April a winter pod July, takže se nedají přečíst ani klepnout. – Rozmístit štítky jako na telefonu, nebo měsíce dát pod obdélníky ročních období.
14. **Mapa a okna** – Bubliny mincí („75“, „80“) leží přes odznak 🎮 u domu. Bublina úkolu „Slova: Dům – Kuchyň“ zakrývá mince 155. Po ☀️ se přes „Dobré ráno“ ještě ukáže oslava „Stavba začala – hotovo zítra ráno“ ze včerejška (snímky 032, 048, 083). – Bubliny mincí a odznaky od sebe odsunout. Oslavu stavby, která zůstala ve frontě, při novém dni zahodit.
15. **js/screenid.js:53** – `navigator.clipboard.writeText` bez ošetření hodí na malém telefonu chybu JS „Write permission denied“ (playthrough-en-small). – Volat přes `.catch(()=>{})` v try/catch.
