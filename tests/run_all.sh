#!/usr/bin/env bash
# Beta test hry: kontrola osnovy, psaní, poškozené stavy, emoji, ekonomika a průchod hrou na telefonu. Výsledky v tests/out/.
# Průchod (Z-101): Pixel 5 v en i es + malý telefon 360×740. CHAPTERS=3 zkrátí průchody.
set -u
cd "$(dirname "$0")/.."
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages -q playwright
python3 -m playwright install chromium >/dev/null 2>&1 || true
python3 tests/curriculum_check.py
python3 tests/typing_check.py
python3 tests/state_check.py
python3 tests/emoji_check.py
python3 tests/econ_sim.py
python3 tests/playthrough.py --chapters "${CHAPTERS:-10}" --lang en --device pixel5
python3 tests/playthrough.py --chapters "${CHAPTERS:-10}" --lang es --device pixel5
python3 tests/playthrough.py --chapters "${CHAPTERS:-10}" --lang en --device small
echo "Hotovo: tests/out/curriculum.md, typing.md, state.md, emoji.md, playthrough.md (en, Pixel 5), playthrough-es-pixel5.md, playthrough-en-small.md, shots*/"
