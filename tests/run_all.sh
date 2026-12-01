#!/usr/bin/env bash
# Beta test hry: kontrola osnovy + průchod hrou. Výsledky v tests/out/.
set -u
cd "$(dirname "$0")/.."
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages -q playwright
python3 -m playwright install chromium >/dev/null 2>&1 || true
python3 tests/curriculum_check.py
python3 tests/typing_check.py
python3 tests/emoji_check.py
python3 tests/econ_sim.py
python3 tests/playthrough.py --chapters "${CHAPTERS:-10}" --lang "${LANG_GAME:-en}"
echo "Hotovo: tests/out/curriculum.md, tests/out/emoji.md, tests/out/typing.md, tests/out/playthrough.md, tests/out/shots/"
