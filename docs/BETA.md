Beta test 13. 12. 2026 14:31, verze 12131410, commit d89143a (kód hry; zaměřeno na změny od 12. 12.)

Průchod (en a es na Pixel 5, en na 360×740) prošel všech 11 kapitol a 11 testů bez problémů. run_all je ale červený kvůli 2 regresím z dnešních commitů: emoji v Hadovi a překrývající se štítky postavy. Z úkolů k ověření je 10 OK a 5 vracím (Z-170, Z-171 a Z-176 z dopoledního testu platí dál, nově Z-174). Ze 7 dnešních změn brainstormu je 5 OK, 1 s výhradou a 1 vracím (kartičky zásobníku). Mám 12 nových nálezů.

## Ověření úkolů
- Z-141 – OK. Všechny tři průchody mají 11 kapitol, 11 testů a 12 dní.
- Z-142 – OK.
- Z-161 – OK.
- Z-162 – OK. speak_check prošel.
- Z-163 – OK.
- Z-164 – OK.
- Z-168 – OK.
- Z-169 – OK. ✂️ u „krátký“ je zpátky v Já L3, viz Z-176.
- Z-170 – VRÁTIT: Platí dopolední nález, kód se od té doby nezměnil. Vybraná záložka obchodu „Furniture“ je useknutá vlevo (−18 px), ranní plán po A1 nemá Opakování ani Hru u truhly (snímek 144: krmení, zoo, 2× 📚) a bubliny mincí se navzájem překrývají.
- Z-171 – VRÁTIT: Knížka 📖 pořád píše „Sedmý den v řadě je velká truhla; jeden vynechaný den v týdnu sérii nepřeruší“, „0/3 = tři úkoly dne“ a „Pexeso najdeš v úkolech dne“.
- Z-172 – OK. Po pauze je krmení 18 položek s „velký hlad“, rozdělaný plán se přenese a carry.test je zelený. Návratový den se nedoplňuje (gdRefill: g.carry).
- Z-173 – OK.
- Z-174 – VRÁTIT: 70 nových kartiček zásobníku je od 12. 12. v img/cards, ale chybí v seznamu `CARDS` v content/images.js. V prohlížeči vrací `cardSrc('bike')` null a `BONUSW.filter(stashOk)` dá jen 10 z 24 balíčků. Hra tak nových 14 balíčků nikdy nenabídne a zásobník dál dojde 17. den (pace_sim: „10 lekcí, došel den 17“). Slova do CARDS doplnit, nebo CARDS skládat ze souborů. Dál platí: nových slov za den je min 5 / max 24 (cíl 8–12) a pace_sim to nehlídá. Zásobník opakuje slova z levelů: socks a skirt (Já L2), ball (mazlíček) a purse = kopie wallet, přitom wallet = peněženka je na trhu.
- Z-175 – OK.
- Z-176 – VRÁTIT: Platí dopolední body: bod finger je pod štítkem belly a shoes pod socks, ✂️ / ⬆️ / 📏 v L3, španělské „¿Tienes el pelo corto?“ v kap. 4 a tip „Je tvoje vlasy“. Nově je L1 Moje tělo na Pixel 5 rozbitá zmenšenou scénou (nález 1).

Dnešní změny brainstormu (vlastní playwright skript, Pixel 5 a 360×740, plán kap. 3):
- Průvodce jen jiskrami – OK. Bublin .gbub je 0 a jiskry jsou jen u aktuálního kroku (pes). Krok opakování rozjiskří 🔁 a krok lekce ze zásobníku nebo hry rozjiskří truhlu. Klepnutí na truhlu spustí lekci „Kolem nás“ (u hry minihry). Výhrada je v nálezu 8.
- Pojistka „Nejdřív opakování“ – OK. Klepnutí na dům během krmení ukáže okno „🐶 Nejdřív opakování… Začít“. Text „zvířata mají hlad“ zní divně, když hladový je jen mazlíček (nález 10).
- Level budovy otevřený během dne – OK, přidá se do plánu (Já). Výhrada je v nálezu 6.
- Dotykové plochy zoo × hlavní budova – OK. Z 20 bodů v obdélníku zoo dá 19 zoo a 1 postavu (levý dolní roh), hlavní budovu žádný.
- Živý trh – OK. Scéna na výšku vyplní obrazovku bez posouvání, babička se psem chodí po cestě, sousedky si povídají u kašny a nehotový level se otevře rovnou do cvičení. Na monitoru jsou jen sousedky (snímek 905). Hlavička je v nálezu 3.
- Animace zvířat – OK. Animaci má všech 25 zvířat zoo i kráva, ovce a slepice na farmě, bez animace je jen prase (nález 12).
- Nové kartičky zásobníku – VRÁTIT (viz Z-174). Obrázky jsou pěkné a jednoznačné. Výjimky: roof/střecha ukazuje celý dům a purse je stejný obrázek jako wallet.

## Nové nálezy
1. Cvičení na telefonu (commit 99d3617 „obrázek se přizpůsobí“) – zmenšená scéna má štítky stejně velké, takže se překrývají. Já L1 (snímek 014) má hair × eye a head × nose přes celý obličej, oči, nos ani pusa nejsou vidět a screen_check hlásí ❌ 2. V obýváku (snímek 013) splývá anglické a české slovo („windowokno“, „floorpodlah…“ useknuté). Scénu nezmenšovat pod šířku, při které štítky ještě drží (labelfit), nebo zmenšit i štítky a v kroku 1/5 Uč se nechat plnou velikost.
2. run_all je červený: emoji_check hlásí v minihře Had (všechny budovy) 🍎 = apple a 🐍 = snake jako emoji místo obrázku. Použít kartičky apple.webp / snake, nebo Hada v emoji_check výslovně povolit.
3. Zoo, trh a farma, telefon – zlaté „🍖 Nakrmit“ vpravo dole leží přes výběh (zoo: voliéra, snímek 028) nebo přes pole (farma, 056) i přes kartu levelu. Čip mincí v hlavičce zoo, trhu a farmy je useknutý pod 🎮. Nakrmit dát do lišty nad scénu nebo vedle karty levelu a čipy zalomit.
4. Farma po L1 (snímek 056) – „🍖 Nakrmit 6 slov“ se nabízí, i když farma nemá žádná zvířata (ohrady zamčené „2. level farmy“) a žádné pole není oseté. „Zvířata jsou nakrmená“ pak nedává smysl. Dokud nejsou zvířata, krok jmenovat „🌾 Zopakovat pole“, nebo farmu do krmení nebrat.
5. Mapa – bubliny mincí se po coinsFit odsunou daleko od své budovy a překrývají se („12“ visí nad stromem mezi trhem a parcelou, „556“ přes „30“). Začátečník neví, čí jsou. Nechat je u vlastní budovy bez překryvu, nebo je sloučit.
6. Ranní okno vs. plán – ranní okno (kap. 3, den s testem) ukáže 4 kroky, ale po „Jdeme na to“ má plán na mapě 5 (gdRefill hned doplní Já L2). Je to den testu, kdy má být 1 slot nového učiva. Volat gdRefill před vykreslením ranního okna. Když level budovy musí být hotový před testem, ať je v okně vidět.
7. Peněženka 0 🪙 a na mapě stovky – odměny za učení čekají v bublinách a hláška „Ještě N 🪙 – zítra, nebo hned za lekci navíc“ o nich mlčí. Přidat „Na mapě na tebe čeká X 🪙“.
8. Truhla během kroku zásobníku nebo hry – klepnutí na truhlu rovnou spustí lekci nebo minihru a okno „Úkoly dne 0/3“ s truhlou se nedá otevřít, dokud krok neskončí. Do okna truhly přidat velké tlačítko kroku místo přímého spuštění.
9. Lekce ze zásobníku – v plánu se jmenuje „📚 Nová slova: Kolem nás“, ale v lekci je nadpis „⭐ Kolem nás · Bonusová slova navíc“. Sjednotit na „Nová slova“, ať hráč nemá pocit, že je to něco navíc, co může přeskočit.
10. Okno „Nejdřív opakování“ – text „Den začíná opakováním – zvířata mají hlad“ se ukáže i tehdy, když hladový je jen mazlíček. Psát podle kroku: „Rex má hlad“ / „Zvířata v zoo mají hlad“.
11. Já L1 v kap. 1 (snímek 014) – po dokončení se toast „👏 Výborně! Teď: 🏛️ Gramatika…“ ukáže přes pokyn „Klepni na štítek…“ dalšího kroku a zakryje ho. Toast dát nahoru nebo ho při otevřeném cvičení nezobrazovat.
12. Animace na farmě – prase (pig, farma L1 a věty „My brother has a pig.“) jako jediné zvíře budov nemá animaci img/anim/pig.webp. Doplnit při dalším generování.
