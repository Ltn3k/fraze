# Testy hry

Testy běží samy na GitHubu při každém nahrání na `main` (záložka **Actions**, u commitu ✅ nebo ❌).
Průchod ve španělštině a na malém telefonu běží každou noc. Ručně je spustíš na GitHubu: **Actions → Testy → Run workflow**,
zaškrtni „Spustit i průchod ve španělštině a na malém telefonu“.

## Spuštění na počítači

Potřeba: Python 3 a Node.js 18+. Prohlížeč pro testy se nainstaluje jednou:

```
pip install playwright pillow
python3 -m playwright install chromium
```

Všechno najednou (asi 25 minut, výsledky v `tests/out/`):

```
bash tests/run_all.sh            # CHAPTERS=3 bash tests/run_all.sh = kratší průchody
```

Jednotlivě:

| Příkaz | Co hlídá | Prohlížeč | Čas |
|---|---|---|---|
| `node --test tests/node/*.test.js` | kontrola odpovědí, množné číslo, chytré opakování, doplnění poškozeného stavu, ekonomika, obsah, zaměnitelné obrázky (Z-114), zdroje slov miniher a startovní slova (Z-115), „Jeden → víc“ bez číslovek a barev (Z-123, plural.test.js), brány a hodiny (Z-134, progress.test.js), denní porce a přes noc (Z-132, day.test.js) | ne | 1 s |
| `python3 tests/curriculum_check.py` | věty jen se slovy, která hráč už zná (osnova), čte obsah v node | ne | 1 s |
| `node tests/node/econ_sim.js` | simulace jídla a hodnocení ⭐ na skutečném kódu (ECO, PROG, ecoTick, posun hodin CLOCK) – Z-134 f | ne | 1 s |
| `node tests/node/pace_sim.js` | tempo příběhu při porci 2 levelů denně; selže, když den nekončí háčkem „přes noc“ (Z-132) | ne | 1 s |
| `python3 tests/speak_check.py` | 🎤 Řekni to s podvrženým SpeechRecognition: správně, špatně („Slyšel jsem…“), 3× chyba → Napsat, „🙊 Teď nemůžu mluvit“, bez podpory = psaní (Z-140) | ano | 20 s |
| `python3 tests/contrast_check.py` | čitelnost textu: kontrast ≥ 4.5:1 a zadání ≥ 20 px na všech obrazovkách (telefon světlý i tmavý režim, monitor, en i es) – Z-128; stejnou kontrolu (`tests/contrast.js`) dělá playthrough na každém snímku | ano | 8 min |
| `python3 tests/emoji_check.py` | žádné emoji místo obrázku | ano | 20 s |
| `python3 tests/state_check.py` | poškozená uložená hra nespadne na prázdnou plochu | ano | 15 s |
| `python3 tests/screen_check.py` | obrazovka se neposouvá (mapa, farma, zoo, dům, trh, postava, mazlíček), ukazatel seznámení, mince a zamčené budovy jdou klepnout prstem, prohlídka prostředí a postava až od svého představení (Z-117, Z-118), uložení levelu domu (Z-116) (Pixel 5, 360×740) | ano | 40 s |
| `python3 tests/typing_check.py` | psaní na telefonu (390×844 a 360×740) | ano | 40 s |
| `python3 tests/playthrough.py --lang en --device pixel5` | průchod hrou jako nový hráč (screenshoty, chyby, zaseknutí, přetečení) | ano | 8 min |
| `python3 tests/visual_check.py` | pevné obrazovky se zastaveným časem (pro porovnání před a po změně kódu) | ano | 30 s |

`playthrough.py` umí `--lang en|es`, `--device pixel5|small` (360×740) a `--chapters N`.

## Porovnání před a po změně (přestavba kódu)

`visual_check.py` zastaví čas a náhodu, takže stejný kód vykreslí stejné obrazovky. Porovná obrázky (pixely),
obsah stránky a vypočtené styly všech prvků:

```
git worktree add /tmp/base <commit-před-změnou>
python3 tests/visual_check.py --root /tmp/base --out /tmp/v_pred
python3 tests/visual_check.py --out /tmp/v_po
python3 tests/visual_check.py --compare /tmp/v_pred /tmp/v_po
```

## Unit testy v node

`tests/node/load.js` načte hru bez prohlížeče: soubory v pořadí z `index.html`, zástupnou stránku a stav, který test zadá.
Všechna jména hry jsou pak dostupná: `const G = require("./load.js")(stav); G.check(...)`, `G.SR`, `G.ECO`, `G.C()`.
`tests/node/eval.js` vyhodnotí funkci nad takto načtenou hrou (používá ho `curriculum_check.py`).

Výstupy jsou v `tests/out/` (není v gitu).
