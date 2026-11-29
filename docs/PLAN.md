# Plán hry „Moje město“ (brainstorm)

Živý dokument brainstormu. Schválené věci se převádějí na úkoly v `ZADANI.md`. Stav k 29. 11. 2026.

## Rozhodnuto
- Hradba zmizí. Na začátku je vidět jen hlavní budova a parcely se odkrývají po kapitolách. 1–2 parcely jsou mimo okruh vesnice.
- Růst města po etapách: **Vesnice (A1)** → **Doprava** (místo hradby silnice, chodníky, koleje, zastávky, jízdenky) → **Městečko (A2)** s větší mapou a vnějším okruhem parcel → **Město (B1)** → případně dál.
- Cíl: dostat hráče tak vysoko, jak to hra s komunikací umí. Reálně jistá **B1**, B2 jako rozšíření.
- Budovy a pořadí jejich otevírání volit podle užitečnosti v běžném životě a podle pořadí témat v učebnicích. Počet budov je omezený, každá musí dávat smysl.
- Vedle psaní i **poslech** a **mluvení**. Každý úkol má ikonu (✍️ / 🎧 / 🎤). Když hráč nemůže mluvit nebo poslouchat (např. v MHD), nesmí za to být penalizován.
- Nová mapa: širší (ne čtverec, poměr blízký monitoru), stejný styl. Na telefonu se posouvá do stran, budovy musí jít pohodlně trefit prstem. U zamčených budov musí být srozumitelně napsané, kdy se otevřou.
- Vygenerována mapa vesnice `img/map-vesnice.webp` (2688×1520, 16:9): bez hradby, 6 parcel kolem hlavní budovy, 2 parcely venku, okružní cesta.

## Návrh obsazení budov (k potvrzení)
| Etapa | Budova | Témata | Otevírá se |
|---|---|---|---|
| Vesnice | Dům | rodina, místnosti, nábytek | kap. 1–4 |
| Vesnice | Zoo | zvířata, čísla | po kap. 1 |
| Vesnice | Shop | oblečení, barvy, nakupování | po kap. 2 |
| Vesnice | Market | jídlo, ovoce, zelenina, ceny | kap. 7 (chci) |
| Vesnice | Café | jídlo a pití, objednávání | kap. 7–8 |
| Vesnice | Park / hřiště | volný čas, sport, počasí | kap. 10 (umím) |
| Venku | Lékař | tělo, zdraví (must/should) | konec A1 / začátek A2 |
| Venku | Zastávka | doprava, jízdenky, čas | přechod A1→A2 |
| Městečko (A2) | nádraží, škola, pošta/banka, restaurace, kino/knihovna, hasiči/policie | | A2 |
| Město (B1) | přístav (řeka), letiště, hotel, nemocnice, radnice, kanceláře, muzeum, noviny/TV | | B1 |

Odhad rozsahu: A1 10 kapitol (hotovo), A2 asi 12, B1 asi 14, tedy celkem kolem 36 kapitol a 22–25 budov.

## Otevřené: proč se vracet (návrhy, čeká na výběr)
1. **Spokojenost obyvatel**: každá budova má hvězdičky spokojenosti, které denně klesají. Zvedají se opakováním slov z té budovy. Nízká spokojenost znamená méně zákazníků a mincí. Při nule se budova zavře, otevře ji jedna opakovací lekce.
2. **Zboží se kazí**: Market a Café ráno dostanou čerstvé zboží. Prodáš ho tím, že obsloužíš zákazníky (krátké rozhovory). Co neprodáš do večera, zkazí se a přijdeš o mince, které jsi za něj zaplatil.
3. **Zakázky s termínem**: obyvatelé zadávají objednávky na 24–48 hodin. Splněná zakázka dá mince a reputaci, propadlá jen reputaci sebere.
4. **Doprava (od etapy 2)**: autobusy a vlaky jezdí, když jim nastavíš jízdní řád (čas, směry). Bez tebe je na silnici zácpa, obyvatelé se nedostanou do obchodů a příjem klesá.
5. **Události a turisté**: náhodný návštěvník s otázkou (poslech). Když ho nikdo neobslouží, zanechá špatné hodnocení. Bouřka poškodí střechu a oprava je krátký úkol se slovy dané budovy.
6. **Zahrada**: zasadíš, za 24 hodin sklidíš. Když nesklidíš do 48 hodin, úroda uschne.
7. **Série dní** s jednou omluvenkou týdně a **sklad se stropem** (příjem běží i bez tebe, ale jen do naplnění).

## Otevřené: poslech a mluvení
- 🎧 Poslech: hlas prohlížeče (speechSynthesis, zdarma, en/es) nebo předgenerované nahrávky. Hráč slyší větu a napíše ji, vybere odpověď nebo odpoví.
- 🎤 Mluvení: rozpoznávání řeči v Chrome (i na Androidu). Odpovídá se prodavači, číšníkovi nebo turistovi a porovnává se tolerantně.
- Přepínač „🔇 Teď nemůžu mluvit ani poslouchat“: mluvené a poslechové úkoly se nahradí psanými, bez penalizace. Odložené mluvené úkoly počkají jako bonus na později.
