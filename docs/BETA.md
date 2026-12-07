Beta test 07. 12. 2026 15:46, verze 12071410, commit 65daa4f

Průchod hrou (en a es na Pixel 5, en na 360×740) prošel celou osnovu, 11 kapitol a 11 testů, bez automaticky zjištěných problémů. Z 7 úkolů je 6 OK a 1 vracím (Z-165). Mám 12 nových nálezů. run_all je červený jen kvůli screen_check (6 chyb, zastaralé testy po úpravách brainstormu). Kontrola osnovy, kontrast, mluvení, psaní i stavy jsou zelené.

## Ověření úkolů
- Z-141 – OK. Průchod hraje kap. 11 i její test („dokončeno 11 kapitol, proběhlo 11 testů“), mazlíček se nakrmí opakováním. Dny se ale posunou jen 5× (viz nález 9).
- Z-142 – OK. (f) Trh má na telefonu i monitoru přepínač levelů a hned pod ním učení, čipy se na telefonu zalomí.
- Z-161 – OK. pace_sim: zoo den 4, trh 8, farma 12; dny 4–15 mají gramatiku a aspoň 1 level slov, kromě dnů s testem. Zoo L1 jen „It is a …“, curriculum_check 0.
- Z-162 – OK. speak_check 10/10. Rušivé možnosti v testu jsou stejného druhu („mezi“ → between / inside / behind / near, bez obrázku; fráze s frázemi).
- Z-163 – OK. Mazlíček L1 „It is a head.“, zoo Čísla „I see two dolphins.“, slova kapitoly jen jako kartičky.
- Z-164 – OK. (a) Na kalendáři 902 se roční období nepřekrývají s měsíci. (b) Mince a 🎮 jsou od sebe. (c) „Stavba začala“ se přes ranní okno už neukáže. K mapě viz nález 3.
- Z-165 – VRÁTIT: Po koupi zimního oblečení je ve scéně Já postava v čepici a kabátě i během učení. Level „Looks“ 2/5 ukazuje štítek „short“ (krátké vlasy) na čepici, vlasy ani oblečení pod kabátem nejsou vidět. Brainstorm s tím počítal (komentář v js/scenes/me.js:39), ale podmínka „až po všech levelech těla“ z kódu zmizela. Vrátit ji, nebo během učení ukazovat scénu bez outfitu. Zbytek (polička pro mazlíčka, věci ve scéně, bouda na mapě, šatník) funguje.

## Nové nálezy
1. tests/screen_check.py – run_all je červený: test čeká 2 bubliny úvodní prohlídky (teď je jen 1, protože dům a hlavní budova jsou jeden objekt) a klepací plochu postavy ≥ 88 px (brainstorm ji záměrně zúžil na 44). Upravit očekávání testu podle nového stavu, ať je run_all zase zelený.
2. Obchod, telefon – záložky kategorií se nevejdou: „Furniture“, „Decorations“ a „Wall paint“ se slévají do sebe a „For your pet“ je useknuté. Udělat lištu vodorovně posuvnou s mezerami, nebo zkrátit popisky či dát ikony.
3. Mapa (telefon i monitor) – u domu jsou dva odznaky 🎮 přes sebe (dům + hlavní budova), u trhu také. Na mapě je pak 5–7 ovladačů a mince 195 leží na střeše domu. Pro jeden objekt dát jeden odznak a 🎮 ukazovat jen tam, kde je opravdu nová hra.
4. Test 10 – „krátký“ má obrázek nůžek ✂️, což začátečníka zmate. U přídavných jmen (krátký, nový, starý, dobrý) obrázek vynechat, nebo použít jednoznačnou kartičku.
5. Lekce kap. 1 L3 (snímek 007) – oslava „Nový parťák – Rex“ vyskočí uprostřed výkladu „Jak se tu učí / Časování slovesa“ a přeruší ho. Oslavu ukázat až po zavření výkladu nebo na mapě.
6. Obchod – na kartičce obojku je hnědý obojek s kostičkou, po koupi ale pes dostane modrý obojek (a kočka tyrkysový). Kartičku sjednotit s výsledkem, nebo položku nazvat „modrý obojek“.
7. Obchod, Oblečení – kromě zimního oblečení se nic koupeného na postavě neukáže. Za mince pak hráč dostane jen řádek v šatníku. Do vyřešení oblékání u těchto položek napsat „bude vidět jen v šatníku“, nebo je zatím neprodávat.
8. Obývák L1 (snímek 012) – po posunutí židle a stolu se štítky „floor“ a „chair“ dole dotýkají a puntík podlahy není vidět. Štítek „floor“ posunout doleva nebo bod podlahy dát na volné místo.
9. Průchod – za 11 kapitol se den posune jen 5× („dní: 5“), přitom podle pace_sim má hra 43 dní. Ranní okno, hlad a stavby přes noc se tak testují jen občas. Posouvat den po každém testu, ideálně podle denního limitu.
10. playthrough.md – „Kap. 2 · L1 Jeden a víc (celý průchod)“ (a stejně kap. 8 a 11 L1) je v logu dvakrát. Před testem kapitoly N je napsáno „Kap. N−1: budova …“, což mate. Opravit popisky v logu.
11. Názvy levelů – mazlíček má „Colours“, trh „Colors“. Sjednotit na jeden pravopis (americký, jako zbytek hry). Trh, Barvy: tlačítko „Jak se tvoří množné číslo“ u levelu s barvami nesedí, dát výklad k barvám nebo žádný.
12. Trh L3 – „It is one kilo.“ je nepřirozené. Lépe „It is a kilo.“ / „One kilo, please.“ (es „Un kilo, por favor.“). U obchodu: „hat“ = „čepice“ a zároveň „klobouk“ – položku „hat“ přejmenovat česky na „klobouk“, beanie = čepice.
