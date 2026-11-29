# Automatický beta test

- `tests/curriculum_check.py` – projde osnovu v pořadí, v jakém ji hráč potkává, a vypíše věty se slovy, která ještě nebyla probraná.
- `tests/playthrough.py` – zahraje hru od nuly jako nový hráč (telefon 390×844, pak pár obrazovek na monitoru), ukládá screenshoty a hlídá chyby, zaseknutí a přetečení.
- `tests/run_all.sh` – spustí obojí. `CHAPTERS=3 tests/run_all.sh` projde jen 3 kapitoly, `LANG_GAME=es` španělštinu.

Výstupy jsou v `tests/out/` (není v gitu).
