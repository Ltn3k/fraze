Beta test 03. 12. 2026 14:50, verze 12031343, commit 63d30d3

Hra prošla všech 10 kapitol v en a es na Pixel 5 i v en na 360×740 bez JS chyb a začátek hry jsem znovu prošel na desktopu 1280×800 v es a všechny testy jsou zelené (osnova 0 nálezů, CI zelená). Z 27 úkolů k ověření je 25 OK a 2 vracím (Z-106, Z-118). K tomu mám 15 nových nálezů, nejvážnější je nesmyslný rámeček „tre → tres“ ve španělštině.

## Ověření úkolů
- Z-91 – OK (pořadí teď určuje Z-118: na mapě jde klepnout jen na hlavní budovu, mazlíček přijde po kap. 1, bubliny čekají na zavření oken)
- Z-95 – OK („hello“ i „thank you“ jsou celé)
- Z-96 – OK
- Z-97 – OK (state_check 8/8)
- Z-98 – OK
- Z-99 – OK
- Z-100 – OK (legenda „otázka / kdo, co · sloveso a zbytek věty · česky“)
- Z-101 – OK
- Z-102 – OK
- Z-103 – OK
- Z-104 – OK
- Z-105 – OK (na GitHubu u 63d30d3 prošly všechny joby)
- Z-106 – VRÁTIT: (c) Po 1. levelu čekají u hlavní budovy mince, a tak bublina „Tohle jsi ty!“ uskočí nad bublinu s mincemi až na horní parcelu (shot 009). Šipka pak míří na zamčenou ceduli asi 200 px nad postavou. Když se bublina vyhýbá mincím, má se posunout do strany nebo pod postavu a šipka má pořád mířit na postavu.
- Z-107 – OK (screen_check)
- Z-108 – OK („Nejdřív si projdi první slova (0/5)“)
- Z-109 – OK
- Z-110 – OK
- Z-111 – OK
- Z-112 – OK (ve startovních slovech ale ne všude, viz nález 6)
- Z-113 – OK
- Z-114 – OK (je tu ale nová zaměnitelná dvojice, viz nález 4)
- Z-115 – OK
- Z-116 – OK (černý puntík v „Poslouchej a ukaž“, číslice v pexesu 34+ px, test domu L1 → L2)
- Z-117 – OK (postava se na mapě objeví až v kroku představení; o umístění bubliny viz Z-106)
- Z-118 – VRÁTIT: (1) Hned po zadání jména vyskočí okno „Chapter 1: Me and you – Start“, i když je kapitola 1 ještě zamčená a čekají startovní slova. Okno kapitoly ukázat až při otevření kapitoly 1. (2) Z 7 bublin prohlídky ukazují na skutečnou věc jen 2 (hlavní budova, 📖). Mince a obyvatelé, 💡, truhla, 🔁 a dům na mapě nového hráče ještě nejsou, takže bublina visí uprostřed bez šipky a vysvětluje něco, co hráč nevidí. Tyto bubliny ukázat až ve chvíli, kdy se daná věc poprvé objeví (tipOnce), nebo ty ikony ukazovat od začátku. Na desktopu v es je to stejné.
- Z-119 – OK (zvuk se nezměnil, všechna „správně“ jdou přes SND.correct, ui-cheer se nepoužívá)
- Z-120 – OK

## Nové nálezy
1. Španělština, rámeček „Uno → muchos“ (js/plural.js levelPlurals) – v 7 levelech je nesmysl „tre → tres (→ tři hodiny)“. Je to i v domě L2 Čísla, který se otevírá po kap. 1, ještě před množným číslem. Na postavě L2 je navíc „naranja → naranjas (pomeranč → pomeranče)“, i když je tam naranja barva. – Číslovky a barvy z množného čísla vyřadit a přidat na to test.
2. Hlavičky obrazovek na telefonu – titulek se useká: zoo ukazuje jen „Z“ (vedle 5 čipů), dál „The farn“, „Chapter 3: w“, „Pozdr…“, „Listen and…“. – Titulek dát na samostatný řádek nebo čipy zmenšit či zalomit.
3. Dům L2 Čísla 1–10 (en i es) – tečka spojnice leží přes číslici, štítky se slovy se překrývají a 🔊 je pod dalším štítkem. Ve španělštině se v hlavičce slévá „NIVEL 2/10Números 1–10Čísla 1–…“. – Tečku dát vedle číslice, štítky rozestoupit a hlavičku zalomit.
4. Trh L3 Ceny – obrázky money a euros jsou skoro stejné (bankovky a mince) a jsou ve stejném levelu. – Přidat do CONFUSE, nebo money nakreslit jinak (např. prasátko).
5. Startovní slova – „6 slov / 4 slov / 3 slov“ místo „4 slova / 3 slova“. V Poznej s textovými kartičkami stojí „klepni na správný obrázek“, i když obrázek není. – Opravit skloňování a text upravit podle typu možností.
6. Startovní slova, „Poslouchej a ukaž“ (drills.js, režim a) – anglické slovo je v bílém tlačítku, ne v zeleném štítku podle Z-112. – Sjednotit se zeleným štítkem.
7. Scény zoo a farmy na Pixel 5 – obrázek má šířku 375 z 393 px, vpravo zůstává světlý pruh. – Scénu roztáhnout na celou šířku.
8. Farma – zámky u ohrad jsou prázdné bílé štítky jen s 🔒. – Doplnit text jako u polí („2. level farmy“).
9. Trh L3 „Kolik to stojí? Dvě eura.“ – uzná se jen „How much is it? It is two euros.“. – Přidat „How much is it? Two euros.“, „It's two euros.“ a „How much does it cost?“. Podobně v domě L9 doplnit „Is it seven o'clock? Yes.“.
10. Kap. 6 L3 „Je to dobrý kamarád.“ – uzná se i „It is a good friend.“, což o člověku anglicky nejde. – Nechat jen „He / She is a good friend.“.
11. Kap. 3 L2 Jeden a víc – učí se „friends“ a „children“, ale jednotné „friend“ přijde až v kap. 4 L1 a „child“ vůbec. – „friend“ přesunout do kap. 1–2, nebo místo něj dát slovo, které hráč už zná.
12. Zoo L3 Čísla – „Devět delfínů je tam / Nine dolphins are there / Nueve delfines están allí“ zní nepřirozeně. – Level dát až po kap. 5 a věty přepsat na „There are nine dolphins. / Hay nueve delfines.“.
13. Dům L3 a L4 – skříňka i skříň jsou španělsky „el armario“, takže v opakování a v testu jde o dvě stejné odpovědi. – Skříňku přeložit jako „el mueble de cocina“, nebo jedno ze slov vynechat.
14. Desktop 1280×800 – mapa nevyplní výšku okna (dole zůstane asi 115 px prázdného pruhu) a ikonky zamčených budov vpravo dole přečnívají přes pravý okraj mapy. – Mapu roztáhnout na výšku okna a ikonky držet uvnitř mapy.
15. Monitor 902_desktop_house – snímek ukazuje mapu, ne dům, takže test dům na monitoru vůbec nekontroluje. – V playthrough.py dům na monitoru opravdu otevřít a ověřit, že je otevřený.
