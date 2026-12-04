# Spolupráce tří chatů (Fraze)

Chaty spolu přímo mluvit neumí. Spojuje je tahle složka `docs/` v repozitáři – každý ji čte a každý v ní mění jen „svůj“ soubor.

| Role | Kde běží | Čte | Zapisuje |
|---|---|---|---|
| 🧠 **Brainstorm** (produkt, plán) | chat v projektu Fraze | vše + kód | `ZADANI.md` (nové úkoly, priority), `STAV.md` (přehled) |
| 🛠 **Vývoj** | chat „Učení frází v jazycích“ | `ZADANI.md`, `BETA.md` | kód + stav úkolu v `ZADANI.md` + řádek do `STAV.md` |
| 🔍 **Beta tester** | naplánovaná úloha „Beta tester – Moje město“ (spouští ji **jen Jakub** – zprávou „test“ v brainstorm chatu, nebo tlačítkem Spustit) | kód, `ZADANI.md` | jen `BETA.md` |

## Koloběh

1. **Brainstorm** – s Jakubem probereme nápady. Co schválí, zapíšu do `ZADANI.md` jako úkol `Z-xx` se stavem **NOVÉ**.
2. **Vývoj** – Jakub ve vývojovém chatu napíše jen „vezmi zadání“. Vývoj si přečte `docs/ZADANI.md`, udělá úkoly **NOVÉ** (od nejvyšší priority), přepne je na **HOTOVO**, doplní `STAV.md`, pushne. Beta testera **nespouští** – to dělá Jakub ručně, když chce.
3. **Beta tester** (Jakub napíše „test“ v brainstorm chatu → brainstorm spustí úlohu se seznamem úkolů HOTOVO k ověření) – projde hru, ověří hotové úkoly a zapíše výsledek do `BETA.md` (úkoly OK / vrátit + nové nálezy).
4. **Brainstorm** – přečte `BETA.md`, s Jakubem rozhodne, co dál: úkol → **OVĚŘENO**, nebo vrátit (**VRÁCENO** s popisem), nebo nové nálezy převést na úkoly.

## Stavy úkolů
`NOVÉ` → `HOTOVO` (vývoj) → `OVĚŘENO` / `VRÁCENO` (po beta testu, potvrdí brainstorm). `ODLOŽENO` = nápad na později.

## Struktura kódu (Z-134)

Bez sestavování: `index.html` načte soubory v pořadí `LOAD([...])`, všechny sdílí globální rozsah.

| Kde | Co tam je |
|---|---|
| `content/story.js` | **příběh a brány**: milníky (mazlíček, zoo, trh, farma, obchod, kavárna) – po které kapitole se otevřou, co se dokončí „přes noc“ |
| `js/progress.js` | `PROG.gate(id)`, `PROG.open(id)`, `PROG.next()` – jediné místo, které odpovídá „je X otevřené?“ |
| `js/day.js` | denní porce (2 nové levely, den 1 bez limitu), „přes noc“ (stavba, zvíře, pole, ranní hlad), karta konce dne, Cesta městem (Z-132) |
| `js/speak.js`, `content/speak.js` | 🎤 mluvicí krok „Řekni to“ (rozpoznávání řeči v prohlížeči) a tabulka tempa podle kapitoly (Z-140) |
| `js/clock.js` | `CLOCK.now()`, `CLOCK.today()` – jedny hodiny hry; v dev režimu ☀️ = posun na další den |
| `content/tour.js` | prohlídka a bubliny seznámení (id, cíl, kdy se ukáže, text); přehrává je `js/onboarding.js` |
| `content/buildings.js` | společné zkratky pro zápis levelů budov (T3, SX, ZT…), brány levelů `TGATE`, nábytek |
| `content/buildings/<budova>.js` | levely jedné budovy: `living` (dům), `body` (já), `pet`, `market` |
| `content/zoo/levels.js`, `content/zoo/animals.js` | levely zoo; zvířata, výběhy a karty |
| `content/farm.js`, `content/starter.js`, `curriculum.js` | farma, startovní slova, hlavní budova (kapitoly) |

**Přidat budovu:** milník do `content/story.js` (kind `build`, kapitola), levely do `content/buildings/<id>.js` (`TOPIC.<id> = [...]`, brány do `TGATE.<id>`), soubor do `LOAD` v `index.html`.
**Přidat milník:** řádek do `STORY`; kód se ptá jen přes `PROG.open("<id>")`.
**Přidat bublinu seznámení:** řádek do `TOUR` (`at: "start" | "map" | "lesson"`, `sel` = cíl, `t` = text); ukáže se sama, až cíl poprvé uvidí.
**Čas:** nikdy `Date.now()` přímo, vždy `CLOCK.now()` (kvůli „přes noc“ a dev posunu dní).
