#!/usr/bin/env bash
# Všechny testy hry: unit testy (node), osnova, ekonomika, emoji, poškozené stavy, psaní a průchod hrou na telefonu.
# Výsledky v tests/out/. Průchod (Z-101): Pixel 5 v en i es + malý telefon 360×740. CHAPTERS=3 zkrátí průchody.
# Návratový kód 1, když některý test selže (pokračuje se i po chybě).
set -u
cd "$(dirname "$0")/.."
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages -q playwright pillow
python3 -m playwright install chromium >/dev/null 2>&1 || true
FAIL=0
t() { echo "── $*"; "$@" || { echo "❌ $*"; FAIL=1; }; }
t node --test tests/node/*.test.js
t python3 tests/curriculum_check.py
t node tests/node/econ_sim.js
t node tests/node/pace_sim.js
t python3 tests/typing_check.py
t python3 tests/state_check.py
t python3 tests/emoji_check.py
t python3 tests/screen_check.py
t python3 tests/contrast_check.py
t python3 tests/speak_check.py
t python3 tests/quiz_sheet.py
t python3 tests/playthrough.py ${CHAPTERS:+--chapters $CHAPTERS} --lang en --device pixel5
t python3 tests/playthrough.py ${CHAPTERS:+--chapters $CHAPTERS} --lang es --device pixel5
t python3 tests/playthrough.py ${CHAPTERS:+--chapters $CHAPTERS} --lang en --device small
echo "Hotovo: tests/out/curriculum.md, quiz_sheet.md + quiz_sheet-*.png (obrázek × odpověď), typing.md, state.md, emoji.md, playthrough.md (en, Pixel 5), playthrough-es-pixel5.md, playthrough-en-small.md, shots*/"
[ $FAIL = 0 ] && echo "✅ všechny testy prošly" || echo "❌ některé testy selhaly"
exit $FAIL
