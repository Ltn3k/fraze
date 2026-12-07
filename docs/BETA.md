Beta test 07. 12. 2026 15:55, verze 12071410, commit 16c4fb0 (kód hry stejný jako 65daa4f)

Průchod hrou (en a es na Pixel 5, en na 360×740) prošel celou osnovu, 11 kapitol a 11 testů, bez automaticky zjištěných problémů (run_all z 15:46, kód hry se od té doby nezměnil). Z 7 úkolů je 6 OK a 1 vracím (Z-165). Ze 6 dnešních změn brainstormu jsou 4 OK a 2 s výhradou. Mám 14 nových nálezů. run_all je červený jen kvůli screen_check (6 chyb, zastaralé testy po úpravách brainstormu). Kontrola osnovy, kontrast, mluvení, psaní i stavy jsou zelené.

## Ověření úkolů
- Z-141 – OK. Průchod hraje kap. 11 i její test („dokončeno 11 kapitol, proběhlo 11 testů“), mazlíček se nakrmí opakováním. Dny se ale posunou jen 5× (viz nález 11).
- Z-142 – OK. (f) Trh má na telefonu i monitoru přepínač levelů a hned pod ním učení, čipy se na telefonu zalomí.
- Z-161 – OK. pace_sim: zoo den 4, trh 8, farma 12; dny 4–15 mají gramatiku a aspoň 1 level slov, kromě dnů s testem. Zoo L1 jen „It is a …“, curriculum_check 0.
- Z-162 – OK. speak_check 10/10. Rušivé možnosti v testu jsou stejného druhu („mezi“ → between / inside / behind / near, bez obrázku; fráze s frázemi).
- Z-163 – OK. Mazlíček L1 „It is a head.“, zoo Čísla „I see two dolphins.“, slova kapitoly jen jako kartičky.
- Z-164 – OK. (a) Na kalendáři 902 se roční období nepřekrývají s měsíci. (b) Mince a 🎮 jsou od sebe. (c) „Stavba začala“ se přes ranní okno už neukáže. K mapě viz nález 5.
- Z-165 – VRÁTIT: Po koupi zimního oblečení je ve scéně Já postava v čepici a kabátě i během učení. Level „Looks“ 2/5 ukazuje štítek „short“ (krátké vlasy) na čepici, vlasy ani oblečení pod kabátem nejsou vidět. Brainstorm s tím počítal (komentář v js/scenes/me.js:39), ale podmínka „až po všech levelech těla“ z kódu zmizela. Vrátit ji, nebo během učení ukazovat scénu bez outfitu. Zbytek (polička pro mazlíčka, věci ve scéně, bouda na mapě, šatník) funguje.

Dnešní změny bez úkolů Z (ověřeno vlastním skriptem, Pixel 5 a 360×740):
- Ranní okno po zavření jiného okna – OK. Při načtení bylo otevřené „Vítej zpět“, po jeho zavření se do 0,4 s ukázalo „Dobré ráno“.
- Žádné oranžové puntíky – OK. Na mapě je 0 viditelných puntíků, úkoly ukazují jen jiskry.
- Dům + hlavní budova jako jeden objekt – OK s výhradou. Klepnutí vede do domu, dokud tam je level. Průvodce dnem má pořadí nakrmit → dům → zoo → gramatika, ale krok „Hra dne“ v něm chybí (viz nález 2).
- Užší klepací plocha kluka – OK s výhradou. Střed a levá část domu otevře dům, pravý okraj domu (posledních ~10 px u kluka, střední a dolní část) ale pořád otevře postavu (viz nález 3).
- Dev ⬇️ Načíst novou verzi – OK. Tlačítko načte stránku s ?r=…, postup (kapitola, level, jméno) i dev režim zůstanou. Případný ?tod=noc se ztratí, což nevadí.
- Obývák: židle a stůl – viz nález 10 (štítky floor/chair se dotýkají). Upravitelný pokoj jsem netestoval.

## Nové nálezy
1. tests/screen_check.py – run_all je červený: test čeká 2 bubliny úvodní prohlídky (teď je jen 1, protože dům a hlavní budova jsou jeden objekt) a klepací plochu postavy ≥ 88 px (brainstorm ji záměrně zúžil na 44). Upravit očekávání testu podle nového stavu, ať je run_all zase zelený.
2. Průvodce dnem (js/day.js, gdSteps) – „🎮 Hra dne“ se přidá jen při méně než 4 krocích. Ve dnech s krmením, 2 levely slov a gramatikou proto v průvodci ani v ranním okně není, i když nové pořadí má končit hrou dne. Hru dne nepočítat do limitu 4 kroků, nebo ji dát jako pátý řádek.
3. Mapa, telefon – klepnutí na pravý okraj domu (~10 px vedle kluka, střední a dolní část) otevře postavu, protože klepnutí chytá i obrázek postavy v SVG, ne jen užší .mhit 44 px. Klepnutí na střed domu u dveří (60 % šířky) nedělá nic – zachytí ho mince/zámek pod domem. Obrázku postavy vypnout pointer-events a klepnutí nechat jen na .mhit.
4. Obchod, telefon – záložky kategorií se nevejdou: „Furniture“, „Decorations“ a „Wall paint“ se slévají do sebe a „For your pet“ je useknuté. Udělat lištu vodorovně posuvnou s mezerami, nebo zkrátit popisky či dát ikony.
5. Mapa (telefon i monitor) – u domu jsou dva odznaky 🎮 přes sebe (dům + hlavní budova), u trhu také. Na mapě je pak 5–7 ovladačů a mince 195 leží na střeše domu. Pro jeden objekt dát jeden odznak a 🎮 ukazovat jen tam, kde je opravdu nová hra.
6. Test 10 – „krátký“ má obrázek nůžek ✂️, což začátečníka zmate. U přídavných jmen (krátký, nový, starý, dobrý) obrázek vynechat, nebo použít jednoznačnou kartičku.
7. Lekce kap. 1 L3 (snímek 007) – oslava „Nový parťák – Rex“ vyskočí uprostřed výkladu „Jak se tu učí / Časování slovesa“ a přeruší ho. Oslavu ukázat až po zavření výkladu nebo na mapě.
8. Obchod – na kartičce obojku je hnědý obojek s kostičkou, po koupi ale pes dostane modrý obojek (a kočka tyrkysový). Kartičku sjednotit s výsledkem, nebo položku nazvat „modrý obojek“.
9. Obchod, Oblečení – kromě zimního oblečení se nic koupeného na postavě neukáže. Za mince pak hráč dostane jen řádek v šatníku. Do vyřešení oblékání u těchto položek napsat „bude vidět jen v šatníku“, nebo je zatím neprodávat.
10. Obývák L1 (snímek 012) – po posunutí židle a stolu se štítky „floor“ a „chair“ dole dotýkají a puntík podlahy není vidět. Štítek „floor“ posunout doleva nebo bod podlahy dát na volné místo.
11. Průchod – za 11 kapitol se den posune jen 5× („dní: 5“), přitom podle pace_sim má hra 43 dní. Ranní okno, hlad a stavby přes noc se tak testují jen občas. Posouvat den po každém testu, ideálně podle denního limitu.
12. playthrough.md – „Kap. 2 · L1 Jeden a víc (celý průchod)“ (a stejně kap. 8 a 11 L1) je v logu dvakrát. Před testem kapitoly N je napsáno „Kap. N−1: budova …“, což mate. Opravit popisky v logu.
13. Názvy levelů – mazlíček má „Colours“, trh „Colors“. Sjednotit na jeden pravopis (americký, jako zbytek hry). Trh, Barvy: tlačítko „Jak se tvoří množné číslo“ u levelu s barvami nesedí, dát výklad k barvám nebo žádný.
14. Trh L3 – „It is one kilo.“ je nepřirozené. Lépe „It is a kilo.“ / „One kilo, please.“ (es „Un kilo, por favor.“). U obchodu: „hat“ = „čepice“ a zároveň „klobouk“ – položku „hat“ přejmenovat česky na „klobouk“, beanie = čepice.

## Rozhodnutí Jakuba (7. 12. po testu, k převedení na úkoly)
- **Hra dne:** bude spíš dobrovolná a bude u truhly. Nemá být krokem průvodce dnem, nález 2 se tím mění na „odebrat hru dne z průvodce“. Pozor: dnešní změna brainstormu „otevřená truhla = jen Zavřít, bez Pexesa“ jde proti tomu, hra má být právě u truhly.
- **Oblečení:** šatník se teprve dodělává. V obchodě zatím nechat jen jeden druh (zimní oblečení), na tom se oblékání otestuje, a další druhy přidávat až potom. Ostatní kusy oblečení z obchodu zatím stáhnout (nález 9).
- **Obojek:** barva na kartičce i popis musí odpovídat tomu, co mazlíček po koupi dostane (nález 8). Přidat víc barev obojku (každá jako vlastní položka s kartičkou a variantou scény, která pixelově sedí).
- **Tempo:** počítat řádově s až ~100 dny učení (hrubý odhad, ne přesné číslo). Slova a gramatiku rozvrhnout tak, aby to vyšlo zhruba na tento počet dnů; dnes podle pace_sim končí kapitola 11 v den 43. Upřesnit, zda se 100 dnů týká jen A1 (11 kapitol), nebo i dalších úrovní.
