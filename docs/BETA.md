Beta test 21. 12. 2026 15:06, verze 12181053, commit b4672c3

Průchod (en a es na Pixel 5, en na 360×740) prošel všech 11 kapitol a 11 testů bez automaticky zjištěných problémů, run_all je celý zelený a osnova má 0 nálezů; ze 40 úkolů HOTOVO je 38 OK a 2 vracím, k tomu 15 nových nálezů. Zkontroloval jsem všech 328 řádků obrázek × odpověď (28 listů) a k tomu kartičky vyfocené přímo ve hře, protože listy hru neukazují přesně (nález 3).

## Ověření úkolů
Cíleně jsem zkoušel Z-196 až Z-202 a změny z 18. a 21. 12. (Uč se, ranní krmení). Úkoly Z-141 až Z-193 byly OK už minule, teď je kryjí jen testy a průchod hrou.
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
- Z-186 – OK (viz nález 7)
- Z-187 – OK
- Z-188 – OK
- Z-189 – OK
- Z-190 – OK
- Z-191 – OK
- Z-193 – OK
- Z-196 – OK
- Z-198 – OK (oblékání, prohození kusů i uložení po znovunačtení; oblečení je vidět v šatníku a na Já, na mapě jen zimní sada, o ostatních kusech má podle STAV.md rozhodnout Jakub)
- Z-199 – VRÁTIT: jen (a), (b) a (c) sedí. Rámečky štítků se už nepřekrývají navzájem, ale pořád zakrývají věci a text uvnitř štítku přetéká. Dům L9 Hodiny, Uč se na 1280×800: štítky zakryjí spodní polovinu ciferníků i číslic 7:30. Já L3 na 1280×800: české slovo leží pod anglickým a pod 🔊 („blond“, „glasses“, „short“, „beard“, „smile“). Stejně dům L8 (Wednesday), španělsky Já L2 a dům L5 (cincuenta), na telefonu farma L1 („la patata“) a trh L1 („el plátano“). Test hlídá jen překryv dvou rámečků; přidat kontrolu, že se nepřekrývá text ve štítku a že štítek nezakrývá svůj obrázek.
- Z-200 – VRÁTIT: otázky kvízů a barvy jsou opravené, ale počty ne. Zoo L3 a slova učená ve skupině (farma L1–L3, mince na trhu L3) mají v Doplň dál jeden kus, viz další sekce. Násobení kusů (gapPlural) funguje jen u slov, která mají štítek v jednotném čísle.
- Z-201 – OK („Yes, it is.“ psané rychle i pomalu projde jako jedna odpověď a další políčko zůstane prázdné; po 2. chybě se ukáže správná odpověď)
- Z-202 – OK (mezikrok projitý v en i es na počítači, Pixel 5 a 360 px)
- Brainstorm 18.–21. 12. – OK: lišta ukazuje Kartičky / Poznej / Poskládej a rozdělaná část přežije znovunačtení, Poskládej slovo je na telefonu pod sebou s viditelnými čárami, Spoj má malé obrázky, u „cibule“ a „mrkev“ se bez obrázku uzná jednotné i množné číslo.
- Ranní krmení (simJump 10, 26 a 44, en i es, mazlíček + zoo + farma) – OK: 16, 21 a 21 položek za ráno, v každém z 6 rán 0 opakování (116 ze 116 položek originálních), z toho 7, 8 a 8 vět; zoo i farma věty mají. Slova ze skupin přišla v základním tvaru (jedna mrkev → carrot / la zanahoria). Jediné zadání, které nesedí na obrázek, je „pět ryb“ (nález 15).

## Obrázek × odpověď
Všechny otázky kvízů s kartičkou sedí a barvy v sekci „Barva a počet“ taky. Neshody jsou v kroku Doplň.

Závažné (počet, druh nebo barva odporuje větě):
- zoo L3 z3_0, z3_1, z3_3, z3_5 – kartička ukazuje jednoho delfína, žraloka, kraba a chobotnici, hra čeká two, three, four, six – ukázat 2, 3, 4 a 6 kusů, nebo kartičku schovat (správný počet je jen v malé scéně)
- farma L7 f6_4 – kartička ukazuje koňské hlavy (na telefonu jsou vidět 2 ze 4), věta říká „Kráva má čtyři kopyta“ – kartička kopyta, nebo bez kartičky
- farma L7 f6_0 – kartička ukazuje dva bizony, věta říká „Kráva má dva rohy“ – kartička rohů, nebo bez kartičky
- farma L7 f6_1 – kartička ukazuje hnědé pero, věta říká „Pero je bílé“ – věta „Pero je hnědé“, nebo bílá kartička
- farma L7 f6_2 – kartička ukazuje celé kuřátko, hra čeká „beak“ – kartička zobáku, nebo bez kartičky
- mazlíček L3 p3_3 (kočka) – kartička ukazuje hnědou srst, ale „?“ ve scéně míří na oranžovou kočku; věta „Srst je hnědá“ odporuje scéně – věta „Srst je oranžová“ a kartičku u kočky schovat
- mazlíček L3 p3_2 (kočka) – kartička ukazuje velký plážový míč, ve scéně je malé růžové klubíčko; věta „Míček je velký“ odporuje scéně – věta bez vlastnosti, nebo bez kartičky
- Já L4 b4_2 – kartička ukazuje tři ruce (15 prstů), věta říká „Mám deset prstů“ – dvě ruce
- trh L6 m6_2 – věta říká „Mám šest sklenic“, na telefonu jsou z šesti vidět 2 – viz nález 2

Obrázek jiné věci (emoji místo kartičky):
- farma L4 f4_0, L6 f5_4, L7 f6_6 – kartička ukazuje tentýž obilný klas, hra čeká field, hay a straw – bez kartičky, nebo vlastní obrázky
- farma L6 f5_0, f5_1 – kartička ukazuje krávu a ovci, hra čeká calf a lamb – stejně
- farma L6 f5_3 – kartička ukazuje chýši, hra čeká barn – stejně
- farma L4 f4_1, L7 f6_5 – kartička ukazuje hnědý čtverec a kolečko, hra čeká soil a mud – stejně
- farma L7 f6_7 – kartička ukazuje mořskou vlnu, hra čeká pond – stejně
- trh L6 m6_4 – kartička ukazuje půlměsíc, věta říká „Mám polovinu melounu“ – půlka melounu, nebo bez kartičky
- trh L7 m7_0 – kartička ukazuje cirkusový stan, hra čeká stall – bez kartičky
- trh L10 m10_0 – kartička ukazuje šipky dokola, hra čeká change (drobné) – mince, nebo bez kartičky
- zoo L8 z8_0 – kartička ukazuje opraváře s klíčem, hra čeká keeper – bez kartičky
- nádraží L2 s2_2 – kartička ukazuje koleje, hra čeká platform – bez kartičky

Méně závažné (věta v množném čísle, na kartičce jeden kus):
- farma L1 f1_0 až f1_3, L2 f2_1 (tři vejce) a f2_5 (dvě ovce), L3 f3_3 a f3_5 – ukázat 2–3 kusy
- trh L3 m3_0 (dvě mince) a m3_5 (tři mince) – ukázat 2 a 3 mince
- farma L9 fq_2 – „Jakou barvu mají rajčata?“ s jedním rajčetem – ukázat 2
- mazlíček L4 p4_0 až p4_2 – jedna tlapka, ucho a oko u „čtyři tlapky“, „dvě uši“, „dvě oči“ – ukázat 4, 2 a 2

## Nové nálezy
1. Budovy, krok Přetáhni na počítači (1280×800) – v 39 levelech jsou slova k přetažení pod okrajem, v 11 z nich (dům L1–L6 a L8–L10, Já L3, mazlíček L2) úplně, takže začátečník vidí jen prázdné rámečky. Na Pixel 5 chybí část slov v 9 levelech, na 360 px v 6. fitLearn() použít i na tenhle krok.
2. Doplň s více kusy na telefonu – řada obrázků přeteče přes okraj: ze šesti sklenic jsou vidět 2, polštáře jsou uříznuté. Kusy zmenšit nebo zalomit do dvou řad.
3. tests/quiz_sheet.py – u emoji, čísel, hodin a barevných skvrn píše „bez kartičky“, i když je hra ukazuje, a u množného čísla kreslí jeden kus tam, kde hra ukazuje tři. Kočce v barvách dává pomeranč místo skvrny. Proto neshody na farmě L4–L7 nikdo neviděl. Kartičku fotit přímo z hry (.ktask).
4. Kap. 5 L3 Mít – hra neuzná „I've got a brother.“ ani „She has got a dog.“, i když v dalším levelu a v budovách „have got“ bere. Doplnit pro všechny věty s have / has.
5. Chybné anglické tvary mezi správnými – kap. 3 L4 má v odpovědích „Yes, I'm.“ a „Yes, it's.“, které kontrola sama odmítá, a u slovíčka „to je (někde)“ v kap. 6 L1 neuzná vlastní variantu „it's“. První dva z obsahu vyhodit, samotné „it's“ povolit.
6. „To je / Je to…“ – „This is…“ hra bere u medvěda, ale u lišky, vlka a zdi ne, „That is…“ skoro nikde; španělsky stejně Esto es / Este es. Doplnit všem těmto větám najednou.
7. Zoo na počítači – bublina „🍖 Nakrmit“ zakrývá v horní liště počet obyvatel a sklad. Posunout pod lištu.
8. Černá hláška („Úkol dne splněn“, „+1 ⭐ farma“) – na telefonu zakryje v ranním okně tlačítko „Jdeme na to“ a hláška o krmení zakryla i věty v kroku Spoj. Zobrazovat ji nahoře a při odchodu z mapy zrušit jako v Z-199 b.
9. Španělština, chyba v převodu slov – za „son papas“ hra uzná i „son padres“ (No son tomates, son padres). Z tabulky SYNW vyhodit „papa“ a „mama“ bez čárky.
10. Španělština, zájmeno – „Nosotros tenemos una bañera.“, „¿Tú tienes un perro?“ a „Yo quiero limonada…“ hra neuzná, „Yo tengo un hermano.“ ano. Zájmeno na začátku věty při kontrole vynechat.
11. Španělština, běžné varianty – chybí el frigorífico (dům L3), el repollo (farma L3), pastel ve větě o dortu (kavárna L2), boleto a „para Praga“ (nádraží L3), „¿Cuánto cuesta?“ (nádraží L3), „¿Me puedo sentar…?“ (kavárna L7, nádraží L5) a „¿Me puede ayudar?“ (nádraží L5).
12. Angličtina, běžné varianty – chybí „dont“ bez apostrofu (uznat s upozorněním), „The giraffe's tall.“, „The chicken has three eggs.“ (farma L2, u „Mám slepici“ se bere), „In the summer…“ (farma L8) a „A return ticket, please.“ (nádraží L3).
13. Trh L5 – česky je jen „salát“, hra čeká „lettuce“, ale v kavárně L5 je „salát“ = „salad“. Zadání změnit na „hlávkový salát“.
14. Zoo na telefonu španělsky – nápis „Comprar animal · kup zvíře“ je u výběhů uříznutý. Zkrátit nebo zalomit.
15. Ranní krmení zoo a minihra Poskládej slovo – u „pět ryb“ (five fish / cinco peces) je na kartičce jedna ryba a v minihře je u „brambory“ jedna brambora, ale skládá se „potatoes“. Ráno se ptát jen „ryba“ a v minihře použít základní tvar jako v krmení (sgItem).
