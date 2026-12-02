#!/usr/bin/env python3
"""Simulace jídla (Z-25): hráč sklízí 2× denně, trakař od kap. 3, povoz od kap. 7, 1 zvíře za kapitolu.
Čísla odpovídají ECO v js/eco.js (výnosy polí, porce, doprava). Výstup: pokrytí lidí a zvířat po kapitolách."""
T = {1: 10, 2: 18, 3: 36}            # výnos sklizně (porce) podle úrovně plodin
anim = [1, 2, 4, 1, 2, 4, 2, 1]       # porce za 4 h u kupovaných zvířat
for ch in range(3, 11):
    prod = 4 * T[1] * 2 if ch == 3 else 4 * T[1] * 2 + 2 * T[2] * 2 if ch == 4 else 8 * T[3] * 2
    P = 2 + 3 + 2 + 3 + (2 if ch >= 5 else 0)   # dům, zoo, trh, farma, obchod
    people, animals, cap = P * 6, sum(anim[:ch - 2]) * 6, 100 if ch < 7 else 250
    cov = min(1, prod / (people + animals))
    print(f"kap. {ch}: produkce {prod}/den, lidé {people}, zvířata {animals}, doprava {cap} -> "
          f"pokrytí lidé {min(cov, cap / people):.2f}, zvířata {cov:.2f}")

# Z-72 hodnocení: start 2 ⭐, +1 ⭐ za práci (level/opakování/zakázka/sklizeň/karta), −1 ⭐ za den bez péče, rozsah 1–5.
# Příjem budovy = základ × (⭐ / 3). Scénáře 14 dní: pilný hráč (každý den 2 akce), průměrný (každý 2. den 1 akce), nehraje.
import re, pathlib
STAR0 = int(re.search(r"STAR0:\s*(\d)", (pathlib.Path(__file__).parent.parent / "js" / "eco.js").read_text()).group(1))
base = 10
for name, plan in (("pilný", lambda d: 2), ("průměrný", lambda d: 1 if d % 2 == 0 else 0), ("nehraje", lambda d: 0)):
    st, inc, hist = STAR0, 0.0, []
    for d in range(14):
        n = plan(d)
        st = max(1, min(5, st + n)) if n else max(1, st - 1)
        inc += base * 24 * st / 3
        hist.append(st)
    print(f"⭐ {name}: {' '.join(map(str, hist))} -> příjem za 14 dní {inc:.0f} 🪙")
assert STAR0 == 2, f"Z-72: budovy mají začínat na 2 ⭐, v ECO je {STAR0}"
