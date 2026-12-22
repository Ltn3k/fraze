# Stav aplikace

Web: https://ltn3k.github.io/fraze/ · Repozitář: Ltn3k/fraze · Výchozí stav sepsán 29. 11. 2026 (commit 61ddd63).

## Co appka obsahuje
- **Frázový trenér** – 300 frází, kategorie A–E × 20 levelů po 3 větách; čeština → angličtina / španělština (japonština odložena). Kontrola odpovědí, nápověda podržením, 2× správně = postup.
- **Slovník** – 300 slovíček (`words.js`).
- **Hra „Moje město“** (`js/`, `content/`, `curriculum.js`) – ilustrovaná mapa, postava, mazlíček, mince.
  - **Hlavní budova = gramatika A1**: 11 kapitol × 4 levely (Jakub 7. 12.: zůstává 11), „Jak se to tvoří“, skládání vět, test na konci kapitoly.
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
| `curriculum.js` | osnova hlavní budovy A1 (11 kapitol × 4 levely) |
| `content/economy.js` · `js/upgrades.js` | ekonomická tabulka ECON (fáze, ceny ve dnech hraní, žebříček vylepšení, kusy zakázek) · ceny, koupě, efekty a cenovky vylepšení (Z-182) |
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
| `js/learn/dialog.js` | 260 | Z-190 cvičení Rozhovor: bubliny s postavami, zvuk a český překlad; poslech → tvoje repliky (výběr ze 3 / dlaždice / psaní a mikrofon podle levelu) → celý rozhovor; prohození rolí. |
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
| `js/scenes/cafe.js` | 130 | Z-190 kavárna a Z-193 nádraží: obrazovka (obrázek na celý rám, štítek levelu, 💬 Rozhovory), cafeTalk = rozhovor pro procvičení i ranní úkol. |
| `js/scenes/converse.js` | 258 | Nákup jako rozhovor (obchod a trh). |
| `js/scenes/shop.js` | 252 | Obchod: cesta do obchodu, obchod s nábytkem a výzdobou, levely obchodu, nákup. |
| `js/minigames/games.js` | 325 | Minihry (Z-53–Z-59): nabídka her v budově, slova pro hru, začátek a konec hry, hodnocení. |
| `js/minigames/pexeso.js` | 187 | Pexeso (Z-43): obrázek ↔ slovo, 6/8/12 dvojic. |
| `js/minigames/clock.js` | 81 | Minihra Nastav hodiny (Z-84). |
| `js/minigames/play.js` | 231 | Minihry: poslouchej a ukaž, poskládej slovo, najdi, kam to patří (vykreslení hry). |
| `js/minigames/catch.js` | 101 | Minihra Chytej. |
| `js/animals.js` | 300 | Z-197 jména zvířat (namePrompt, nameRow), 📰 Městské noviny (newsMaybe, newsReward), další cíl (nextGoals, goalChip, goalsWin). |
| `js/dev/sim.js` | 330 | Z-191 simulace poctivého hraní: simPace (tempo, používá i tests/node/pace_sim.js) a simJump (📅 Skok na den N na skutečném stavu, záloha, simUndo). |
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

## Farma a ekonomika s postupem (Z-181, Z-182, Z-183)

**Pěstování (Z-181).** Pole bez pravidla „přes noc“, tři rytmy se stejnou výnosností 0,5 kusu za hodinu: rychlé 4 h → 2 ks (rajčata, jahody, mrkev, cibule, fazole), střední 8 h → 4 ks (jablka, brambory, kukuřice, zelí, hrozny), pomalé 12 h → 6 ks (dýně, banány, ananas). Osivo 1 / 2 / 3 🪙 (při 5 / 3 by stálo víc než polovinu denního příjmu – farma se sklízí víckrát denně). Zvířata: slepice 4 h → 2 vejce, ovce 8 h → 4 vlny, kráva 12 h → 6 mléka. Zralé pole i hotový produkt čekají, nic dalšího se nevyrábí; po sklizni hned další várka. Ranní 🍖 farmy nastartuje hladová zvířata; přes den ťuknutí na hladové zvíře = krátké krmení. Zoo jí jen ráno (opakování slov, ze skladu nic), přes den nehladoví (`zooHungry()` = dnes nenakrmená). Traktor: časy × 2/3.

```
## Farma (Z-181): kusy za den (8 polí 3 rychlá / 3 střední / 2 pomalá + slepice, ovce, kráva)
ráno + večer: ~78.0 ks/den (město sní ~36 ks), osivo 28 🪙/den; mince z farmy jen přes zakázky (bonus)
ráno + večer + traktor: ~78.0 ks/den (město sní ~36 ks), osivo 28 🪙/den; mince z farmy jen přes zakázky (bonus)
3× denně: ~86.0 ks/den (město sní ~36 ks), osivo 31 🪙/den; mince z farmy jen přes zakázky (bonus)
3× denně + traktor: ~102.0 ks/den (město sní ~36 ks), osivo 37 🪙/den; mince z farmy jen přes zakázky (bonus)
4× denně: ~94.0 ks/den (město sní ~36 ks), osivo 34 🪙/den; mince z farmy jen přes zakázky (bonus)
4× denně + traktor: ~94.0 ks/den (město sní ~36 ks), osivo 34 🪙/den; mince z farmy jen přes zakázky (bonus)
```
(Ráno + večer s traktorem dá stejně jako bez něj – pole stejně čeká do večera; traktor se vyplatí, kdo chodí 3× denně.)

**Ekonomická tabulka (Z-182)** – `content/economy.js` (ECON), logika a cenovky `js/upgrades.js`. Fáze podle kapitoly (start / farma / střed / závěr): cílový příjem poctivého dne, násobek mincí za učení (lx), pasivní produkce (px) a 🪙 za kus v zakázce (opc). Ceny ve dnech poctivého hraní: drobnosti 0,5–1, zvířata 1–4, vylepšení 5–10, velké cíle 15–25 dní. Žebříčky (vždy jde koupit jen nejbližší, cenovky nad scénou budovy; traktor má vlastní cenovku ve scéně):
- farma: 💦 zavlažování (+1 ks z várky) → 🏡 skleník (+2 ks u středních a pomalých) → 🚜 traktor 1000 (o 50 % rychleji) → 🌾 kombajn (+2 ks z každé várky) → 🛖 větší stodola (zvířata 2×); pole 9 a 10 za 300 / 600 🪙
- zoo: 🚧 větší výběhy (+25 % návštěvníků) → 🍵 kavárna u zoo (+60 %)
- trh: 🎪 další stánek (až 4 zakázky, nové po 4 h) → 🧮 váha a pokladna (+50 % odměna)
Zakázky: od Z-187 podle kapacity farmy (níž). Zboží jen z odemčených plodin a produktů zvířat, asi každá třetí na plodinu, která zrovna neroste.

```
## Mince za den po fázích (Z-175, Z-182 c): učení : produkce : zakázky
kap. 1 (začátek (kap. 1–2), 0 polí): poctivý ~47 🪙/den (cíl 50) = učení 100 % : produkce 0 % : zakázky 0 % · průměrný ~39 · nehrající ~0 · s extra úkoly ~67
kap. 4 (farma (kap. 3–5), 3 polí): poctivý ~88 🪙/den (cíl 85) = učení 60 % : produkce 23 % : zakázky 17 % · průměrný ~73 · nehrající ~20 · s extra úkoly ~108
kap. 7 (střed (kap. 6–8), 6 polí): poctivý ~101 🪙/den (cíl 100) = učení 58 % : produkce 22 % : zakázky 20 % · průměrný ~83 · nehrající ~22 · s extra úkoly ~121
kap. 10 (závěr (kap. 9–11), 8 polí): poctivý ~119 🪙/den (cíl 120) = učení 59 % : produkce 24 % : zakázky 17 % · průměrný ~99 · nehrající ~28 · s extra úkoly ~139
zvířata v zoo (fáze farma): malé 0.6 d, střední 1.1 d, velké 2.3 d

## Dny 1–60 (Z-182 e): příjem a nákupy (vše se šetří, kupuje se nejlevnější další cíl)
poctivý: příjem/den d1 42, d10 81, d20 97, d30 101, d45 119, d60 119
  🦁 1. zvíře v zoo den 4 · 🎪 Další stánek den 9 · 💦 Zavlažování den 15 · 🚧 Větší výběhy den 23 · 🏡 Skleník den 31 · 🧮 Váha a pokladna den 38 · 🚜 Traktor den 47
průměrný: příjem/den d1 35, d10 73, d20 80, d30 83, d45 99, d60 99
  🦁 1. zvíře v zoo den 4 · 🎪 Další stánek den 10 · 💦 Zavlažování den 17 · 🚧 Větší výběhy den 26 · 🏡 Skleník den 35 · 🧮 Váha a pokladna den 44 · 🚜 Traktor den 54
s extra úkoly: příjem/den d1 62, d10 101, d20 117, d30 121, d45 139, d60 139
  🦁 1. zvíře v zoo den 4 · 🎪 Další stánek den 8 · 💦 Zavlažování den 12 · 🚧 Větší výběhy den 19 · 🏡 Skleník den 26 · 🧮 Váha a pokladna den 33 · 🚜 Traktor den 40 · 🌾 Kombajn den 53
velký cíl 🚜 Traktor: 1000 🪙 = 11.8 dne poctivého hraní (fáze farm)
velký cíl 🌾 Kombajn: 1800 🪙 = 15.1 dne poctivého hraní (fáze late)
velký cíl 🍵 Kavárna u zoo: 1920 🪙 = 16.1 dne poctivého hraní (fáze late)
velký cíl 🛖 Větší stodola: 2400 🪙 = 20.2 dne poctivého hraní (fáze late)
```
Pozor: aby produkce dělala ~25 %, den bez hraní dá teď ~20–28 🪙 (dřív ~10). Kdo chce nehrající den chudší, sníží px a zvedne lx v ECON.PHASES.

**Farma s 9 levely (Z-183).** L1 Pole (kap. 3) · L2 Zvířata (5) · L3 Zahrada (6) · L4 Na poli (7) · **L5 Práce na farmě** – slovesa sow, water, plant, pick, harvest, feed, milk, collect (po kap. 8; v TGATE 8, protože věty potřebují „I want to …“ / „Do you want to …?“ z kap. 8 L3–L4) · L6 Mláďata a stáj (8½) · L7 Části zvířat (9) · **L8 Roční období a počasí** (10) · **L9 Kvíz farmy** (11). Posunuté levely mají pevné klíče (farm5, farm6), takže rozehrané hry si hotové levely nechají podle obsahu. Pole po jednom (L1 = 2 … L7 = 8), pole 9 a 10 za mince; starší hry si nechají svá pole (f.fo). Plodina jde zasít, až hráč zná její slovo (hotový level, kde se učí) – v nabídce osiva je zamčená šedě s důvodem.

```
## Farma (Z-183): pole a plodiny
den 12: farma L1 → 2 polí · plodiny: potato, carrot, corn, tomato, onion
den 24: farma L2 → 3 polí
den 27: farma L3 → 4 polí · plodiny: bean, cabbage, strawberry, pumpkin, grapes
den 31: farma L4 → 5 polí
den 34: farma L5 → 6 polí
den 35: farma L6 → 7 polí
den 37: farma L7 → 8 polí
den 42: farma L8
den 8: apple (z trhu)
den 8: banana (z trhu)
den 22: pineapple (z trhu)
pole 9 a 10: za 300 / 600 🪙
```
Věta „The tomatoes like the sun.“ v L8 není – slovo *sun* se do kap. 10 nikde neučí (curriculum_check); místo ní „It is a hot day.“.

**Kartičky a obrázky pro brainstorm (Z-185, Z-186):** do `CARDS` zapsáno všech 67 hotových kartiček z img/cards (bike, sun, cheese, goat, tractor, wheat…). Pořád chybí, ukazuje se jen české slovo místo matoucího emoji (`WORD_ONLY` v content/buildings.js – po dodání kartičky stačí slovo ze seznamu smazat): farma L5 sow, watering, plant, pick, harvest, feed, milking, collect; zoo L8 cage, bench, path, nuts; trh L8 fresh, ripe, cheap. Postava L3 tall, long, short (zatím emoji ⬆️ 📏 ✂️). Holka v šatech: L2 má na postavě šaty, tričko je kartička – kartička t-shirt existuje.

**Chybějící kartičky pro brainstorm (generovat až po schválení Jakubem):** sow (sít), watering (zalévat – konvička), plant (sázet), pick (trhat), harvest (sklízet), feed (krmit), milking (dojit), collect (sbírat vejce), sunny, rainy, cold, hot. Obrázky vylepšení do scén (zatím emoji na štítcích): zavlažování, skleník, kombajn, větší stodola, větší výběhy, kavárna u zoo, další stánek, váha a pokladna. Pozadí farmy nemá záhony 9 a 10 (pole jsou dole jako obrys s cenovkou) – dokreslit do img/farma.webp a img/farma-vyska.webp.

## Kavárna (Z-190), skok na den (Z-191), nádraží (Z-193)

**Kavárna (content/buildings/cafe.js, js/scenes/cafe.js).** Postaví se po kap. 8 na volné vnitřní parcele (výběr parcely jako u trhu). 8 levelů: L1–L3 po kap. 8, L4–L5 po kap. 9, L6 po kap. 10, L7–L8 po kap. 11 (`TGATE.cafe`). Každý level má 5–7 slov, 4 věty (fráze, 📌 pevné s tipem) a 2 rozhovory. Rozhovor je v levelu 6. krok („6/6 Rozhovor“) a level je hotový až po něm. Kavárna nemá pasivní příjem (není v `ECO.BASE`), odměna za level je stejná jako jinde. Obrazovka je jako trh: interiér na celý rám (`img/scenes/cafe.webp` / `cafe-port.webp`), štítek levelu dole, nad ním 💬 Rozhovory (náhodný naučený rozhovor, bez odměny) a 🎮 v hlavičce.

**Rozhovor (js/learn/dialog.js).** Řádek rozhovoru `[kdo, en, es, cs, 📌]` (es může mít varianty v `|`, první se ukazuje), kdo = `me` nebo postava (`CAFE_WHO`: číšník, Anna, kamarád s obrázkem `img/cafe/npc-*.webp`; paní a pokladní zatím emoji). Fáze: 1. Poslech (▶ Další, 🔁 Přehrát znovu), 2. Tvoje repliky skryté – L1–L2 výběr ze 3, L3–L5 dlaždice slov, L6–L8 psaní nebo 🎤 (kontrola `check()` a u řeči `micField`), 🔄 prohození role (hraješ číšníka / kamarádku), 3. Celý rozhovor (🔁 Přehrát celý). Kontrola osnovy (curriculum_check) bere i repliky; 📌 repliky jsou povolené pevné fráze.

**Ranní úkol (Z-188).** ☕ „Kavárna: obsluž první hosty · 1 rozhovor“ a 🚉 „Nádraží: vyprav první vlak · 1 rozhovor“ – náhodný naučený rozhovor v roli číšníka / pokladní (u nádraží přednost rozhovorům s pokladní a paní). Rozhovor se nepočítá do počtu slov ranního úkolu (`morningPlan`), odměna jako krmení (⭐ + mince za učení).

**Nádraží (content/buildings/station.js).** Otevře se po kap. 10 (STORY, PLOTS lv 10): stavba začne sama dole na okruhu (parcela 7, `stationAuto` v js/map.js) a ráno je hotová – pak se přepne silnice a rozjede doprava (`roadOn` = `C().b.station` + hotová stavba). 6 levelů (L1–L4 po kap. 10, L5–L6 po kap. 11), každý 5–6 slov, 4 věty a 1 rozhovor. Obrazovka zatím: budova nádraží z mapy na nebi a trávě, dokud brainstorm nedodá interiér (hala, pokladna, nástupiště) a postavu pokladní. **Chybějící kartičky (brainstorm):** platform, stop (zastávka), seat, sea, mountains, airport, holiday, trip, hour, minute; slova jen s textem (WORD_ONLY): to, next, late, free, help, take, price, one way, return, departure, arrival, ticket office; kavárna: delicious, sit, weekend.

**📅 Skok na den N (Z-191, dev).** V dev liště 📅 (nebo `?den=33` v adrese) → číslo dne → „Přepíše současný postup. Pokračovat?“. Hra odehraje dny 1…N−1 stejnou simulací jako test tempa (`simPace` v js/dev/sim.js, pace_sim ji používá) na skutečném stavu: slova levelů do chytrého opakování (SR), levely budov, kapitoly a testy, stavby (přes noc), ranní krmení a úkoly budov (⭐, mince), pole (sklizeň a setí), nákupy jako econ_sim (1. zvíře v zoo, pak vylepšení od nejlevnějšího, pak další zvířata), mince z budov, daysDone, hodiny posunuté o N−1 dní (A.S.devD). Hráč začíná ráno dne N (ranní okno). Před prvním skokem se celá hra uloží (`frazovy-trener-skok`), „↩ Vrátit před skok“ ji vrátí. Toast „📅 Den 33 · kap. 8 · 365 slov“.

Kontrola stavu po skoku (node tests/node/jump.test.js, screen_check): den 1 → kap. 0, 26 slov · den 12 → kap. 3, 140 slov, 152 🪙, zoo + trh + farma · den 33 → kap. 8, 365 slov, kavárna se staví · den 44 → kap. 10, 490 slov, 738 🪙, 8 osetých polí.

## Trh a ranní úkol (Z-187, Z-188), silnice a doprava (Z-189)

**Zakázky podle kapacity farmy (Z-187).** `farmCap()` (js/orders.js) = kolik farma vyrobí za den při nepřetržitém sklízení: otevřená pole × nejrychlejší odemčená plodina (časy Z-181, zavlažování / skleník / kombajn, traktor) + zvířata (stodola). Poptávka = `ECON.ORD.DEMAND` (1,25) × kapacita, rozdělená do vln **7:00, 12:00, 18:00** (`ECON.ORD.WAVES`), v každé vlně 2 zakázky (3 s dalším stánkem). Každá zakázka platí **12 h** (`ECON.ORD.TTL`) s odpočtem „⏳ 5 h 20 min“ na tabuli trhu, v okně zakázek i ve skladu z mapy (poslední hodina oranžově). Po vypršení tiše zmizí, bez trestu. Když tabule zůstane prázdná, po 1,5 h přijde doplnění. Zakázky chtějí i mléko, vejce a vlnu, když jsou zvířata. **Velkou zakázku jde dodat po částech** („Dodat 10“ – kolik je na skladě, zbytek zůstane do vypršení): pozdější zakázky mají 15–40 kusů, jinak by se nedaly splnit. **Cena:** `ordPay = 2 + n × opc`, `opc` podle fáze 1 / 1 / 0,6 / 0,6 – osivo stojí 0,5 🪙 za kus, takže čistý zisk z kusu je malý a zakázky dělají 15–18 % příjmu.

```
## Trh (Z-187): poptávka vs. produkce farmy (kusy za den)
farma L1: 2 polí, 0 zvířat · max. produkce 24 ks · poptávka 30 ks · sklizeň 3× denně ~13, 4× denně ~15
farma L2: 3 polí, 1 zvířat · max. produkce 48 ks · poptávka 60 ks · sklizeň 3× denně ~25, 4× denně ~31
farma L3: 4 polí, 2 zvířat · max. produkce 72 ks · poptávka 90 ks · sklizeň 3× denně ~39, 4× denně ~45
farma L4: 5 polí, 3 zvířat · max. produkce 96 ks · poptávka 120 ks · sklizeň 3× denně ~50, 4× denně ~68
farma L5: 6 polí, 3 zvířat · max. produkce 108 ks · poptávka 135 ks · sklizeň 3× denně ~55, 4× denně ~75
farma L6: 7 polí, 3 zvířat · max. produkce 120 ks · poptávka 150 ks · sklizeň 3× denně ~63, 4× denně ~83
farma L7: 8 polí, 3 zvířat · max. produkce 132 ks · poptávka 165 ks · sklizeň 3× denně ~68, 4× denně ~94
farma L8: 8 polí, 3 zvířat · max. produkce 132 ks · poptávka 165 ks · sklizeň 3× denně ~68, 4× denně ~94
farma L9: 8 polí, 3 zvířat · max. produkce 132 ks · poptávka 165 ks · sklizeň 3× denně ~68, 4× denně ~94
farma L9 + traktor: 8 polí, 3 zvířat · max. produkce 198 ks · poptávka 248 ks · sklizeň 3× denně ~86, 4× denně ~94
plná farma + traktor: zakázky ~25 🪙/den (prodáno ~86 ks, osivo 31 🪙) → poctivý den ~123 🪙 (2.2× dnešních 56)
```

**Ranní úkol podle počtu míst (Z-188).** `ECON.MORNING = [10, 8, 7, 6, 5]`, `MORNING_MIN = 5`, `MORNING_CAP = 25` (content/economy.js). Místa = mazlíček + všechny budovy s ranním úkolem (dnes zoo a farma; farma až má zvíře nebo zasetá pole – Z-186 f). Mazlíček + zoo + farma = 7 + 7 + 7, farma napůl krmení a sklizeň. Po pauze víc (úměrně Z-172), ale celkem nejvýš 25. Od 6. místa se budovy (kromě mazlíčka) střídají – kdo dlouho nebyl, má přednost (`morningPlan()` v js/feed.js). Až trh, obchod, kavárna a nádraží dostanou ranní úkol, stačí je přidat do `bfCands()`.

**Silnice a doprava (Z-189, js/traffic.js).** Podklad se silnicí (den / noc, výška / šířka) a doprava se zapnou, až je nádraží postavené (`C().b.station`). Pro náhled stačí `?silnice=1` v adrese nebo 🛣️ v dev liště (`A.S.silnice`). Dokud nádraží není, je dole na okruhu zamčená cedulka se závorou (parcela 7, i na telefonu). Vlak (lokomotiva + 2 vagony) objede kolej za 75 s a u nádraží stojí 4 s. Auto nebo autobus jede každých 20–40 s půl okruhu jedním směrem a objeví se a zmizí, vždy jen jedno vozidlo. Pohled vozidla se vybírá z 5 obrázků podle směru (8 výsečí, hystereze 8°), zrcadlení je na vnitřním prvku. Nahoře jsou vozidla menší (0,85×), dole větší (1,1×). V noci svítí světla a okna vlaku. Jedno `requestAnimationFrame`, které se zastaví mimo mapu a při skrytém okně. Při `prefers-reduced-motion` vlak stojí u nádraží a auta nejezdí. Vozidla jsou pod budovami a nejsou klikací. **Učivo nádraží je hotové (Z-193, níže).**

## Trh L4–L11 (Z-178)

Trh má 11 levelů. L4–L10 mají 6–8 slov a 6 vět z naučené gramatiky (curriculum_check 0), L11 Velký nákup je závěrečný kvíz (otázky „Can I help you?“, „Can I have a bag, please?“, „How much are the cherries?“, „Do you want onions?“, velký nákup s and / but).
- **L4 Další ovoce** (kap. 3, ano / ne): cherry, plum, peach, kiwi, mango, watermelon, pineapple, coconut
- **L5 Zelenina** (kap. 4, co / kde): cucumber, pepper, lettuce, garlic, mushroom, broccoli, peas, cauliflower
- **L6 Kolik?** (kap. 5, mít, how many): box, bottle, jar, basket, half, can
- **L7 U stánku** (kap. 6, kde to je): stall, scale, shelf, seller, customer, price
- **L8 Jaké to je?** (kap. 7, popis): fresh, ripe, sweet, sour, cheap, expensive – přídavná jména mají jen emoji bez kartičky, ne obrázek citronu apod.
- **L9 Chci a mám rád** (kap. 8): juice, tea, coffee, chocolate, ice cream, lemonade
- **L10 Rozhovor u stánku** (kap. 10): change, receipt, cash, card, queue, sign
- **L11 Velký nákup** (kap. 11): kvíz

**Brány:** TGATE.market = 2, 2.5, 5, 5, 5, 5, 6, 7, 8, 10, 11. Levely jdou popořadě, takže L4 (gramatika kap. 3) a L5 (kap. 4) čekají na L3 Ceny (kap. 5). Simulace: L4–L6 kolem dne 22–23, L7 den 26, L8 den 31, L9 den 34, L10 den 42.

**Rozhovor s prodavačem** (nákup v obchodě) roste s levely trhu: po L6 „How many? – One, please.“, po L9 „Do you want a bag? – No, thank you.“, po L10 „Anything else? – No, that is all.“ a na konci „Here is your change.“

**Do bank krmení (Z-177)** přibyly z trhu bottle (kráva), box (slepice, pole), scale (pole), juice (jablka), jar (jahody, malá zvířata).

**Chybějící kartičky (34), do té doby emoji, vygeneruje brainstorm po schválení Jakubem:** cherry, plum, coconut, cucumber, pepper, peas, cauliflower, box, bottle, jar, half, can, stall, seller, customer, price, fresh, ripe, sweet, sour, cheap, expensive, juice, tea, coffee, chocolate, ice-cream, lemonade, change, receipt, cash, card, queue, sign.

## Provázaná slovní zásoba – krmení a sklizeň (Z-177)

Krmení na farmě (3 otázky), sklizeň (3) a v zoo (5) neberou jen jména zvířat, ale slova z jejich světa – banky v `content/feedpools.js`. Do otázky přijde jen slovo, které hráč už zná (hotový level, bonus / zásobník, sklizená plodina, zvíře v zoo, nebo je v chytrém opakování) a má kartičku. Přednost mají slova k zopakování, pak méně viděná; stejné slovo nejvýš 1× za krmení a ne dva dny po sobě. Produkt od zvířete (mléko, vejce, vlna) přijde se šancí 40 %, jinak jiné slovo ze světa zvířete.

**Nové levely (každé slovo se učí jen tady):** Farma L4 Na poli (po kap. 7): field, soil, leaf, tree, farmer, tractor, wheat, water · Farma L5 Mláďata a stáj (po kap. 8): calf, lamb, chick, barn, hay, grass, nest, ladder · Farma L6 Části zvířat (po kap. 9): horn, feather, beak, wing, hoof, mud, straw, pond · Zoo L8 V zoo (po kap. 10): keeper, cage, meat, ticket, nuts, flower, bench, path. Podle bodu g se **máslo, med a sklenice mléka učí na trhu** (zásobník „Na snídani“: butter, honey, glass of milk, jam, cereal), farma je jen používá; místo nich jsou ve Farma L6 hoof, straw, pond. Traktor a pšenice se přesunuly ze zásobníku do Farma L4 (v balíčcích je nahradily krocan a hrábě).

**Chybějící kartičky nových slov (39), vygeneruje brainstorm po schválení Jakubem:** field, soil, leaf, tree, farmer, tractor, wheat, water, calf, lamb, chick, barn, hay, grass, nest, ladder, horn, feather, beak, wing, hoof, mud, straw, pond, keeper, cage, meat, ticket, nuts, flower, bench, path, butter, honey, glass-of-milk, jam, cereal, turkey, rake. Úplný seznam klíčů bank bez kartičky je v `tests/data/feedpool_missing.json` (test hlídá, ať nezastará). Do té doby se slovo bez kartičky do rotace nezařadí a level ukazuje emoji.

**Zjištěno při kontrole (už dřív):** dvakrát se učí apple (trh L1, farma L1), eye / ear / nose / head (tělo L1, mazlíček L1) a tail (mazlíček L1 a L4). beanie (kulich) se nikde neučí, v bance ovce zůstává jen pro budoucno.

Kde se slovo učí → kde všude se používá (banky):

| slovo | učí se | používá (banka) | kartička |
|---|---|---|---|
| ant | zoo L4 | small | ✓ |
| apple | market L1, farm L1, pole (apple) | pig, apple | ✓ |
| autumn | living L10 | fieldAll, pumpkin | ✓ |
| banana | market L1, pole (banana) | zooAll, banana, pineapple, safari | ✓ |
| barn | farm L5 | farmAll, cow | chybí |
| basket | farm L3 | fieldAll, hen | ✓ |
| beak | farm L6 | hen | chybí |
| beanie | – (zatím nikde) | sheep | ✓ |
| beans | farm L3, pole (bean) | bean | ✓ |
| bear | zoo L1, zoo zvíře | forest | ✓ |
| bee | zoo L4 | small | ✓ |
| bird | zoo L6 | birds | ✓ |
| bone | pet L3 | zooAll | ✓ |
| broccoli | bonus mk2 | cabbage | ✓ |
| bucket | bonus farm2 | farmAll, zooAll, cow, pig | chybí |
| butter | bonus mk5 | cow | chybí |
| butterfly | zoo L4 | small | ✓ |
| cabbage | farm L3, pole (cabbage) | cabbage | ✓ |
| cage | zoo L8 | zooAll | chybí |
| cake | bonus gen4 | hen, strawberry | chybí |
| calf | farm L5 | cow | chybí |
| carrot | farm L1, pole (carrot) | carrot | ✓ |
| cat | start ani | farmAll | ✓ |
| cauliflower | bonus gen7 | cabbage | chybí |
| cheese | bonus gen4 | cow | chybí |
| cherry | bonus mk3 | apple, strawberry | chybí |
| chick | farm L5 | hen | chybí |
| corn | farm L1, pole (corn) | hen, corn | ✓ |
| cow | farm L2 | cow | ✓ |
| crab | zoo L3 | sea | ✓ |
| crocodile | zoo L5, zoo zvíře | reptiles | ✓ |
| crow | bonus gen7 | birds | chybí |
| cucumber | bonus mk3 | tomato | chybí |
| deer | zoo L1, zoo zvíře | forest | ✓ |
| dog | start ani | farmAll | ✓ |
| dolphin | zoo L3 | sea | ✓ |
| donkey | bonus farm1 | farmAll | chybí |
| duck | zoo L6 | farmAll, birds | ✓ |
| eagle | zoo L6, zoo zvíře | birds | ✓ |
| ear | body L1, pet L1 | animalBody | ✓ |
| egg | farm L2 | hen, birds | ✓ |
| elephant | zoo L2, zoo zvíře | safari | ✓ |
| eye | body L1, pet L1 | animalBody | ✓ |
| farmer | farm L4 | farmAll, fieldAll, cow | chybí |
| feather | farm L6 | hen, birds | chybí |
| fence | bonus farm2 | farmAll, cow, sheep, pig | chybí |
| field | farm L4 | fieldAll | chybí |
| fish | zoo L3 | zooAll, sea | ✓ |
| flamingo | zoo zvíře | birds | ✓ |
| flower | zoo L8 | small | chybí |
| fly | zoo L4 | small | ✓ |
| fox | zoo L1, zoo zvíře | forest | ✓ |
| frog | zoo L5 | reptiles | ✓ |
| fur | pet L3 | animalBody | ✓ |
| garlic | bonus mk2 | onion | ✓ |
| giraffe | zoo L2, zoo zvíře | safari | ✓ |
| glass of milk | bonus mk5 | cow | chybí |
| gloves | bonus me1 | sheep | ✓ |
| goat | bonus farm1 | farmAll | chybí |
| goose | bonus farm1 | farmAll, birds | chybí |
| grapes | farm L3, pole (grapes) | grapes | ✓ |
| grass | farm L5 | cow, sheep | chybí |
| hay | farm L5 | cow, sheep | chybí |
| head | body L1, pet L1 | animalBody | ✓ |
| hedgehog | zoo L1 | forest | ✓ |
| hen | farm L2 | hen, corn | ✓ |
| hippo | zoo L2, zoo zvíře | safari | ✓ |
| honey | bonus mk5 | forest, small | chybí |
| hoof | farm L6 | cow, sheep | chybí |
| horn | farm L6 | cow | chybí |
| jellyfish | bonus zoo1 | sea | ✓ |
| keeper | zoo L8 | zooAll | chybí |
| kilo | market L3 | fieldAll | ✓ |
| kiwi | bonus mk2 | banana, pineapple | ✓ |
| knife | bonus home3 | onion | chybí |
| ladder | farm L5 | apple | chybí |
| ladybird | zoo L4 | small | ✓ |
| lamb | farm L5 | sheep | chybí |
| leaf | farm L4 | fieldAll, safari | chybí |
| leg | body L1 | animalBody | ✓ |
| lettuce | bonus mk1 | cabbage | ✓ |
| lion | zoo L2, zoo zvíře | safari | ✓ |
| lizard | zoo L5 | reptiles | ✓ |
| mango | bonus mk1 | banana, pineapple | ✓ |
| meat | zoo L8 | zooAll | chybí |
| melon | market L1 | grapes | ✓ |
| milk | farm L2, produkt | cow | ✓ |
| monkey | zoo L2, zoo zvíře | banana, pineapple, safari | ✓ |
| mouth | body L1 | animalBody | ✓ |
| mud | farm L6 | pig | chybí |
| mushroom | bonus mk2 | forest | ✓ |
| nest | farm L5 | hen, birds | chybí |
| nose | body L1, pet L1 | animalBody | ✓ |
| nuts | zoo L8 | forest | chybí |
| octopus | zoo L3 | sea | ✓ |
| onion | farm L1, pole (onion) | onion | ✓ |
| owl | zoo L6, zoo zvíře | birds | ✓ |
| pan | bonus home2 | potato | ✓ |
| parrot | zoo L6, zoo zvíře | birds | ✓ |
| paw | pet L1 | animalBody | ✓ |
| peach | bonus mk1 | apple | ✓ |
| peacock | bonus zoo1 | birds | ✓ |
| pear | market L1 | apple | ✓ |
| peas | bonus mk3 | bean | chybí |
| penguin | zoo L6, zoo zvíře | sea, birds | ✓ |
| pepper | bonus mk3 | tomato | chybí |
| pig | farm L2 | pig | ✓ |
| pigeon | bonus zoo3 | birds | chybí |
| pineapple | pole (pineapple) | banana, pineapple | ✓ |
| pizza | bonus gen4 | tomato | chybí |
| plate | living L3 | potato | ✓ |
| plum | bonus mk3 | apple | chybí |
| pond | farm L6 | pig | chybí |
| pot | bonus home2 | bean | ✓ |
| potato | farm L1, pole (potato) | pig, potato | ✓ |
| pumpkin | farm L3, pole (pumpkin) | pumpkin | ✓ |
| rabbit | bonus zoo2 | farmAll, carrot, cabbage | ✓ |
| radish | bonus mk1 | carrot | ✓ |
| rain | bonus gen3 | farmAll, fieldAll | chybí |
| rooster | bonus farm1 | hen | chybí |
| scarf | bonus me1 | sheep | ✓ |
| scissors | bonus gen5 | sheep | chybí |
| seahorse | bonus zoo2 | sea | ✓ |
| seal | zoo zvíře | sea | ✓ |
| seeds | bonus farm2 | fieldAll, hen | ✓ |
| shark | zoo L3 | sea | ✓ |
| sheep | farm L2 | sheep | ✓ |
| snail | bonus zoo3 | small | chybí |
| snake | zoo L5, zoo zvíře | reptiles | ✓ |
| soil | farm L4 | fieldAll | chybí |
| soup | bonus gen4 | potato, tomato, pumpkin | chybí |
| spider | zoo L4 | small | ✓ |
| spinach | bonus gen7 | cabbage | chybí |
| spring | living L10 | fieldAll | ✓ |
| squirrel | zoo L1 | forest | ✓ |
| starfish | bonus zoo2 | sea | ✓ |
| stork | bonus zoo3 | birds | chybí |
| straw | farm L6 | pig | chybí |
| strawberry | farm L3, pole (strawberry) | strawberry | ✓ |
| summer | living L10 | fieldAll | ✓ |
| sun | bonus gen3 | farmAll, fieldAll | chybí |
| swan | bonus zoo3 | birds | chybí |
| sweater | bonus me2 | sheep | ✓ |
| tail | pet L1, pet L4 | animalBody | ✓ |
| ticket | zoo L8 | zooAll | chybí |
| tomato | farm L1, pole (tomato) | tomato | ✓ |
| tortoise | zoo L5, zoo zvíře | reptiles | ✓ |
| tractor | farm L4 | farmAll, fieldAll | chybí |
| tree | farm L4 | apple, forest | chybí |
| turtle | bonus zoo2 | reptiles | ✓ |
| water | farm L4 | fieldAll, safari | chybí |
| watermelon | bonus mk1 | grapes | ✓ |
| whale | zoo L3 | sea | ✓ |
| wheat | farm L4 | hen, corn | chybí |
| wing | farm L6 | hen, birds | chybí |
| wolf | zoo L1, zoo zvíře | forest | ✓ |
| woodpecker | bonus gen7 | birds | chybí |
| wool | bonus farm2, produkt | sheep | ✓ |
| worm | bonus zoo3 | fieldAll, hen, small | chybí |
| zebra | zoo L2, zoo zvíře | safari | ✓ |

## Úroveň Já (Z-176) – rozložení levelů a chybějící kartičky

Každý level má 6–8 nových slov. Brány TGATE.body se nezměnily (0.75 / 2.25 / 3.75 / 6 / 7) a hotové levely zůstávají hotové (klíče tKey stejné, mění se jen obsah).
- **L1 Moje tělo** (kap. 1, „It is a…“): head, hair, eye, ear, nose, mouth, hand, leg (8, všechny na postavě)
- **L2 Oblečení** (kap. 3, „Is it a…?“, barvy): T-shirt, socks, shoes (na postavě) + trousers, jacket, cap, dress, skirt (kartičky vedle postavy) (8). V šatníku se ukáže po tomto levelu.
- **L3 Jak vypadám** (kap. 4): tall, long, short, blond, glasses, beard, smile (7, kartičky vedle postavy). **Bez „malý“:** curriculum_check (pravidlo Z-113) hlásí velikost u člověka jako citlivou, proto „vysoký“ jen ve větě o žirafě.
- **L4 Detaily těla** (po kap. 5, „mít“): finger, knee, elbow, shoulder, neck, belly, tooth (na postavě, nové klikací oblasti loket, rameno, zub, ponožky) + back (kartička, zepředu záda nejsou vidět) (8)
- **L5 Kvíz**: opakování + množné číslo (eyes, fingers, knees, teeth)

**Chybějící kartičky (do té doby emoji), vygeneruje brainstorm po schválení Jakubem.** Styl jako `img/cards/`:
- L3: tall.webp (vysoký člověk / žirafa), long.webp (dlouhé vlasy), short.webp (krátké vlasy), blond.webp (blond vlasy), beard.webp (vousy), smile.webp (úsměv)
- L4 (pro lekce a kartičky; ve scéně se kliká na postavu): knee.webp, elbow.webp, shoulder.webp, neck.webp, back.webp (postava zezadu – nutná i ve scéně, teď 🧍), belly.webp, tooth.webp

## Zásobník základních slov (Z-174 c) – nová slova a kartičky pro brainstorm

Zásobník = balíčky po 5 slovech v `content/bonus.js` (jedna databáze s bonusovými slovy truhly). V plánu dne vyplní volný slot, když není otevřený level budovy. Jen slovo + jednoznačný obrázek, žádné věty, mimo osnovu. Dnes jich hra používá 10 balíčků / 50 slov (všechna mají kartičku). Níže je **70 nových slov ve 14 balíčcích** (pořadí = od nejužitečnějších, k budovám), už jsou v `content/bonus.js`. Hra je začne nabízet samy, jakmile bude mít celý balíček kartičku `img/cards/<anglické slovo>.webp` (mezera → pomlčka). Celkem pak 120 slov. Ověřeno: žádné ze slov není v osnově ani v levelech budov.

**Obrázky připraví brainstorm, generovat až po schválení Jakubem.** Styl jako `img/cards/` (čtverec, světlé pozadí, jeden jednoznačný předmět). ✓ = kartička už je.

- **gen2** (obecné) „Doprava a město“: bike / la bicicleta / kolo · train / el tren / vlak · plane / el avión / letadlo · boat / el barco / loď · bridge / el puente / most
- **gen3** (obecné) „Počasí a nebe“: sun / el sol / slunce · rain / la lluvia / déšť · snow / la nieve / sníh · cloud / la nube / mrak · moon / la luna / měsíc
- **gen4** (obecné) „Jídlo“: cheese / el queso / sýr · soup / la sopa / polévka · rice / el arroz / rýže · cake / el pastel / dort · pizza / la pizza / pizza
- **gen5** (obecné) „Ve škole“: pencil / el lápiz / tužka · backpack / la mochila / batoh · pen / el bolígrafo / propiska · scissors / las tijeras / nůžky · letter / la carta / dopis
- **gen6** (obecné) „Hračky“: ball / la pelota / míč ✓ · doll / la muñeca / panenka · kite / la cometa / drak · balloon / el globo / balónek · puzzle / el puzle / puzzle
- **home3** (house) „Koupelna a jídelna“: toothbrush / el cepillo de dientes / kartáček na zuby · toothpaste / la pasta de dientes / zubní pasta · comb / el peine / hřeben · fork / el tenedor / vidlička · knife / el cuchillo / nůž
- **home4** (house) „Celý dům“: alarm clock / el despertador / budík · slippers / las zapatillas / bačkory · stairs / las escaleras / schody · roof / el tejado / střecha · phone / el teléfono / telefon
- **me4** (me) „Doplňky“: umbrella / el paraguas / deštník · watch / el reloj / hodinky · ring / el anillo / prsten · necklace / el collar / náhrdelník · sunglasses / las gafas de sol / sluneční brýle ✓
- **zoo3** (zoo) „Ptáci a malá zvířata“: snail / el caracol / šnek · worm / el gusano / žížala · swan / el cisne / labuť · pigeon / la paloma / holub · stork / la cigüeña / čáp
- **mk3** (market) „Ovoce a zelenina 2“: cherry / la cereza / třešeň · plum / la ciruela / švestka · cucumber / el pepino / okurka · pepper / el pimiento / paprika · peas / los guisantes / hrášek
- **farm1** (farm) „Na farmě“: tractor / el tractor / traktor · goat / la cabra / koza · donkey / el burro / osel · rooster / el gallo / kohout · goose / el ganso / husa
- **farm2** (farm) „Kolem pole“: seeds / las semillas / semínka ✓ · wheat / el trigo / pšenice · bucket / el cubo / kbelík · wool / la lana / vlna ✓ · fence / la valla / plot
- **shop1** (shop) „V obchodě“: bottle / la botella / láhev · box / la caja / krabice · receipt / el tique / účtenka · purse / el monedero / peněženka ✓ · gift / el regalo / dárek
- **gen7** (obecné) „Ještě pár slov“: crow / el cuervo / vrána · woodpecker / el pájaro carpintero / datel · spinach / las espinacas / špenát · cauliflower / la coliflor / květák · tie / la corbata / kravata

**Kartičky hotové 12. 12. (brainstorm, Higgsfield gpt_image_2_6, 8 mřížek 2k = 16 kreditů, ref img/ref/cards-style-grid.png); purse = kopie wallet.** Dříve chyběly (65): bike.webp, train.webp, plane.webp, boat.webp, bridge.webp, sun.webp, rain.webp, snow.webp, cloud.webp, moon.webp, cheese.webp, soup.webp, rice.webp, cake.webp, pizza.webp, pencil.webp, backpack.webp, pen.webp, scissors.webp, letter.webp, doll.webp, kite.webp, balloon.webp, puzzle.webp, toothbrush.webp, toothpaste.webp, comb.webp, fork.webp, knife.webp, alarm-clock.webp, slippers.webp, stairs.webp, roof.webp, phone.webp, umbrella.webp, watch.webp, ring.webp, necklace.webp, snail.webp, worm.webp, swan.webp, pigeon.webp, stork.webp, cherry.webp, plum.webp, cucumber.webp, pepper.webp, peas.webp, tractor.webp, goat.webp, donkey.webp, rooster.webp, goose.webp, wheat.webp, bucket.webp, fence.webp, bottle.webp, box.webp, receipt.webp, gift.webp, crow.webp, woodpecker.webp, spinach.webp, cauliflower.webp, tie.webp

## Tempo hry (Z-160, Z-161 · `node tests/node/pace_sim.js [dní]`)

Den 1: startovní slova (Pozdravy, Lidé), prohlídka, kap. 1 L1–L2, mazlíček. Od dne 2 denně max. 1 level gramatiky (hlavní budova) a 2 levely slov v budovách, test kapitoly se nepočítá. Brány levelů budov jsou kapitoly hlavní budovy, zlomek = levely rozjeté kapitoly (1.5 = kap. 1 hotová + 2 levely kap. 2, `progV()` v js/progress.js). Levely otevřené během kapitoly test neblokují (`testBlockers`). Zoo se staví po testu kap. 1 (den 3), trh po kap. 2, farma po kap. 3.

Plán dnů 1–15 (výstup simulace na skutečném obsahu; od Z-174 kostra dne: krmení → 2 sloty (level budovy / 📚 lekce ze zásobníku / 🔁) → gramatika, v den testu 1 slot; vzorce hraní na skutečném kódu):

```
## Tempo (den 1: kap. 1 L1–L2 + mazlíček; pak 1 gramatika + 2 levely slov denně)
den 1: startovní slova (Pozdravy, Lidé), prohlídka, kap. 1 L1, L2, mazlíček · přes noc: mazlíček bude mít hlad
den 2: ⭐ Rodina, Doma a zvířata, kap. 1 L3, living L1, body L1 · přes noc: mazlíček ráno hladový
den 3: ⭐ Ve hře, kap. 1 L4, 📚 gen1, test kap. 1 · přes noc: mazlíček ráno hladový, stavba Zoo
den 4: otevřít zoo, living L2, pet L1, kap. 2 L1 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 5: kap. 2 L2, living L3, zoo L1 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 6: kap. 2 L3, pet L2, 📚 zoo1 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 7: kap. 2 L4, 📚 zoo2, test kap. 2 · přes noc: mazlíček ráno hladový, stavba Trh, zvíře na cestě
den 8: otevřít market, kap. 3 L1, market L1, 📚 mk1 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 9: kap. 3 L2, living L4, body L2 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 10: zoo L2, market L2, kap. 3 L3 · přes noc: mazlíček ráno hladový, zvíře na cestě
den 11: living L5, kap. 3 L4, test kap. 3 · přes noc: mazlíček ráno hladový, stavba Farma, zvíře na cestě
den 12: otevřít farm, kap. 4 L1, farm L1, 📚 mk2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 13: kap. 4 L2, 📚 home1, 📚 home2 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 14: kap. 4 L3, body L3, 📚 me1 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje
den 15: kap. 4 L4, 📚 me2, test kap. 4 · přes noc: mazlíček ráno hladový, zvíře na cestě, pole zraje

Milníky: pet den 1, zoo den 4, market den 8, farm den 12, shop den 25, cafe den 33, station den 42
Kapitoly hotové: 1: den 3, 2: den 7, 3: den 11, 4: den 15, 5: den 19, 6: den 24, 7: den 28, 8: den 32, 9: den 37, 10: den 41, 11: den 47

Nová slova za den (dny 2–40): průměr 12.6, min 5, max 24 · zásobník (21 lekcí) došel den 41
OK

## Vzorce hraní (Z-174 h)
každý den: odehráno 21 herních dnů, krmení max 16, daysDone 21
ob den: odehráno 11 herních dnů, krmení max 24, daysDone 11
3 dny hraní / 4 pauza: odehráno 9 herních dnů, krmení max 24, daysDone 9
každý den + ⏩ Pokračovat hned: odehráno 42 herních dnů, krmení max 16, daysDone 21
OK
```

## Šatník – vrstvy oblečení (Z-198 a)
**17. 12. hotovo:** img/wear/<boy|girl>-<id>.webp – 36 vrstev (18 kusů × 2), Higgsfield gpt_image_2_6 2k high, 74 kreditů (36 + 1 pilot × 2). Postup: úprava `me-<g>.webp` (model drží postavu na pixel přesně) → rozdíl proti základu, omezený na oblast místa (u holky top nad pasem, spodek pod pasem, bunda nad lemem) → průhledná vrstva 600 × 800. Svléká se ✕ pod postavou. Na mapě zatím jen zimní sada.
Postava ve scéně Já: `img/scenes/me-boy.webp` / `me-girl.webp`, viewBox 300 × 400. Každý kus = **průhledná vrstva 600 × 800 px (WebP s alfou) přes celou postavu** ve stejném postoji, `img/wear/<boy|girl>-<id>.webp`; po dodání se id přidá do `WEAR_IMG` v js/scenes/me.js (do té doby zástupná kartička na místě). Pořadí vrstev zdola: socks, feet, bottom, top, full, outer, eyes, head.
- **head** (hlava, střed 150,26): cap, hat, beanie, sunhat, cap-red
- **eyes** (150,62): glasses
- **top** (150,168): t-shirt, tshirt-stripes, shirt
- **outer** (přes tričko): jacket, coat
- **bottom** (150,262): trousers, jeans, shorts, skirt
- **full** (místo top + bottom): dress
- **socks** (117,342): socks · **feet** (114,372): shoes
- **set**: winter = celý obrázek `me-<g>-winter.webp` + pás snímků na mapu (už existuje)

Celkem 19 kusů × 2 postavy = 38 vrstev. Vrstvy kryjí výchozí oblečení postavy (kluk: tričko, kraťasy, boty; holka: šaty, boty) – musí ho zcela překrýt. **Mapa:** postava je tam animovaný pás 9 snímků (`img/map/idle-<g>.webp`, 192 px výška) – pro kusy na mapě by byly potřeba vrstvy pro každý snímek (19 × 2 × 9); návrh: na mapě jen celé sady (jako zimní), ostatní kusy jen na scéně Já. Rozhodne Jakub.

## Historie změn (doplňuje vývoj, nejnovější nahoře)
- 22. 12. – Z-204 oznámení od postav: pan Green (úroda, produkty, „ještě … hodiny“), paní Smithová (nová objednávka), Emma (přijelo zvíře) – hlava s bublinou, klepnutí otevře místo, limity 3 min / 6 denně, čeština jen do zapamatování, vypínač v Nastavení.
- 22. 12. – Z-203 chat s postavami: hlava postavy na mapě po nakrmení mazlíčka, 4 stupně téhož rozhovoru (čtu → doplním slovo → doplním část → odpovím sám), pokračování po zavření, odměna 1× denně, úkol truhly; bonusové balíčky gen1/zoo1/zoo2 až po kap. 5; Green a Smithová mimo náhodné zákazníky; v zamčeném výběhu ceny s obrázky zvířat místo emoji (emoji_check).
- 22. 12. – Z-206: zoo se otevře 3. den (stavba po kap. 1 L3, brána 0.75, texty „po 3. lekci kapitoly 1“, v zamčeném lese ceny zvířat); ostatní milníky a kapitoly beze změny.
- 22. 12. – Z-205 (P0, opravy z beta testu 21. 12.): Přetáhni se vejde (fitLearn), štítky bez přetékání a hodiny čitelné, počty kusů v Doplň podle věty (gapCount, mřížka), kartičky jiné věci schované (NP), quiz_sheet fotí kartičky ze hry, hláška nahoře a mizí z mapy, 🍖 v zoo na počítači dole, uznávané varianty (have got, This is / Esto es, zájmeno es, španělské varianty, dont), papas ≠ padres, hlávkový salát, krmení v základním tvaru.
- 18. 12. 11:30 – Z-202: slova ve skupině se v Uč se učí v základním tvaru (1 kus, `ONE`), nový krok „Jeden → víc“ (výběr → dlaždice → psaní, krátké „proč“), pak skupiny a množné číslo jako dřív; zoo L4 a kvíz zoo bez skupin u slov v jednotném čísle. Mimo zadání (es, starší): překryv štítků trh L5 (la seta × los guisantes) a farma L5 (dar de comer × juntar) – v plné scéně (8 slov) štítek bez druhého tvaru („· i el champiñón“), překryvy es 0.
- 17. 12. 20:40 – Šatník: vrstvy oblečení img/wear (36, Higgsfield 74 kreditů), `WEAR_IMG` plný; postava v šatníku i na obrazovce Já ukazuje skutečné oblečení; svlékání ✕ pod postavou (vrstvy přes celou scénu nejdou klepnout).
- 17. 12. 15:50 – Z-199 (P0): štítky a rámečky se škálují se scénou (`fitLearn`, `--fz`), v Doplň jen rámeček mezery, překryvy štítků 0 ve všech levelech; toast po návratu na mapu se ruší při odchodu; `nextGoals` nejbližší výběh / test A1. Z-200 (P0): opravy obrázek × odpověď (pet, Já, trh, zoo, farma, dům, kavárna), `NP()`, množné číslo víc kusů, quiz_sheet s variantami. Z-201: `autoLater` (nepotvrdit předčasně při delší odpovědi), kvíz v `fitLearn`, varianty odpovědí, SYNW synonyma en/es, okno novinek, ⭐ na desku, zakázky bez opakování zboží. Z-198: šatník = oblékání (`P().outfit` objekt míst, zástupné kartičky), čip 🛒 Další nákup v liště místo pruhů ve scéně, 🍖 jen když chybí krmení a není bublina.
- 17. 12. 09:45 – Z-196 hvězdičky jen farma a zoo = produkce (3 ⭐ = 100 %, ±10 % za ⭐; +1 za den s péčí, −1 bez péče, `STAR_LATE_H` 24 h; ostatní zdroje ⭐ zrušené; vysvětlení po klepnutí; econ_sim 5/3/1 ⭐). Z-197 js/animals.js: jména zvířat (okno při příjezdu, karta, His/Her name od kap. 5), 📰 Městské noviny (nejvýš 2× denně z vyplněných řádků karet, malá odměna, mládě), čip „Další: …“ a okno „Co tě čeká“, postup na kartě.
- 16. 12. 13:29 – Z-194 (P0): plán dne už neořezává Gramatiku (ani Hru u truhly po A1) – ubírá výplň, ranní budovu, level slov (test dnů 1–48 skokem); rozhovor vyplní okno, bubliny se posouvají a odpověď je vždy vidět, časovače rozhovoru se ruší (Přehrát celý postupně po skončení repliky); čipy zoo/farmy na telefonu zalomené; `fitLearn` zmenší scénu nad „Další“ a k políčku Napiš/Doplň. Z-195: Doplň bez obrázku u frází bez vlastního slova, zakázky bez opakování zboží ve vlně, „Výborně! Teď…“ až na mapě, štítek levelu s mezerou, ranní okno „Kvíz – budova“, ranní úkol nádraží po L3, Perdón/Disculpe. screen_check: celý rozhovor, Uč se všech levelů, políčka Napiš/Doplň.
- 15. 12. 16:20 – Z-190 kavárna (8 levelů s rozhovory, nové cvičení Rozhovor js/learn/dialog.js – poslech, výběr / dlaždice / psaní podle levelu, prohození rolí, celý rozhovor; obrazovka s interiérem, 💬 Rozhovory, ranní úkol ☕ Obsluž první hosty; kavárna nemá pasivní příjem; 32 nových kartiček v CARDS), Z-191 dev 📅 Skok na den N / `?den=N` (společná simulace js/dev/sim.js pro pace_sim i hru, záloha a ↩ Vrátit), Z-193 nádraží (6 levelů po kap. 10/11, samo se staví na parcele 7, silnice až s hotovou stavbou, ranní úkol 🚉 Vyprav první vlak). Simulace tempa teď hraje i kavárnu a nádraží: kap. 11 den 47 (dřív 44). Testy cafe.test.js, jump.test.js, screen_check (kavárna desk + pixel5, skok na den 1/12/33/44, štítky všech levelů kavárny a nádraží), curriculum_check i pro repliky, emoji_check i kavárna a nádraží. Dev › (devTopic) umí i kavárnu a nádraží – průchod hrou (playthrough) jinak v kavárně posouval hlavní budovu.
- 15. 12. 16:00 – Z-185 (ranní okno hlásí jen opravdu zralé pole, cenovky vylepšení na počítači klikací (dole vlevo), štítky po ▶ Učit se se vykreslí znovu viditelné, holka: šaty na postavě, tělo L2 po kap. 3 L2 a věty bez red/brown, průvodce 📖 přepsaný, záložky obchodu nesrezané, plán po A1 s Opakováním a Hrou, mince blíž budovám a bez překryvu, 67 kartiček do CARDS), Z-186 (lišta mapy na telefonu, odpověď o obojku podle barvy, Nakrmit nad kartou, čipy v hlavičce, nápověda zoo bez zvířat, farma do ranního úkolu až se zvířetem / polem, slovo místo matoucího emoji, Další připnuté dole, ikona her, rod budov, text testu kap. 11, karta vět bez zeleného pruhu), Z-187 (zakázky z kapacity farmy, vlny, odpočet 12 h, dodání po částech, produkty zvířat), Z-188 (ranní úkol pro mazlíčka a všechny budovy, tabulka ECON.MORNING), Z-189 (silnice, vlak a auta, náhled ?silnice=1).
- 13. 12. 22:30 – Z-184 konec dne: větší dlaždice „Pro dnešek hotovo“ (na počítači 624 px, statistiky v pilulkách, krmení zvýrazněné ✨, dva řádky, velké zlaté „🎮 Zahrát si“ uprostřed), zamčená a ztmavená mapa za dlaždicí (jde jen dlaždice a horní lišta vlevo), nové tmavě zelené večerní okno (statistiky, truhla, 3 dlaždice 🔁 Opakování / ⭐ Bonusová slova X/4 / 🎮 Minihry, ⏩ Pokračovat hned 2× za kalendářní den, `A.S.contN`), bonusová slova až 4 balíčky denně (`BONUS_DAY = 4`), večerní opakování řadí slabá slova první a v kole 10 položek je zopakuje ještě jednou.
- 13. 12. 23:30 – Z-181 (pole 4 / 8 / 12 h a zvířata 4 / 8 / 12 h bez pravidla přes noc, výroba čeká na sklizeň, traktor × 2/3, zoo krmené jen ráno), Z-182 (ekonomická tabulka content/economy.js, žebříček vylepšení farmy, zoo a trhu s cenovkami, příjem po fázích 60 : 25 : 15, zakázky podle velikosti farmy, econ_sim dny 1–60), Z-183 (farma 9 levelů: L5 Práce na farmě, L8 Roční období a počasí, L9 kvíz; pole po jednom, pole 9 a 10 za mince, plodiny až po naučení slova).
- 13. 12. 21:30 – Z-179 (dům, postava a mazlíček: úvodní obrazovka se scénou, ▶ Učit se a čipy; cvičení přes celou obrazovku v learnFS; krok plánu dne → rovnou cvičení).
- 13. 12. 20:30 – Z-180 (sklad po plodinách a produktech eco().inv, zakázky berou svou položku, košík skladu v liště a panel, sklad na trhu pod zakázkami, převod starých her).
- 13. 12. 19:30 – Z-178 (trh L4–L11: další ovoce, zelenina, Kolik?, U stánku, Jaké to je?, Chci a mám rád, Rozhovor u stánku, kvíz Velký nákup; rozhovor s prodavačem roste s levely trhu).
- 13. 12. 17:30 – Z-177 (rotace souvisejících slov při krmení, sklizni a produktu zvířat z bank content/feedpools.js; nové levely Farma L4–L6 a Zoo L8, zásobník Na snídani; slova jen známá a s kartičkou).
- 13. 12. 11:30 – Z-176 (úroveň Já: L1 Moje tělo 8, L2 Oblečení 8, L3 Jak vypadám 7, L4 Detaily těla 8, kvíz s množným číslem; kartičky vedle postavy, nové oblasti na postavě; chybějící kartičky v STAV).
- 12. 12. 15:30 – Z-174 (kostra dne se stálým rozpočtem: krmení mazlíčka + jedné budovy, 2 sloty nového učiva, gramatika; zásobník základních slov 📚; 🍖 krmení zoo a farmy se sklizní; brány těla a safari dřív), Z-175 (mince hlavně za učení a podle poctivosti, pasivní příjem na čtvrtinu, zvířata 50/100/200 a ostatní ceny ×5/3).
- 11. 12. 18:40 – Z-172 (návrat po pauze: rozdělaný plán pokračuje, větší krmení 14–20 slov a vět, bez okna „Vítej zpět“), Z-173 (⏩ Pokračovat hned u truhly 1× denně bez přičtení dne, minihry po uzavření dne kdykoli, +5 🪙 jednou denně).
- 9. 12. 23:59 – Z-170 (mince jen nad vlastní budovou, Potraviny skryté, lišta záložek s přechodem do ztracena, karta A1 hotovo a ranní plán po A1), Z-171 (dokončené dny bez řady, souhrn dne s pochvalou, odznaky za dny se sbírkou v knížce).
- 7. 12. 17:50 – Rozhodnutí Jakuba: osnova A1 zůstává 11 kapitol (CHEND 4–44); průchod hrou i testy počítají s 11.
- 7. 12. 17:45 – Z-166 (upravitelný obývák: prázdný pokoj + 8 míst × 3 styly, polička Nábytek a Podlaha, okno Zařídit obývák), Z-167 (outfit jen mimo lekci, prodej jen zimního oblečení, barvy obojků s přepínáním, záložky obchodu s ikonami, hat = klobouk), Z-168 (testy prohlídky a postavy, klepání u domu, odznaky 🎮 bez překryvů, průchod s novým dnem po každém testu, odložené oslavy), Z-169 (přídavná jména bez obrázků, Colors, bez výkladu množného čísla u barev, „It is a kilo.“).
- 7. 12. 04:10 – Z-165 obchod pro mazlíčka (pelíšek, košík, škrabadlo, hračky, vodítko, krmivo ve scéně; obojek jako varianta scény; psí bouda na mapě) a oblečení (polička Oblečení, šatník, zimní oblečení se dá obléct a svléct, bonus Oblečení 2).
- 7. 12. 03:20 – Z-141 (průchod celou osnovou 11 kapitol, krmení psaním; oprava: Nakrmit bez slov k opakování mazlíčka nenakrmilo), Z-142 f (trh jako dům: přepínač levelů a učení pod scénou), Z-161 (zoo po testu kap. 1 – den 4, zlomkové brány v každé kapitole, plán dnů 1–15 výš v Tempu hry), Z-162 (speak_check na krok Řekni a mikrofon u pole, rušivé možnosti v testu ze stejného druhu), Z-163 (nic dřív, než se naučilo: výklady zájmen, členů, množného čísla, mazlíček L1, postava Jak vypadám; zoo Čísla „I see…“; Slova kapitoly s 1–2 slovy jen kartička; 6 bonusových slov bez matoucích emoji), Z-164 (kalendář na monitoru, mince a 🎮 na mapě, včerejší oslava přes Dobré ráno).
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
- 7. 12. 9:00 – (a) Výběr obrázku poslechem/čtením (.dopts.a – Poslouchej a ukaž, Poznej…): obrázky v dlaždicích větší (--pic-opt až 40vw / 24vh, max 230 px), text v dlaždici větší. (b) Slova kapitoly min. 4: kap. 1 + „is/es (on, ona) je“, kap. 5 + „you have/tienes“, kap. 7 + „what color/qué color“, „beautiful/bonito“ (kapitoly s 1–2 slovy jdou dál do lekce podle Z-163 c). (c) Konec dne: Opakovat = aspoň 8 slov (srsReview minN, doplní naučenými); na mapě vždy 🎮 u hlavní budovy (data-act dayfun → afterGames, jen pro radost); otevřená truhla = jen Zavřít, bez Pexesa.
- 7. 12. 10:15 – Uč se (věty i slova): hlavní podoba (první varianta v datech) velká, další varianty menší a tlumené jako „také: …“ (max 2). Uznávají se dál všechny.
- 7. 12. 10:50 – Bublina kroku průvodce dnem na mapě (např. „🏛️ Gramatika: …“) zmizí po prvním klepnutí na budovu toho kroku (c.gd.bubOff); jiskry u budovy zůstávají. Text bubliny vždy tmavě zelený (v tmavém režimu byl světlý na bílé).

- 7. 12. (brainstorm): ranní okno „Dobré ráno“ (a příjezdy) se kontrolovalo jen 700 ms po vykreslení mapy. Když v tu chvíli bylo otevřené jiné okno (truhla, výběr…), přeskočilo se a vyskočilo až při dalším render() – např. po přepnutí dev režimu. Nově closeModal() na mapě po 400 ms zkusí arrivals() znovu (js/ui.js). VER 12071120.
- 7. 12. (brainstorm): mapa bez oranžových puntíků i u budov bez jisker (průvodce dnem jiskří jen u aktuálního kroku, ostatní úkoly měly dřív puntík). Platí telefon i počítač. VER 12071130.
- 7. 12. (brainstorm): dům + hlavní budova = jeden objekt na mapě. Jedna ikonka a jedna klepací plocha (data-act="home" → homeAct() v js/mapchips.js): podle průvodce dnem, jinak nejdřív dům (slova), pak hlavní budova (gramatika). Průvodce dnem má nové pořadí: nakrmit → slova (2 levely budov) → gramatika → hra dne. Klepací plocha kluka užší i na telefonu (SVG rect 44 šířka, .mhit 44×84), ať pravá část domu neotevře postavu. VER 12071150.
- 7. 12. (brainstorm): dev lišta má tlačítko ⬇️ „Načíst novou verzi“ (devReload v js/dev.js) – na telefonu místo Ctrl+Shift+R: uloží, stáhne stránku mimo mezipaměť a načte ji s ?r=čas. Postup zůstane. VER 12071200.
- 7. 12. (brainstorm): obývák – židle větší (58) a za stolem ve stejné hloubce, stůl posunut (js/scenes/houseart.js), body učení stůl/židle v ROOM_P upraveny. Bez nového generování. VER 12071410.
- 7. 12. (brainstorm): ověření konceptu „upravitelný pokoj“ (zatím nezapojeno do hry). img/room/living/empty.webp = prázdný obývák (stejná kamera jako img/scenes/living.webp, bez záclon, koberce, kytky, obrazu), img/room/living/s1/<místo>.webp = styl 1 „Klasické dřevo“ (sofa, plant, lamp, curtains, picture, rug, dining = stůl se 2 židlemi, tv), pozice ve scéně 300×400 v s1/pos.json [x, y, š, v]. Výřezy vznikly rozdílem zařízeného a prázdného pokoje → přesně sedí perspektivou, měřítkem i stíny. Higgsfield 4 kredity (2× 2k high).
- 7. 12. (brainstorm): upravitelný obývák – doplněné styly s2 „Moderní“ a s3 „Pohádkový“ (img/room/living/s2|s3, pos.json), všechny 3 styly jdou míchat. Zadání Z-166. Higgsfield 4 kredity (2× 2k high), celkem za koncept 8.
- 7. 12. (brainstorm, po betě): hra dne je dobrovolná u truhly – v okně truhly vždy „🎮 Hra dne“ (afterGames, i po otevření), zrušený krok průvodce „Hra dne“ i 🎮 u domu po konci dne. Odznak 🎮 mazlíčka přesunut k mazlíčkovi (nebyl přes odznak domu), klepací plocha kluka posunutá doprava. Zadání Z-167 (vrácené Z-165 + obchod), Z-168 (mapa, testy), Z-169 (obsah). VER 12071640.
- 7. 12. (brainstorm): obojky – nové varianty scény pet-dog-green/-yellow, pet-cat-blue/-purple (výměna jen v oblasti obojku, zbytek pixelově z originálu) a kartičky img/cards/collar-<pet>-<barva>.webp pro všech 8 barev. Higgsfield 8 kreditů (4× 2k high). Zadání Z-167 (c). Tempo (Jakub): ~100 dní je celá hra, A1 (11 kapitol, dnes ~43 dní) je jen část – osnovu A1 nenatahovat.
- 8. 12. (brainstorm): tlačítko „🔇 Nemůžu poslouchat“ u úloh jen se zvukem (drills.js poslech slova → obrázek/slovo, drills2.js 👂 Poznej větu). Platí jen pro danou lekci (NOHEAR, vypne se při návratu na mapu v render()). Bez zvuku: u slova se ukáže slovo, u věty český význam (stejná věta by byla jen opsání); zvuk se sám nepouští, 🔊 jde dál pustit. VER 12081000.
- 8. 12. (brainstorm): oprava – „‹ Zpět“ z Napiš nereagoval, když bylo zapnuté „🙊 Teď nemůžu mluvit“ (vrátil se na Řekni, který se hned sám přeskočil zpět na Napiš). Teď jde rovnou na krok před Řekni (lstepBackBind v js/learn/learn.js). VER 12081010.
- 8. 12. (brainstorm): úspěšný test kapitoly uzavírá den (dayS().lock v chapterDone, js/learn/test.js) – po testu se otevřely nové levely budov a den se proto neuzavřel (bldAny). Karta konce dne počká na oslavu a okno stavby. VER 12081020.
- 8. 12. (brainstorm, po betě 15:35): bouda na mapě posunuta mimo odznak a bublinu mazlíčka (x 62, y 186); okno posledního testu (kap. 11) „hotová celá úroveň A1“; příběh kap. 5 bez „pak mazlíček“; americké „gray“ (norm() v js/text.js převádí grey → gray, takže se uznává obojí); španělština nábytku (mesa y sillas rosas, cuadro de un castillo); Nábytek v obchodě: nadpisy en/es + cs (slotfg v content/rooms.js) a náhled kusu na výřezu prázdného pokoje (rstPic v js/scenes/room.js – okraje výřezů splynou); bez obrázku u „tam“, „můj“, „tvůj“; kap. 3 L1 „Am I a man?“ → „Are you a friend?“; kalendář: bod štítků měsíců na spodní hraně čtverečku (mCell); obývák L1: štítky chair / table / floor dál od sebe. Zadání Z-170. VER 12081600.
- 8. 12. (Jakub): žádné odznaky 🎮 u budov na mapě – hry jsou jen u truhly 🎁 (mapchips.js; bublina prohlídky u truhly to zmíní, screen_check upraven). VER 12081620.
- 8. 12. (Jakub): zimní oblečení i pro holku (Higgsfield 4 kredity, 2× 2k high): pás snímků img/map/idle-girl-winter.webp (z mřížky 3×3 podle img/ref/girl-idle-grid.png, snímky sedí na původní) a scéna img/scenes/me-girl-winter.webp; OUTFITS.girl = ["winter"], náhled v obchodě podle pohlaví. VER 12081650.
- 8. 12. 19:15 (brainstorm, Jakubovy screeny): **kritické** – posun času z dev režimu (☀️ Další den, A.S.devT) platil jen při zapnutém dev režimu; po vypnutí se hra vrátila do „včerejška“ (stavba zoo nedokončená, jiný den, jiné bubliny). CLOCK.off teď bere posun vždy (js/clock.js). Napiš: pod políčkem už ne celý příklad „1 fresa → 3 fresas (+s)“ (prozrazoval odpověď), jen pravidlo „množné číslo: +s“, celá poznámka po odpovědi (noteRule v js/learn/lesson.js). Pexeso: čísla a hodiny na kartičce kreslené v kódu (dřív „undefined“). Bublina kroku průvodce na telefonu pod městem (gbfix), budovu ukazují jiskry; monitor beze změny. VER 12081915.
- 8. 12. 19:25 (Jakub): v pokoji mazlíčka lišta „🍖 Nakrmit“ spouští krmení rovnou (petFeed), bez mezikroku s oknem, které jen opakovalo totéž (actions.js „feed“). VER 12081925.
- 8. 12. 19:30 (Jakub): karta „¡Tex tiene hambre!“ na mapě – zlaté tlačítko „🍖 Nakrmit“ na střed, rovnou spustí krmení (dřív vedlo do pokoje mazlíčka). VER 12081930.
- 8. 12. 23:50 (Jakub, screeny): (1) mapa uříznutá zespodu – po vykreslení se za 0,9 s zkontroluje, jestli mapa vyplňuje plochu, a případně se přepočítá (mapFitT v js/map.js). (2) Zoo: koupené zvíře na cestě = zlaté oznámení nahoře s obrázkem / animací „🚚 Liška (fox) je na cestě! Přijede zítra ráno“ (.onway, zooplay.js); „Kup první zvíře“ se pak už neukazuje. (3) Obrázek zadaný klíčem kartičky („egg“, „house“) se ukáže i ve španělštině (art.js – dřív jen dog/cat). (4) **Střídání budov:** v jedné budově nejvýš 1 nový level za den (dayS().bk, bToday v js/day.js); průvodce a mapa pak nabízí jinou budovu, zamčený level říká „Tady už máš dnešní level hotový“. Pořadí budov v plánu dne: dům, tělo, zoo, farma, trh, mazlíček – tělo a dům mají přednost před dalšími zvířaty. VER 12082350.
- 9. 12. 00:10 (Jakub): den se uzavře i tehdy, když má průvodce dnem všechny kroky hotové (planDone v js/day.js – gd.done se zapíše v gdCur; platí pro dayLocked, mainLocked i bldLocked) → noc, nové levely zamčené, jen opakování a minihry. Pruh konce dne (dayBanner) je teď zlatý, dole nad lištou, s velkým obrázkem toho, na co se ráno těšit (zvíře na cestě s animací, jinak mazlíček) a nadpisem „🚚 Ráno přijde medvěd (bear)!“. VER 12090010.
- 9. 12. (Jakub): zoo L2 Safari až po levelu těla „Jak vypadám“ (TGATE.zoo [1, 3.75, 4, …] – dřív 1.5, otevíralo se hned po zoo L1); místo něj den 5 dům L3 Kuchyň (TGATE.living 1.75 → 1.5). Tempo (pace_sim): zoo L1 den 4, L2 až den 14 po body L2 (den 13). Dev: ťuknutí na popisek v liště = okno „🌙 Stav dne“. VER 12090030.
- 9. 12. (Jakub): štítky ve scénách budov se nepřekrývají a nejsou useknuté – nový js/labelfit.js: po vykreslení scény (MutationObserver, resize, načtení obrázků) štítky změří; když se překrývají nebo přesahují obrázek, zmenší je (data-fs 1–2 = scale .9/.8), a když to nestačí, rozestoupí je a drží uvnitř obrázku; čárkovaná čára (line[data-i]) vede ke štítku na nové místo. Štítek max 46 % šířky scény, dlouhý text na 2 řádky (ne slovo pod slovo). Ověřeno: kuchyň L3 na Pixel 5 a 360×740. VER 12090035.
- 9. 12. (Jakub): kuchyň L3 – skříňka es „el armario“ (jednoslovné, stejně jako skříň v ložnici); „el mueble de cocina“, „el armario de cocina“, „la alacena“ se dál uznávají. VER 12090040.
- 9. 12. (Jakub): pexeso – kartička s číslem / hodinami měla nulovou šířku (container-type u .cnum), byl vidět jen žlutý rámeček; teď .pxc .cnum/.cclock šířka 78 %. Ověřeno pexesem s čísly 1–6. VER 12090045.
- 9. 12. (Jakub): okno truhly – text „Dnešní truhla je otevřená…“ (i ostatní texty pod truhlou) tmavě zelený na světle žlutém pozadí, dřív v tmavém režimu světlý. VER 12090050.
- 9. 12. 8:10 (Jakub): posun času z dev režimu je v celých dnech (A.S.devD), hodiny zůstávají skutečné → ráno ve hře = ráno podle hodinek. Dřív posun v ms (A.S.devT) – po „☀️ Další den“ večer začínal další herní den až večer. Starý devT se jednou převede na celé dny (zaokrouhlení nahoru, čas jde jen dopředu). js/clock.js. VER 12090810.
- 9. 12. (Jakub): „Jak se to tvoří“ u záporu (kap. 2 Nejsem/nejsi, kap. 1 otázky) – obrázek ukazuje přeškrtnuté to, čím to NENÍ („Ne, není to pes.“ → přeškrtnutý pes), dřív kočka u „není to pes“ a obráceně. Klíč obrázku s „!“ (xPic v js/learn/explain.js, .xneg), upraveno 20 míst v content/explain.js (en i es). VER 12090825.
- 9. 12. (Jakub): **chyba „Další nereaguje“** v levelu mazlíčka Barvy – opakování starších slov (dOlder v js/scenes/topic.js) čekalo pole cílů, u mazlíčka a postavy je to funkce (pes/kočka, kluk/holka) → výjimka. Opraveno. Barvy mazlíčka: 5 místo 3 – pes navíc růžový jazyk (mouth) a červená miska (bowl), kočka černé oko a hnědé granule (nová oblast food v AREAS pet-cat). VER 12091240.
- 9. 12. (Jakub): španělština – v levelech s přídavnými jmény (věty s poznámkou AG: mazlíček Barvy, postava) je pod lištou kroků ve všech krocích krátké vysvětlení „Barva nebo vlastnost se mění podle slova: el perro → negro · la nariz → negra“ + které se nemění (agTip v js/scenes/topic.js, .agtip). VER 12091300.
- 9. 12. (Jakub): pokoj mazlíčka – hračky výrazných barev na podlaze (Higgsfield 4 kredity, 2× 2k high; do všech variant scény včetně obojků vložena jen oblast hraček, zbytek pixelově beze změny): pes žlutá kachnička, modrý míček, zelená žabka; kočka modrá myška, žlutá kachnička, zelený míček. Level Barvy má teď 8 barev (+ yellow ve WD, nové oblasti duck/ball/frog, mouse/duck/gball v AREAS). VER 12091340.
- 9. 12. (Jakub): mazlíček Barvy – na telefonu se 8 štítků překrývalo → 6 barev a nové rozmístění štítků (štítky hraček nad hračkami, ne přes ně). Pes: hnědá, bílá, černá, červená, žlutá, modrá; kočka: oranžová, bílá, růžová, modrá, žlutá, zelená (barvy z vět levelu zůstávají). VER 12091400.
- 9. 12. (Jakub): rozhodnutí k úspěchům – hlavní číslo jsou dokončené dny učení (nikdy neklesá), řada/série se hráči neukazuje vůbec, souhrn na konci každého dne. Zadání Z-171.

- 11. 12. (brainstorm): do ZADANI zapsány Z-172 (návrat po pauze – rozdělaný den se dodělá, větší dvoudílné krmení) a Z-173 (⏩ Pokračovat hned u truhly 1× denně + hry kdykoli). Ověřeno: příjezdy staveb a zvířat jsou podle času zadání, nezávisí na uzavření dne.

- 12. 12. (brainstorm): zapsány Z-174 (stálý rozpočet dne, zásobník základních slov bez vět, návrat po vynechání: krmení → zásobník → uzavírací cvičení; přesuny bran body L2 → 2.25, zoo L2 → 2.5 ověřené curriculum_check s 0 nálezy; krmení budov po jedné denně; farma krmení + sklizeň, ⭐ jen za obojí; pace_sim nepravidelné hraní) a Z-175 (ekonomika: pasivní příjem na pětinu, mince hlavně za učení a poctivost, zvířata 50/100/200, econ_sim cílová rozmezí). Zjištěno: levelů budov 37 na 44 dní, kap. 5, 10, 11 skoro bez budov.

- 12. 12. (brainstorm, Jakub): ikona 📚 lekce ze zásobníku zmizela z herní obrazovky (hudB). Když je lekce krokem plánu dne, spustí ji zlatá klepací bublina kroku dole uprostřed mapy (.gbub.gbtn, mapchips); po uzavření dne je „⭐ Bonusová slova“ jen v kartě konce dne. v12121650.

- 12. 12. (brainstorm): 66 kartiček zásobníku vygenerováno a rozřezáno do img/cards (384 px), purse.webp = wallet.webp – všech 24 balíčků zásobníku má obrázky. Pozor: roof.webp ukazuje celý domek s výraznou střechou (může splývat s house). v12121950.

- 12. 12. (brainstorm, Jakub): animace pro všechna zvířata zoo a farmy – 22 nových img/anim/<karta>.webp (zebra … eagle, cow, sheep, hen; 8 snímků 384 px, 150 ms, zarovnané phase-correlation podle nohou). Higgsfield gpt_image_2_6 2k, 22 mřížek 4×2 = 44 kreditů, ref = vlastní kartička. animize (js/pics.js) teď bere celou sadu ANIM a používá se i na kartách ve výběhu zoo, kartě nového zvířete, detailu zvířete na farmě a u zvířat ve scéně farmy. v12122005.

- 13. 12. (brainstorm, Jakub K3 L1): ráno po nakrmení mazlíčka klepnutí na zoo otevřelo učení místo krmení zvířat. V simulaci se to nepodařilo zopakovat (zoo → bFeed funguje), proto dvě pojistky: (1) dokud je aktuální krok plánu opakování (pet / bf), klepnutí na jinou budovu s učením (main, dům, já, zoo, farma, trh, obchod) neotevře lekci, ale kartu „Nejdřív opakování“ se zlatým „Začít“ (actions.js revFirst); (2) bublina průvodce dnem je klepací tlačítko svého kroku (.gbub.gbtap), nepropouští klepnutí na budovu pod sebou. v12130945.

- 13. 12. (brainstorm, Jakub): trh jako zoo a farma – scéna se štítkem levelu (slab) a cvičení na celé obrazovce (learnFS) bez obrázku trhu nahoře, telefon i monitor (zrušen řádkový layout Z-142 f). Nehotový otevřený level se při vstupu na trh otevře rovnou do cvičení (jednou za level a den, po „Zpět do scény“ zůstane scéna). v12131000.

- 13. 12. (brainstorm): příčina „zoo → gramatika“ nalezena: neviditelný 64px čtverec ikonky úkolu domu (.mico.todo, tečky skryté od 7. 12.) zasahoval do levé části zoo; dům = hlavní budova (homeAct → main během kroku krmení) → lekce „Jsi…?“. Skryté ikonky .mico.todo/.todo2 už klepnutí nechytají (pointer-events:none, mince v nich ano), klepe se na samotnou budovu. Pojistka „Nejdřív opakování“ a klepací bublina zůstávají (bez vedlejších účinků: bfCands nabízí krmení jen při ≥ 3 slovech, krmení mazlíčka bez slov se dokončí samo). v12131005.

- 13. 12. (brainstorm, Jakub K3 L2): po gramatice nebyl na mapě vidět další úkol (nehotová slova u postavy). (1) gdRefill: level budovy, který se otevře během dne (Já L2 po gramatice), se přidá do plánu i když už není volný slot (na konec) – dřív zůstal mimo plán bez jisker. (2) Každý krok plánu je vidět: když aktuální krok nemá jiskry u budovy (opakování 🔁, hra, zásobník), ukáže se zlatá klepací bublina dole, která ho spustí. Ověřeno: pet → bf zoo → gramatika → Já (přidáno) → opakování, u každého kroku jiskry nebo bublina. v12131025 (návratový den po pauze se nedoplňuje – Z-172).

- 13. 12. (brainstorm, Jakub): živý trh. Na telefonu nová scéna na výšku img/scenes/market-port.webp (1080×1910, kašna, lavička, cesta dole) na celou výšku jako zoo, štítek levelu dole. Animace (img/market/*.webp, 6 snímků v řadě, vyříznuté a zarovnané podle nohou): babička se psem a farmář s bednou jablek chodí po cestě (rychlost odvozená z délky kroku → nohy neklouzají, střídají směr, pauzy 4–13 s), dvě sousedky si povídají u kašny (3,6 s smyčka), kašna se jemně třpytí. Na monitoru (stará scéna na šířku) jen sousedky uprostřed – stánky sahají až dolů, chůze by šla přes ně. Respektuje prefers-reduced-motion. Higgsfield: scéna 2 + 3 sprity 2× (1. pokus měl průhledné pozadí se svatozáří) = 14 kreditů. v12131030.

- 13. 12. (brainstorm, Jakub): (1) krok plánu „⭐ Nová slovíčka“ (startovní balíčky) zrušen – v dayPlan se nepřidává, ve starých plánech gdStepDone("st") = hotovo. (2) Na mapě jen jiskry kolem objektu s úkolem – bubliny průvodce (bílá i zlatá) vypnuté. Krok bez budovy má zlaté jiskry na tlačítku dole: opakování → 🔁, lekce ze zásobníku a hra → truhla 🎁 (klepnutí na truhlu v tom kroku rovnou spustí lekci / hru). (3) Zapsáno Z-176 (úroveň Já: L1 tělo 8, L2 oblečení 8, L3 jak vypadám 8, L4 detaily těla 8, L5 kvíz). v12131035.

- 13. 12. (brainstorm, Jakub): obývák L1 Věci – rámečky / štítky se překrývaly (řada nahoře wall-window-door, řada dole chair-table-floor). Nové pozice ROOM_P (content/hotspots.js): okno nad oknem, dveře nad dveřmi, zeď na volné stěně mezi nimi (kotva na stěně), židle nad židlí, stůl pod stolem, podlaha na volné podlaze vpravo; roomTargets už nepřepisuje lx / ly. Ověřeno en i es, telefon i malý telefon, Uč se i Přetáhni: 0 překryvů. v12131305.

- 13. 12. (brainstorm, Jakub): obrázek cvičení na výšku (pokoj, postava, mazlíček…) na telefonu větší – rezerva pro ovládání 180 px místo 320 px (topic.js, max-width scény). Na Pixelu 5 i malém telefonu přes celou šířku; na nízké obrazovce (397×667) 365 px místo 260 px, štítky pod scénou se pak posunou (klepni na štítek a pak na rámeček funguje i se scrollem). v12131315.

- 13. 12. (brainstorm, Jakub): během cvičení (krok 2 a dál, procvičování) se skrývá lišta levelu (LEVEL x/y, tečky, zámek) – zůstává na úvodu levelu (Uč se) a v přehledu budovy (body[data-tex], render.js ho nuluje). Na telefonu se obrázek cvičení na výšku dopočítá tak, aby se celé cvičení vešlo bez posouvání a bylo co největší (fitScene v topic.js, i při změně velikosti okna). 397×667: mazlíček Ukaž 304 px místo 213, obývák Přetáhni 263 px místo 213, bez scrollu. v12131325.

- 13. 12. (brainstorm, Jakub): minihra 🐍 Had (js/minigames/snake.js). Truhla → „Hra“ nabídne výběr Pexeso / Had (s rekordem). Pole 8×10, nahoře cizí slovo + 🔊 (česky ne – procvičuje slovo → obrázek), na poli 4 obrázky (cíl + 3 nezaměnitelné, noConf). Sníst správný = +1, had roste a zrychluje (330 → 170 ms); špatný obrázek, zeď nebo vlastní ocas = konec (u špatného hláška „To bylo X (česky). Hledal jsi Y“). Ovládání tahem prstu, šipkami na obrazovce i klávesnicí; start tlačítkem nebo sám po 1,8 s. Rekord C().snakeBest (zobrazený ve hře, v nabídce i po konci, „🏆 Nový rekord!“). Odměna jako u ostatních her u truhly (1× denně), výsledky jdou do opakování (gRes). Had je i v nabídce 🎮 her v budovách (GAMES, ≥ 6 slov s obrázkem). v12131345.

- 13. 12. (brainstorm, Jakub): truhla → Hra vždy otevře výběr miniher (seznam TRUHLA_HRY v day.js: Pexeso, Had s rekordem, Poslouchej a ukaž, Chytej do košíku, Poskládej slovo); nedostupná hra je šedá s důvodem („potřebuješ 6 slov s obrázkem“). Nová hra = přidat id do TRUHLA_HRY (+ GAMES). Ověřeno, že každá hra z výběru se spustí. Pozn.: Jakub viděl automatické pexeso nejspíš ve starší verzi (výběr Pexeso / Had je od v12131345). v12131400.

- 13. 12. (brainstorm): POZOR – window.VER v index.html spadl na 12131144 (nižší než předchozí 12131325) a moje další úpravy ho nezvedly (sed hledal jinou hodnotu) → prohlížeče držely starý JS (Jakub viděl jen pexeso). Opraveno na 12131410. Při rebase vždy zkontrolovat, že VER jen roste.

- 13. 12. (brainstorm, Jakub vybral návrh B): Had přepracovaný – tmavá plocha 32 × 40 (4× jemnější), předmět 4 × 4 políčka (obrázek na kartičce se zlatou září), had 1 políčko široký jako plynulá zlatá trubka s hlavou (oči, jazyk), pohyb plynule dopočítaný mezi kroky (requestAnimationFrame), krok 120 ms → 62 ms, po správném předmětu +4 políčka délky. Ovládání: čtvercový kříž 150 px (klepnutí na směr i přejíždění prstem bez zvednutí), tah po ploše, klávesnice. Barvy ve třídách v css (style test). Bot na Pixelu 5 dosáhl 12 bodů. v12131420.

- 13. 12. (brainstorm, Jakub): Had – jedna lišta (Zpět, 🔊, slovo, body, rekord) místo hlavičky + lišty, nápověda ovládání přesunuta do úvodního okna, plocha (100dvh − 290 px) × 0,8 (na Pixelu 5 přes celou šířku), kříž 172 px. Vše se vejde bez posouvání (Pixel 5 i 360×740). v12131430.

- 13. 12. (brainstorm, Jakub): Had neukazoval čísla (obrázky čísel / hodin / barev se kreslí v kódu, had bral jen soubory → „?“). Předměty teď v HTML vrstvě přes picHTML (jako ostatní hry), had v SVG nad nimi; opravena i malá velikost obrázků (padding v % ze šířky plochy) a přechod barvy hada na rovném úseku (gradientUnits userSpaceOnUse – u nulové výšky se objectBoundingBox nevykreslil). Ověřeno: Poslouchej, Chytej, Pexeso i Had ukazují čísla a hodiny. v12131440.

- 13. 12. (brainstorm, Jakub): Had – plocha jako obdélník přes celou šířku a výšku až k ovladači; šířka 32 políček, řádků podle volného místa (32–64, políčka čtvercová, Pixel 5 ≈ 41). Kříž 148 px, tlačítka blíž (mezera 4 px). v12131450.

- 13. 12. (Jakub): Had nezrychluje – stále 120 ms na políčko, po správném předmětu jen +4 políčka délky. v12131455.

- 13. 12. (brainstorm, Jakub): SAMOSTATNÝ prototyp minihry „🏃 Výlet s Rexem“ – run/index.html (web …/fraze/run/), obrázky img/run/ (boy, girl, dog = sjednocené pásy 9 snímků z img/map/anim-*). Do hry NEZASAHUJE (nenačítá js/ ani css/, jen ../img a ../fonts); až bude odladěný, přenese se do js/minigames a do nabídky u truhly. Obsah: mise „Nákup pro trh“ a „Rexovy hračky“ – zadání se slovy a 🔊, běh doprava, skok klepnutím / mezerníkem (podržet = výš), bubliny s obrázky (správná = slovo nahlas, špatná −❤️), louže a bedny, rozcestí „Go to the cat!“ (nahoru skokem / rovně), Rex štěkne u správné bubliny, 3 srdíčka, shrnutí se slovy ke zopakování, rekord času v localStorage. Parametry: ?g=girl, ?slow=1. Krajina zatím kreslená v SVG (paralaxa 3 vrstvy) – později výtvarné pozadí.

- 13. 12. (brainstorm): Poskládej slovo na počítači – obrázek, české slovo s počitadlem, políčka a písmena pod sebou uprostřed (dřív obrázek vlevo nahoře). Jen desktop media query. VER 12131505.
- 13. 12. (brainstorm): Opraven posun obrázků u vět: Mazlíček L3 „Má“ (srst ukazovala misku, kost srst, miska nic) a Trh L3 Ceny (všech 6 vět o jedno vedle, pozůstatek po odebrání eura Z-125). Nový test tests/sent_target_check.py hlídá, že každá věta ukazuje svůj obrázek. VER 12131512.
- 13. 12. (brainstorm): Kontrola odpovědí uznává „can not“ i bez apostrofu v odpovědi (dřív se převod spouštěl jen při apostrofu, „i can not sing“ ≠ „I can't sing“). VER 12131515.
- 13. 12. (brainstorm): „can not“ zvlášť se NEUZNÁVÁ (rozhodl Jakub – gramaticky správně je jen cannot / can't), převod odstraněn úplně. VER 12131518.
- 13. 12. (brainstorm): Mluvení – tolerance jen při řeči (js/speak.js spAlts, schválil Jakub): stejně znějící slova (fur/fir, four/for, there/their…), písmena (eye→I, see→C…), číslice → slova (5 → five, i ES), fur ← for/far/her. Chyby výslovnosti (sheep/ship, bad/bed, shorts/shirts, read/red, can/can't) se neuznávají. Test tests/node/spalt.test.js + hlídač nových krátkých slov (tests/data/spalt_words.json). VER 12131530.
- 13. 12. (brainstorm): Had – plocha všude stejná 32 × 42 políček (Jakub: hráč nesmí být znevýhodněný zařízením), obrazovka mění jen velikost políčka; na počítači se plocha počítá podle karty (kříž už není uříznutý). VER 12131540.
- 13. 12. (brainstorm): Trh na počítači – povídající si sousedky větší (h 0.14 → 0.25 výšky scény), motýli (oranžový a modrý, SVG + CSS, bez obrázku) kroužící u květin po stranách; na telefonu jeden motýl. VER 12131550.
- 13. 12. (brainstorm): 🍖 Nakrmit na farmě a v zoo na počítači nahoře uprostřed, větší a podlouhlé (dřív vpravo mimo kartu). Jen desktop. VER 12131600.
- 13. 12. (brainstorm): Trh – motýli z CSS nahrazeni motýlem z mapy (img/map/anim-butterfly.webp), občas přeletí vlnitě scénou; mazlíček hráče (pes / kočka, img/map/idle-*.webp, stejné klidové pohyby jako na mapě) sedí v trávě vpravo (počítač) a u lavičky (telefon). VER 12131610.
- 13. 12. (brainstorm): Trh – zvířata (img/market/{dog,cat,rabbit}-{walk,idle}.webp, 6 snímků, Higgsfield 8 sledů = 16 kr.): při každém otevření náhodně pes / kočka / králík na jednom z míst (počítač 6, telefon 5), sedí a dělá klidové pohyby, po chvíli odejde a přijde jiné zvíře na jiné místo (mkAnimal, test hook window.MKSPOT). Mazlíček z mapy na trhu zrušen. Poskládej slovo na počítači: obrázek / ❔ v pevném rámečku uprostřed (❔ na krémovém), malé počítadlo nad slovem, větší slovo, políčka a písmena vždy na stejném místě. VER 12131630.
- 13. 12. (brainstorm): Mapa na počítači – karty pod mapou (🍖 Rex má hlad + Nakrmit, odměna, stavba) leží přes mapu dole uprostřed, výrazně, bez rolování. Postavička s dopravou po okruhu (porter / wheelbarrow / horsecart, transportSVG) vypnuta – jen poskakovala. VER 12131640.
- 13. 12. (brainstorm): „Mluvím česky.“ (kap. 11 L „I can swim“) uznává i I can speak Czech. / Sé hablar checo. / Puedo hablar checo. (Jakub). VER 12131645.
- 13. 12. (brainstorm): Výběr mincí na mapě už nepřekresluje mapu (postavy a mazlíček neproblikávají): po animaci jen zmizí bubliny mincí (eco.js collect). Oprava ui.js: první fokus/klepnutí na mapě mapu zbytečně překreslovalo (fit.mh nenastavené). Pozn.: screen_check hlásí 2 překryvy štítků postavy L1 na Pixel 5 (0×1, 3×7) – z Z-176, ne z této změny. VER 12131650.
- 13. 12. (brainstorm): Truhla vždy otevře přehled (úkoly dne, truhla, hry); krok plánu „bonusová slova“ / „hry“ je v něm nahoře jako zlaté tlačítko „další krok dne“ (dřív truhla rovnou spustila lekci). VER 12131655.
- 13. 12. (brainstorm): České pomnožné „šaty / dveře / hodiny“ jako slovíčko s „(jedny)“ (anglicky jedna věc), v obchodě „Chci koupit jedny šaty.“; věty, kde čeština nejde říct jednoznačně (Šaty jsou velmi malé., Jsou to šaty?, To jsou dveře., To jsou hodiny., Jakou barvu mají dveře?), uznávají jednotné i množné číslo (en i es). VER 12131700.
- 13. 12. (brainstorm): Mluvení – věta (≥ 4 slova) projde s 1 zkomoleným podobným slovem (≥ 8 slov se 2), člen a/the se smí splést nebo vynechat; zápor, čísla a zájmena hlídané (js/speak.js spFuzzy, test v spalt.test.js). Po 2 nepovedených pokusech tlačítko „✅ Řekl jsem to správně“ (mluvicí krok i mikrofon u pole). VER 12131710.
- 13. 12. (brainstorm): Farma – štítek pole ve dvou řádcích (plodina / ⏳ čas nebo Sklidit!), text se přizpůsobí šířce políčka, vzhled v CSS .flab (FLAB = a dřevěná cedulka / b zelený se zlatým lemem (výchozí) / c krémový; zralé zlaté). Během růstu kartičky plodiny místo emoji; zámky „🔒 N. level farmy“ se vejdou do políčka. VER 12131720.
- 13. 12. (brainstorm): Farma – rostliny na polích (img/plants/<druh>-<1 mladá|2 vzrostlá>.webp, Higgsfield 2 listy = 4 kr.): strom (jablka, banány), vyšší keř s tyčkou (rajčata, fazole, hrozny), nízký keřík (jahody, brambory, ananas), kukuřice, natě (mrkev, cibule), listy při zemi (dýně, zelí); 3 rostliny v poli (PLANT_OF, fPlants), kartička plodiny jako odznak v rohu. Štítek pole varianta B (schválil Jakub). VER 12131735 (dev chat mezitím snížil VER na 12131712 – opraveno).
- 13. 12. (brainstorm): Farma – jablka (strom) i během růstu jako strom, jen menší (mladý stromek vypadal jako keřík). VER 12131740.
- 13. 12. (brainstorm): Farma – odznak plodiny v rohu pole všude stejně velký (h × 0.36, větší než dřív i u zralých). VER 12131745.
- 13. 12. (brainstorm): Farma – odznak plodiny se zlatým lemem a stínem (.fbadge, .fbrim). VER 12131750.
- 13. 12. (brainstorm): Trh – tabule zakázek přímo ve scéně (mkBoard): dřevěná se zlatým lemem, u každé zakázky obrázek zboží, počet, kdo, odměna a tlačítko Splnit (fulfil); počítač vlevo nahoře v trávě, telefon dole nad štítkem levelu. Bez zakázek se nekreslí. Místo pro zvíře vlevo nahoře na počítači odebráno. VER 12131800.
- 13. 12. (brainstorm): Trh na telefonu – povídající si sousedky nad kašnou (x 0.5, y 0.375) jako na počítači; místo pro zvíře (0.62, 0.3) přesunuto na (0.7, 0.58). VER 12131805.
- 13. 12. (brainstorm): Nové zvuky rozhraní z Freesound (CC0, vybral Jakub, seznam sounds/CREDITS.md): correct, wrong, match, flip, chest, build, harvest, sow, nový ui-tap (klik tlačítek), win a level zkrácené; coin beze změny. Zvuky se načítají s ?v=VER. VER 12131840.
- 13. 12. (brainstorm): Zakázky – po splnění všech zakázek budovy přijde další za 30 min (dřív ~1 min), počítá se od splnění poslední (orderT při fulfil); další přibývají po 6 h, max 3. VER 12131845.
- 13. 12. (brainstorm): Zakázky – odměna snížena na 2 🪙 + 1 🪙 za kus (dřív 10 + 5 za kus) + 1 ⭐ (ordPay v js/orders.js), ať jsou jen přilepšení vůči cíli Z-175 (poctivý den ~50 🪙). VER 12131850.
- 13. 12. (brainstorm): Farma – traktor jako velký cíl (img/map/tractor-farm.webp, Higgsfield 2 kr.) vedle slepic u řeky (telefon u domku) s cenovkou „1000 🪙 · +50 %“, okno s koupí (farm2().tractor = 1); efekt zrychlení počítá Z-181 h. Z-181 doplněno: výroba stojí, dokud se nesklidí. VER 12131900.
- 13. 12. (brainstorm): Úvodní obrazovka (hub) postavy, domu a mazlíčka na počítači – scéna byla úzký bílý sloupec (svg bez poměru stran); .hubsc svg aspect-ratio 300/400, hub přes celou šířku. VER 12131905.
- 13. 12. (brainstorm): Zoo nepotřebuje plodiny – nebere jídlo ze skladu (eco needA = 0), hlad jen do ranního krmení slovy (zooHungry = !bfDone("zoo")), zakázky zoo vypnuté (orderPool). Splňuje část Z-181 d. VER 12131910.
- 13. 12. (brainstorm): Seznámení – „✨ Klepni sem“ u hlavní budovy míří přímo na dům (svg home), nad střechu na středu u komína, nehýbe se kvůli mincím (dřív na ikonce vedle budovy). VER 12131915.
- 13. 12. (brainstorm): Nový level (hlavní budova i budovy) jen s vlastní látkou – bez 3 vět z dřívějších levelů (REVIEW), opakování zůstává v 🔁 a krmení. VER 12131920.
- 13. 12. (brainstorm): Postava holka (img/scenes/me-girl.webp) v růžových šatech jako na mapě místo trička a kraťasů (Higgsfield úprava, 2 kr.), póza beze změny – štítky těla sedí (screen_check 0). VER 12131925.

- 13. 12. (brainstorm, v12132115): zvuk klikání (sounds/ui-tap.mp3) ztlumen o 9 dB. Oprava: opakování bez parametrů (krok plánu „🔁 Opakování: 10 slov a vět“, tlačítko 🔁, Opakovat) ukazovalo jen právě splatná slova (např. 1 po „⏩ Pokračovat hned“) – srsReview() teď doplní na 10 položek (3 věty) z naučených.
- 13. 12. (brainstorm, v12132140): nový zvuk při klepnutí na mazlíčka – pes sounds/pet-dog.mp3 (Freesound 630648, jedno štěknutí 0,2 s), kočka sounds/pet-cat.mp3 (362652, mňouknutí 0,9 s), obojí CC0, vybráno měřením (čistota, jedna událost). Zvuky psa/kočky jinde (zoo, karty) beze změny.
- 13. 12. (brainstorm, v12132141): sounds/dog.mp3 a cat.mp3 nahrazeny stejnými zvuky jako u mazlíčka (630648, 362652, CC0) – štěknutí/mňouknutí všude ve hře.
- 13. 12. (brainstorm, v12132142): zvuky zvířat (SND.animal) hrají s hlasitostí AVOL 0.15 místo 0.45 (asi −10 dB) – jen tichý doplněk; klepnutí na mazlíčka zase přes SND.animal.
- 13. 12. (brainstorm, v12132143): dev ⏭ / › přeskočení lekce nebo levelu budovy zapíše slova levelu mezi naučená (SR.res jako při správné odpovědi, devLearnLv / devLearnTopic) – statistiky „umíš N slov (dnes +N)“, opakování a minihry odpovídají jako po skutečném průchodu. Věty se mezi slova nepočítají (stejně jako v normální hře).
- 14. 12. (brainstorm, v12132238): trh – chodci (babička, nosič) chodili pozpátku / mizeli uprostřed: zrcadlení (scale) bylo na stejném prvku jako translateX → přesunuto na vnitřní <b>. Chodí jen jeden najednou, jednou za 20–30 s, celou scénou jedním směrem; příště se ten samý vrací zrcadlově opačně.
- 14. 12. (brainstorm, v12132239): úvodní obrazovky Já / mazlíček / dům – odstraněn spodní čip „🎮 Hry“ (hry zůstávají jen přes zlaté tlačítko 🎮 nahoře).
- 14. 12. (brainstorm, v12132240): Já – šatník už není čip dole, ale zlaté tlačítko 👕 nahoře vedle 🎮. Nové hubTour(k, rows) v building.js: při prvním otevření úvodní obrazovky Já okno „👋 Co tu najdeš“ (postava, Učit se, Hry, Šatník, Nápověda), příznak C().htour[k] (pozor: C().tour používá onboarding).
- 15. 12. (brainstorm, v12132241): 💡 1. nápověda přeskočí člen (el, la, los, las, un, una…, the, a, an) a úvodní ¿¡ – ukáže „el pe…“ místo „el…“ (hintPre v js/ui.js).
- 15. 12. (brainstorm, v12132242): psaní vět po kartách – po správné odpovědi se další karta posune tak, aby její zadání (česká věta) bylo hned pod horní lištou (cardTo/hdBot v js/ui.js), ne políčko uprostřed; kbKeep s klávesnicí už nesmí odsunout zadání pod lištu a umí posouvat i uvnitř .learnfs.
- 15. 12. (brainstorm, v12132243): delší ranní opakování – mazlíček (slova a věty hlavní budovy) nejméně 8 položek (dřív 4), zoo krmení 8 (dřív 5), farma 4 krmení + 4 sklizeň (dřív 3 + 3). BF_N/BF_H v js/feed.js, petStep v js/day.js.
- 15. 12. (brainstorm, v12132244): z beta testu – návratové krmení po pauze zase funguje (mazlíček po pauze aspoň 12, větev podle missedDays(); Z-185 a). Okno „Co tu najdeš“ (Já) zkrácené na Učit se, Hry a Šatník (jen když existuje, s obrázkem místo emoji). Testy: screen_check už nečeká čipy na úvodní obrazovce a stav testů má htour; screen_check 0 chyb. Zbytek beta testu zapsán jako Z-185 (b–h) a Z-186.
- 15. 12. (brainstorm, v12132245): autobusová zastávka jako budova nebude – místo ní **nádraží** (id station, brána lv 9, vnitřní okruh; zamčená cedulka na mapě) – dopravní prostředky a cestování. PLAN.md a Z-188 upraveny.
- 15. 12. (brainstorm, v12132246): testovací účty One, Max, Bob – tlačítko „👤 Login“ vpravo nahoře na úvodní stránce (a „👤 Účet“ v ⚙️ Nastavení), okno s přezdívkou (heslo zatím prázdné). Přihlášený účet si pamatuje prohlížeč (localStorage fraze-acct), postup každého účtu se ukládá zvlášť pod klíčem frazovy-trener-v1@<nick>; host = původní klíč. Zatím jen v tomto prohlížeči – přenos mezi zařízeními čeká na server (Z-192).
- 15. 12. (brainstorm, v12151654): úkol truhly „🎮 Zahraj si minihru“ otevíral rovnou pexeso – teď výběr ze všech miniher u truhly (afterGames: pexeso, had, poslouchej a ukaž, chytej do košíku, poskládej slovo); úkol splní kterákoli hra.
- 15. 12. (brainstorm, v12151655): po „⏩ Pokračovat hned“ má mazlíček zase hlad (petHungry jen podle herního dne – dřív se v týž kalendářní den přeskočil). Ranní krmení zoo / farmy má vždy plný počet z tabulky Z-188 (bfFill: doplní zvířaty budovy a pak dalšími naučenými slovy, slabá první) – dřív jen tolik, kolik dala banka otázek (např. 5 místo 8). Test carry upraven.
- 15. 12. (brainstorm, v12151656): 💡 nápověda nahoře v levelu budovy je vždy k tomu, co se učí TEN level (lvTipHTML v js/scenes/topic.js): vlastní T.tip levelu, jinak 2 poznámky z jeho vět; shoda přídavných jmen (el perro → negro) ve španělštině jen u levelů s barvami / vlastnostmi (TIP_AGREE: mazlíček L2, trh L2 a L8, Já L3). Dřív se ukazovala u každého levelu se španělskou poznámkou (i u čísel). Nové tipy: Čísla 1–10 (množné -s, un/una), Čísla do 100 (-teen/-ty, twenty-one; dieci-/veinti-/treinta y…), zoo Čísla (množné -s/-es, mice). Test spalt přeskakuje tip.
- 16. 12. (brainstorm, v12151657): nápověda levelu se nezobrazuje v krocích Napiš (3) a Doplň (4) – šla by opsat; v kroku Věty (5) vlastní nápověda k větám T.tipS (living Čísla 1–10 a do 100: proč a jak se číslo ve větě mění – uno/un/una, cien/ciento, veintiún/veintiuna; v angličtině a hundred / one hundred). U levelů s čísly (num) v kroku Věty bez tabulky čísel.
- 16. 12. (brainstorm, v12151658): z beta testu 16. 12. – krok Věty ukazuje jen tipS bez hotových vět (dřív poznámky k větám prozrazovaly odpověď, nález 1); tipy k číslům přepsané bez celých vět, „desítky od 40 -enta“; kavárna L7 „Můžu dostat lžičku, prosím?“ (+ Could I / Can you bring me), „Chodím do parku“; nádraží „Jezdím vlakem do hor“, „¿Cómo vas a la escuela?“ uznáno; texty Pokračovat hned a úkolu truhly; screen_check očekává hlad po Pokračovat hned; spalt slova bring, could. Zbytek → Z-194 (P0: gramatika mizí z plánu dne, rozhovor se nevejde, časovače) a Z-195.
- 16. 12. (brainstorm, v12161330): **trh a obchod už samy nevydělávají** (ECO.BASE jen zoo; dřív trh 6/h a obchod 4/h pasivně – mince se objevovaly za nepřítomnosti). Peníze: učení (mince čekají u budovy, kde se level hrál – proto mince u hlavní budovy a trhu po lekcích), zakázky na trhu, vstupné v zoo. Aby poctivý den vydělal stejně (ceny sedí), zvednuto lx v ECON (1,06 / 1,35 / 1,58 / 2,05), MIX učení 80 : zakázky 20. Hodnocení ⭐ dál i pro trh a obchod (starBuilt). Lišta trhu „🪙 jen ze zakázek“. econ_sim, unit, feed testy upravené.
- 17. 12. (brainstorm, v12161331): kap. 3 L4 Krátké odpovědi – španělsky už se neuznává samotné „Sí.“ / „No.“ (vždy celá krátká odpověď: Sí, lo soy / No, no lo soy…). Angličtina: stažený tvar na konci věty („Yes, I'm.“, „Yes, it's.“) se neuznává – je gramaticky špatně (check.js); „No, I'm not.“ a „It's a dog.“ dál OK.
- 17. 12. (brainstorm, v12161332): minihra spuštěná z truhly (výběr her, GM.onEnd) se nepočítala do úkolu „Zahraj si minihru“ – gEnd s onEnd vracel dřív než dailyMark; opraveno. Had se počítá hned při konci hry (dřív až po tlačítku Konec, „Znovu“ ho přeskočilo).
- 17. 12. (brainstorm, v12170946): obývák – otázka „What color is the door?“ ukazuje kartičku hnědých dveří, ale čekala „green“ → teď brown / marrón (všechny tvary). Já – na úvodní obrazovce jen kartičky s obrázkem (malý emoji panáček vedle postavy pryč). Štítek levelu ve scéně (slab): „Level 5/8“ se už nesmrskne pod název. Zadání Z-198 (šatník = oblékání přetažením, nákupy zoo do horní lišty, bez 🍖).
- 17. 12. (brainstorm, v12170947): kontrola obrázek × odpověď – nový tests/quiz_sheet.py (v run_all): pro každou otázku kvízu a krok Doplň s kartičkou vykreslí obrázek + otázku + přijímané odpovědi do tests/out/quiz_sheet-*.png a quiz_sheet.md; beta tester je prohlíží. Opraveno podle listů: boty na kartičce oranžové (ne red), zoo „Kolik je tu včel?“ → „Je včela žlutá?“ (kartička má jednu včelu), farma „Kolik je tu slepic?“ → „Je slepice hnědá?“, zoo „Je had malý? – Ne“ → „Je had zelený?“.
- 17. 12. (brainstorm, v12170948): kontrola odpovědí uznává rovnocenná slova všude (js/check.js SYNW): máma = mum / mom / mother, táta = dad / father, babička = grandma / grandmother, děda = grandpa / grandfather, colour/color, grey/gray, favourite/favorite; es madre = mamá, padre = papá. Unit test. quiz_sheet.md má sekci „Barva a počet“ (červený pruh na listech) – beta tester je kontroluje zvlášť.
- 17. 12. (brainstorm, v12170949): es banán – uznává se el plátano i la banana všude (SYNW v js/check.js převádí i člen a rod: la/una/las/unas banana(s) → el/un/los/unos plátano(s)), unit test. Krok Uč se ukazuje u slov s rovnocennou variantou i druhé slovo („hnědá · i café“, „banán · i la banana“; jen jiné slovo, ne rod / množné číslo).
- 18. 12. (brainstorm, v12172013): minihra Poskládej slovo na telefonu – obrázek a české slovo pod sebou (dřív vedle sebe), čáry písmen vždy v jedné řadě (dlouhé slovo čáry zúží, nezalomí se: manzana 7, zanahoria 9 = 1 řada na pixel5 i 360 px), v tmavém režimu čáry zlaté (dřív tmavě hnědé na tmavém, skoro neviditelné).
- 18. 12. (brainstorm, v12172014): Poskládej slovo – pořadí shora 4/6 → obrázek → české slovo (telefon i počítač), bez posouvání.
- 18. 12. (brainstorm, v12172015): Spoj (bonusová slova, drillMatch) – obrázky kartiček se vykreslovaly v plné velikosti přes celou obrazovku (img.cimg v .cpic.sm neměl rozměr) → .cpic.sm obsah 100 % rámečku, v řádku Spoj 44 px.
- 18. 12. (brainstorm, v12181051): Uč se – lišta kroku ukazuje část (Uč se · Kartičky / Poznej / Poskládej), aby počítadlo slov 1/6 nemátlo s krokem 1/6; rozdělaná část se ukládá (qs[key].sub), po znovunačtení stránky (telefon uspí záložku) se pokračuje od ní, ne znovu od kartiček (ověřeno reloadem v Playwright). Čáry písmen v tmavém režimu zlaté i v Poskládej / Rozhovoru.
- 21. 12. (brainstorm, v12181052): ranní krmení – (1) společná paměť rána C().mu (mUsed/mHas/mMark ve feedpool.js): slovo ani věta, které už ráno byly u mazlíčka, v zoo nebo na farmě, se znovu nevyberou (fpPick, bfFill, srsReview; opakují se jen když není z čeho brát); (2) zoo i farma mají i věty, které hráč umí (bfSents: hotové levely budovy, pak hlavní budova; asi třetina, nejvýš 3, rozházené mezi slovy, bez obrázku, titulek „· věta“). Ověřeno simJump 26 (es) a 40 (en): 21 položek, 21 různých, 8 vět.
- 21. 12. (brainstorm, v12181053): ranní úkoly a opakování – slovo učené ve skupině (ZT n > 1: las cebollas / cibule) se mimo level ptá v základním tvaru (obrázek jednoho kusu, „cibule“ → la cebolla): fpIndex bere t.one, sklizeň (bfCrops, cropQ, fpIndex plodin) cs1 + jednotné první, wordRun převádí přes sgItem (grpIndex). V opakování bez obrázku, kde je české slovo v obou číslech stejné (cibule, mrkev…), askWord uzná oba tvary (sgAlso). Kontrola všech 484 položek bank + plodin + fgWords (simJump 44, es i en): žádná množná odpověď k jednotnému zadání (zbývá jen kukuřice / maíz / corn – stejný tvar).
