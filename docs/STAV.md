# Stav aplikace

Web: https://ltn3k.github.io/fraze/ · Repozitář: Ltn3k/fraze · Výchozí stav sepsán 29. 11. 2026 (commit 61ddd63).

## Co appka obsahuje
- **Frázový trenér** – 300 frází, kategorie A–E × 20 levelů po 3 větách; čeština → angličtina / španělština (japonština odložena). Kontrola odpovědí, nápověda podržením, 2× správně = postup.
- **Slovník** – 300 slovíček (`words.js`).
- **Hra „Moje město“** (`city.js`, `curriculum.js`) – ilustrovaná mapa, postava, mazlíček, mince.
  - **Hlavní budova = gramatika A1**: 10 kapitol × 4 levely, „Jak se to tvoří“, skládání vět, test na konci kapitoly.
    1 Já a ty · 2 Kdo, co, kde · 3 My a oni · 4 Rodina a mít · 5 Kde to je · 6 Popis · 7 Chci a mám rád · 8 Můj den · 9 Ve městě · 10 Umím a můžu
  - **Budovy se slovíčky**: dům (místnosti po levelech), zoo (po kapitole 1, čísla), obchod (po kapitole 2, barvy, nákup nábytku cestou s mazlíčkem), mazlíček jako odměna za kapitolu 4.
  - Učení nové látky: ukázat → spojit přetažením → napsat 2×.
  - Tlačítka anglicky s malým českým překladem, od kapitoly 6 jen anglicky.
  - Průvodce hrou (📖), reset hry od nuly, dev režim (šipky mezi levely, přeskočení kroku).
- **Automatické testy** `tests/` – kontrola osnovy (slova, která hráč ještě nezná) + průchod celou hrou v prohlížeči se screenshoty.

## Známé otevřené věci
- Kontrola osnovy hlásí 18 vět se slovy, která hráč v daném místě ještě neprobral (většinou záměrné pevné fráze, např. „I want to buy…“ v obchodě).
- V kapitolách 8–10 se neotevírá žádný level budovy (slovíčka času, měst a volného času se v budovách neprocvičují). Návrh: nové budovy Café, Bus stop / Station, Doctor s levely pro kap. 8–10.

## Historie změn (doplňuje vývoj, nejnovější nahoře)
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
