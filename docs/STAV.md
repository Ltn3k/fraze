# Stav aplikace

Web: https://ltn3k.github.io/fraze/ · Repozitář: Ltn3k/fraze · Výchozí stav sepsán 29. 11. 2026 (commit 61ddd63).

## Co appka obsahuje
- **Frázový trenér** – 300 frází, kategorie A–E × 20 levelů po 3 větách; čeština → angličtina / španělština (japonština odložena). Kontrola odpovědí, nápověda podržením, 2× správně = postup.
- **Slovník** – 300 slovíček (`words.js`).
- **Hra „Moje město“** (`city.js`, `curriculum.js`) – ilustrovaná mapa, postava, mazlíček, mince.
  - **Hlavní budova = gramatika A1**: 10 kapitol × 4 levely, „Jak se to tvoří“, skládání vět, test na konci kapitoly.
    1 Já a ty · 2 Kdo, co, kde · 3 My a oni · 4 Rodina a mít · 5 Kde to je · 6 Popis · 7 Chci a mám rád · 8 Můj den · 9 Ve městě · 10 Umím a můžu
  - **Budovy se slovíčky**: dům (místnosti po levelech), zoo (po kapitole 1, čísla), obchod (po kapitole 2, barvy, nákup nábytku cestou s mazlíčkem), mazlíček jako odměna za kapitolu 4.
  - Učení nové látky: ukázat → spojit přetažením → napsat 2×.
  - Tlačítka anglicky s malým českým překladem, od kapitoly 6 jen anglicky.
  - Průvodce hrou (📖), reset hry od nuly, dev režim (šipky mezi levely, přeskočení kroku).
- **Automatické testy** `tests/` – kontrola osnovy (slova, která hráč ještě nezná) + průchod celou hrou v prohlížeči se screenshoty.

## Známé otevřené věci
- Kontrola osnovy hlásí 22 vět se slovy, která hráč v daném místě ještě neprobral (část jsou záměrné pevné fráze, např. „I want to buy…“ v obchodě).

## Historie změn (doplňuje vývoj, nejnovější nahoře)
- 29. 11. – reset hry od nuly, automatický beta test, kapitola 3 přepracována (my/oni, zápor, množné číslo)
