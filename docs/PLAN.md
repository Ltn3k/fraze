# Plán hry „Moje město“ (brainstorm)

Živý dokument brainstormu. Schválené věci se převádějí na úkoly v `ZADANI.md`. Stav k 29. 11. 2026.

## Rozhodnuto
- **Posloupnost je závazná (1. 12.):** nic se neukáže dřív, než se to probere. Slova holá bez členu do kap. 1 L2, věty až od lekce s „be“. Platí pro všechny texty, kroky, bubliny i seznámení.
- **Začátek hry krok za krokem:** nejdřív jen hlavní budova, pak postava, kapitola 1 hotová až po obou, odměna = mazlíček (pes nebo kočka) před zoo.
- **Nejdřív slova, pak věty (1. 12.):** startovní balíček ~30 slov před kapitolou 1 jen pro povědomí (bez psaní a bez zkoušení), každá kapitola začíná levelem „Slova kapitoly“, věty jen ze známých slov. Každé nové slovo hráč potká aspoň 8× v různých podobách, než se ověřuje.
- **Vzhled aplikace (30. 11.):** tmavá zelená #1F4D3A + zlatá #C9A227/#F2D675 + krémová #FFF8EC, oranžová jen pro upozornění, font Baloo 2 / Nunito. Výrazné, čitelné, žádný šedý text na bílém. Budovy začínají na 2 ⭐, hvězdy se získávají prací.
- **Hráč je dítě nebo dospívající (8–16 let), případně dospělý:** vše co nejjednodušší, žádné složité herní mechaniky (zrušeno: střídání plodin, úrovně budov, výzdoba). Pole se po sklizni automaticky znovu oseje.
- **Jednotný vizuál:** všechny obrázky (lidé, mazlíčci, zvířata, hmyz, plodiny, nábytek, oblečení, části těla, ikony) ve stejném ručně malovaném stylu jako mapa, farma a zoo, v `img/cards/` na krémovém pozadí.
- **Princip (30. 11.): učení má přednost.** Na obrazovce jen to, co jde právě dělat. Hotové věci se zmenší na malou ikonu, žádné úrovně budov ani výzdoba. Všechna čísla jsou celá.
- Trakař je dostupný hned s farmou. Do kapitol se vstupuje přes hlavní budovu. Mince a obyvatelé jsou přímo na mapě.
- Hradba zmizí. Na začátku je vidět jen hlavní budova a parcely se odkrývají po kapitolách. 1–2 parcely jsou mimo okruh vesnice.
- Růst města po etapách: **Vesnice (A1)** → **Doprava** (místo hradby silnice, chodníky, koleje, zastávky, jízdenky) → **Městečko (A2)** s větší mapou a vnějším okruhem parcel → **Město (B1)** → případně dál.
- Cíl: dostat hráče tak vysoko, jak to hra s komunikací umí. Reálně jistá **B1**, B2 jako rozšíření.
- Budovy a pořadí jejich otevírání volit podle užitečnosti v běžném životě a podle pořadí témat v učebnicích. Počet budov je omezený, každá musí dávat smysl.
- Vedle psaní i **poslech** a **mluvení**. Každý úkol má ikonu (✍️ / 🎧 / 🎤). Když hráč nemůže mluvit nebo poslouchat (např. v MHD), nesmí za to být penalizován.
- Nová mapa: širší (ne čtverec, poměr blízký monitoru), stejný styl. Na telefonu se posouvá do stran, budovy musí jít pohodlně trefit prstem. U zamčených budov musí být srozumitelně napsané, kdy se otevřou.
- Vygenerována mapa vesnice `img/map-vesnice.webp` (2688×1520, 16:9): bez hradby, 6 parcel kolem hlavní budovy, 2 parcely venku, okružní cesta.
- Vygenerována mapa městečka `img/map-mesto.webp` (2688×1520, 16:9): stejný střed, **vnější okruh s prašnou cestou a 12 parcelami** ve stejných rozestupech jako vnitřní, molo pro přístav u řeky vpravo nahoře. Vnější parcely se odkrývají postupně a doprava se vylepšuje (viz Ekonomika).
- Ekonomika je postavená na **hodnocení budov** a na **zásobovacím řetězci farma → doprava → obchody**. Úpadek je mírný a nikdy nic nezničí.
- Zakázky v budovách ano. Přístav u řeky ano.
- **Pořadí ve vesnici (30. 11.):** Zoo (po kap. 1) → Market (kap. 2, jídlo, barvy na ovoci, ceny) → Farma (kap. 3, zásobuje Market) → Shop (kap. 5, oblečení a nábytek) → Café (kap. 7).

## Návrh obsazení budov (k potvrzení)
| Etapa | Budova | Témata | Otevírá se |
|---|---|---|---|
| Vesnice | Dům | rodina, místnosti, nábytek | kap. 1–4 |
| Vesnice | Zoo | zvířata, čísla | po kap. 1 |
| Vesnice | Market | jídlo, ovoce, zelenina, barvy, ceny | po kap. 2 |
| Vesnice | Farma | plodiny, zvířata na farmě | po kap. 3 |
| Vesnice | Shop | oblečení, nábytek, nakupování | po kap. 5 |
| Vesnice | Café | jídlo a pití, objednávání | kap. 7–8 |
| Vesnice | Park / hřiště | volný čas, sport, počasí | kap. 10 (umím) |
| Venku | Lékař | tělo, zdraví (must/should) | konec A1 / začátek A2 |
| Venku | Zastávka | doprava, jízdenky, čas | přechod A1→A2 |
| Městečko (A2) | nádraží, škola, pošta/banka, restaurace, kino/knihovna, hasiči/policie | | A2 |
| Město (B1) | přístav (řeka), letiště, hotel, nemocnice, radnice, kanceláře, muzeum, noviny/TV | | B1 |

Minulý čas slovesa být (I was, you were…) byl z kap. 10 L4 odstraněn (Z-64), patří na začátek A2.

Odhad rozsahu: A1 10 kapitol (hotovo), A2 asi 12, B1 asi 14, tedy celkem kolem 36 kapitol a 22–25 budov.

## Ekonomika (schváleno 30. 11.)

### Model a startovní čísla (vývoj je může doladit, poměry ať zůstanou)
- **Populace:** každá budova má zaměstnance. Vesnice 2–3 na budovu, městečko 4–6, B1 8 a víc. Dům přidá obyvatele. Populace P = součet všech.
- **Spotřeba jídla:** 1 jednotka na obyvatele a den. Denní potřeba je tedy P.
- **Farma:** úroveň 1 dá 12 jednotek za sklizeň. Sklízet jde každé 4 hodiny a pole pojme nejvýš 2 nesklizené sklizně. Pak farma stojí. Každý výsev stojí semínka (5 mincí). Rozšíření farmy (pole, zvířata, úrovně) zvyšuje výnos.
- **Kapacita dopravy** (jednotek za den): ruce 10 → trakař 25 → povoz 60 → autobus/vlak 200 → loď 500. Doručí se nejvýš tolik, kolik doprava uveze.
- **Pokrytí jídlem:** c = min(1, doručeno / potřeba). Násobitel příjmu celého města = 0,5 + 0,5·c. Hlad tedy sníží příjem nejvýš na polovinu, nikdy na nulu.
- **Příjem budovy za hodinu:** základ × (⭐/3) × násobitel jídla. Základy: Market 6, Café 5, Shop 4, Zoo 3. Dům a Farma nevydělávají, dávají obyvatele a jídlo.
- **Pravidelné výdaje:** semínka + údržba budov (10 % denního základu budovy). Když dojdou mince, výdaje se pozastaví. Žádné dluhy.
- **Růst cen:** každá další budova stojí 1,5× víc než předchozí. Vylepšení na úroveň 2 stojí 2× cenu budovy, na úroveň 3 4×. Budovy ve vnějším okruhu mají víc zaměstnanců, takže s nimi roste spotřeba jídla. Proto je potřeba investovat do farmy a dopravy dřív, než se město rozšíří.
- **Ukazatel produkce:** v liště je vidět „🪙 +X/h“. Klepnutím se otevře seznam budov s příjmem/h, ⭐, údržbou a zaměstnanci. Dole je řádek Jídlo (vyrobeno / doručeno / potřeba) a Doprava (kapacita), aby bylo jasné, co brzdí.

### Princip

**Koloběh:** Farma vyrábí suroviny (ovoce, zelenina, mléko, vejce…) a hráč je musí pravidelně **sklízet**. Sklizeň je krátký úkol: pojmenovat, co sklízí. Doprava suroviny rozváží do Marketu a Café. Obchody prodávají a obsluhují zakázky. Každá budova vydělává **mince za hodinu = základ × hodnocení ⭐ × doprava**.

**Hodnocení budovy (1–5 ⭐)** roste, když:
- má zásoby (zákazníci najdou, co hledají),
- plní zakázky,
- hráč opakuje slova té budovy.

**Žádný úpadek za nepřítomnost (změněno 4. 12., Z-135):**
- Hodnocení ⭐ za nepřítomnost neklesá. Klesnout nemůže vůbec, jen růst se zastaví.
- Jediný „následek“ pauzy: sklad mincí se plní nejvýš 24 hodin a dál neroste.
- Nesklizená úroda počká, nezkazí se. Zakázky za nepřítomnosti nepropadají, čekají.
- **Návrat:** po výpadku přivítání („Vítej zpět!“) a mazlíček se raduje. Žádná vina.

**Zakázky:** každá budova má 1–3 zakázky s termínem 24 hodin. Příklad: „Paní Brownová chce 2 kávy a jablečný koláč“. Zakázka potřebuje zboží ze skladu (tedy z farmy) a krátký rozhovor (✍️ nebo 🎤). Splněná zakázka přinese mince a ⭐, za nepřítomnosti nepropadá (Z-135).

**Vývoj dopravy:**
1. Na začátku lidé nosí zboží v rukou: pomalé a jen trochu.
2. Po postavení obchodu přijde trakař nebo kára.
3. Pak koňský povoz.
4. Etapa Doprava: prašná cesta se změní na silnici, přibudou koleje, autobus a vlak.
5. Přístav s loděmi.
6. Letiště.

Každý stupeň zrychlí zásobování a zvýší příjem. Odemyká se kapitolou angličtiny, platí se mincemi a přináší vlastní slovíčka.

**Za co utrácet:**
1. Stavba budov a **vylepšení budov na úroveň 2 a 3** (větší sklad, vyšší příjem, nový vzhled). Vždy potřebuješ mince a zároveň splněný level angličtiny.
2. Doprava a infrastruktura: povozy, silnice, dlažba, lampy, zastávky, vozidla.
3. Farma: nová pole, semínka (každá plodina = nové slovo), zvířata (slepice → vejce, kráva → mléko).
4. Výzdoba města: stromy, květiny, fontána, sochy, lavičky. Zvedá spokojenost celého města.
5. Dům, postava, mazlíček: nábytek, oblečení, hračky.
6. Zoo: nová zvířata.
7. **Správce na dovolenou:** najmeš ho za mince na 1–3 dny. Sklízí za tebe a drží hodnocení, takže pauza nic nestojí.

Za mince se **nikdy nekupuje postup v jazyce**. Nová látka se odemyká jen učením.

## Farma – vlastní scéna (návrh 30. 11.)

Pozadí `img/farma.webp` (2688×1520, 16:9) ve stejném stylu jako mapa: stodola, statek, **dvě ohrady** (krávy a ovce, každá s napajedlem), studna, sad s mladými stromky a **8 prázdných polí** ve dvou řadách po čtyřech.

Na telefonu na výšku se použije `img/farma-vyska.webp` (1520×2688, 9:16), kde je stejná farma uspořádaná pod sebou: pole ve 4 řadách po 2.

**Jednotky:** jídlo se počítá v **porcích**. Jeden obyvatel sní 1 porci za 4 h, tedy 6 porcí za den. V horní liště přibude **👥 počet obyvatel** vedle 🪙 +X/h. Přehled ukazuje vše za 4 h a za den.

**Pole:**
- Na začátku jsou otevřená 4 pole, dvě další s levelem farmy 2 a poslední dvě s levelem 3.
- Hráč klepne na pole a vybere plodinu. Výsev stojí mince.
- Plodina roste podle tabulky. Zralá úroda na poli počká 24 h, pak se polovina zkazí.
- Sklizeň je úkol se slovem a přijímá jednotné i množné číslo.

~~**Střídání plodin:**~~ **ZRUŠENO 30. 11.** (pro děti zbytečně složité, stejná plodina dává vždy 100 %). Původně: stejná plodina na stejném poli podruhé za sebou dá −20 % výnosu, potřetí −40 % a tak dál, nejméně však 40 %. Jiná plodina výnos vrátí na 100 %. Hráč tak musí přesazovat a pořád potkává nová slova.

| Úroveň | Otevírá se | Plodiny | Výsev | Růst | Výnos | porce/h na pole |
|---|---|---|---|---|---|---|
| 1 | farma L1 (po kap. 3) | potatoes, carrots, corn, apples (sad) | 5 🪙 | 4 h | 8 porcí | 2 |
| 2 | farma L2 | tomatoes, beans, cabbage, strawberries | 10 🪙 | 6 h | 18 porcí | 3 |
| 3 | farma L3 | pumpkins, onions, pears, **skleník**: bananas, pineapples | 20 🪙 | 8 h | 36 porcí | 4,5 |
| zvířata | ohrada 1: krávy | cow → milk (vyšší levely: butter, cheese) | krmivo 8 🪙 | 4 h | 10 porcí | – |
| zvířata | ohrada 2: ovce | sheep → wool (není jídlo, prodává se do Shopu na oblečení → mince), lamb | krmivo 8 🪙 | 6 h | 6 klubek vlny | – |
| zvířata | stodola (volitelně) | hens → eggs | krmivo 5 🪙 | 4 h | 8 porcí | – |

Vyšší plodiny mají lepší výnos na pole, a protože polí je málo, vyplatí se přesazovat.

**Rovnováha (kontrola):** vesnice se všemi 6 budovami má asi 14 obyvatel, tedy 84 porcí za den. 4 pole s úrovní 1 sklízená 2–3× denně dají asi 80 porcí za den. Se zvířaty nebo plodinami úrovně 2 je jídla dost. Vnější okruh pak spotřebu zhruba zdvojnásobí, takže je nutné víc polí, vyšší plodiny a lepší doprava.

**Doprava se musí přepočítat na porce:** dnešní kapacita (10/25/60 za den) je na nový model malá. Nově: košík 40 → trakař 100 → povoz 250 → autobus a vlak 800 → loď 2000 porcí za den.

**Hospodářská zvířata jsou jen na farmě**, v zoo jen divoká a exotická zvířata (fox, bear, deer, lion, monkey…). Slova se neopakují a slepice se uzná jako „hen“ i „chicken“. Zvířata se nesejí, ale **krmí**. Krmivo stojí mince a výnos je mléko, vlna nebo vejce.

**Učení je základ:**
- každá plodina má kartičku s obrázkem, anglickým slovem v jednotném i množném čísle a jednou větou ze známé gramatiky („Potatoes grow in the ground.“)
- při výsevu se ukazuje anglický i český název
- první sklizeň nové plodiny slovo nejdřív ukáže, teprve pak ho chce napsat
- na poli je u rostoucí plodiny vždy vidět anglický název
- slova z farmy se zařadí do opakování budovy, takže se pravidelně vracejí

## Zoo – vlastní scéna (30. 11.)

Pozadí `img/zoo.webp` (2688×1520, 16:9) a `img/zoo-vyska.webp` (1520×2688, 9:16, telefon na výšku), ve stejném stylu jako farma. Dole je vstupní brána s pokladnou, stánek s občerstvením, sklad krmiva a domek ošetřovatele. Kolem okružní cesty je **8 výběhů**:

| # | Výběh | Zvířata (EN) |
|---|---|---|
| 1 | savana | lion, giraffe, zebra |
| 2 | les s jeskyní | bear, wolf, fox, deer |
| 3 | džungle | monkey, gorilla, tiger |
| 4 | bazén s ledem | penguin, seal, polar bear |
| 5 | louka s jezírkem | elephant, rhino, kangaroo |
| 6 | rybník s můstkem | hippo, crocodile, flamingo |
| 7 | poušť | camel, snake, tortoise |
| 8 | voliéra | parrot, owl, eagle |

Výběhy se otevírají s levely zoo. Zvířata a věty o nich se drží gramatiky dané kapitoly.

**Ekonomika zoo:**
- **Nákup zvířete** stojí mince: malé (fox, penguin, parrot, snake…) 30 🪙, střední (zebra, monkey, deer, seal, camel, flamingo…) 60 🪙, velké (lion, bear, elephant, giraffe, hippo, gorilla, crocodile, polar bear…) 120 🪙.
- **Návštěvnost:** každé zvíře přitahuje návštěvníky, malé +0,5/h, střední +1/h, velké +2/h. Příjem zoo za hodinu = návštěvníci × vstupné (1 🪙) × (⭐/3).
- **Krmení:** zvířata jedí ze zásob jídla města (farma). Malé 1 porci, střední 2 porce a velké 4 porce za 4 h. S každým zvířetem tedy roste spotřeba města.
- **Provoz:** ošetřovatel stojí 1 🪙 za zvíře a den.
- **Hlad:** když jídlo nestačí, atraktivita hladových zvířat klesne na polovinu a ⭐ zoo klesá. Zvířata ale nikdy neumírají ani neodcházejí.
- **Kontrola rovnováhy:** velké zvíře vydělá asi 48 🪙 za den. Minus provoz 1 🪙 a krmení 24 porcí (asi 15 🪙 na semínkách) je to zhruba 32 🪙 čistého za den, takže se zaplatí asi za 4 dny. Čím víc zvířat, tím víc peněz, ale i víc jídla. Proto je nutné rozšiřovat farmu.
- **Učení:** u každého zvířete je kartička (obrázek, slovo, jednotné a množné číslo, jedna věta). Nákup zvířete je krátký úkol: napsat jeho název. Zvířata z koupených výběhů se zařadí do opakování zoo.

## Informační karty zvířat (30. 11.)

Každé zvíře v zoo má kartu se základními informacemi. Karta **roste s gramatikou**: s každou kapitolou přibude řádek, který hráč doplní u všech zvířat, která vlastní. Příklad pro lišku:

| Po kapitole | Věta | Česky |
|---|---|---|
| 1–2 | It is a fox. It is orange. | Je to liška. Je oranžová. |
| 4 | It has a long tail. | Má dlouhý ocas. |
| 5 | It is in the forest. | Je v lese. |
| 6 | It is small and fast. | Je malá a rychlá. |
| 8 | It lives in the forest. It eats meat. It sleeps in the day. | Žije v lese. Jí maso. Přes den spí. |
| 10 | It can run fast. It can't fly. | Umí rychle běhat. Neumí létat. |

Štítek *carnivore / herbivore / omnivore* se učí jako slovíčko.

**Postup:**
1. Nová karta se nejdřív ukáže celá s překladem.
2. Pak hráč doplňuje vynechaná slova: u nového zvířete výběrem z nabídky, u známého psaním.
3. Nová kapitola přidá prázdný řádek všem vlastněným zvířatům, což je přirozené opakování.
4. Kompletní karta dá u výběhu informační tabuli a +10 % návštěvníků daného zvířete.

Princip půjde později použít i na plodiny na farmě a v dalších budovách.

## Chytré opakování, denní truhla, pexeso (30. 11., schváleno)

**Chytré opakování (jádro):** každé naučené slovo má krabičku 0–5. Správná odpověď ho posune výš a znovu se objeví za 1 → 2 → 4 → 8 → 16 dní. Chyba ho vrátí na 0 a označí jako **slabé**. Slabá a dnes splatná slova mají přednost všude: v zakázkách, na kartách zvířat, v pexesu i v opakování budov. Na mapě je malý ukazatel „🔁 Dnes zopakovat: N slov“.

**Denní truhla:** každý den 3 krátké úkoly. První je vždy „zopakuj dnešní slova“, další dva se losují (sklidit, doplnit kartu, zahrát pexeso, splnit zakázku, lekce). Po splnění všech se otevře **truhla, 1× denně**. Obsah je náhodný: mince, vzácné semínko, malé zvíře zdarma nebo oblečení pro postavu. **Bez zlatých kartiček.** Sedmý den v řadě je větší truhla. Vynechaný den nic nebere a 1 den v týdnu se dá vynechat bez přerušení série.

**Pexeso:** dvojice obrázek ↔ anglické slovo; 6, 8 nebo 12 dvojic. Karty se berou z naučených slov s předností slabých. Režim pro nejmenší: obrázek ↔ obrázek, po otočení se ukáže i slovo. Výsledek: čas a 1–3 ⭐, osobní rekord. **Minihra nedává mince**, jen splní úkol dne a posune slova v chytrém opakování.

**Grafika kartiček:** zvířata (24 ze zoo + kráva, ovce, slepice) a plodiny ve stylu farmy a zoo, generované jako mřížka 3×3 a rozřezané na jednotlivé obrázky v `img/cards/`.

## Osnova hlavní budovy (Z-158, schváleno 6. 12.)
11 kapitol × 4 levely, 6 položek v levelu (u slov max. 8), denní porce 2 nové levely. Nejdřív oznamovací věty, otázky až potom.
1. **Já a ty** – Ahoj a jméno (fráze, „My name is {jméno}.“) · Já, ty, on, ona… (všechna zájmena) · Být – já, ty, on, ona · Být – my, vy, oni
2. **Ne a jeden / víc** – Jeden a víc (množné číslo, jiná slova než výklad a zoo: cats, noses, dresses, tomatoes, strawberries, men, women, sheep) · Členy · Nejsem, nejsi · Není, nejsou
3. **Otázky ano / ne** – Jsi…? · Je to…? · Jsou to…? · Krátké odpovědi
4. **Kdo, co, kde** (dřív kap. 2)
5.–11. beze změny pořadí (dřív 4.–10.): Rodina a mít · Kde to je · Popis · Chci a mám rád · Můj den · Ve městě · Umím a můžu
Brány budov a odměny se posunuly s kapitolami (od dřívější kap. 4 o jednu výš): zboží v obchodě po kap. 5, obchod po kap. 6, kavárna po kap. 8. Levely budov s bránou 1–2 používají jen oznamovací věty a zápor, otázky od brány 3, „kde / tady / tam“ až od kap. 4.

## Poznámky k osnově
- **Citlivost (3. 12.):** žádné hodnotící popisy lidského těla ani vzhledu (velký/malý nos, hlava, ruka, tlustý/hubený, ošklivý…). Na velký/malý jen zvířata a věci (slon/myš, velký/malý míč, dům). Nic, co by si dítě mohlo vztáhnout na sebe nebo co by mohlo vyznít posměšně. Hlídá to `tests/curriculum_check.py` (nález „citlivé“: velikost nebo vzhled u části lidského těla, hodnocení člověka fat/thin/ugly/old/tall/short v en i es).
- **Pravidlo posloupnosti (Z-93, závazné, hlídá `tests/curriculum_check.py`):** kapitola 1 ukazuje jen holá slova bez a / an / the (lekce členů je od Z-120 až v kap. 3) (startovní slova, Slova kapitoly, kartičky). Věty až od lekce s „be“ (kap. 1 L3, Z-158). Příběh kapitoly 1 je jen česky. Věty hlavní budovy se kontrolují level po levelu: smí použít jen startovní slova, Slova kapitoly (včetně pomocných slov CHW), slova slovních levelů **před** sebou, dřívější kapitoly a budovy podle bran. Kontrola hlídá i startovní slova a Slova kapitoly (žádný člen v kap. 1, žádné celé věty).
- **Brány budov (Z-90, 1. 12.):** mazlíček (odměna za kap. 1, pes / kočka) a jeho L1 po kap. 1, L2 po kap. 2; zoo a trh po kap. 2; farma po kap. 3; obchod po kap. 6 (Z-158). Kapitola 1 = úkoly hlavní budovy + 1. level postavy (seznámení Z-91).
- **A2:** minulý čas was/were (vyřazen z kap. 10 A1).
- **Obrázky jednoznačně:** barva se ukazuje jen barevným puntíkem, nikdy předmětem (zelené jablko svádí k „apple“). Abstraktní slova do obrázkových her nepatří.
- **have / have got:** v A1 se učí jen *have* a *have got* se uznává jako správná varianta. V A2 přidat krátkou zmínku: „Britové často říkají *I've got* = *I have*“ (otázka *Have you got…?*, zápor *I haven't got…*), ať ho hráč pozná.

## Katalog budov (návrh)
- **Vnitřní okruh, vesnice A1 (6 parcel):** Zoo, Trh, Farma, Obchod (oblečení), Kavárna, **Nádraží** (15. 12.: místo autobusové zastávky – dopravní prostředky a cestování: auto, autobus, vlak, tramvaj, letadlo, kolo, loď, jízdenka, nástupiště, odjezd/příjezd, zpoždění…). Hlavní budova, dům, mazlíček a postava parcelu nezabírají.
- **Vnější okruh, městečko A2 (12 parcel):** Letiště (navazuje na nádraží), Lékař a lékárna, Škola, Park a hřiště (sport), Pošta, Banka, Restaurace, Knihovna, Kino, Hasiči, Policie, Kadeřnictví/salon
- **Přístav (molo u řeky):** lodě, vodní doprava, ryby, počasí na moři
- **Další rozšíření, B1:** letiště, nemocnice, radnice/úřad, kancelář/firma, továrna, muzeum, divadlo, TV a noviny, univerzita, stadion, nákupní centrum, hotel, autoservis a čerpací stanice
- Celkem kolem 33 budov. Každá pokrývá jednu oblast slovní zásoby.

## Dřívější návrhy: proč se vracet
1. **Spokojenost obyvatel**: každá budova má hvězdičky spokojenosti, které denně klesají. Zvedají se opakováním slov z té budovy. Nízká spokojenost znamená méně zákazníků a mincí. Při nule se budova zavře, otevře ji jedna opakovací lekce.
2. **Zboží se kazí**: Market a Café ráno dostanou čerstvé zboží. Prodáš ho tím, že obsloužíš zákazníky (krátké rozhovory). Co neprodáš do večera, zkazí se a přijdeš o mince, které jsi za něj zaplatil.
3. **Zakázky s termínem**: obyvatelé zadávají objednávky na 24–48 hodin. Splněná zakázka dá mince a reputaci, propadlá jen reputaci sebere.
4. **Doprava (od etapy 2)**: autobusy a vlaky jezdí, když jim nastavíš jízdní řád (čas, směry). Bez tebe je na silnici zácpa, obyvatelé se nedostanou do obchodů a příjem klesá.
5. **Události a turisté**: náhodný návštěvník s otázkou (poslech). Když ho nikdo neobslouží, zanechá špatné hodnocení. Bouřka poškodí střechu a oprava je krátký úkol se slovy dané budovy.
6. **Zahrada**: zasadíš, za 24 hodin sklidíš. Když nesklidíš do 48 hodin, úroda uschne.
7. **Série dní** s jednou omluvenkou týdně a **sklad se stropem** (příjem běží i bez tebe, ale jen do naplnění).

## Otevřené: poslech a mluvení
- 🎧 Poslech: hlas prohlížeče (speechSynthesis, zdarma, en/es) nebo předgenerované nahrávky. Hráč slyší větu a napíše ji, vybere odpověď nebo odpoví.
- 🎤 Mluvení (rozhodnuto 4. 12., Z-140): samostatné mluvicí kroky přes rozpoznávání řeči v prohlížeči. Na začátku jen občas (kap. 1–2 max. 1 na level, slova), postupně přibývá (kap. 6+ 2–3 na level, repliky v rozhovorech), cílem je procvičit komunikaci. Vždy jde přeskočit nebo napsat, bez trestu. Hodnotí se, jestli telefon rozuměl, ne jemná výslovnost.
- Přepínač „🔇 Teď nemůžu mluvit ani poslouchat“: mluvené a poslechové úkoly se nahradí psanými, bez penalizace. Odložené mluvené úkoly počkají jako bonus na později.

## Členy (rozhodnuto 3. 12.)
- Kap. 1–2: žádná teorie určitý/neurčitý. EN členy jen jako hotová spojení ve větách, kartičky bez členu. ES slovo vždy se členem el/la (rod) bez výkladu.
- Pravidlo a/the, el/un se vysvětluje až v kap. 3–4.
- Provedeno (Z-120): lekce „Členy“ byla L5 kapitoly 3; od Z-158 je L2 kapitoly 2 (Jakub), v kap. 1 ji `curriculum_check` nepustí.

## Čitelnost zadání (pevné pravidlo, 4. 12.)
- To, co má hráč přeložit nebo udělat, je vždy největší text na obrazovce: třída `.qtext`, tučně, ≥ 22 px na telefonu, tmavě zelená na krémové.
- Nikdy šedý text pro obsah, nikdy světlý text na světlém pozadí. `.small` jen pro nepodstatné poznámky.
- Hlídá to automatický test kontrastu (Z-128, `tests/contrast_check.py` a každý snímek v `playthrough.py`), každá nová obrazovka musí projít.

## Denní porce a příběh (rozhodnuto 4. 12., nahrazuje profily Dítě/Dospělý)
- Hra se zatím nedělí na děti a dospělé: jeden příběh a jedna denní porce pro všechny, bez časových limitů.
- Denní porce: krmení mazlíčka (opakování 5 slov) → co dorazilo přes noc → 2 nové levely → večer spustit něco na zítra. Asi 30 min. Další nové levely až zítra.
- Háček „přes noc“: stavba budovy, zvíře do zoo, úroda a hlad mazlíčka se dokončí až další den. Každý den končí aspoň jedním takovým háčkem.
- Kdo chce víc: minihry z naučených slov a bonusová slova (5 slov navíc, max. 2× denně), příběh to neposune.
- Pocit pokroku: karta konce dne (počet slov), Cesta městem s milníky.
- Žádná vina ani trest za nepřítomnost (mazlíček nikdy neumře, neuteče, není smutný), série se jen zastaví.
- Cílová skupina 8–16 let, hrají i dospělí. Doporučení odborníků: dětem 5–17 let max. 2 h zábavy u obrazovky denně celkem.
- Závěrečná hra dne (Z-136): poslední krok porce, hráč si sám vybere velikost (malá 2 min / střední 4 / velká 7), hlavně dnešní slova, občas nová minihra. Dá se přeskočit.

## Obrázky slov (pevné pravidlo, 5. 12.)
- Obrázek jen tam, kde jednoznačně ukazuje slovo (karta z img/cards, barevný puntík, konkrétní zvíře nebo věc). Zájmena, tázací slova, časy, dny, měsíce a jiná abstraktní slova nikdy s emoji ani obrázkem, jen jako slovo. V pexesu pak dvojice cizí slovo ↔ české slovo se štítkem ČESKY.
- (5. 12.) Platí i pro **tmavý režim telefonu**: světlé pozadí natvrdo = vždy tmavé písmo. Políčka pro psaní mají písmo i pozadí ze stejné dvojice barev. Test kontrastu měří i psaný text v políčkách.

## Test kapitoly bez nápovědy (5. 12.)
- V testu kapitoly žárovka 💡 záměrně není. Test měří, co hráč umí. Pomoc je v lekcích a opravném kole.
- (5. 12.) Obrázek slova v jednotném čísle ukazuje vždy **jen jednu věc** (jedno vejce, jedna jahoda). Množné číslo = obrázek opakovaný víckrát.


## Nápady na později (brainstorm)
- **🫙 Pokladnička v zoo (Jakub 17. 12.: „není to špatný nápad“, zatím nezadávat):** vstupné v zoo nepadá rovnou do peněz, ale do kasičky u vchodu. Kasička se plní (≈ 4 h do plna) a pak už nepřibývá – důvod se během dne vrátit a vybrat ji. Žádný nový zdroj peněz, jen rytmus návratů. Navázat na hvězdičky zoo (Z-196).
