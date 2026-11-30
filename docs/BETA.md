Beta test 30. 11. 2026 01:02, verze 11300049, commit fcae9d7

Automatický průchod prošel všech 10 kapitol bez JS chyb a bez zaseknutí; Z-01, Z-02 a Z-04 až Z-07 jsou OK, Z-03 vracím kvůli malým dotykovým cílům parcel. Nových nálezů je 14, z toho 3 závažnější (zdvojená slova farma/zoo, nekonečné opakování za mince, sklizeň nepřijme jednotné číslo).

## Ověření úkolů
- Z-01 – OK (nová široká mapa bez hradby, 6 vnitřních + 2 vnější parcely, budovy sedí na parcelách)
- Z-02 – OK (na startu je vidět jen hlavní budova, ostatní parcely kryje tráva s cedulkou 🔒, odkrývají se při stavění)
- Z-03 – VRÁTIT: cedulky zamčených parcel jsou na telefonu jen 39×39 px (360×740), 42×42 px (390×844) a 44×44 px (412×915), tedy pod 48×48 px. Šipky ‹ › mají 44×44 px. Budovy jsou v pořádku (dům 117×150 px), start je vystředěný na hlavní budovu, šipky i tah posouvají. Monitor 1366×768 a 1920×1080 je OK. Drobnost: na telefonu naležato (844×390) je mapa 2000 px široká a po otočení se znovu nevystředí.
- Z-04 – OK (texty „Otevře se po kapitole N – název“ v panelu, levelech i po klepnutí na cedulku; zkratky A2/ch2 nikde). Viz ale nález 5 („brzy“).
- Z-05 – OK (ukazatel +X/h, přehled s budovami, Jídlem a Dopravou, mince u budov na mapě, Vybrat vše; sklad se po 50 h zastavil na 24 h příjmu, údržba se odečetla)
- Z-06 – OK (posun eco.active o 50 h: zoo 4→2 ⭐, shop 3→1 ⭐, nikdy pod 1; zobrazí se „Vítej zpět“; opakovací lekce dá +1 ⭐)
- Z-07 – OK (farma se staví po kapitole 3, levely Pole / Zvířata / Zahrada po kap. 3–5 a jejich věty odpovídají gramatice; výsev za 5 🪙; po posunu farm.t o 9 h ukazuje 2 sklizně a sklizeň přidala 24 jídla)

## Nové nálezy
1. Farma L2 „Zvířata“ × Zoo L1 „Farma“ – cow, pig, sheep i slepice jsou v obou budovách, takže farma L2 přináší jen 3 nová slova. Navíc je slepice v zoo „chicken“ a na farmě „hen“, takže druhý tvar se nikde neuzná. – Zoo L1 nahradit jinými zvířaty (např. Pets / Forest: fox, bear, deer…) a slepici všude přijímat jako „hen|chicken“.
2. Opakovací lekce (🔁 Opakovat slova) – jde opakovat bez omezení a každé kolo dá +1 ⭐ a +3 🪙. Hvězdy jsou hned na 5 a mince jdou „vyfarmit“ na pěti známých slovech. – Odměnu dát jen jednou za budovu a den (nebo jednou za 4 h), další kola nechat bez mincí.
3. Sklizeň na farmě – napíše-li hráč „apple“, dostane „Zkus to znovu“, uznává se jen „apples“. U dýně se v levelu učí „pumpkin“, ale sklizeň chce „pumpkins“. – Při sklizni uznávat jednotné i množné číslo (v en i es) a v zadání napsat „jablka (množné číslo)“.
4. Banner nové budovy u farmy – český podtitul zní „Nová budova: obchod!“. – Doplnit název farmy (stejně jako u zoo, kde je to správně).
5. Panel budov – 6 dlaždic „🔒 brzy“ (Market, Bus stop, Café, School, Doctor, Station) zabírá na telefonu dva řádky nad mapou a pro začátečníka nic neříká. Na monitoru jsou navíc nahoře a postavené budovy až dole. – Neimplementované budovy schovat nebo sbalit do jednoho řádku „Další budovy brzy“, postavené a dostupné řadit nahoru.
6. Mapa na telefonu po stavbě – štítky se překrývají se šipkami ‹ › (Farm „Harvest ready ×2“ pod pravou šipkou, „A pet for you!“ pod levou). Mince u obchodu („🪙 3…“) jsou uříznuté u okraje. – Šipky zprůhlednit nebo štítky u okraje odsunout dovnitř.
7. Výsev na farmě – tlačítka plodin jsou jen česky (jablka, mrkve…). – Ukázat i anglický název, ať se slovo procvičí už při výsevu.
8. Farma L2 – vejce a mléko se „zasévají“ na pole, což začátečníka mate. – U zvířat místo výsevu použít „nakrmit“ (krmivo za mince) a výnos z nich brát jako vejce/mléko.
9. Ekonomika před farmou – od kapitoly 1 do 3 je pokrytí jídlem 0 a příjem zoo i obchodu je napořád poloviční, i když hráč nemůže nic dělat. – Do postavení farmy počítat pokrytí 1 (nebo dát startovní zásobu jídla).
10. Hodnocení ⭐ – Z-06 počítá i se zásobami, ale ⭐ teď zvedají jen levely a opakování. Hodnocení farmy a domu se nezobrazuje vůbec. – Doplnit bonus za plný sklad jídla (např. pokrytí ≥ 1) a farmě dát ⭐ za včasné sklízení.
11. Průvodce hrou (📖) – chybí v něm ekonomika (mince za hodinu, ⭐, Vybrat vše, farma, sklizeň). – Přidat krátkou sekci „🪙 Město vydělává“.
12. Kap. 8 L4 – „What time is it?“ používá neprobrané slovo time. – Přidat „čas / time“ do L1 Čas nebo vysvětlit v tipu jako pevnou frázi.
13. Pet L3 „Má“ – věta „It has brown fur.“ používá hnědou, kterou hráč nikde neprobral. – Přidat brown do barev v obchodě nebo větu změnit na black. Kontrola osnovy hlásí i tail, ear a nose v Pet L2. To je planý poplach: slova jsou štítky v Pet L1 a L1 i L2 se otevírají po stejné kapitole, takže je potřeba upravit skript. Ostatní nálezy kontroly (This/That, čísla 7–10, fráze v obchodě) jsou v pořádku jako pevné fráze nebo slova vysvětlená v tipu.
14. Dev lišta na farmě ukazuje „undefined · L 1/3“ (v devbaru chybí název farmy). Tlačítko nábytku v obchodě má zkratku „🔒 Level 4“. – Doplnit „Farma“ a napsat „Otevře se po 4. levelu obchodu“.

Pozn.: Z-08 je částečně (populace, spotřeba, doprava „ruce“ 10/den fungují, chybí nákup trakaře a povozu). Z-09 a Z-10 zatím nejsou hotové.
