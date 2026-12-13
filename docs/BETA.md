Beta test 13. 12. 2026 13:37, verze 12131144, commit bacbe45 (5 novějších commitů z 13. 12. – Had, cvičení na telefonu, obývák Věci – už testované nejsou)

run_all je celý zelený: průchod en a es na Pixel 5 a en na 360×740 prošel všech 11 kapitol a 11 testů, kontrola osnovy má 0 nálezů a screen_check i contrast_check jsou bez chyb. Z 15 úkolů k ověření je 11 OK a 4 vracím (Z-170, Z-171, Z-174, Z-176). Mám 13 nových nálezů.

## Ověření úkolů
- Z-141 – OK. Všechny tři průchody mají 11 kapitol, 11 testů a 12 dní.
- Z-142 – OK. Trh má teď podle brainstormu scénu a cvičení na celou obrazovku a screen_check prošel.
- Z-161 – OK. pace_sim: zoo den 4 a dny 4–15 mají gramatiku i level slov.
- Z-162 – OK. speak_check prošel.
- Z-163 – OK.
- Z-164 – OK.
- Z-168 – OK.
- Z-169 – OK. ✂️ u „krátký“ se ale vrátil v novém levelu Já L3, viz Z-176.
- Z-170 – VRÁTIT: (b) Vybraná záložka obchodu „Furniture“ je useknutá vlevo hned po otevření („…iture“, scrollLeft 0, levý okraj −18 px na Pixel 5 a −34 px na malém telefonu) a dá se posunout jen doprava. Nejspíš flex s `justify-content: center` v posuvné liště, levý okraj pak není dosažitelný. (c) Karta „🎉 A1 hotovo – co teď?“ funguje, ale ranní plán po A1 (snímek 144) je krmení → zoo → 📚 Kolem nás → 📚 Další zvířata. Opakování ani Hra u truhly v něm nejsou, protože dayPlan dává zásobník před opakování (pořadí ze Z-174). Je potřeba rozhodnout, co platí. (a) Bubliny mincí už neleží na cizích budovách, ale překrývají se navzájem (556 × 30 a 208 × 40 na snímcích 059 a 143). Mince domu „24“ jsou z půlky pod postavou a „47“ visí vysoko nad zoo, takže není jasné, ke které budově patří.
- Z-171 – VRÁTIT: Odznaky fungují: oslava „🏅 Nový odznak · 10 dní“ a medaile. V knížce 📖 (Každý den) ale zůstal starý text: „Sedmý den v řadě je velká truhla; jeden vynechaný den v týdnu sérii nepřeruší“, „🎁 0/3 = tři úkoly dne“ a „Pexeso najdeš v úkolech dne“. Mluví o sérii a vynechaných dnech, což Z-171 zakazuje, a neodpovídá to dnešnímu dni (4–5 kroků, hry u truhly). Přepsat na „každý 7. dokončený den velká truhla“, „hry najdeš u truhly“.
- Z-172 – OK. Krmení po pauze má 18 položek (13 mazlíček + 5 zoo) a text „má velký hlad“. Plán se přenáší, carry.test je zelený.
- Z-173 – OK. „⏩ Pokračovat hned“ je jen po uzavřeném dni, pak „Zase zítra“ a daysDone +0.
- Z-174 – VRÁTIT: Podle pace_sim je nových slov za den průměrně 12,3, ale min 5 a max 24, cíl byl zhruba 8–12. Simulace přesto hlásí OK, takže rozmezí nehlídá. Zásobník (10 balíčků s kartičkou) dojde 17. den, pak sloty vyplňuje jen opakování. Balíčky se navíc kříží s levely: me1 má „socks“ a me3 „skirt“ (obojí teď Já L2), gen6 má „ball“ (mazlíček) a zoo2 „rabbit“ (budovy). Hráč tak dostane stejné slovo jako „nové“ podruhé. Slova z levelů ze zásobníku vyřadit a hlídat to testem.
- Z-175 – OK. econ_sim: poctivý ~56/den, nehrající ~8, malé / střední / velké zvíře 0,9 / 1,8 / 3,6 dne. Hláška „Ještě N 🪙…“ je u všech nákupů. K textu je nález 2.
- Z-176 – VRÁTIT: (1) L4 Detaily těla: bod „finger“ leží pod štítkem „belly“ a v L2 Oblečení bod „shoes“ pod štítkem „socks“, u kluka i holky (Pixel 5, ověřeno vlastním skriptem: kroužek ve scéně uvnitř rámečku štítku). screen_check hlídá jen štítky mezi sebou, ne body pod štítky. (2) L3: „krátký“ má zase ✂️ (Z-169 ho u přídavných jmen zrušil) a „vysoký“ ⬆️ i „dlouhý“ 📏 jsou nejasné. Do kartiček je dát bez obrázku (EMO_SAFE). (3) L3 je v kap. 4, ale španělský hlavní tvar „¿Tienes el pelo corto?“ a doplňovačka „¿Tienes el pelo _?“ používají tener (Mít je až kap. 5). Hlavní tvar dát „¿Es tu pelo corto?“ / „¿Tu pelo es corto?“. (4) Tip „Anglicky: Je tvoje vlasy krátké?“ je nespisovně, správně „doslova: Jsou tvoje vlasy krátké? – hair je jednotné číslo, proto is“.

## Nové nálezy
1. Mapa (snímky 051, 059, 143, 901) – bubliny mincí se po coinsFit odsunou daleko od své budovy a navzájem se překrývají („556“ přes „30“). Začátečník neví, čí mince to jsou. Bubliny řadit vedle sebe bez překryvu a nechat je na vlastní budově, případně je sloučit do jedné „vybrat vše“.
2. Peněženka vs. mince na mapě – v průchodu zůstává peněženka 0 🪙 a na mapě čeká přes 600 🪙. Odměny za učení (Z-175) jdou do bublin, ne do peněženky, a hráč to nemusí vědět. Při nedostatku mincí psát i „Na mapě na tebe čeká X 🪙 – vyber je“ (shortTxt) a po první lekci bublinu ukázat.
3. Zoo, telefon – tlačítko „🍖 Nakrmit 5 slov“ vpravo dole překrývá kartu „Level 3/7 Number…“ (název je useknutý) a čip mincí v hlavičce je useknutý pod 🎮 („1…“). Nakrmit posunout nad kartu levelu a čipy v hlavičce zalomit.
4. Já L4 „záda“ – emoji 🧍 (postava zepředu v oranžovém tričku) záda neukazuje a ve scéně u holky působí jako druhý člověk. Dokud nebude kartička back.webp, nechat jen slovo.
5. Ranní okno, první dny (snímek 018) – plán má jen 3 kroky (krmení, Dům, Mazlíček) a gramatika je jen v řádku „8 položek v hlavní budově“, kdežto od kap. 4 je gramatika samostatný krok 🏛️. Ukazovat ji jako krok vždy, ať je jasné, že k dnešku patří.
6. Já L2 Oblečení (brána 2.25, den 8) – otázky „Is it a T-shirt? / Je to bunda?“ přijdou den před gramatikou kap. 3 L2 „Je to…?“ (pace_sim: den 8 body L2, den 9 kap. 3 L2). Bránu posunout na 2.5, nebo L2 nechat jen s „The … is/are …“.
7. Test kap. 1, Vyber překlad (snímek 011) – české „my“ se zadává bez označení jazyka a začátečník ho snadno přečte jako anglické „my“ (můj). U zadání psát „česky: my“ nebo vlajku 🇨🇿.
8. Truhla – odměna „Oblečení pro postavu: white shoes – bílé boty“ má ikonu trička 👕. Ukazovat obrázek konkrétního kusu (kartičku z obchodu).
9. Já L1 – „To jsou vlasy.“ → hlavní tvar „It is hair.“ je nepřirozený. Lepší „This is my hair.“ / „It is my hair.“ (až budou přivlastňovací zájmena) a „It is hair.“ nechat jen jako uznanou variantu.
10. Zásobník me1 – „boots“ = „kozačky“ je úzký překlad (kozačky jsou dámské vysoké boty), lepší „vysoké boty“. Balíček zoo2 „Zvířata u vody a v ledu“ obsahuje králíka, přesunout ho do zoo1.
11. Já L3 „Jak vypadám“ – „vysoký“ je jen ve větě o žirafě, protože pravidlo Z-113 nedovolí velikost u člověka. V levelu o vzhledu člověka to působí divně. Zvážit „My dad is tall.“ (táta je až kap. 5), nebo slovo přesunout do zoo.
12. Já L4 „Záda jsou tady.“ → „The back is here.“ – věta je anglicky nepřirozená. Hlavní tvar dát „Where is your back?“ / „¿Dónde está tu espalda?“, nebo aspoň „My back is here.“
13. pace_sim, den 1 – v plánu dne 1 jsou pořád „startovní slova (Pozdravy, Lidé)“, přitom krok „Nová slovíčka“ je od 13. 12. zrušený. Simulaci sladit s dayPlan, ať plán dnů 1–15 ve STAV odpovídá hře.
