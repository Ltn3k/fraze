Beta test 30. 11. 2026 07:58, verze 11300743, commit bdbb632

Automatický průchod prošel všech 10 kapitol bez JS chyb a bez zaseknutí. Ze 16 úkolů k ověření je 13 OK a 3 vracím (Z-10, Z-18, Z-23). Nových nálezů je 15, nejzávažnější je, že košík neuveze tolik jídla, kolik obyvatelé potřebují, takže od postavení farmy je město trvale o hladu.

## Ověření úkolů
- Z-03 – OK (cedulky parcel 57×59 px na 360×740, 61×64 na 390×844 a 65×68 na 412×915; šipky 48×48 px; při startu je mapa vystředěná a po otočení telefonu se znovu vystředí; monitor bez posouvání)
- Z-08 – OK (trakař 80 🪙 a povoz 200 🪙 v přehledu příjmu, nákup napsáním slova)
- Z-09 – OK (zakázky u Trhu a Zoo, bublina ❗ na mapě, splnění „three apples“ z jídla na skladě)
- Z-10 – VRÁTIT: budovy podle úrovně nemění vzhled, úroveň je vidět jen jako štítek „úr. 2“ v přehledu. Výzdoba je na mapě skoro neviditelná: strom, lavička a fontána jsou emoji o velikosti 13 px kolem hlavní budovy a fontánu zakrývá štítek Shop. Vylepšení, nákup výzdoby napsáním slova i správce fungují.
- Z-11 – OK (Trh po kap. 2 s ovocem, barvami a cenami, Farma po kap. 3 s textem „Trh potřebuje zboží“, Shop po kap. 5; kontrola osnovy hlásí 3 nálezy, žádný v trhu, farmě ani obchodě)
- Z-12 – OK (Zoo L1 Les; kráva, ovce a slepice jsou jen na farmě; uznává se hen i chicken)
- Z-13 – OK (scéna farmy, 8 polí s cílem 139×57 px, výběr plodiny EN + CZ, cena, čas a výnos, ikona a název na poli)
- Z-14 – OK (kráva, ovce a slepice se kupují a krmí; vidět v ohradách)
- Z-15 – OK (sklizeň uznala jednotné „potato“; před první sklizní se ukáže kartička slova)
- Z-16 – OK podle zadání (👥 v liště, porce za 4 h i za den, košík 40, trakař 100, povoz 250). Čísla ale nesedí, viz nález 1.
- Z-17 – OK (odměna jednou za budovu a den, pak hláška „Dnes už odměna byla…“)
- Z-18 – VRÁTIT: na monitoru (šířka ≥ 860 px) má panel budov `flex-direction:column-reverse`, takže je pořadí obrácené. Nahoře je „Další budovy přibudou…“, pod ní zamčená Café a postavené budovy jsou až dole. Na telefonu je pořadí správné.
- Z-19 – OK (bannery podle budovy, dev lišta „Farma“, nábytek „Otevře se po 4. levelu obchodu“)
- Z-20 – OK (sekce „🪙 Město vydělává“ existuje; nepřesnosti viz nález 9)
- Z-21 – OK („čas / time“ v kap. 8 L1, brown v barvách na trhu, falešné nálezy tail/ear/nose zmizely)
- Z-22 – OK (scéna zoo na výšku i na šířku, 8 výběhů po levelech, nákup za 30/60/120 🪙 napsáním názvu, návštěvníci, krmení a hlad; přehled ukazuje zvířata, návštěvníky a jídlo). Problémy s ekonomikou viz nálezy 1, 4 a 5.
- Z-23 – VRÁTIT: ve španělštině se u 5 zvířat ženského rodu na kartě neukáže mezera. Jde o řádek „Popis“ (kap. 6): jirafa „Es muy alta“, cebra a foca „rápida“, serpiente „larga“, tortuga „lenta“. Za první tvar odpovědi („alto“, „rápido“…) se nic nedosadí, takže hráč vidí celou větu i s odpovědí a při výběru ze 3 se nabízí špatný tvar „alto“. Mezeru je potřeba hledat podle tvaru, který ve větě opravdu je. V angličtině je celá karta až po kap. 10 v pořádku, tabule 📋 i bonus +10 % fungují.

## Nové nálezy
1. Ekonomika jídla: košík uveze 40 porcí za den, ale obyvatelé po postavení farmy (kap. 3) potřebují 60 a po obchodě 72 porcí za den. Pokrytí je proto nejvýš 0,55–0,67 i s plným skladem, příjem je trvale snížený, zvířata v zoo mají stále hlad (−1 ⭐ denně) a bonus ⭐ za plné zásoby nikdy nepřijde. Trakař jde koupit až po kap. 5. – Zvednout košík aspoň na 80 porcí za den, nebo trakař zpřístupnit hned s farmou.
2. Farma po postavení (kap. 3): sklad jídla začíná na 0, takže pokrytí hned spadne z 1 na 0 a příjem všech budov se sníží na polovinu dřív, než hráč stihne poprvé sklidit. – Při postavení farmy dát startovní zásobu (např. 1 den porcí), nebo počítat pokrytí 1, dokud hráč nesklidil poprvé.
3. Zoo, nákup prvního zvířete: protože je sklad prázdný, hned po koupi se objeví „⚠️ zvířata mají hlad“ a zoo ztratí 1 ⭐ (5 → 4). Pro začátečníka je to trest za správný krok. – Prvních 24 h po koupi zvířete hlad nepočítat, nebo k prvnímu zvířeti dát krmení zdarma.
4. Zoo bez zvířat vydělává +0,0/h. Automatický hráč došel na konec A1 s prázdnou zoo a nic ho ke koupi nevedlo. Po dokončení Zoo L1 chybí výzva. – Po otevření výběhu ukázat banner „Kup první zvíře – liška za 30 🪙“ a do 📖 doplnit, že zoo vydělává jen zvířaty.
5. Zoo, příjem při hladu: hlad poloviční návštěvnosti se násobí ještě obecným násobitelem jídla (0,5–1), takže hladová zoo dostává jen 25 %. – U zoo násobitel jídla nepoužívat, protože hlad už je započtený v návštěvnících.
6. Karta zvířete, doplňování psaním: zadání zní „Write in English: Jí maso. Spí ve dne.“, takže to vypadá, že se má napsat celá věta, ale uzná se jen chybějící slovo. – Napsat „Doplň chybějící slovo“ a zvýraznit to české slovo, které se doplňuje.
7. Výběh v zoo: zvířata, která už hráč zná ze Zoo L1 a L2 (bear, wolf, fox, deer, lion…), mají v nabídce místo anglického názvu „?“. – Anglický název ukázat u každého zvířete, které se hráč už naučil v levelech zoo.
8. Panel budov po kap. 7 až 10: u Café stále stojí „🔒 Otevře se po kapitole 7 – Chci a mám rád“, i když hráč kapitolu 7 dávno dokončil, a Café se nikde postavit nedá. – Dokud Café není hotová, psát „Připravujeme“, nebo ji schovat do dlaždice „Další budovy…“.
9. Průvodce 📖 a přehled příjmu: text „Za den bez hraní klesne nejvýš o 1 ⭐“ neodpovídá kódu, protože ⭐ klesne o 1 za každý celý den. 📖 navíc nezmiňuje zvířata v zoo, karty ani „🛠️ Za co utrácet“. Věta „Tvůj dům uprostřed mapy je hlavní budova“ se plete s budovou Dům (House). – Opravit na „−1 ⭐ za každý den“, doplnit odstavec o zoo a utrácení a hlavní budovu nenazývat domem.
10. Mapa: štítek „✓ Market all done“ překrývá jmenovku postavy „Tester“, na telefonu i na monitoru. – Štítek trhu posunout pod budovu nebo jmenovku odsunout.
11. Stavění obchodu (kap. 5, telefon): při výzvě „Přetáhni ji… na volné místo“ byla mapa posunutá úplně doleva, volná parcela nebyla vidět a automatický test ji přetažením nenašel. – Při výzvě ke stavění mapu automaticky posunout na první volnou parcelu.
12. Osnova: Zoo L1 („This is a fox.“, „That is a wolf.“) a Dům L1 („This is a wall.“) se otevírají po kap. 1, ale this/that se učí až v kap. 2. – Věty změnit na „It is a fox.“, nebo this/that vysvětlit v tipu levelu.
13. Obsah, překlepy v uznávaných odpovědích: Zoo L4 uznává „I've got got five flies.“, Shop L3 uznává „Here you're.“ (nesprávná angličtina). Body L3 překládá čepici „hat“ jako „la gorra“ (gorra je kšiltovka, klobouk je sombrero). – Překlepy smazat a ve španělštině přidat „el gorro“ nebo „el sombrero“.
14. Obsah, návaznost slov: Zoo L5 učí „turtle / tortuga“, ale ve výběhu Poušť je „tortoise“. „Shoes“ se učí v Me L3 i v Shop L1 a „pear“ na Trhu L1 i na Farmě L3. Plodina „beans / fazole“ je v nabídce výsevu, ale žádný level ji neučí. Výběhy se otevírají levely zoo, jejichž zvířata do nich nepatří (bazén s tučňákem po L3 „Čísla“ s velrybami). – Sjednotit turtle/tortoise, duplicitní slova nahradit novými a beans přidat do Farmy L1 nebo L3.
15. Drobnosti: v testu 10 je otázka „sport → sport“ (stejné slovo v obou jazycích). Na farmě jsou štítky zvířat jen česky („+ kráva“) a koupě krávy neukáže „cow“. Tlačítko „🔁 Opakovat slova (+1 ⭐)“ slibuje odměnu i po dnešní odměně. V „Za co utrácet“ stojí „potřeba 2 hotových levelů“ a vylepšení zoo bez zvířat nic nepřidá. – Shodná slova do testu nedávat, štítky psát „cow / kráva“, po odměně psát „(dnes už bez odměny)“, opravit na „2 hotové levely“ a u zoo bez zvířat vylepšení skrýt.
