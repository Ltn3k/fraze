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
