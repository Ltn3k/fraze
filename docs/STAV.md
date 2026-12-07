# Stav aplikace

Web: https://ltn3k.github.io/fraze/ · Repozitář: Ltn3k/fraze · Výchozí stav sepsán 29. 11. 2026 (commit 61ddd63).

## Co appka obsahuje
- **Frázový trenér** – 300 frází, kategorie A–E × 20 levelů po 3 větách; čeština → angličtina / španělština (japonština odložena). Kontrola odpovědí, nápověda podržením, 2× správně = postup.
- **Slovník** – 300 slovíček (`words.js`).
- **Hra „Moje město“** (`js/`, `content/`, `curriculum.js`) – ilustrovaná mapa, postava, mazlíček, mince.
  - **Hlavní budova = gramatika A1**: 10 kapitol × 4 levely, „Jak se to tvoří“, skládání vět, test na konci kapitoly.
    1 Já a ty · 2 Kdo, co, kde · 3 My a oni · 4 Rodina a mít · 5 Kde to je · 6 Popis · 7 Chci a mám rád · 8 Můj den · 9 Ve městě · 10 Umím a můžu
  - **Budovy se slovíčky**: dům (místnosti po levelech), zoo (po kapitole 1, čísla), obchod (po kapitole 2, barvy, nákup nábytku cestou s mazlíčkem), mazlíček jako odměna za kapitolu 4.
  - Učení nové látky: ukázat → spojit přetažením → napsat 2×.
  - Tlačítka anglicky s malým českým překladem, od kapitoly 6 jen anglicky.
  - Průvodce hrou (📖), reset hry od nuly, dev režim (šipky mezi levely, přeskočení kroku).
- **Automatické testy** `tests/` – unit testy v node, kontrola osnovy, poškozené stavy, psaní, emoji, průchod celou hrou v prohlížeči se screenshoty; běží samy na GitHubu (Actions).

## Kde co je (mapa souborů, Z-104)

Bez build kroku: `index.html` načte soubory v pořadí přes `LOAD([...])` (jako obyčejné `<script>`), všechny sdílí
globální rozsah skriptů (jméno z jednoho souboru je vidět v dalších). **Pořadí v `index.html` je důležité.**
Číslo verze pro cache je jen na jednom místě: `window.VER` v hlavičce `index.html` (používá se i pro obrázky).

| Soubor | Co v něm je |
|---|---|
| `index.html` | stránka, frázový trenér (skript dole), `window.VER`, pořadí načítání |
| `css/theme.css` · `components.css` · `screens.css` | barvy a písma (proměnné) · tlačítka, karty, okna · obrazovky (pořadí pravidel = dřívější pořadí, pozdější přebíjí) |
| `fonts/` | písma Baloo 2 a Nunito (místní) |
| `data.js`, `words.js` | fráze a slovník trenéru |
| `grammar.js` | karty gramatiky (Jak se to tvoří) |
| `curriculum.js` | osnova hlavní budovy A1 (10 kapitol × 4 levely) |
| `sound.js` | přehrávání zvuků |
| `dict.js` | slovník (obrazovka) |
| `js/text.js` | úprava textu pro kontrolu odpovědí (společné pro trenér i hru) |

**Obsah hry (`content/`, jen data):**

| Soubor | Co v něm je |
|---|---|
| `content/hotspots.js` | souřadnice: parcely na mapě, pokoje, postava, mazlíček, zoo, farma, štítky, trasy zvířátek |
| `content/images.js` | slovo → obrázek (CARDS, CALIAS), emoji → slovo, budova → emoji (PIC), barvy slov |
| `content/sounds.js` | zvuky rozhraní, zvířata se zvukem, náhrady |
| `content/starter.js` | startovní slova (STARTER), čísla (NUMS), pomocná slova kapitol (CHW) |
| `content/main.js` | starší levely hlavní budovy (OLD) |
| `content/story.js` | příběh a brány: milníky (mazlíček, zoo, trh, farma, obchod, kavárna) a po které kapitole se otevřou (Z-134) |
| `content/tour.js` | prohlídka prostředí a bubliny seznámení jako data (Z-118) |
| `content/buildings.js` | společné zkratky pro levely budov (T3, SX, ZT…), brány levelů (TGATE), obchod (SHOPB, CATS, FURN), parcely, odměny kapitol (UNLOCK) |
| `content/buildings/<budova>.js` | levely jedné budovy: living (dům), body (já), pet (mazlíček), market (trh) |
| `content/zoo/levels.js`, `content/zoo/animals.js` | levely zoo; výběhy, zvířata a karty (ZA_T, ZW, FACT, FA) |
| `content/farm.js` | plodiny (CROP_T), levely farmy |

**Hra (`js/`), v pořadí načítání:**

| Soubor | Řádků | Co v něm je |
|---|---|---|
| `js/clock.js` | 25 | Jedny hodiny hry (CLOCK.now, CLOCK.today), v dev režimu posun na další den (Z-134). |
| `js/day.js` | 150 | Denní porce, přes noc, karta konce dne, Cesta městem (Z-132). |
| `js/progress.js` | 15 | Brány z content/story.js: PROG.gate, PROG.open, PROG.next (Z-134). |
| `js/core.js` | 87 | Jádro hry: zkratky (A = APP, $, esc), jazyk, pomocné funkce, texty rozhraní (UI), stav obrazovky (view, LS). |
| `js/state.js` | 213 | Stav hry: hráč (P), stav města pro jazyk (C), doplnění poškozeného stavu (normalizeState), migrace v2–v9, uložení, nový začátek. |
| `js/pics.js` | 124 | Obrázky slov: slovo → img/cards (cardSrc), emoji → slovo, jednoznačný obrázek (picFor), barvy. |
| `js/levels.js` | 105 | Levely hlavní budovy a obchodu z osnovy (curriculum.js, content/): seznam LV, kapitoly CHS, položky podle id (BYID). |
| `js/check.js` | 38 | Kontrola odpovědí: velká/malá písmena, diakritika, stažené tvary, varianty. |
| `js/rewards.js` | 51 | Odměny za levely: mince čekají u budovy na mapě (earn), plná / poloviční / čtvrtinová odměna (pay). |
| `js/eco.js` | 198 | Ekonomika: konstanty ECO a výpočty (příjem, hodnocení ⭐, jídlo, doprava, úpadek při nehraní). |
| `js/sr.js` | 114 | Chytré opakování (Z-41): krabičky 0–5, příští opakování za 1/2/4/8/16 dní, slabá slova, výběr slov. |
| `js/plural.js` | 265 | Množné číslo (Z-45): anglické a španělské tvary, české tvary, dvojice jednotné ↔ množné pro level. |
| `js/art.js` | 272 | Kresby ve hře (SVG): postava, mazlíček, budovy na mapě, stromy, dekorace; obrázky z img/map. |
| `js/ui.js` | 301 | Rozhraní: okno (modal), zadání slova (askWord), oslava, létající mince, bublina anglického slova, klávesnice na telefonu, nápověda podržením. |
| `js/hud.js` | 33 | Lišta v rozích mapy (HUD): ikony aplikace (img/ui), mince, příjem, obyvatelé. |
| `js/map.js` | 339 | Mapa města: rozměry a natočení, parcely, denní doba, kreslení mapy (mapSVG), vykreslení obrazovky mapy (renderMap). |
| `js/mapchips.js` | 296 | Ikonky a štítky na mapě: co čeká v budovách, stav budov, rozložení ikon. |
| `js/ambient.js` | 63 | Zvířátka na louce (Z-88/Z-95): animace po snímcích, bublina se slovem. |
| `js/ecoui.js` | 268 | Ekonomika na obrazovce: přelet mincí, panel příjmu, opakování slov za ⭐, uvítání po návratu, doprava. |
| `js/orders.js` | 112 | Zakázky (Z-09): 1–3 na budovu, termín 24 h, potřebují zboží. |
| `js/spend.js` | 137 | Za co utrácet (Z-10): vylepšení budov, výzdoba, správce. |
| `js/daily.js` | 227 | Denní truhla (Z-42): 3 úkoly, truhla jednou denně, série. |
| `js/panel.js` | 200 | Budovy na mapě: ikonky vpravo dole (Z-111), přetažení na mapu, stavba, otočení telefonu. |
| `js/onboarding.js` | 305 | Seznámení a začátek: průvodce hrou (📖), kroky seznámení (Z-91), bubliny, startovní slova (Z-85). |
| `js/learn/lesson.js` | 303 | Lekce: výběr položek kola, nápověda k ovládání, začátek a průběh lekce, konec kola. |
| `js/learn/drills.js` | 371 | Cvičení nových slov: kartičky, poznej, doplň druhou stranu, spoj, napiš. |
| `js/learn/grammar.js` | 321 | Karta gramatiky (Z-81): vzor, příklady, všimni si, procvičení. |
| `js/learn/chwords.js` | 101 | Slova kapitoly (Z-86): před prvním levelem kapitoly slova, která kapitola použije. |
| `js/learn/learn.js` | 354 | Učení nové látky v levelu (renderLearn): kroky kartičky → poznej → spoj → doplň → napiš. |
| `js/learn/test.js` | 355 | Test kapitoly, opakovaný pokus, konec levelu a kapitoly (oslava, odměna). |
| `js/scenes/building.js` | 112 | Obrazovka budovy (Z-73): levely budovy, zámky, hlavička, navigace mezi levely. |
| `js/scenes/houseart.js` | 242 | Kresby domu: čísla, hodiny, kalendář (Z-84), místnosti, nábytek, scény levelů. |
| `js/scenes/topic.js` | 759 | Level budovy (dům, postava, mazlíček, zoo, trh, farma): štítky na obrázku, věty, kvíz. |
| `js/scenes/house.js` | 87 | Dům: obrazovka domu a konec levelu domu. |
| `js/areas.js` | 98 | Klikací oblasti na obrázcích (Z-70): tvary, zásah, zvýraznění. |
| `js/scenes/me.js` | 122 | Postava (Já): výběr postavy, šatník, obrazovka postavy. |
| `js/scenes/pet.js` | 252 | Mazlíček: výběr klepnutím (Z-96), krmení, obrazovka mazlíčka. |
| `js/scenes/zoo.js` | 324 | Zoo: kresba výběhů, zvířata, karty zvířat (řádky karty), stav zoo. |
| `js/scenes/zooplay.js` | 236 | Zoo jako scéna: výběhy, nákup zvířete, karta zvířete, doplnění řádku, obrazovka zoo. |
| `js/scenes/farm.js` | 196 | Farma: plodiny, pole, setí, výběr produktu. |
| `js/scenes/farmplay.js` | 311 | Farma: změna plodiny, zvířata, sklizeň, scéna a obrazovka farmy. |
| `js/scenes/market.js` | 36 | Trh: obrazovka trhu. |
| `js/scenes/converse.js` | 258 | Nákup jako rozhovor (obchod a trh). |
| `js/scenes/shop.js` | 252 | Obchod: cesta do obchodu, obchod s nábytkem a výzdobou, levely obchodu, nákup. |
| `js/minigames/games.js` | 325 | Minihry (Z-53–Z-59): nabídka her v budově, slova pro hru, začátek a konec hry, hodnocení. |
| `js/minigames/pexeso.js` | 187 | Pexeso (Z-43): obrázek ↔ slovo, 6/8/12 dvojic. |
| `js/minigames/clock.js` | 81 | Minihra Nastav hodiny (Z-84). |
| `js/minigames/play.js` | 231 | Minihry: poslouchej a ukaž, poskládej slovo, najdi, kam to patří (vykreslení hry). |
| `js/minigames/catch.js` | 101 | Minihra Chytej. |
| `js/dev.js` | 348 | Vývojářský režim: lišta pro přechod mezi levely, stavy pro testy, ukázky zvuků, ladění oblastí. |
| `js/render.js` | 184 | Vykreslení obrazovky: render s ochranou proti pádu (Z-97), přepínání obrazovek, výběr jazyka, nastavení, úvod. |
| `js/actions.js` | 229 | Klepnutí ve městě: jedna obsluha pro všechna tlačítka a budovy (data-act). |
| `js/main.js` | 94 | Rozhraní pro testy (window.CityDebug) a pro index.html (window.City). |

`js/scenes/topic.js` (level budovy, jedna velká funkce `topicGame`) zatím přesahuje 400 řádků; rozdělí se, až se v ní bude dělat.

**Testy (`tests/`)**: viz `tests/README.md` (nově `screen_check.py`: bez posouvání a klepání prstem). Na GitHubu běží `.github/workflows/test.yml` při každém nahrání na main.

## Známé otevřené věci
- Kontrola osnovy hlásí 18 vět se slovy, která hráč v daném místě ještě neprobral (většinou záměrné pevné fráze, např. „I want to buy…“ v obchodě).
- V kapitolách 8–10 se neotevírá žádný level budovy (slovíčka času, měst a volného času se v budovách neprocvičují). Návrh: nové budovy Café, Bus stop / Station, Doctor s levely pro kap. 8–10.

## Obrázky k bonusovým slovům (Z-133 d) – generuje brainstorm

Ve stejném stylu jako `img/cards/` (čtverec, světlé pozadí), uložit jako `img/cards/<anglické slovo>.webp`. Do té doby hra ukazuje emoji. Seznam (content/bonus.js):

34: koala (koala), panda (panda), ostrich (pštros), peacock (páv), watermelon (vodní meloun), peach (broskev), mango (mango), lettuce (salát), radish (ředkvička), kiwi (kiwi), avocado (avokádo), mushroom (houba), broccoli (brokolice), garlic (česnek), shelf (police), curtain (závěs), vase (váza), candle (svíčka), drawer (šuplík), pan (pánev), pot (hrnec), kettle (konvice), apron (zástěra), spoon (lžíce), scarf (šála), gloves (rukavice), boots (kozačky), socks (ponožky), belt (pásek), sweater (svetr), hoodie (mikina), pajamas (pyžamo), raincoat (pláštěnka), sandals (sandály) (bez obrázku a bez čitelného emoji: jen slovo – pštros, pásek, ředkvička)

## Tempo hry (Z-132, `node tests/node/pace_sim.js [dní] [porce]`)

Simulace na skutečném obsahu: hráč dělá denně porci nových levelů, nejdřív hlavní budovu, pak levely budov, které hra chce hotové před testem kapitoly (bTodo: otevřené podle TGATE, jen v postavených budovách; stavba trvá přes noc). Test kapitoly je zdarma.

Porovnání porcí (dnes je v js/day.js `DAY_NEW = 2`):

```
porce 2: Milníky: pet den 1, zoo den 6, market den 6, farm den 11, shop den 21, cafe den 30
porce 2: Kapitoly hotové: 1: den 1, 2: den 5, 3: den 10, 4: den 15, 5: den 20, 6: den 25, 7: den 29, 8: den 33, 9: den 36, 10: den 38
porce 3: Milníky: pet den 1, zoo den 5, market den 5, farm den 8, shop den 15, cafe den 21
porce 3: Kapitoly hotové: 1: den 1, 2: den 4, 3: den 7, 4: den 10, 5: den 14, 6: den 17, 7: den 20, 8: den 23, 9: den 24, 10: den 26
porce 4: Milníky: pet den 1, zoo den 4, market den 4, farm den 7, shop den 12, cafe den 16
porce 4: Kapitoly hotové: 1: den 1, 2: den 3, 3: den 6, 4: den 8, 5: den 11, 6: den 13, 7: den 15, 8: den 17, 9: den 19, 10: den 20
```

Plán ze zadání (zoo den 4, farma den 7, obchod den 8–10) odpovídá porci zhruba 4 levelů denně. S porcí 2 je zoo den 6, farma den 11, obchod den 21. Rozhodnutí pro brainstorm: zvýšit porci (např. 3 = hlavní budova + 1 budova), ubrat levely budov před testy (TGATE) nebo přijmout pomalejší tempo.

Výpis s porcí 2:

```
## Tempo (porce 2 nové levely denně, i levely budov před testem)
den 1: startovní slova, prohlídka, kap. 1 (4 levelů + test), mazlíček · přes noc: mazlíček bude mít hlad
den 2: kap. 2 L1, kap. 2 L2 · přes noc: mazlíček ráno hladový
den 3: kap. 2 L3, kap. 2 L4 · přes noc: mazlíček ráno hladový
den 4: living L1, living L2 · přes noc: mazlíček ráno hladový
den 5: body L1, pet L1, test kap. 2 · přes noc: mazlíček ráno hladový, stavba Zoo, stavba Trh
den 6: otevřít zoo, otevřít market, kap. 3 L1, kap. 3 L2 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 7: kap. 3 L3, kap. 3 L4 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 8: kap. 3 L5, living L3 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 9: pet L2, zoo L1 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 10: zoo L2, market L1, test kap. 3 · přes noc: mazlíček ráno hladový, stavba Farma, zvíře na cestě
den 11: otevřít farm, kap. 4 L1, kap. 4 L2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 12: kap. 4 L3, kap. 4 L4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 13: living L4, living L5 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 14: zoo L3, market L2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 15: farm L1, test kap. 4, kap. 5 L1 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 16: kap. 5 L2, kap. 5 L3 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 17: kap. 5 L4, living L6 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 18: body L2, body L3 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 19: pet L3, zoo L4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 20: market L3, farm L2, test kap. 5 · přes noc: mazlíček ráno hladový, stavba Obchod, zvíře na cestě, pole zraje
den 21: otevřít shop, kap. 6 L1, kap. 6 L2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 22: kap. 6 L3, kap. 6 L4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 23: body L4, pet L4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 24: zoo L5, farm L3 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 25: shop L1, test kap. 6, kap. 7 L1 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 26: kap. 7 L2, kap. 7 L3 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 27: kap. 7 L4, living L7 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 28: body L5, pet L5 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 29: zoo L6, shop L2, test kap. 7 · přes noc: mazlíček ráno hladový, stavba Kavárna, zvíře na cestě, pole zraje
den 30: otevřít cafe, kap. 8 L1, kap. 8 L2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 31: kap. 8 L3, kap. 8 L4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 32: living L8, zoo L7 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 33: shop L3, shop L4, test kap. 8 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 34: kap. 9 L1, kap. 9 L2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 35: kap. 9 L3, kap. 9 L4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 36: living L9, test kap. 9, kap. 10 L1 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 37: kap. 10 L2, kap. 10 L3 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 38: kap. 10 L4, living L10, test kap. 10 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje

Milníky: pet den 1, zoo den 6, market den 6, farm den 11, shop den 21, cafe den 30
Kapitoly hotové: 1: den 1, 2: den 5, 3: den 10, 4: den 15, 5: den 20, 6: den 25, 7: den 29, 8: den 33, 9: den 36, 10: den 38
OK
```

## Historie změn (doplňuje vývoj, nejnovější nahoře)
- 6. 12. 23:30 – Z-160 kratší dny: den 1 = startovní slova (Pozdravy, Lidé) + kap. 1 L1–L2 + mazlíček; pak denně 1 level gramatiky + 2 levely slov. Simulace (pace_sim): den 2 kap. 1 L3, dům L1, tělo L1 · den 3 kap. 1 L4, test kap. 1, dům L2, mazlíček L1 · dny 4–6 jen 1 level kap. 2 (žádný level budovy otevřený – brány beze změny) · den 7 kap. 2 L4 + test. Milníky: mazlíček den 1, zoo a trh den 8, farma den 12, obchod den 24, kavárna den 32; kap. 11 hotová den 43.
- 6. 12. – Z-154 až Z-159: okno a připomínka nové budovy, zešedlý zamčený level s důvodem, nová osnova (11 kapitol, kap. 1–4 nové pořadí, budovy přepsané), množné číslo na jiných slovech se 3 obrázky, ranní okno a průvodce dnem, konec dne bez posouvání.
- 5. 12. 23:00 (Jakub v chatu): **konec dne = klid.** Po dnešní porci (`dayEnd` v mapChips) se na mapě ukazuje jen péče: hladový mazlíček (nově i když nebyl dnes nakrmen, `petHungry`), hlad v zoo, sklizeň na farmě. Ostatní úkoly (nové levely, karty, nákupy) bez ikonky, **jiskry jen u jedné věci** (nejdůležitější), odznaky 🎮 schované. Nápis „Pro dnešek hotovo“: zvýrazněné „Rex má hlad – nakrm ho ještě dnes“ a **„☀️ Ráno tě čeká:“** (mazlíček, zoo, farma, stavby / zvířata na cestě), dole „Nové levely zítra · dnes už jen 🔁 opakování“. Cíl: hráč má pocit hotového dne a háček na ráno, ne proklikávání.
- 5. 12. 22:45 (Jakub v chatu): (1) **Nový krok učení 🎤 Řekni** (jen mluvení) před psaním: slovní levely mají 6 kroků (Kartičky, Poznej, Spoj, Doplň, Řekni, Napiš), větné 5 (Uč se, Spoj, Slož, Řekni, Napiš). `drillSpeak` v js/learn/drills.js: 3–4 položky (víceslabičná slova mají přednost), česky zadání + obrázek, 🔊 poslechnout. Bez mikrofonu / „🙊 Teď nemůžu mluvit“ se krok přeskočí, po 3 chybách další položka. (2) **Opakování jen probraných slov**: `SR.known()` (dokončené levely hlavní budovy + napsaná slova rozdělaného levelu, Slova kapitoly, dokončené levely budov, bonusová slova, zvířata v zoo); `dueList`, výběr slov i počet 🔁 berou jen je. Dřív tam byla i slova z neprobraných levelů (např. podlaha). (3) **„Dnes ses naučil N slov“** = probraná slova poprvé potkaná dnes (t0), dřív rozdíl od chvíle, kdy se den poprvé spočítal (vycházelo 2). Test v unit.test.js.
- 5. 12. 22:30 (Jakub v chatu): (1) **Odznak 🎮 her až po seznámení** (`ONB() >= 3`, konec kapitoly 1). Dřív se ukázal už po úvodní prohlídce (`C().tour`), ale bublina „Tady jsou hry!“ běží až od ONB 3, takže vysvětlení přišlo pozdě (a klepnutí bylo do té doby stejně blokované). (2) **Nápis „🌙 Pro dnešek hotovo“ na mapě** (`dayBanner` v js/day.js, nahoře pod lištou), dokud platí denní zámek: mazlíček má hlad / ráno nakrmit, nové levely zítra, teď hry a opakování. Klepnutí otevře kartu konce dne. (3) Karta konce dne se při otevřeném okně nebo oslavě už nepřeskočí, ale počká, až se zavře (`dayCardSoon`). Dřív ji po pojmenování mazlíčka přebil příběh kapitoly.
- 5. 12. 21:40 (Jakub v chatu): **Jak se to tvoří se vejde na telefon bez posouvání.** Na telefonu (≤ 600 px na šířku nebo ≤ 820 px na výšku) menší písma, obrázky a okraje výkladu. Když karta i tak přetéká, `xFit` (js/learn/explain.js) přidá `.xs1`, případně `.xs2` (ještě menší, u .xs2 zmizí štítek „2 · PRAVIDLO“). Tlačítko „Přeskočit ›“ se už nezalamuje (nowrap), podnázev v hlavičce se zkrátí „…“. Ověřeno: všech 19 témat × všechny kroky, en i es, 393×760 a 360×700 = 0 karet s posouváním.
- 5. 12. 21:25 (Jakub v chatu, už podruhé): **rozpracovaný krok učení se ukládá.** Dřív byl krok (1/5 Kartičky … 4/5 Doplň) jen v paměti (`LS.learn`) a po odchodu na mapu hra začala znovu od 1/5. Teď se krok ukládá hned při přechodu do `c.lstep[klíč levelu]` (hlavní budova i budovy přes startBLesson) a po dokončení učení se smaže. Slova kapitoly totéž v `c.cwStep[kapitola]`. Ověřeno v prohlížeči: krok 3/5 → znovu načíst stránku → pokračuje 3/5 Spoj.
- 5. 12. 21:00 (Jakub v chatu): **Slova kapitoly už neopakují slova slovních levelů.** Dřív se po „Kapitola 1: slova“ hned učila stejná slova znovu v levelu 1 „Lidé a věci“. Teď `chWords` (js/learn/chwords.js) bere jen pomocná slova CHW a slova, která věta kapitoly použije dřív, než je naučí její slovní level (dnes žádná). Kapitoly mají 1–4 slova; Poznej a Spoj přimíchají 2 známá slova z dřívějška. Prázdná Slova kapitoly se přeskočí. Osnova 0 nálezů.
- 5. 12. 20:50 (Jakub v chatu): **správná odpověď se potvrdí sama** hned při psaní, bez OK / Enteru, všude ve hře. Pomocník `autoOk(inp, isOk, go)` v js/check.js, doplněn do psaní slov v levelech (drillWrite), gramatického procvičení (grammar.js), okna „Napiš“ (askWord v ui.js), otázek v rozhovoru (topic.js qaRun) a nákupu (converse.js). Lekce, test, štítky a slovník to uměly už dřív. Chyba jen v diakritice se dál potvrzuje tlačítkem, ať jde čárka dopsat.
- 5. 12. odpoledne – Z-152 velký výklad „Jak se to tvoří“ (17 témat EN/ES + Vyzkoušej si), Z-151 jeden rám hry 16:9 na počítači, Z-153 (Jakub v chatu) tipy levelů ve stylu výkladu všude.
- 5. 12. – Z-146 až Z-150: jednotné velikosti obrázků slov, věci pro mazlíčka v Obchodě, mince jen při nákupu, nový krok „Poskládej“ v učení slov, úvod testu s průřezem s nápovědou.
- 5. 12. – Z-132 g, Z-133, Z-138 (vrácené), Z-141 až Z-145: průchod hrou opravdu odehraje 10 kapitol i testy a posouvá dny, simulace tempa s levely budov (srovnání porcí v STAV), postava a mazlíček žijí na místě ze snímků, ptáček a veverka, opravy rozložení (mazlíček, lišta, lešení, banner, karta konce dne, trh na monitoru), obsah a štítek „česky“, obývák (zeď, kytka).
- 4. 12. v noci – Z-140: mluvicí krok „🎤 Řekni to“ v levelech, budovách a rozhovorech (tempo podle kapitoly v content/speak.js), vždy jde přeskočit nebo napsat, bez podpory automaticky psaní, karta o soukromí, „řečeno nahlas“ na kartě konce dne, test s podvrženým rozpoznáváním řeči.
- 4. 12. večer – Z-133 (po porci volba Minihry / Bonusová slova, 7 balíčků v content/bonus.js, max. 2 denně, seznam 34 obrázků pro brainstorm), Z-136 (závěrečná hra dne Malá / Střední / Velká, nová minihra poprvé jako závěrečná, ⭐ Den dokončen na Cestě městem).
- 4. 12. večer – Z-132 (denní porce 2 nových levelů, den 1 končí mazlíčkem, přes noc stavba / zvíře / pole / ranní hlad mazlíčka krmený opakováním 5 slov, karta konce dne, Cesta městem 🛤️, simulace tempa), Z-137 (nábytek ve scéně jako výřezy bez bílých čtverců), Z-138 (odznak 🎮 na mapě, bublina „Tady jsou hry!“ se „Zahrát si teď“, zlaté tlačítko her s počtem a hvězdami), Z-139 (přepínač levelů 51 px s pruhem teček a mřížkou na klepnutí). Z-133 a Z-136 zatím ne.
- 4. 12. odpoledne – Z-121, Z-122, Z-124 až Z-128, Z-130, Z-134 (c částečně), Z-135: zadání nikdy šedé (.qtext, .pokyn) a test čitelnosti na 93 obrazovkách i v každém průchodu, slovo pod reproduktorem ve startovních slovech, Rodina 7 slov, titulky a scény na telefonu, čísla v domě, mapa na monitoru, obsah (mince místo eur, boys/girls, Here are nine dolphins, mueble de cocina), bez úpadku za nepřítomnost; struktura kódu: content/story.js + js/progress.js, jedny hodiny js/clock.js (dev ☀️ další den), budovy a zoo rozdělené do souborů, simulace ekonomiky na skutečném kódu. Z-132, Z-133 a Z-136 (denní porce) zatím nezačaté – další kolo.
- 4. 12. dopoledne – Z-106 c, Z-118 (vráceno), Z-123, Z-129: okno kapitoly 1 až při jejím otevření, prohlídka jako data (content/tour.js) s bublinami až u věcí, které se objeví, bublina u postavy se vyhýbá mincím do strany, postava jde klepnout (sloupec ikon chytal klepnutí, plocha 88×88), španělské „Uno → muchos“ bez číslovek a barev a až po kapitole 3.
- 3. 12. odpoledne – Z-115 až Z-120: nový začátek hry (startovní slova → prohlídka prostředí s „Rozumím“ → kapitola 1 → po 1. levelu se objeví postava → konec kap. 1 mazlíček), postava na mapě až od svého představení, startovní slova jen pro kap. 1 + „Ve hře“, minihry jen ze slov hotových levelů, level Členy přesunut do kap. 3 (kap. 1 bez teorie členů), barvy s puntíkem, větší čísla v pexesu, level domu se ukládá hned, SND.correct jako jedno místo pro „správně“ zvuk.
- 3. 12. dopoledne – Z-114: nové obrázky rodiny zapojené, startovní „Rodina“ jen máma, táta, miminko; lidé a rodina nikdy v jedné lekci; zaměnitelné obrázky (CONFUSE) nikdy v jedné otázce ani hře; test tests/node/confuse.test.js.
- 3. 12. noc – Z-113 citlivost: na postavě žádné velký/malý (štítky i věty nahrazeny oblečením), „Muž je vysoký“ → žirafa, nové pravidlo „citlivé“ v curriculum_check.
- 3. 12. noc – Z-106 až Z-112: ukazatel seznámení jako bublina u budovy / nad postavou (jde klepnout), mince jdou vybrat i během seznámení, obrazovka hry se neposouvá (pevná výška, posouvá se jen obsah lekcí a oken), startovní slova povinně celá před kapitolou 1, jedno tlačítko Zpět všude (i v oknech), zajíc menší a níž, jelen níž, místo panelu budov dvě ikonky vpravo dole, zadání úkolů v zeleném štítku. Nový test tests/screen_check.py.
- 2. 12. noc – **Přestavba kódu Z-103 až Z-105 (bez nových funkcí, hra se chová a vypadá stejně)**: formát Prettier, obsah a souřadnice v content/, styly v css/, city.js rozdělený do 50 souborů v js/, jedno číslo verze window.VER, unit testy v node, testy na GitHubu při každém nahrání. Ověřeno: 38 obrazovek pixel po pixelu a vypočtené styly beze změny, 98 datových struktur shodných, průchod 10 kapitol en a es na Pixel 5 i en na 360×740 bez chyb. Záloha před přestavbou: `22963af`.
- 2. 12. 00:37 – **záloha před přestavbou kódu**: commit `22963af` (zip u Jakuba). Návrat: `git checkout 22963af`.
- 1. 12. noc – Z-96 až Z-102 + opravy Z-91 a Z-95: mazlíček klepnutím a bez ztráty, hra nespadne kvůli poškozenému stavu (normalizeState, okno „Něco se pokazilo“, test state_check), nové obrázky (man, woman, building…), kratší Poznej, čistší mapa začátečníka, mañana, legenda gramatiky, testy na skutečném telefonu (Pixel 5, 360×740, en i es), písma lokálně.
- 1. 12. večer – Z-87 až Z-95: nápověda v bublině nad prstem, zvířátka na mapě po snímcích, 💡 Nápověda všude (kolo s nápovědou se opakuje), mazlíček po kap. 1 a zoo po kap. 2, seznámení krok za krokem, startovní slova se hrami a skupinou „Ve hře“, posloupnost členů a vět (+ přísnější kontrola osnovy), oslavné zvuky a dev ukázky zvuků, textové kartičky místo nejasných emoji.
- 1. 12. – Z-80 až Z-86: kartičky, poznej a doplň druhou stranu (slovo hráč potká aspoň 8×), karta gramatiky pro všech 21 levelů (grammar.js), opakovaný test jen s chybami, oprava přeskočeného učení a velkého písma ve „Spoj“, čísla, dny, hodiny a měsíce v domě + minihra Nastav hodiny, startovní slova a Slova kapitoly, přísnější kontrola osnovy.
- 1. 12. – Z-78 psaní na telefonu: orientace ze screen.orientation, žádné překreslení během psaní, nový test tests/typing_check.py. Z-79 výběr jazyka (úvodní stránka, první vstup do hry, ⚙️ Nastavení a Menu), postup zvlášť pro každý jazyk.
- 30. 11. – Z-65 až Z-77: orientace farmy a zoo, vlastní věty na kartách, zvuky a radost v pexesu a lekcích, nová zelenozlatá karta zvířete, oranžový puntík místo ❗, přesné klikací oblasti (postava, mazlíček, pokoje), čitelná zadání, hodnocení od 2 ⭐, nové rozložení budovy se štítkem ve scéně a učením přes celou obrazovku, jednotný vzhled (barvy, písmo Baloo 2 / Nunito), mince čekají v bublině na mapě, zvuky (sound.js, 52 souborů), ikony img/ui a test emoji místo obrázků.
- 30. 11. – Vrácené Z-26, Z-27, Z-33, Z-36, Z-46 opravené (celá čísla, klávesnice v kvízu, překlady, spánek ve dne, střídání plodin zrušeno). Z-60 ikonky mapy (jedna pulzuje, jedna na středu, mince u ikonky), Z-61 truhla vždy se 3 úkoly, Z-62 opravy obsahu (tortoise, plameňák, delfíni, názvy levelů zoo, příběh), Z-63 stažené tvary a hlídání přídavných jmen, Z-64 drobnosti (obrázky, slepice, kap. 8 a 10).
- 30. 11. – Z-51 jednoznačné obrázky (barvy puntíkem, abstraktní slova bez obrázku). Z-52 postava a mazlíček z nových obrázků s klikacími částmi těla, krok „Ukaž“ a šatník. Z-53 až Z-58 minihry přes 🎮 Hry v budovách (pexeso podle témat, Poslouchej a ukaž, Poskládej slovo, Najdi, Chytej do košíku, Kam to patří?). Z-59 🎮 všechny minihry v dev liště.
- 30. 11. – Z-50: místo textových štítků na mapě jen malé ikonky ❗ (něco čeká) a 🔒 (teď nic), bez překryvů.
- 30. 11. – Z-46 automatický výsev a krmení, ✕ změna plodiny / přestat krmit (vrácení do 10 min). Z-47 nový vzhled karet (obrázek, popis, jedno tlačítko) a karty pro krávu, ovci a slepici. Z-48 obrázky z img/cards všude přes jednu mapu slovo → obrázek, postava chlapec/dívka. Z-49 malované budovy, postavy a doprava na mapě, místnosti domu a hlavičky trhu a obchodu z img/scenes.
- 30. 11. – Z-27 (vráceno): kompaktní zadání nad klávesnicí (obrázek + české slovo + pole), interactive-widget=resizes-content, posun na začátek zadání. Z-45: zvláštní množné číslo v kap. 3, rámeček „Jeden → víc“ v levelech budov, kontrola množného čísla v curriculum_check (0 nálezů).
- 30. 11. – Z-28 (vráceno): mapa na telefonu na výšku používá obrázek vesnice na výšku a vyplní celou plochu nad panelem budov, vnější parcely jsou skryté.
- 30. 11. – Z-41 chytré opakování (krabičky, slabá slova, 🔁 N na mapě), Z-42 denní truhla (3 úkoly, odměny, série), Z-43 pexeso (6/8/12 dvojic, režim pro nejmenší, rekord), Z-44 obrázky kartiček místo emoji v zoo, na farmě, v pexesu a v truhle. Oprava: obrázek v oslavě zakázky a pexesa (A.CRIT[3] neexistoval).
- 30. 11. – Zjednodušení a mapa bez posouvání: Z-24 bez úrovní budov a výzdoby, Z-25 oprava ekonomiky jídla (trakař s farmou, zvířata žerou ze skladu, simulace tests/econ_sim.py), Z-26 celá čísla, Z-27 klávesnice, Z-28–Z-31 mapa celá na telefonu, kapitoly přes hlavní budovu, mince a obyvatelé na mapě, štítky jen u toho, co jde dělat. Z-32–Z-36 zoo (✏️ u karet, banner první zvíře, karty se 7 řádky a správným rodem), Z-33 překlad nových slov, Z-34 zakázky jen na dostupné zboží, Z-37–Z-40 opravy obsahu a drobnosti. Vrácené Z-13, Z-18, Z-23 opravené.
- 30. 11. – Z-22 zoo jako scéna s 8 výběhy, nákupem zvířat a ekonomikou návštěvníků a krmení; Z-23 informační karty zvířat rostoucí po kapitolách (+10 % návštěvníků za hotovou kartu). Z-10 za co utrácet (vylepšení budov, výzdoba náměstí, správce na dovolenou).
- 30. 11. – Z-03 oprava (cíle ≥ 48 px, šipky, otočení), Z-12 zoo L1 Les, Z-13–Z-15 farma jako scéna (8 polí, střídání plodin, zkažení, zvířata s krmením, kartičky slov), Z-16 porce a 👥 obyvatelé, Z-17 opakování 1× denně za odměnu, Z-18 panel budov pod mapou, Z-19 texty, Z-20 průvodce ekonomikou, Z-21 drobnosti osnovy. Z-10 zatím nezačaté.
- 30. 11. – Z-11 nové pořadí budov (Trh po kap. 2 s barvami a cenami, Farma po kap. 3, Obchod po kap. 5 s novými levely), Z-08 nákup dopravy (trakař, povoz) a postavička na okružní cestě, Z-09 zakázky u Trhu a Zoo s bublinou ❗. Z-10 zatím nezačaté.
- 30. 11. – Z-01 až Z-07: nová široká mapa vesnice s odkrýváním parcel a posouváním na telefonu, lidské texty u zámků, ekonomika (příjem/h, sklad mincí 24 h, údržba, jídlo, doprava „ruce“), hodnocení budov ⭐ s mírným úpadkem a „Vítej zpět“, nová budova Farma (3 levely, výsev a sklizeň). Z-08 až Z-10 zatím nezačaté (Z-08 má základ v ekonomice).
- 29. 11. – opravy z 1. beta testu: správný počet otázek v testu, tipy (yes/no, how many, was/were), věty bez neprobraných slov (white, nose), ikony před/za, kvíz domu až po kap. 6, štítky na mapě se nepřekrývají, panel budov v mřížce, název „Me“ jednotně, oznámení po kap. 6, scény na monitoru menší
- 29. 11. – reset hry od nuly, automatický beta test, kapitola 3 přepracována (my/oni, zápor, množné číslo)
- 4. 12. 10:30 (brainstorm): oprava zasekávání předčítání v index.html (`say`): Chrome/Android po `cancel()` hned následovaném `speak()` větu zahodí nebo „visí“. Nově: cancel jen když něco hraje, speak s odstupem 120 ms, držený odkaz na větu, `resume()` při pauze, hlídač 1,5 s s jedním opakováním, zastavení řeči při skrytí stránky, `APP.say` volá stejnou funkci. Verze 12041029. Při dalších úpravách řeči zachovat.
- 4. 12. 19:15 (brainstorm): bublina „Klepni sem“ na mapě má místo 👆 (šipka nahoru, matoucí, když je cíl pod bublinou) nesměrový symbol ✨. Směr ukazuje jen ocásek bubliny. Hláška „Nejdřív hlavní budova“ má 🏛️. Žádné směrové emoji (👆👇☝⬆⬇) v bublinách mapy.
- 4. 12. 19:25 (brainstorm): `askWord` (js/ui.js – krmení mazlíčka, opakování, nákupy, zakázky…) má tlačítko 💡 Nápověda: ukáže slovo velkým písmem (`.ahint`) a přečte ho, hráč ho opíše a pak musí napsat **ještě jednou zpaměti** (slovo se skryje). Při chybě se nápověda znovu ukáže. Použitá nápověda = slovo se počítá jako neznalé (SR, `r.bad`, `r.hint`). Česká otázka je ve `.qtext`. Postava a mazlíček na mapě větší (80 / 72 px, `.mebig`).
- 5. 12. 00:45 (brainstorm): **obrázky jen jednoznačné.** `picFor` (js/pics.js) dává emoji jen konkrétním věcem ze zoo, farmy a témat budov (`CONCRETE()`), nikdy slovům z gramatiky (to → 📦, my → 👥, kdy → 🕐). `ABSTRACT` (content/images.js) rozšířen o zájmena, tázací slova, spojky, předložky, slovesa be/have/do/can a časová slova. `TIMEWORD`: dny, měsíce, roční období, časy bez emoji. Pexeso: slovo bez obrázku = dvojice cizí slovo ↔ české slovo (karta se štítkem ČESKY, světle zelená, kurzíva), aby se nepletlo české „my“ s anglickým „my“. Platí všude, kde se používá `picFor`/`wordPic`.
- 5. 12. 00:50 (brainstorm): minihra „Kam to patří?“ (sort) **odstraněna** na přání Jakuba (GAMES, games.js, play.js). Nevracet.
- 5. 12. 01:00 (brainstorm): Poznej (js/learn/drills.js) – tlačítko přehrání (`#dqs`) bylo v režimu „jen poslouchej“ prázdné (SVG bez rozměru). Teď ikona `uic("sound-on")` 40 px ve všech třech režimech.
- 5. 12. 01:10 (brainstorm): nápověda části slova (`.hintv`, 💡 v topic.js askBox a drills.js psaní) je teď **hned nad políčkem pro psaní**, ne pod tlačítky (pod klávesnicí nebyla vidět). Jeden řádek: část slova + krátký text („💡 znovu = celé slovo“).
- 5. 12. 01:15 (brainstorm): **nápověda a klávesnice + tmavý režim.** (1) Nápověda části slova je **přímo v políčku vpravo** (`.ainw > .hintv`, absolutně), nic neposkočí. Tlačítko se po 1. klepnutí změní na „💡 Celé slovo“, po 2. je neaktivní. Totéž v okně psaní (`askWord`: slovo k opsání v políčku, pokyny v `.amsg.ok`). (2) `kbKeep()` (js/ui.js): s klávesnicí posune jen o rozdíl, aby bylo vidět políčko i tlačítka OK a 💡. V režimu klávesnice zmenšená tlačítka a bez prázdné mezery. Klepnutí na jakékoli 💡 nebere fokus (globální pointerdown). (3) **Bílé na bílém v tmavém režimu:** po nápovědě mělo políčko natvrdo světlé pozadí `#fffdf3` a písmo z tmavého režimu (světlé). Oprava: políčka vždy `color: var(--ink)` + `background: var(--field)`. Všechny prvky se světlým pozadím natvrdo (odměny v truhle `.rwi`, karty, štítky…) mají přes `:where()` tmavé písmo. Hlavní tlačítko v tmavém režimu má tmavé písmo. (4) `tests/contrast.js` měří i písmo v políčkách. Celý audit 93 obrazovek (světlý i tmavý) bez chyb.
- 5. 12. 08:05 (brainstorm): nová ikona `img/ui/map.webp` (mapa z karet, průhledná). Tlačítka „zpět na mapu“ v zamčeném levelu (`.lockban`) a v kartě „Zatím zamčeno“ mají ikonu mapy + „Mapa“ místo 🏛️ (beta nález 3 vyřešen).
- 5. 12. 08:20 (brainstorm): **žárovka 💡 přímo v políčku** (`.ainw > .hbi`) ve všech psacích úkolech (budovy `askBox`, startovní slova `drills`, okno psaní `askWord` – opakování, krmení, nákupy). Vidět i s otevřenou klávesnicí. 1× = první 2 písmena (`hintN`), 2× = celé slovo (pak se musí napsat ještě jednou zpaměti). Při prvním psacím úkolu bublina `tipOnce("hintbulb")`. V průvodci 📖 nová sekce „💡 Nápověda při psaní“ s ukázkou ve třech krocích (`.hdemo`). Tlačítka 💡 Nápověda pod políčkem zůstávají.
- 5. 12. 08:35 (brainstorm): nápověda se **neukazuje v políčku**, ale v zadání: ve větě místo „?“ v mezeře (`.gap span.gaph`), jinak pod českým slovem v rámečku (`.qhint`) – funkce `showHintIn()` v js/ui.js. Žárovka v políčku je nenápadná (průhledná, tenký okraj). Průvodce 📖 má upravenou ukázku.
- 5. 12. 08:45 (brainstorm): `.qhint` je **štítek na horním okraji rámečku se zadáním** (absolutně, vpravo nahoře), výška obrazovky se po nápovědě nemění. Ve větě s mezerou se nápověda píše do mezery. S klávesnicí se pomocné zelené hlášky (`.amsg.ok`) skrývají. Pravidlo: nápověda nesmí nic posunout ani přidat řádek (klávesnice).
- 5. 12. 09:00 (brainstorm): **nápověda podržením** (`holdBulb` + `swapPrompt` v js/ui.js): dokud hráč drží prst na 💡 (v políčku nebo tlačítko „💡 Podrž“), zadání se dočasně nahradí nápovědou – české slovo v rámečku, nebo „?“ v mezeře věty. 1. podržení = první 2 písmena, 2. a další = celé slovo (přečte se). Pustí = zadání se vrátí. Rozměry se nemění, fokus zůstává v políčku. Použitá nápověda = slovo se počítá jako neznalé. Nahrazuje předchozí verze (štítek, hláška „zpaměti“). Průvodce a bublina `hintbulb2` vysvětlují podržení.
- 5. 12. 09:05 (brainstorm): spodní tlačítka nápovědy (`#wHint`, `#dHint`, `#ahb`) skrytá – nápověda jen žárovkou 💡 v políčku (podržení). Prvky v DOM zůstávají jen kvůli vazbám.
- 5. 12. 09:15 (brainstorm): žárovka reaguje až po **450 ms držení** (krátké klepnutí ani dvojklik nic nespustí). `kbKeep` drží rezervu 56 px nad klávesnicí (lišta návrhů). Okno psaní s klávesnicí je kompaktní: Zpět vpravo nahoře vedle nadpisu, menší nadpis, bez českého podtitulku pokynu, menší mezery. Ve výšce 370 px (telefon s klávesnicí a lištou) končí tlačítko OK na 279 px.
- 5. 12. 09:25 (brainstorm): detekce klávesnice má zálohu (viditelná výška < 70 % displeje při psaní = klávesnice), na Jakubově telefonu se `body.kbd` občas nezapnul. Okno psaní má **vždy** Zpět vlevo na řádku s nadpisem (`#cmodal .sheet:has(.ainw)`), bez prázdné mezery pod políčkem, spodní okraj 18 px (tlačítka se neořežou). Žárovka = malá dlaždička 36 px (krémová / tmavá podle režimu, zlatavý okraj, stín), svisle na střed políčka.
- 5. 12. 09:40 (brainstorm, pro Z-145): nové animace v `img/map/`: `anim-boy`, `anim-girl`, `anim-dog`, `anim-cat`, `anim-bird`, `anim-squirrel` (.webp, průhledné). Každý soubor je **pás 9 snímků vedle sebe, výška 192 px**, šířka snímku = šířka souboru / 9 (boy 117, girl 150, dog 200, cat 210, bird 179, squirrel 183 px). Snímky jsou zarovnané na společný rámeček, takže nohy jsou ve stejné výšce. **Snímky 1–6 = pohyb doprava** (chůze, klus, let, skoky), pro pohyb doleva zrcadlit (`scaleX(-1)`). **Snímky 7–9 = činnosti:** kluk/holka: zamávání, poskočení, rozhlížení. Pes: sedí, sedí s vrtícím ocasem, škrábe se za uchem. Kočka: sedí, protahuje se, olizuje tlapku. Pták: sedí, rozhlíží se, poskočí. Veverka: sedí a rozhlíží se, chroupe oříšek, panáčkuje. Staré `boy/girl/dog/cat.webp` zůstávají jako statický obrázek (karta postavy, výběr).
- 5. 12. 10:45 (brainstorm): `liveInit` (js/ambient.js) už nepoužívá snímky chůze (neseděly s posunem, poskakovalo to). Postava a mazlíček jen udělají jemný krok stranou (max. 10 px, 0,7 s, malé pohoupnutí) a střídají činnosti pomaleji (650 ms na snímek). Snímky chůze 1–6 se na mapě nepoužívají.
- 5. 12. 10:55 (brainstorm): test kapitoly – obrázek slova (`.tq .tqcz .cpic.sm`) velký, 180 px, uprostřed nad českým slovem (s klávesnicí 90 px).
- 5. 12. 11:00 (brainstorm): nové klidové animace `img/map/idle-{dog,cat,boy,girl}.webp` (9 snímků, výška 192 px, zarovnané podle nohou; šířka snímku dog 183, cat 162, boy 109, girl 128). Snímky: pes/kočka 0 sedí, 1–2 ocas vlevo/vpravo, 3–4 hlava vlevo/vpravo, 5 mrknutí, 6–7 olizování packy, 8 úsměv; kluk/holka 0 stojí, 1 mrknutí, 2–3 hlava vlevo/vpravo, 4–5 mávání, 6 přešlápnutí, 7 úsměv, 8 pohled nahoru. `LIVE` v js/ambient.js je používá: náhodné krátké sekvence (`seqs`, 420 ms/snímek), občas jemný krok stranou. Staré `anim-*` pro postavu a mazlíčka se na mapě nepoužívají (ptáček a veverka ano).
- 5. 12. 11:05 (brainstorm): postava a mazlíček na mapě **stojí pořád na jednom místě** – žádný krok stranou, žádné pohoupnutí ani zrcadlení. Jen klidové snímky (ocas, hlava, mrknutí, packa, mávání). Pravidlo pro další úpravy.
- 5. 12. 12:20 (brainstorm): **mluvení ve všech hlavních prohlížečích.** (1) Chrome, Edge a Safari používají vestavěné rozpoznávání (`SpeechRecognition` / `webkitSpeechRecognition`). (2) **Firefox** a Safari bez Siri (chyba `service-not-allowed`) přepnou na **Whisper v prohlížeči** (js/whisper.js: transformers.js 3.7.1 z jsDelivr, model `Xenova/whisper-tiny` q8 z Hugging Face, poprvé asi 40 MB, pak v mezipaměti, zvuk neopouští počítač). Nahrává max. 5 s, konec po 1,2 s ticha. (3) Zamítnutý mikrofon už mluvení **nevypne natrvalo**: `speakDenied` je čas a po 24 h se zkusí znovu. Stará hodnota 1 se ignoruje. Zapnutí v Nastavení ho hned zruší. (4) V ⚙️ Nastavení tlačítko **„🎙️ Vyzkoušet mikrofon“** (řekni hello / hola). Testy: podvržené rozpoznávání i Whisper (podvržený model a mikrofon) projdou.
- 5. 12. 12:40 (brainstorm): karty slov v jednotném čísle ukazují **jednu věc**: egg (bylo hnízdo se 3 vejci), banana (trs), carrot (2), potato (3), strawberry (3), beans (víc lusků → jeden lusk, slovo bean), coins (hromádka → jedna mince, slovo coin). grapes zůstává jeden hrozen (česky „hrozen“ = jednotné číslo), corn je jeden klas. Víc kusů ukazuje hra opakováním obrázku.

- 5. 12. (brainstorm): Počítač (≥860 px) – mapa se vejde celá (contain, bez ořezu vpravo na 2K), stránka na mapě neroluje, mazlíček o 30 % menší, mince větší, odznak 🎮 blíž k budově, značka „!“ u mazlíčka posunutá.
- 5. 12. (brainstorm): Počítač – postava a mazlíček se přepočítají při změně velikosti okna (dřív zůstaly v původní velikosti); ovládání (horní/dolní lišta, mince, ikony na mapě) se s menším oknem mírně zmenší (--ui 0.8–1, Full HD a větší = 1).
- 5. 12. (brainstorm): Úkol u budovy / postavy / mazlíčka = jiskry po obrysu + zlatý pulzující obrys místo oranžového puntíku (js/sparkle.js, body obrysu spočítané z obrázků; hlavní dům je v pozadí mapy → obrys ručně, jen jiskry). Klepací plocha a mince zůstávají. Náhled docs/nahled-trpyt.html (varianta C).
- 5. 12. (brainstorm): Mapa bez stavebních parcel – v img/map-vesnice.webp i map-vesnice-vyska.webp jsou parcely nahrazené trávou (upravené jen výřezy parcel, zbytek mapy beze změny; Higgsfield gpt_image_2_6, 2 kredity). Zelená záplata (plotCover) zrušena, na volném místě jen cedulka se zámkem; budovy stojí rovnou na trávě. Obrázky mapy ?v=12051340.
- 5. 12. (brainstorm): Krátké fráze (1–2 slova, např. „la mujer“, „Sí, somos.“) se už neskládají ze dvou dlaždic, ale po písmenkách v Poskládej (drillSpell): v úvodní kapitole, ve skládání vět v levelech (learn.js krok 3) i v gramatickém procvičení (grammar.js „b“). Mezera mezi slovy je pevná, slova se nelámou, u víc než 7 písmen menší políčka. Delší věty (3+ slova) dál z dlaždic slov.
- 5. 12. (brainstorm): Jiskry u hlavního domu na mobilu (mapa na výšku) byly posunuté dolů – pozadí na výšku má dům jinak, doplněn vlastní obrys SPKP_MAINP.
- 5. 12. (brainstorm): Nový herní den začíná ve 4:00 místního času zařízení místo o půlnoci (CLOCK.DAY_H = 4; today/dayStr/nextDay/skip). Hraní do 3:59 se počítá do předchozího dne, „přes noc / ráno“ tak opravdu platí. Hra si změny dne všimne i otevřená (návrat do okna + každou minutu) a překreslí mapu/domov – ne během učení, minihry ani s otevřeným oknem.
- 5. 12. (brainstorm): Nakrmit = vlastní velký zlatý pruh pod hlavičkou mazlíčka (.feedbar, „🍖 Nakrmit · {jméno} má hlad · zopakuj 5 slov“), v hlavičce se překrýval se jménem. Zapsáno Z-157 ranní okno + průvodce dnem.
- 6. 12. (brainstorm): Jiskry u postavy svítily bez úkolu – průvodce „jdi za postavou“ (onb 2) teď jen dokud level 1 postavy není hotový (stav se dal vyrobit hlavně dev skoky).
- 6. 12. (brainstorm): Poznej (drillRecog) má nejvýš 12 kol (dřív 3 kola × všechna slova, u 8 slov 26). Každé slovo aspoň jednou, druhy úloh se střídají, zbytek doplní druhé setkání jiným druhem úlohy.
- 6. 12. (brainstorm): Počítač – učební obrazovky (startovní slova, lekce, test, opakování, bonus, hry) se v rámu zvětší, aby obsah vyplnil plochu (js/deskfit.js, zoom 1–1.8 podle výšky i šířky rámu, nikdy nepřeteče). Startovní slova nastavují data-v=starter (dřív zůstalo map).
- 6. 12. (brainstorm): „Jak se to tvoří“ – nadpisy všech 19 výkladů a jejich kroků v učebnicovém stylu (Osobní zájmena · Jednotné číslo · Množné číslo…, Sloveso být · Časování slovesa být…, procvičení „Doplň …“). Obsah výkladů beze změny.
- 6. 12. (brainstorm): Vráceno cecc329 – Jakub: přimíchané fráze z dřívějších levelů osnovy jsou v pořádku, i když je hráč přeskočil („Mucho gusto.“ je v kap. 1 L1, tedy před kap. 2).
- 6. 12. (brainstorm): Výběr postavy (kluk / holka) – větší okno, obrázky s popisky kluk / holka, věta „Představ se: napiš španělsky/anglicky, jestli jsi kluk, nebo holka.“, větší nadpis, pokyn, zadání i pole (počítač i mobil).
- 6. 12. (brainstorm): Jak se tu učí – nahoře kontrola reproduktoru a mikrofonu (přehrát, povolení mikrofonu přes getUserMedia, zkouška „hola/hello“, odškrtnutí; „Nemám mikrofon – budu jen psát“ vypne mluvení); napoprvé jde pokračovat až po odškrtnutí obou. Nápověda: odpověď s nápovědou se nepočítá, slovo se vrátí; odměna: mince za správné odpovědi → zvířata, nábytek, semínka. Výklad Osobní zájmena: jednotné číslo 4–5 příkladů (já, ty, on, ona, to), množné číslo es s vysvětlením -os / -as (nosotros/nosotras, vosotros/vosotras, ellos/ellas, ustedes), en + vy; „Zvířata a věci bez zájmena“ 4 příklady.
- 6. 12. (brainstorm): Víc mluvení – krok 🎤 Řekni v učení až 6 položek (dřív 4); mluvicí kroky v lekcích a budovách: kap. 1–2 max 3 na level (dřív 1, až 3 slova), kap. 3–6 max 4 (dřív 2), kap. 7+ max 5 (dřív 3); náhodné přeskočení 25 % (dřív 45 %). Ladí se v content/speak.js.
- 6. 12. (brainstorm): Počítač – Postava / Mazlíček / Dům: vše vycentrované v jednom sloupci (scéna uprostřed, pod ní krok, Jak se to tvoří, pokyn, tlačítka), přepínač levelů úzký nahoře v řádku se Zpět a Hry; štítky ve scéně větší (slovo 22 px, překlad 15 px, 🔊 20 px). Cvičení v těchto budovách (kartičky, Poznej, Napiš… bez scény) se zvětší na rám jako lekce (deskfit).
- 6. 12. (brainstorm): Postava/mazlíček/dům na počítači – pod scénou jeden řádek: pokyn uprostřed, „Jak se to tvoří“ jen jako malá 💡 vpravo; scéna o uvolněný prostor větší. Štítky ve scéně se posunou dovnitř, aby nesahaly do okraje obrázku (frameInset v js/deskfit.js, odsazení 10 px, i na mobilu).
- 6. 12. (brainstorm): Vzhled napevno – výchozí světlý na všech zařízeních (data-theme na <html>, už se neřídí systémovým světlým/tmavým režimem); v ⚙️ Nastavení přepínač ☀️ světlý / 🌙 tmavý (A.S.theme). 3 pravidla @media prefers-color-scheme převedena na :root[data-theme=dark]. Žárovka u Postavy čtvercová u pravého okraje scény.
- 6. 12. (brainstorm): Napiš u scény (Postava/Mazlíček/Dům) na počítači: scéna vlevo, úkol s obrázkem a polem vpravo vedle ní, celé bez posouvání. Oprava: v režimu mluvení byl mikrofon vložený dovnitř skrytého obalu pole (.ainw) a nebyl vidět – speakBox ho teď vkládá před obal (týkalo se psaní v budovách na všech zařízeních).
- 6. 12. (brainstorm): Napiš u scény na počítači – rámeček úkolu stejně vysoký jako scéna (obsah svisle uprostřed, větší obrázek a písmo podle výšky rámu).
- 6. 12. (brainstorm): Věty u scény (Postava/Mazlíček/Dům, krok Věty): na obrázku žádné popisky v cizím jazyce (šly opsat), jen čistý obrázek; na počítači obrázek vlevo a věty vpravo (posouvají se jen věty), nic se neuřízne nahoře. „Podrž pro nápovědu“ v tmavém rámečku věty světlým písmem.
- 6. 12. (brainstorm): Jen jeden popisek nápovědy – nápis „💡 Podrž pro nápovědu“ (HOLDL, peekb) odstraněn všude, zůstává žárovka v poli / tlačítko „💡 Nápověda“; podržení českého textu dál funguje. Bublina prohlídky „hint“ míří na tlačítko nápovědy.
- 6. 12. (brainstorm): Věty „To je X.“ uznají i určitý člen (Es el ojo / It is the eye) jako u ostatních slov levelu – doplněno u oko, tlapka, okno, stůl, židle, jablko, liška, vlk, ježek (es) a odpovídající „It is the …“ (en).
- 6. 12. (brainstorm): Věty (lekce v hlavní budově i krok Věty v budovách) – vedle pole zelený čtvereček 🎤 (varianta B bez textu): klepnutí → poslouchá → když hra větu pozná, doplní ji do pole a uzná jako napsanou; jinak „Slyšel jsem… zkus znovu, nebo napiš“. Jen když je mluvení zapnuté a prohlížeč ho umí (micField/speakOnce v js/speak.js). Náhled docs/nahled-mikrofon-vety.html.
- 6. 12. (brainstorm): Postava/mazlíček/dům na počítači se zamčeným dalším levelem – pruh „Level 2 · Otevře se po kapitole …“ + Mapa je celý čitelný pod hlavičkou (dřív ho flex smáčkl a překryl obrázek), scéna se o jeho výšku zmenší; obsah se vejde do rámu, takže se nahoře nic neuřízne.
- 6. 12. (brainstorm): Výklad „Jak se to tvoří“ před levelem si pamatuje krok (c.xplPos) – po návratu pokračuje třeba rovnou ve „Vyzkoušej si“, šipka ← Zpět vede na předchozí kroky výkladu. Krok „Pozor“ u slovesa být: víc ukázek (be en/es, bepl en/es – 4–5 příkladů + pravidla: I'm/you're, hombre/mujer rod, množné -s, vynechané zájmeno); „a/the v kapitole 2“.
- 6. 12. (brainstorm): Kód obrazovky dole uprostřed (jen ve vývojářském režimu, js/screenid.js): K kapitola · L level/počet · obrazovka (data-v) · krok · level budovy · výklad x/y · otevřené okno · verze; klepnutím se zkopíruje.
- 6. 12. (brainstorm): Vývojářská lišta už neposouvá ani nezmenšuje hru – plovoucí poloprůhledný panel vlevo dole (při najetí myší plně viditelný), kód obrazovky vpravo dole.
- 6. 12. (brainstorm): Plovoucí vývojářská lišta jen na počítači; telefon má lištu nahoře jako dřív (Jakub: změny pro počítač nedělat na telefonu bez zeptání).
- 6. 12. (brainstorm): Počítač – v lekci, testu, opakování, hrách a slovech kapitoly je hlavička přes celou šířku rámu (zpět vlevo, ? vpravo), obsah zůstává ve sloupci uprostřed.
- 6. 12. (brainstorm): Počítač – tečky levelů budovy (přepínač LEVEL x/y) stejným stylem jako zelené proužky kroků; telefon beze změny.
- 6. 12. (brainstorm): Počítač – přepínač levelu budovy na střed: LEVEL x/y + název, pod tím český název, pod tím proužky; šipky/zámek po stranách.
- 6. 12. (brainstorm): Počítač – v přepínači levelu budovy skrytý nápis „LEVEL x/y“ (duplicitní s proužky levelů).
- 6. 12. (brainstorm): Počítač – kroky levelu (stepbar) jako tečky, levely budovy proužky.
- 6. 12. (brainstorm): Počítač – kroky levelu v budovách odsazené 14 px pod přepínačem levelů (dřív se dotýkaly), scéna o to menší.
- 6. 12. (brainstorm): Počítač – klikací plocha postavy na mapě zmenšená zhruba na velikost postavy (SVG rect 40×72, .mhit 56×76), aby nepřekrývala budovy.
- 6. 12. (brainstorm): Klávesa X zapne/vypne vývojářský režim (bez potvrzení; ne při psaní do pole, ne s Ctrl/Alt).
- 6. 12. (brainstorm): Kap. 1 L3 (Být – já, ty, on, ona) es: uznat i varianty bez členu (Soy niño, Eres niña, Él es hombre, Ella es mujer); „Soy el niño“ se neuznává (jiný význam).
- 6. 12. (brainstorm): Psaní/mluvení sjednoceno – 1. kolo (lekce, věty v budovách, psaní slov v budovách, repliky) = pole + zelený čtvereček 🎤 (napiš NEBO řekni); 2. kolo „přesně s diakritikou“ = jen psát, bez mikrofonu. Velký mikrofon místo pole (speakWant/speakBox) v kartách zrušen; samostatný krok 🎤 Řekni v učení zůstává.
- 6. 12. (brainstorm): 2. kolo – u karty malý červený přeškrtnutý mikrofon (NOMIC) = jen psát. „Jak se tu učí“ vysvětluje: 1. kolo napiš nebo řekni (zelený 🎤), 2. kolo přeškrtnutý mikrofon = napsat (s ukázkou obou).
- 6. 12. (brainstorm): Přeškrtnutý mikrofon průkaznější – zákazová značka (červený kruh s přeškrtnutím přes mikrofon) + nápis „jen napsat“ v červeném štítku; stejná značka v úvodu „Jak se tu učí“.
- 6. 12. (brainstorm): Vektorové ikony mikrofonu (img/ui/mic.svg bílý mikrofon v zeleném čtverečku, img/ui/nomic.svg bílý čtvereček s červeným okrajem a silnou úhlopříčkou s bílým lemem) – bez nápisu „jen napsat“; i v úvodu Jak se tu učí.

- 6. 12. 21:40 – Výklad „Vyzkoušej si“ (desktop): český zadávací text `.xqcz` zvětšen (26–34 px, Baloo, tmavě zelená). Telefon beze změny. Náhled oslavy: docs/nahled-oslava.html.
- 6. 12. 21:50 – Oslava (party v js/ui.js) varianta A: na počítači nová karta (avatar hráče skáče, mazlíček poskakuje, zlaté paprsky, hvězdičky, stuha s nadpisem, tlačítko Pokračovat). Telefon zatím beze změny (podmínka matchMedia v party()). Styly .nx-* v screens.css.
- 6. 12. 21:45 – Telefon: český text `.xqcz` ve „Vyzkoušej si“ 24 px (Baloo, tmavě zelená); nová oslava zapnuta i na telefonu (menší jeviště pod 600 px šířky / 700 px výšky).
- 6. 12. 21:50 – Desktop: `.btn.wide` v #cityBody (Dál/OK v učení) vycentrované, max 380 px; puntíky kroků ve stepbar 7/9 px. Telefon beze změny.
- 6. 12. 21:55 – Jednotná ikona mikrofonu: emoji 🎤/🎙️ nahrazeno `MICI` (zelený čtvereček s img/ui/mic.svg, js/speak.js) – stepbar „Řekni“, nápovědy, Jak se tu učí, nastavení, zkouška mikrofonu, konec dne, toasty (micTxt v toast()). Velké tlačítko `.spkbtn` v kroku Řekni je teď zelený zaoblený čtverec s mic.svg (červený při nahrávání). Platí pro počítač i telefon.
- 6. 12. 22:05 – Učení vět 5 → 7 kroků: 1 Uč se · 2 Spoj · 3 👂 Poznej větu (nové) · 4 ↔️ Doplň (nové) · 5 Slož · 6 Řekni · 7 Napiš. Nové drilly v js/learn/drills2.js: drillHearSent (střídá poslech → vyber větu / česky → vyber správnou; chytáky = stejná věta s jiným tvarem slovesa/členu/zájmena ze skupin SWAP; spletená věta se vrátí), drillGap (chybí slovo, přednostně tvar slovesa; nenabízí možnosti, se kterými by věta byla taky správně). dev.js devStep a lesson.js stepbar (7/7) upraveny. Učení slov (6 kroků) beze změny.
- 6. 12. 22:10 – Obrázky: pic „m“/„f“ → kartička man/woman z galerie (dřív kreslená postavička); EMOJI_CARD 👩→woman, 👨→man, + 🐘 elephant, 🦒 giraffe, 🏠 house; emoji zadané autorem dostane kartičku i u abstraktních slov (ona, velký).
- 6. 12. 22:10 – Zkouška mikrofonu (Jak se tu učí i Nastavení): po „Vyzkoušet“ pokyn „👇 Zmáčkni zelený mikrofon a nahlas řekni „hola““ a tlačítko mikrofonu pulzuje, dokud se nezačne mluvit. Ikona v tlačítku Vyzkoušet srovnaná vedle textu.
- 6. 12. 22:15 – Velké tlačítko mikrofonu (.spkbtn) 62 px, mezera 16 px od textu pod ním (zkouška mikrofonu i krok Řekni, telefon i počítač).
- 6. 12. 22:20 – 19 nových kartiček img/cards (Higgsfield gpt_image_2_6, 1k medium, 19 kreditů): school, store (obchod; ne „shop“, to je budova na mapě), street, town, station, park, hospital, bus, car, music, film, party, swim, sing, cook, sleep, night, drink, walk. EMOJI_CARD: 🏫🏪🛣️🏘️🚉🌳🏥🚌🚗🎵🎬🎉🏊🎤🍳😴🌙🥤🚶 → nové kartičky, 📕 → book. U abstraktních slov (zájmena, přídavná jména, slovesa) se emoji nahradí kartičkou jen ze seznamu EMO_SAFE (js/art.js) – jednoznačné obrázky; slon pro „velký“, žirafa pro „vysoký“, dům pro „uvnitř“ zůstávají emoji.
- 6. 12. 22:30 – Noční město: když je den splněný (dayLocked – další level až zítra ve 4:00), mapa se přepne na namalovanou noční verzi (img/map-vesnice-noc.webp, img/map-vesnice-vyska-noc.webp, 2k high, 2× 2 kredity) a budovy na noční s rozsvícenými okny (img/map/noc/{zoo,market,farm,shop,cafe,school,doctor}.webp, 1k medium s průhledným pozadím, 7× 1 kredit). Postavy, zvířátka, doprava a cedulky se zámkem potemní filtrem, po mapě blikají světlušky (todLayer „noc“). Ráno (nový den) zpět na den. Na zkoušku ?tod=noc. Telefon i počítač.
- 6. 12. 22:55 – Napiš: opakovací položky ze starších levelů (Jak se máš?, Jak se jmenuješ? …) začínají v každém levelu od 0 teček, s mikrofonem a bez „přesně s diakritikou“. Postup opakování se počítá zvlášť pro level (c.lrv), celkové skóre SR se dál zvyšuje. Štítek „přesně s diakritikou“ se ukazuje od 2. kola (1 tečka), stejně jako přísná kontrola.
- 6. 12. 23:40 – Mazlíček (petv): lišta Nakrmit v levelu na počítači menší (max 440 px, uprostřed), scéna u Napiš/Věty o ni menší (--fbH), takže se obrazovka neposouvá a tlačítko zpět neodjede (pravděpodobná příčina „zvětšené obrazovky bez zpět“). Feedbar se nezoomuje (deskfit). Level 2 „Jak vypadá“ → „Barvy“: jen barvy na velkých plochách (pes: hnědé ucho, bílá tlapka, černý nos; kočka: oranžový ocas, bílá tlapka, růžový nos) + věta „Pes je hnědý a bílý“; velikosti (dlouhý ocas, velké ucho) pryč. Cíle barev mají `ar` = klikací oblast části těla (topic.js). Všechny kroky učení (budovy 1–5, lekce 1–7 vč. Napiš → Řekni) mají v řádku kroků „‹ Zpět“ na předchozí krok. Připraveno pk (cat-/dog-head, eye, nose, ear) pro zvířecí kartičky – obrázky zatím chybí, do té doby lidské.
- 7. 12. 0:20 – 8 zvířecích kartiček (Higgsfield gpt_image_2_6, 1k medium, 8 kreditů): dog-/cat-head, -eye, -nose, -ear (img/cards). Mazlíček používá přes pk zvířecí obrázky pro hlavu, oko, nos, ucho (i oči, uši); tělo hráče dál lidské.
- 7. 12. 1:45 – Opravy z beta 7. 12. (brainstorm): pes „tlapka“ ukazuje na tlapku (ne misku); „Je on muž?“, „Ona je vedle domu.“, „Kolik je tam psů?“, holky místo dívky, + mum; es varianty ¡Buenos días!, el armario (de cocina), el inodoro, el comedero, „no es mamá“; výběr mazlíčka a postavy nejdou do opakování (srsOff); výběr postavy „Kluk, nebo holka?“, pokyn jen jednou (askWord noPokyn), menší obrázky podle výšky; screenid kopírování bez chyby JS. Stavy v ZADANI: OVĚŘENO Z-132…160 kromě VRÁCENO Z-141, Z-142; nové úkoly Z-161 (zoo dřív) až Z-164.
- 7. 12. 2:10 – Obrázky (Higgsfield gpt_image_2_6 1k medium, Jakubův limit 80 kreditů, použito 58): 34 bonusových slov (img/cards/<en>.webp: koala … sandals), 4 roční období (spring, summer, autumn, winter), 11 barev jako namalovaná skvrna (img/cards/color-<barva>.webp – picFor a pic() je berou místo puntíku), 8 jemných animací (img/anim/{dog,cat,fox,bear,lion,elephant,monkey,giraffe}.webp, animovaný webp 384 px, mrknutí + ocas/chobot) – použité na velké kartičce v Kartičkách (animize), na kartě zvířete v zoo a u mazlíčka doma / pojmenování. Čísla (one … a hundred) a časy (one o'clock, half past three…) se kreslí v kódu (pics.js NUMV/clockOf: kartička s číslicí, ciferník) – vždy přesné. Dny, měsíce, týden, dnes, zítra, rok zůstávají jen jako slovo (obrázek by nebyl jednoznačný). Nábytek do domu (img/furn) už sedí do interiéru, nové nebylo potřeba.
- 7. 12. 2:30 – 8 kartiček oblečení (1k, 8 kreditů z limitu 22): sunhat, beanie, cap-red, tshirt-stripes, jeans, skirt, shirt, coat (img/cards). Zatím jen jako kartičky (obchod / bonus slova); oblékání na postavu a mapu čeká na rozhodnutí o způsobu (perspektiva).
- 7. 12. 2:35 – Doplňky pro mazlíčka (1k, průhledné; 12 kreditů z limitu 22, celkem s oblečením 20): img/petfurn/{dog-bed,cat-bed,scratching-post,toy-mouse,rope-toy,leash,pet-food}.webp (výřezy v perspektivě scény mazlíčka) + kartičky img/cards/<id>.webp; bouda img/map/kennel.webp (perspektiva mapy); scéna s jiným obojkem img/scenes/pet-dog-blue.webp a pet-cat-green.webp (pixelově sedí s původní). Zapojení do obchodu a scén = Z-165.
- 7. 12. 2:45 – Test outfitu (4 kredity, 2k high): zimní outfit kluka (fialová čepice s bambulí, červený kabát, modré kalhoty, hnědé boty). Pás 9 snímků na mapu img/map/idle-boy-winter.webp (vygenerováno jako mřížka 3×3 z původního pásu img/ref/boy-idle-grid.png, rozřezáno, pozadí vyklíčováno – snímky sedí na sebe) a scéna Já img/scenes/me-boy-winter.webp (pixelově sedí s me-boy, hotspoty beze změny). Zapojení: P().outfit = "winter" → ambient.js bere idle-boy-winter (OUTFITS), scéna Já jen když jsou hotové všechny levely těla (při učení vlasů / nohou by čepice a kabát zakrývaly). Prodej v obchodě a další outfity (holka, léto, sport) = rozšíření Z-165.
