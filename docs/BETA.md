Beta test 17. 12. 2026 14:13, verze 12170948, commit c3d063a

Průchod (en a es na Pixel 5, en na 360×740) prošel všech 11 kapitol a 11 testů bez automaticky zjištěných problémů, run_all je celý zelený a osnova má 0 nálezů; ze 38 úkolů HOTOVO je 35 OK a 3 vracím, k tomu 14 nových nálezů. Zkontroloval jsem všech 317 řádků obrázek × odpověď (27 listů) a navíc mazlíčka a Já L2, které v listech chybí; závažné neshody jsou hlavně u mazlíčka a postavy.

## Ověření úkolů
Cíleně jsem zkoušel úkoly vrácené 16. 12. a Z-194 až Z-197, ostatní jen testy a průchodem hrou. Zpráva se seznamem úkolů ke spuštění připojená nebyla.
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
- Z-170 – OK
- Z-171 – OK
- Z-172 – OK
- Z-173 – OK
- Z-174 – OK
- Z-175 – OK
- Z-176 – OK
- Z-177 – OK
- Z-178 – OK
- Z-179 – OK
- Z-180 – OK
- Z-181 – OK
- Z-182 – OK
- Z-183 – OK
- Z-184 – OK
- Z-185 – OK
- Z-186 – OK (čipy v hlavičce zoo už nejsou pod 🎮; „Další“ nezakrývá štítky)
- Z-187 – OK
- Z-188 – OK (gramatika je v plánu každý den 1–48, node test; den 38 ověřen i ve hře)
- Z-189 – OK
- Z-190 – OK (všech 16 rozhovorů kavárny projito na 1280×800, Pixel 5 i 360×740, odpověď je vždy vidět)
- Z-191 – OK
- Z-193 – OK (všech 6 rozhovorů nádraží projito stejně)
- Z-194 – VRÁTIT: (a)–(d) sedí a políčko v Napiš, Doplň i Větách je vidět. Zmenšování scény (e, f) ale rozbilo štítky, protože obrázek se zmenší a štítky ne. Dům L9 Hodiny, krok Uč se: na 1280×800 štítky zakryjí ciferníky i sebe navzájem („half past three“ pod „half past seven“), na telefonu zakryjí spodní polovinu hodin, takže u „půl čtvrté“ není vidět velká ručička. Na počítači se štítky překrývají i v domě L3, L4 a L6. V kroku Doplň se na telefonu překrývají rámečky u Já, mazlíčka a domu (Já L1 8 překryvů, L2 6) a zvýrazněný „?“ bývá schovaný pod jinými (Já L1 a L2, mazlíček L3, dům L6). Zmenšovat i štítky, v Doplň ukázat jen rámeček doplňovaného slova.
- Z-195 – VRÁTIT: jen (d). „👏 Výborně! Teď: …“ se spustí na mapě, ale svítí dál i po vstupu do lekce nebo testu. V průchodu zakryl poslední (správnou) odpověď testu kap. 5 („nuestro“), dlaždice v kroku Spoj a tlačítko v „Jak se to tvoří“. Při odchodu z mapy toast i jeho časovač zrušit. Ostatní body OK.
- Z-196 – OK (viz nález 8)
- Z-197 – VRÁTIT: jen (c). Čip neukazuje nejbližší cíl: bere první zamčený výběh v pořadí, ne ten s nejmenším potřebným levelem. Na začátku zoo tak píše „výběh 1, 0/2“, i když výběh 2 se otevře už po 1. levelu. Od kap. 4 do 8 drží „výběh 4 v zoo x/6“, i když výběhy 6 a 7 jsou na 5. levelu. V nextGoals() vybrat nejmenší ENCL_NEED větší než počet hotových levelů. Jména, novinky i okno „Co tě čeká“ fungují.

## Obrázek × odpověď
Závažné (barva, počet nebo odpověď odporuje kartičce):
- mazlíček L5 p5_2 – kartička ukazuje hnědý obojek, hra čeká „Red“ (pes) nebo „Pink“ (kočka), „brown“ je chyba – vyměnit kartičku za obojek v barvě na mazlíčkovi, nebo se ptát bez kartičky
- Já L5 b5_2 (holka) – kartička ukazuje krátké klučičí vlasy, hra čeká „Yes, it is“ na „Is your hair long?“ – pro holku kartička s dlouhými vlasy
- Já L2 b2c_2 – kartička ukazuje oranžové boty, věta říká „Boty jsou bílé“ (v kvízu L5 jsou tytéž boty „orange“) – změnit na „oranžové“, nebo větu bez barvy
- Já L2 b2c_7 – kartička ukazuje pruhované barevné ponožky, věta říká „Ponožky jsou bílé“ – věta bez barvy
- mazlíček L3 p3_2 (kočka) – kartička ukazuje barevný plážový míč, věta říká „Míček je růžový“ – kartička růžového klubíčka, nebo věta bez barvy
- mazlíček L3 p3_3 (kočka) – kartička ukazuje hnědou srst, věta říká „Srst je oranžová“ – oranžová kartička pro kočku
- mazlíček L3 p3_4 (kočka) – kartička ukazuje červenou misku, věta říká „Miska je růžová“ – růžová kartička pro kočku
- trh L3 m3_2 – kartička ukazuje hnědou papírovou tašku, věta říká „Moje taška je červená“ – „Moje taška je hnědá“, nebo věta bez barvy
- trh L4 m4_3 – kartička ukazuje mango, věta říká „Je to mango? Ne, není.“ – změnit na „Ano, je.“
- zoo L3 z3_0, z3_1, z3_3, z3_5 – kartička ukazuje jednoho delfína, žraloka, kraba a chobotnici, hra čeká two, three, four, six (správný počet je jen v malé scéně nahoře) – na kartičce zopakovat obrázek podle počtu
- zoo L8 z8_5 – obrázek ukazuje růžový květ (emoji), věta říká „Květina je červená“ – červená kartička, nebo věta bez barvy
- farma L8 fs_0 – kartička ukazuje růžově kvetoucí strom, věta říká „Na jaře jsou stromy zelené“ – jiná věta o jaru

Z obrázku nejde odpovědět nebo ukazuje jinou věc:
- dům L7 h5_2 – kartička ukazuje jen stůl, hra čeká na „Where is the chair?“ odpověď „Next to the table“ – kartička stolu se židlí (viz i nález 3)
- trh L11 m11_2 – kartička ukazuje třešně bez ceny, hra čeká „Four coins a kilo“ – doplnit cenovku 4 🪙/kg
- trh L11 m11_4 – kartička ukazuje cibuli, na „Do you want onions?“ hra bere jen „No…“ – uznat i „Yes, I do / Yes, please“
- farma L9 fq_5 – kartička ukazuje dýni, otázka je „Is it hot in summer?“ – kartička léta, nebo žádná
- farma L5 fw_6 – kartička ukazuje láhev mléka, doplňuje se sloveso „milk“ (dojit) – obrázek dojení, nebo žádný
- zoo L8 z8_3 – kartička ukazuje jízdenku s vláčkem, slovo je vstupenka – vlastní kartička
- trh L6 m6_3 – kartička ukazuje prázdný košík, věta říká „Košík má šest jablek“ – košík s jablky
- kavárna L5 c5_1 – kartička ukazuje živou rybku, slovo je ryba na talíři (pescado) – kartička jídla

Méně závažné: množné číslo s obrázkem jednoho kusu (dům L4 polštáře a knihy, zoo L4 mravenci a mouchy, zoo L5 žáby, trh L3 mince, trh L4 ananasy, farma L1–L3) a „Je to třešeň“ se dvěma třešněmi. U frází kavárny a nádraží (c1_3, c2_3, c5_0, c5_3, c6_1, c6_3, c7_3, c8_0, s1_1, s2_1) listy kartičku ukazují, hra ji ale správně skrývá.

## Nové nálezy
1. Kvízy budov, samočinné potvrzení – jakmile hráč napíše „Yes“ nebo „No“, hra odpověď hned uzná a přejde dál, takže „Yes, it is.“ nikdy nedopíše a zbytek („ is.“) mu skočí do políčka další otázky. Ověřeno psaním v zoo L7. Nepotvrzovat samo, dokud je text začátkem delší uznávané odpovědi.
2. Kvízy budov, rozložení – otázka a políčko jsou po otevření pod okrajem a samo se to neposune: na 1280×800 začíná otázka na 979–1352 px z 800, na Pixel 5 je políčko na 792–1054 px z 727. Začátečník vidí jen obrázek s „?“. Použít fitLearn() i na kvíz.
3. Dům L7 Kvíz – ukazatele míří mimo věci: u stolu na prázdnou podlahu, u okna nad něj a u dveří na telefonu chybí. Souřadnice cílů jsou pro starý obrázek na šířku. Přepočítat podle cílů L1.
4. tests/quiz_sheet.py – vynechává levely, kde jsou cíle funkce (celý mazlíček a Já L2), a bere jen variantu kluk. Proto nejhorší neshody nikdo neviděl. Doplnit pes / kočka a kluk / holka a u Doplň vypustit řádky, kde hra kartičku skrývá.
5. Kavárna L7, rozhovor „Volné místo“ – zadání „Můžete mi přinést kávu a kousek dortu?“ neuzná doslovné „Can you bring me a coffee and a piece of cake, please?“ ani větu bez please, i když věta levelu „Can you bring me a spoon“ uznaná je. Doplnit varianty a „prosím“ do češtiny.
6. Nádraží L6, rozhovor – „Chci jet do hor. Jezdím vlakem.“ / „I want to go to the mountains. I go by train.“ mluví o plánu, ale odpovídá zvykem. Změnit na „Chci jet vlakem.“ / „I want to go by train.“ / „Quiero ir en tren.“
7. Městské noviny – české slovo je v okně dvakrát („Je to lev.“ a velké „lev“), nadpis je až pod zprávou a šipka zpět leží přes obrázek zvířete. Nadpis dát nahoru a druhé zadání vynechat.
8. Hvězdičky zoo na počítači – „100 %“ vedle hvězdiček je tmavé na tmavém pozadí a nejde přečíst, na telefonu má klepací plocha jen 14 px na výšku. Světlý text a vyšší plocha.
9. Kap. 6 L3 – slovíčko „blízko“ učí „near|close to“, ale „The shop is close to the school.“ hra neuzná. Doplnit variantu.
10. Drobné varianty – Já L3 neuzná „blonde“, kavárna L1 neuzná „Tea without sugar, please.“ Doplnit.
11. Já L5 – scéna má boty spíš červené, hra čeká jen „orange“. Uznat i „red“ / „rojos“.
12. Trh, zakázky – ve vlně se zboží neopakuje, ale dvě vlny vedle sebe dají zase 2× mrkve a 2× brambory. Novou vlnu losovat i podle otevřených zakázek.
13. Čip dalšího cíle v kap. 11 – „Další: 🏗️ návštěva“ láká na věc, která ve hře ještě není. Položky „later“ do cílů nebrat a ukázat test A1.
14. Dokumentace – STAV.md píše, že Z-198 (šatník přetažením) je zadaný, v ZADANI.md ale není. Doplnit, jinak ho vývoj nenajde.
