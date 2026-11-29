# Zadání pro vývoj

Píše brainstorm chat po dohodě s Jakubem. Vývoj mění jen sloupec Stav (a případně poznámku). Priorita: P1 nejdřív.

| ID | Priorita | Úkol | Stav | Poznámka |
|---|---|---|---|---|
| Z-01 | P1 | **Nová mapa vesnice.** Nahraď `img/map.webp` novou širokou mapou `img/map-vesnice.webp` (2688×1520, 16:9, bez hradby, 6 parcel kolem hlavní budovy a 2 parcely venku vlevo a vpravo, okružní cesta). Přepočítej pozice parcel a hlavní budovy podle nového obrázku. Všechny efekty a popisky, které počítaly s hradbou, branou a věžemi, odstraň. Dvě vnější parcely zatím zůstanou zamčené (Lékař, Zastávka – viz PLAN.md). | NOVÉ | |
| Z-02 | P1 | **Postupné odkrývání.** Na začátku hry je vidět jen hlavní budova. Ostatní parcely jsou zakryté (mlha nebo tráva) a odkrývají se až s budovou, která se otevírá po dané kapitole. | NOVÉ | |
| Z-03 | P1 | **Mapa na monitoru a telefonu.** Na monitoru má mapa využít šířku obrazovky. Méně prázdného místa po stranách, spodní lišta nižší nebo kompaktnější. Na telefonu (od cca 360 px šířky) se mapa zobrazí tak velká, aby každá budova a parcela byla dotykový cíl aspoň 48×48 px. Do stran se posouvá šipkami vlevo/vpravo i tahem prstem, při startu je vystředěná na hlavní budovu. Otestovat na 360×740, 390×844, 412×915, 1366×768, 1920×1080. | NOVÉ | |
| Z-04 | P2 | **Srozumitelné odemykání.** U každé zamčené parcely, budovy a levelu napiš lidsky, kdy se otevře, např. „🔒 Otevře se po kapitole 2 – Kdo, co, kde“. Nikde nepoužívej zkratky typu „A2“, „ch2“. To platí i pro panel budov a pro tooltip nebo klepnutí na zamčenou parcelu na mapě. | NOVÉ | |
