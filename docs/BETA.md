Beta test 30. 11. 2026 16:49, verze 11301507, commit b7c9f25

Automatický průchod prošel všech 10 kapitol v angličtině i ve španělštině bez JS chyb a kontrola osnovy hlásí 0 nálezů. Ověřoval jsem 31 úkolů: 28 je OK, 3 vracím (Z-26, Z-33, Z-36). K tomu mám 15 nových nálezů.

## Ověření úkolů
- Z-13 – OK (naležato 844×390 je farma přes celou šířku, pole 187×82 px, ohrady 115×82 px; na 360×740 mají pole 125×52 px a ohrady 70×46 px)
- Z-18 – OK (na monitoru je pořadí Zoo, Market, Farm, Shop a pod nimi „Další budovy přibudou…“)
- Z-23 – OK (u všech zvířat zoo i farmy je doplňované slovo ve větě v en i es, 0 chyb; výběr „Es un ___“ nabízí správný tvar)
- Z-24 – OK
- Z-25 – OK (trakař jde koupit hned s farmou, startovní zásoba na skladě. Bez trakaře je násobitel jídla ×0,78, což je správně.)
- Z-26 – VRÁTIT: na dvou místech jsou pořád desetinná čísla. V hotovém levelu budovy (dům, zoo, farma) je „opakování: 0,5 🪙 za odpověď“ (city.js:1473) a v přehledu ekonomiky „Násobitel jídla ×0.78“ (city.js:465, toFixed(2)).
- Z-27 – OK (390×844 → 390×450: zadání, pole i OK jsou nad klávesnicí, horní řádek okna je jen trochu oříznutý)
- Z-28 – OK
- Z-29 – OK (vstup do kapitol jen přes hlavní budovu, dnes s ❗ ze Z-50)
- Z-30 – OK
- Z-31 – OK (nahrazeno Z-50)
- Z-32 – OK
- Z-33 – VRÁTIT: popisek na výbězích zoo „＋ Buy an animal“ / „＋ Comprar animal“ nemá český překlad (city.js:1970). Pole na farmě ho mají („Sow · zasít“). Ve španělštině navíc hláška po výsevu ukazuje anglické slovo „potato / brambora“ (city.js:711 bere vždy cr.en1).
- Z-34 – OK
- Z-35 – OK (banner „Kup první zvíře – liška (fox) za 30“, „Doplň chybějící slovo“ se zvýrazněným českým slovem)
- Z-36 – VRÁTIT: věta „It sleeps in the day“ se změnila na „It sleeps in the morning. / Duerme por la mañana. / Spí ráno.“, a to u lva, lišky, tygra, hrocha, hada a sovy. Ta zvířata spí přes den, ne ráno. Návrh: „It sleeps in the day. / Duerme de día. / Spí ve dne.“ Žirafa má navíc „It eats grass.“, správně je „leaves“.
- Z-37 – OK
- Z-38 – OK
- Z-39 – OK
- Z-40 – OK
- Z-41 – OK
- Z-42 – OK (truhla, úkoly a pexeso fungují; k počtu úkolů viz nález 5)
- Z-43 – OK (12 dvojic na 390×844, karty 83 px, bez posouvání)
- Z-44 – OK (výjimky viz nález 11)
- Z-45 – OK (kontrola 0 nálezů, rámeček „One → many“ na farmě a v ložnici)
- Z-46 – OK (sklizeň → „🌱 Znovu zaseto: patatas (brambory) −5 🪙…“ → ✕ → potvrzení s vrácením 5 🪙)
- Z-47 – OK (velký obrázek, název, jedno tlačítko „✏️ Doplnit novou větu“, zamčené řádky skryté)
- Z-48 – OK
- Z-49 – OK (kuchyň, ložnice a koupelna 3:4 s klikacími štítky; trh a obchod s obrázkem nahoře)
- Z-50 – OK (ikonky ❗/🔒 bez textu, nepřekrývají se; nejasnost u středu mapy viz nález 3)

## Nové nálezy
1. Dům, karta „Shopping“ (city.js:1663) – hláška „Obchod se otevře po kapitole 2 v hlavní budově.“ je napsaná napevno, ale obchod se otevírá po kap. 5 (SGATE). Hráč v kap. 3 a 4 marně čeká. – Kapitolu brát z brány obchodu.
2. Dům, krok levelu (EN) – automatický test hlásí vodorovné přetečení o 63 px v jednom z kroků Living room na 390 px (ve španělštině se neobjevuje). – Najít široký prvek, nejspíš řádek se štítky ke spojení, a zalomit ho.
3. Mapa, střed – hlavní budova a Dům jsou jedna stavba se dvěma ikonkami, oranžovou ❗ a šedým 🔒 vedle sebe. Začátečník neví, co platí. – Na střední budově ukazovat jen jednu ikonku (❗, když čeká lekce nebo level domu), nebo Dům vizuálně oddělit.
4. Mapa, kap. 6 (390×844) – najednou svítí 7 oranžových ❗ (jeden i nad prázdnou trávou vedle postavy), takže ikonka ztrácí smysl „tady něco čeká“. – Na mapě zvýraznit jen 1–2 nejdůležitější úkoly (pulzovat jen u hlavní budovy nebo u toho prvního), ostatní ❗ menší a bez pulzu.
5. Denní truhla – úkoly se vylosují při první lekci dne, kdy je dostupná jen „lekce“, takže první den ukazuje jen „1/2“ (místo 3) a seznam se nedoplní, ani když se odemkne farma nebo pexeso. Úkol „Zopakuj dnešní slova – 0 slov na dnes“ vypadá nesplnitelně. – Doplňovat úkoly do 3, když přibydou činnosti, a u 0 splatných slov napsat „zopakuj 5 slov“.
6. Karty zvířat, fakta (city.js ZA_T) – plameňák „It eats fish.“ (ve skutečnosti filtruje drobné korýše a řasy), želva (turtle) „is on the sand, eats grass“ je suchozemská želva = tortoise, žralok v „They are not sharks, they are fish.“ (z3_2, city.js:1763) ryba je. – Opravit hodnoty: flamingo jiné jídlo, turtle → tortoise nebo voda, z3_2 „…they are dolphins“.
7. Zoo levely, názvy (city.js:1767, 1774) – v „Insects/Hmyz“ je pavouk a v „Reptiles/Plazi“ žába. – Přejmenovat (např. „Small animals“) nebo zvířata vyměnit.
8. Kap. 3 „Not“ a budovy (city.js:88, kontrola odpovědí) – nevznikají stažené tvary „aren't / they're“ a k „He's not“ chybí „He isn't“. Hra tak odmítne „They aren't dogs.“, přestože tip aren't učí. – Doplnit pravidla stažení (they are → they're, are not → aren't, is not → isn't).
9. Zoo L4 (po kap. 4) a Já L4 (city.js:1771–1772, 1549) – „My sister has a blue butterfly.“, „black trousers“, „white shoes“: přídavné jméno před podstatným jménem a shoda rodu ve španělštině přicházejí až v kap. 6 a barvy tu nejsou štítky levelu. – Barvy vynechat, nebo věty posunout do levelů po kap. 6.
10. Kap. 8 (curriculum.js:73–77) – „I go to school tomorrow.“, „Do you work tomorrow?“, „I work today.“ jsou nepřirozené, rodilý mluvčí tu použije průběhový čas. – Přepsat na zvyky („every day“, „on Monday“).
11. Obrázky – při sklizni (okno „Napiš to…“) je 🥔 emoji místo kartičky a v oslavě nového zvířete je 🐺 emoji místo obrázku. – Použít cardSrc() i tady.
12. Farma, monitor i telefon na šířku – popisek „＋ gallina · slepice“ leží přes stodolu a na telefonu na výšku zasahuje do střechy. – Posunout popisek slepice pod stodolu nebo na volnou trávu.
13. Kap. 10 L4 „Můžeš…? Byl jsem…“ – minulý čas was/were je v kapitole „Umím a můžu“ navíc a bez návaznosti. – Dát ho do samostatného levelu nebo na začátek A2.
14. Úvodní příběh (city.js:44) – „This is your house. Around it there is only fog.“ nazývá hlavní budovu domem (Z-39 to chtěl odstranit) a mapa žádnou mlhu nemá, jen trávu se zámky. – Změnit na „This is the main building…“ a „Around it there is only grass.“
15. Rozpor v zadání – v PLAN.md je střídání plodin „ZRUŠENO 30. 11.“, ale Z-46 (c) i kód dál počítají −20 % za stejnou plodinu a hláška to hráči připomíná. – Brainstorm má rozhodnout, co platí. Pro děti spíš zrušit (ECO.FARM.ROT = 0) a hlášku zkrátit.
