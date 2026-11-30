Beta test 30. 11. 2026 17:00, verze 11301507, commit b7a8bdd

Hra prošla všech 10 kapitol v en i es bez JS chyb a kontrola osnovy hlásí 0 nálezů. Ověřoval jsem 34 úkolů: 29 je OK, 5 vracím (Z-26, Z-27, Z-33, Z-36, Z-46) a k tomu mám 17 nových nálezů. Kód aplikace se od b7c9f25 nezměnil.

## Ověření úkolů
- Z-13 – OK (naležato 844×390 pole 187×82 px; na 360×740 pole 125×52 px, ohrady 70×46 px)
- Z-18 – OK (pořadí postavené → „Další budovy přibudou…“ na monitoru i telefonu)
- Z-23 – OK (doplňované slovo je ve větě u všech zvířat v en i es, 0 chyb)
- Z-24 – OK
- Z-25 – OK (trakař hned s farmou, startovní zásoba; bez trakaře násobitel 0,78)
- Z-26 – VRÁTIT: na dvou místech se ukazují desetinná čísla, „opakování: 0,5 🪙 za odpověď“ v hotovém levelu budovy (city.js:1473) a „Násobitel jídla ×0.78“ v přehledu ekonomiky (city.js:465).
- Z-27 – VRÁTIT: v kvízu zoo (Preguntas/Questions, L7) se v režimu klávesnice (390×450 i 360×380) schová otázka „¿De qué color es el cangrejo?“ i obrázek, vidět je jen pole a OK. V lekci hlavní budovy (krok Napiš, 390×450) je obrázek a české slovo aktivního řádku („žena“) napůl schované pod horní lištou. Okna askWord (nákup zvířete, sklizeň) jsou v pořádku.
- Z-28 – OK (map-vesnice-vyska, mapa 758 px na 390×844 a 654 px na 360×740, celý vnitřní okruh bez posouvání; k panelu viz nález 4)
- Z-29 – OK
- Z-30 – OK (mince, obyvatelé, 🎁 a 🔁 jsou průhledně v rozích mapy)
- Z-31 – OK (nahrazeno Z-50)
- Z-32 – OK
- Z-33 – VRÁTIT: popisek výběhů zoo „＋ Buy an animal“ / „＋ Comprar animal“ nemá český překlad (city.js:1970). Ve španělštině hláška po výsevu ukazuje anglické „potato / brambora“ (city.js:711, cr.en1).
- Z-34 – OK
- Z-35 – OK
- Z-36 – VRÁTIT: „It sleeps in the morning. / Duerme por la mañana. / Spí ráno.“ (lev, liška, tygr, hroch, had, sova) mění význam, správně je „in the day / de día / ve dne“. Žirafa má „It eats grass.“, má být „leaves“.
- Z-37 – OK
- Z-38 – OK
- Z-39 – OK (zastaralý text viz nález 6)
- Z-40 – OK
- Z-41 – OK (🔁 N na mapě, opakování přes pickWords)
- Z-42 – OK (truhla bez zlatých kartiček; problém s počtem úkolů viz nález 3)
- Z-43 – OK (obrázek ↔ slovo, režim pro nejmenší, bez mincí; 12 dvojic na 390×844, karty 83 px, bez posouvání)
- Z-44 – OK (výjimky viz nález 11)
- Z-45 – OK (rámeček „One → many“ ve farmě a v ložnici; curriculum_check hlídá množné číslo v hlavní budově před kap. 3 i v budovách, 0 nálezů; slabina viz nález 15)
- Z-46 – VRÁTIT: automatický výsev i ✕ s vrácením semínek do 10 min fungují, ale střídání plodin pořád platí (ECO.FARM.ROT = 0.2, city.js:686). Po výsevu hra hlásí „Stejná plodina: výnos −20 %, klepni ✕ a vyber jinou“ a pole má červený štítek, i když PLAN.md střídání ruší. Návrh: ROT = 0 a obě hlášky odstranit.
- Z-47 – OK (velký obrázek, název EN + CZ, odstavec, „✏️ Doplnit novou větu“, zamčené řádky skryté; karty má i kráva, ovce a slepice se 7 větami)
- Z-48 – OK (rodina, zoo, farma, dům a pexeso mají kartičky; levely Postava a Mazlíček mají dál vektor, řeší Z-52)
- Z-49 – OK (malované budovy, postavy a doprava na mapě, kuchyň, ložnice a koupelna 3:4 s klikacími věcmi, trh a obchod s hlavičkou)
- Z-50 – OK (ikonky bez textu se nepřekrývají, 8 ikon na 390 i 360; nejasné přiřazení viz nález 2)

## Nové nálezy
1. Dům, karta „Shopping“ (city.js:1663) – text „Obchod se otevře po kapitole 2 v hlavní budově.“ je napsaný napevno, ale obchod se otevírá po kap. 5. – Brát kapitolu z SGATE.
2. Mapa, střed (390 i 360 px) – kolem hlavní budovy je 5 šedých 🔒 těsně u sebe (hlavní budova, Dům, postava, mazlíček, obchod) a začátečník nepozná, který zámek patří ke které budově. Hlavní budova má zároveň ❗ a 🔒. – Na jedné stavbě ukazovat jen jednu ikonku a 🔒 u postavy a mazlíčka vynechat.
3. Denní truhla – úkoly se vylosují při první akci dne. První den je dostupná jen „lekce“, takže je ukazatel „1/2“ místo 3 a seznam se nedoplní, ani když se odemkne farma nebo pexeso. – Doplňovat úkoly do 3 podle nově dostupných činností.
4. Mapa na telefonu (390×844, 360×740) – stránka se posouvá o 86 px, protože panel budov je pod spodním okrajem a dlaždice mají uříznutý řádek „✓ built“. – Mapu zmenšit o výšku panelu, nebo panel dát přes spodek mapy.
5. Mapa, kap. 6 – najednou svítí 7 oranžových ❗, takže ikonka přestává ukazovat, co je důležité. – Pulzovat jen u nejdůležitějšího úkolu (hlavní budova), ostatní ❗ menší a bez pulzu.
6. Průvodce 📖 (city.js:801) – pořád píše „klepni na ni (štítek „▶ Kap. 1 · L1“)“, ale Z-50 štítky zrušil. – Přepsat na „klepni na ni, oranžový ❗ ukazuje, že čeká lekce“.
7. Mapa – bublina „🪙 1“ k vybrání mincí leží přes budovu Trhu (360×740). – Posunout ji mimo budovu, nebo ji spojit s ikonkou.
8. Karty zvířat, fakta (city.js ZA_T) – plameňák „It eats fish.“, želva (turtle) „is on the sand, eats grass“ (to je tortoise), věta z3_2 „They are not sharks, they are fish.“ (žralok ryba je). – Opravit hodnoty a větu změnit na „…they are dolphins“.
9. Zoo levely (city.js:1767, 1774) – v „Insects/Hmyz“ je pavouk a v „Reptiles/Plazi“ žába. – Přejmenovat levely nebo zvířata vyměnit.
10. Kontrola odpovědí, kap. 3 „Not“ (city.js:88) – nevznikají varianty „aren't / they're“ a k „He's not“ chybí „He isn't“. Hra proto odmítne „They aren't dogs.“, i když tip aren't učí. – Doplnit pravidla stažení.
11. Obrázky – při sklizni (okno „Napiš to…“) je emoji 🥔 a v oslavě nového zvířete emoji 🐺 místo kartičky. – Použít cardSrc().
12. Zoo L4 a Já L4 (city.js:1771–1772, 1549) – „My sister has a blue butterfly.“, „black trousers“ a „white shoes“ mají přídavné jméno před podstatným jménem (a ve španělštině shodu rodu) už před kap. 6. Barvy tu navíc nejsou štítky levelu. – Barvy vynechat, nebo věty přesunout až za kap. 6.
13. Kap. 8 (curriculum.js:73–77) – „I go to school tomorrow.“, „Do you work tomorrow?“ a „I work today.“ jsou nepřirozené, správně by tu byl průběhový čas. – Přepsat na zvyky („every day“, „on Monday“).
14. Kap. 10 L4 – minulý čas was/were bez návaznosti v kapitole „Umím a můžu“. – Dát ho do samostatného levelu nebo do A2.
15. tests/curriculum_check.py, španělština – kontrola hlásí španělské množné číslo jen u budov s branou < 3. Nehlídá hlavní budovu před kap. 3 ani to, jestli level ukazuje obě podoby (zorro → zorros). – Kontrolu doplnit stejně jako pro angličtinu.
16. Farma – popisek „＋ gallina · slepice“ leží přes stodolu (na šířku) a zasahuje do její střechy (na výšku). – Posunout ho na volnou trávu.
17. Úvodní příběh (city.js:44) – „This is your house. Around it there is only fog.“ nazývá hlavní budovu domem a mapa žádnou mlhu nemá. – „This is the main building… only grass.“
