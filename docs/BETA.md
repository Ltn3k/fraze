Beta test 15. 12. 2026 10:42, verze 12132243, commit b97b41e

Průchod (en a es na Pixel 5, en na 360×740) prošel všech 11 kapitol a 11 testů bez automaticky zjištěných problémů, osnova má 0 nálezů, ale run_all je červený (emoji_check a 7 kontrol ve screen_check). Z 28 úkolů HOTOVO je 20 OK a 8 vracím, k tomu 15 nových nálezů.

## Ověření úkolů
- Z-141 – OK
- Z-142 – OK (nový překryv v liště mapy je v nálezu 1)
- Z-161 – OK
- Z-162 – OK
- Z-163 – OK
- Z-164 – OK
- Z-165 – OK (koupený obojek ale rozbíjí kvíz, nález 2)
- Z-166 – OK
- Z-167 – OK
- Z-168 – OK
- Z-169 – OK
- Z-170 – VRÁTIT: záložka „Furniture“ je na telefonu vlevo useknutá („niture“). Plán po A1 se skládá z krmení a dvou lekcí 📚, Opakování ani Hra u truhly v něm nejsou. Bubliny mincí se drží daleko od svých budov a překrývají se (181 × 80, 684 × 48).
- Z-171 – VRÁTIT: průvodce 📖 pořád píše „Sedmý den v řadě je velká truhla; jeden vynechaný den v týdnu sérii nepřeruší“ (js/onboarding.js).
- Z-172 – VRÁTIT: po 15. 12. se po 1–2 vynechaných dnech nespustí návratové krmení (slova z místa přerušení, pak věty). Zoo si bere 8 položek, na mazlíčka zbude 8–10 a petFeed() větví až nad 10. Řídit větev podle missedDays(), ne podle počtu.
- Z-173 – OK
- Z-174 – VRÁTIT: 63 hotových kartiček z img/cards (bike, sun, cheese, goat…) stále chybí v CARDS v content/images.js. Hra proto nabízí jen 10 z 25 balíčků a zásobník dojde 17. den. Chybí i tractor a wheat pro farmu L4 a slova pro rotaci krmení Z-177.
- Z-175 – OK
- Z-176 – VRÁTIT: holka má od 13. 12. šaty, ale L2 jí štítkem „T-shirt / tričko“ ukazuje na šaty. L2 se navíc otevírá po kap. 3 L1 a ptá se „Is it a T-shirt?“, i když „Is it…?“ učí až kap. 3 L2. Kdo má kočku, nezná v tu chvíli red a brown (učí je až trh L2). V L3 zůstávají ✂️, ⬆️ a 📏.
- Z-177 – OK (rotace je ale chudá, dokud chybí kartičky, viz Z-174)
- Z-178 – OK
- Z-179 – VRÁTIT: po klepnutí na „Učit se“ jsou štítky v Já L2–L4 useknuté o okraj scény („users“, „cket“, „ong“, „hort“), na telefonu i na počítači. Po novém vykreslení sedí, umístění se tedy nejspíš počítá, dokud je learnFS skryté. Přepočítat štítky po otevření; stejně je useknuté „door“ v obýváku. screen_check to nevidí, protože level otevírá rovnou.
- Z-180 – OK
- Z-181 – VRÁTIT: časy pěstování sedí, ale ranní okno píše „Na farmě dozrálo pole“ i u pole, které ještě roste (dýně zasetá večer, zbývá 6 h). morningWin používá staré pravidlo „přes noc“; použít fieldInfo().st === "ready".
- Z-182 – VRÁTIT: na počítači (1280×800) nejde koupit žádné vylepšení farmy, zoo ani trhu. Cenovky leží pod hlavičkou a pod „Nakrmit“, klepnutí je netrefí v žádném z 9 měřených bodů. Dát je pod hlavičku.
- Z-183 – OK
- Z-184 – OK

Novinky od posledního testu (seznam ze spuštění):
- Konec dne (Z-184) – OK. Mapa je zamčená, okno se vejde bez posouvání, jdou 4 balíčky po 5 slovech a 2× Pokračovat hned, potřetí „Zase zítra“.
- Opakování vždy 10 položek – OK od 21 naučených slov, míň slov jsem v běžném postupu neměřil.
- Ranní krmení mazlíček / zoo 8, farma 4 + 4 – OK v běžný den, po pauze rozbilo návratové krmení (Z-172).
- Nápověda přeskočí člen – OK („el perro“ → „el pe…“, „¿Dónde está?“ → „¿Dó…“).
- Psaní vět, zadání další karty – OK. Další česká věta skončí 8 px pod horní lištou a políčko zůstane aktivní (Pixel 5 bez skutečné klávesnice). Vzhled hotových karet je v nálezu 15.
- Trh, chodci – OK na telefonu: za 95 s prošli tři, vždy jeden, jen dopředu, s pauzou 22–29 s. Na monitoru nechodí nikdo, v kódu je to tak záměrně.
- Já, 👕 nahoře a okno „Co tu najdeš“ – okno funguje, výhrady jsou v nálezech 11 a 12. Ikonu 👕 jsem zkontroloval jen v kódu.
- Tišší klik a zvuky zvířat – neověřeno, zvuk tady nejde poslechnout.
- Dev přeskočení zapisuje slova – OK (po přeskočení levelu Věci přibylo všech 6 slov).

## Nové nálezy
1. Mapa na telefonu, horní lišta – mince, sklad a obyvatelé překryjí 🔊 a na 360 px i ⚙️, takže střed 🔊 trefí mince. Štítky zúžit, nebo tlačítka vlevo sloučit do jednoho.
2. Mazlíček L5, kvíz – s koupeným modrým obojkem je ve scéně modrý, ale na „What color is the collar?“ projde jen Red (u kočky Pink). Odpověď brát podle C().pet.col.
3. Zoo na telefonu – zlaté „🍖 Nakrmit“ zakrývá kartu levelu („Level 3/8 Numbe…“) a čipy v hlavičce zoo, farmy a trhu jsou useknuté pod 🎮. Nakrmit dát nad kartu levelu a čipy zalomit.
4. Zoo bez zvířat na počítači (snímek 903) – nápověda „Kup první zvíře“ leží pod hlavičkou a je nečitelná, scéna je dole uříznutá. Nápovědu posunout pod hlavičku.
5. Velké cíle farmy – podle econ_sim dá farma 78 kusů denně a město sní 36. Traktor (1000 🪙) při sklizni 2× i 4× denně nepřidá nic a kombajn se stodolou jen zvětší přebytek. Dát přebytku využití (výkup, větší zakázky), nebo změnit účinek.
6. Farma po L1 – nabízí „Nakrmit 8 slov“, i když nemá žádné zvíře ani oseté pole. Krok pojmenovat „Zopakovat slova farmy“, nebo farmu do krmení zatím nebrat.
7. Farma L5 a zoo L8 – náhradní obrázky matou: cage = past na myši, bench = poleno, path = koleje, nuts = burák, plant = celá zahrada, dojit = láhev mléka, sbírat = vejce. Dodat kartičky přednostně těmto slovům, do té doby ukázat jen slovo.
8. Trh L8 – cheap 📉, ripe 🌞 a fresh 🌿 začátečník z obrázku neuhodne. V krocích s obrázkem ukazovat české slovo, nebo dvojice (levný × drahý).
9. Průvodce 📖 – tvrdí, že hodnocení klesá za každý den bez péče o 1 ⭐ a že zvířata v zoo jedí ze skladu. Obojí už neplatí (Z-135, Z-181), text přepsat a zkrátit.
10. Cvičení „1/5 Uč se“ u postavy a v obýváku – „Další“ je na Pixel 5 i na 1280×800 pod okrajem, začátečník neví, jak dál. Tlačítko připnout dolů.
11. Hlavička Já, mazlíčka a obchodu – než jsou hry odemčené, má 🎮 nápis „Hry“ natěsnaný pod ikonou a useknutý. Rozšířit tlačítko, nebo nechat jen ikonu.
12. Okno „Co tu najdeš“ (Já) – vyskočí hned při prvním otevření s pěti odstavci, slibuje „co děláš“ (žádný takový level není) a šatník, který se objeví až po L2. Zkrátit na Učit se a Hry.
13. Testy – emoji_check padá na 👕 v okně „Co tu najdeš“. Ve screen_check jsou 3 chyby zastaralé (Já už nemá čipy) a 2 způsobí totéž okno, které překryje mapu; zamčená budova ve hře funguje. Zbylé 2 jsou skutečné (Z-172).
14. Drobné texty – ranní okno píše „Trh je postavená“ (má být „postavený“) a okno před testem kap. 11 mluví o „další kapitole“, která není. Doplnit rod budovy a pro poslední kapitolu vlastní větu.
15. Dům L1, psaní vět (krok 5/5) – hotová karta ukazuje českou větu dvakrát: zelený pruh zůstane a malý český řádek pod ním je napůl zakrytý. V hlavní budově se pruh správně schová, udělat to stejně i v budovách.
