Beta test 07. 12. 2026 01:47, verze 12070030, commit 4a77a13

Průchod hrou (en a es na Pixel 5, en na 360×740) prošel 10 kapitol a 10 testů, kapitola 11 se pořád nehraje. Z-160 jsem zahrál vlastním skriptem po dnech 1–4 s denními limity zapnutými. Pořadí dnů sedí, ale ukázalo 6 nových problémů. Z 23 úkolů je 20 OK a 3 vracím (beze změny, kód se od minula nehnul). Mám 15 nálezů. Červené testy: speak_check, krmení v průchodu a chyba JS se schránkou; kontrola osnovy je čistá (0 nálezů).

## Ověření úkolů
- Z-132 – OK
- Z-133 – OK (k emoji viz nález 14)
- Z-138 – OK
- Z-141 – VRÁTIT: Platí to, co minule:
  - `--chapters 10`, i když kapitol je 11, takže kap. 11 a její test se nehrají.
  - Smyčka krmení v playthrough.py teď hlásí „Krmení mazlíčka ho nenakrmilo“ (en, es i small). Krmení je okno se psaním, ale smyčka mezitím mačká dev „›“ na mapě, čímž dokončuje levely hlavní budovy, a close_modals do okna píše „dog“.
  
  Smyčka má okno vyplnit nápovědou 💡, ne volat dev_next.
- Z-142 – VRÁTIT: (f) Trh je pořád jen scéna a malý štítek „Level 2/3“, chybí přepínač levelů i učení, na telefonu i na monitoru. Pod scénou na telefonu je půl obrazovky prázdné.
- Z-143 – OK
- Z-144 – OK
- Z-145 – OK
- Z-146 – OK
- Z-147 – OK
- Z-148 – OK
- Z-149 – OK
- Z-150 – OK
- Z-151 – VRÁTIT: (c) Dům, postava i mazlíček jsou na monitoru 1366×768 pořád jeden úzký sloupec uprostřed rozmazané mapy, ne dva sloupce. Tlačítko „Practice“ a spodní karta jsou useknuté u dolního okraje rámu.
- Z-152 – OK
- Z-153 – OK
- Z-154 – OK
- Z-155 – OK
- Z-156 – OK
- Z-157 – OK (k ránu dne 2 viz nález 2)
- Z-158 – OK
- Z-159 – OK
- Z-160 – OK. Dny ve hře s limity, Pixel 5, en:
  - den 1: startovní slova (Pozdravy, Lidé), L1, postava, L2, mazlíček, „Rex je doma“, „Pro dnešek hotovo“, noční město;
  - den 2: L3, dům L1, tělo L1, pak zamčeno;
  - den 3: L4, hned test kap. 1, dům L2, mazlíček L1, pak zamčeno.
  
  Ranní okno nabízí „⭐ Nová slovíčka: Rodina, Doma a zvířata“. Ke slabým místům viz nálezy 1–6.

Dnešní úpravy:
- Noční město – OK (nález 4).
- 7 kroků učení vět s Poznej a Doplň – OK (nález 3).
- ‹ Zpět mezi kroky – OK.
- Opakovací věty v Napiš od 0 teček – OK.
- Barvy u mazlíčka – OK (nález 7).
- Menší lišta Nakrmit na počítači – OK.
- Nové kartičky – OK.
- Jednotná ikona mikrofonu – OK (Řekni i Napiš).

## Nové nálezy
1. **Tempo po testu kap. 1 (Z-160)** – Den 4 skončil ve hře po jediném levelu gramatiky (6 položek, asi 5 minut) a hned „Pro dnešek hotovo“. Mezi testem kap. 1 a testem kap. 2 totiž není otevřený žádný level budovy a pace_sim ukazuje totéž pro dny 4–6. Zoo a trh přijdou až na den 8. – Otevřít 1–2 levely budov na bránu 1.25 / 1.5 (např. dům L3, mazlíček L2 Barvy po kap. 2 L1–L2), nebo když žádný level budovy není otevřený, povolit 2 levely gramatiky.
2. **Ranní okno, den 2 a 3** – „Dnešní postup“ a „Dnes se naučíš“ ukazují jen gramatiku. Dům L1 a tělo L1 se otevřou až po L3, takže ráno o nich hráč neví. Totéž platí na den 3 pro dům L2 a mazlíček L1, které se otevřou až po testu. – Ráno vypsat i levely, které se dnes otevřou po gramatice („pak 2 levely slov: Dům – Věci, Tělo“).
3. **Učení vět, krok Poznej** – Mezi možnostmi je negramatická věta „Is you men?“ (kap. 3 L1). Začátečník tak vidí a slyší špatný tvar. – Rušivé možnosti brát jen ze správných vět levelu (Are we men? / Am I a man?), ne skládat nové.
4. **Noční mapa, konec dne 2** – Krmení je připomenuté třikrát najednou: banner „Rex má hlad – nakrm ho ještě dnes“, bublina „Nakrmit: Rex · zopakovat 5 slov“ přes dům a spodní lišta „Rex is hungry!“. Pod tím je „Ráno tě čeká: Rex krmení“, což si odporuje. V noci navíc létá motýl. – Nechat jen banner s tlačítkem Nakrmit, bublinu a lištu v noci skrýt, motýla v noci nepouštět.
5. **Karta „Pro dnešek hotovo“** – Po ☀️ (nový den) se ráno dne 3 ukázala ještě včerejší karta „Pro dnešek hotovo – Zítra pokračujeme“ (dayCardSoon doběhl až po změně dne). – Před zobrazením karty ověřit, že je dayLocked() pořád pravda pro dnešní den.
6. **Krmení s málo slovy** – Nápis slibuje „zopakovat 5 slov“, ale když hráč zná méně slov, je jen „1/2 · slabé slovo“. Při prvním krmení navíc tip „Nevíš? Podrž žárovku…“ zakryje zadání, takže není vidět, co psát. – Text „zopakuj N slov“ podle skutečného počtu, tip posunout pod pole.
7. **Mazlíček, Barvy** – Štítky jsou v ženském rodě (černá, hnědá, bílá), ale věty jsou „Nos je černý.“ a „Ucho je hnědé.“. – Štítky barev psát v základním tvaru (černý, hnědý, bílý) jako jinde.
8. **Mazlíček L1 (pes)** – Štítek „paw / tlapka“ ukazuje na misku (telefon i monitor), trvá z minula. – Bod v content/buildings/pet.js:21 posunout na tlapku (jako „white“ v Barvách).
9. **tests/speak_check.py** – Pořád padá na `Timeout` při čekání na `.spkbtn`. – Opravit test podle nového kroku Řekni.
10. **Test kapitoly** – Rušivé možnosti jsou z jiných kategorií („mezi“ má dresses / he / she, „to“ má celé věty), takže odpověď jde uhodnout. Trvá z minula. – Možnosti brát ze stejného druhu slov.
11. **js/screenid.js:53** – `clipboard.writeText` bez `.catch` hodí na malém telefonu chybu JS „Write permission denied“. – Přidat `.catch(()=>{})`.
12. **Výběr postavy** – Podtitulek „Chlapec, nebo dívka?“ nesedí s kartami „kluk / holka“ a pokyn je tam třikrát. – Jedna věta a „Kluk, nebo holka?“.
13. **Uznávané odpovědi** – Pořád platí z minula:
    - „Je to muž?“ bere jen „Is he a man?“;
    - „Je vedle domu.“ bere jen She;
    - „Kdo je tvoje matka?“ nebere mum;
    - ve španělštině chybí ¡Buenos días!, el inodoro a el armario.
    
    – Viz minulý seznam.
14. **Bonusová slova** – Emoji zavádějí: curtain 🪟 vypadá jako window a hoodie 👕 jako T-shirt; chybí 34 obrázků. – Do dodání obrázků dát u těchto slov jen text.
15. **Dům, Kalendář na monitoru** – Štítky měsíců a ročních období se překrývají (spring pod year, autumn pod April). – Rozmístit jako na telefonu.
