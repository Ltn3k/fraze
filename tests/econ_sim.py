#!/usr/bin/env python3
"""Simulace jídla (Z-25): hráč sklízí 2× denně, trakař od kap. 3, povoz od kap. 7, 1 zvíře za kapitolu.
Čísla odpovídají ECO v city.js (výnosy polí, porce, doprava). Výstup: pokrytí lidí a zvířat po kapitolách."""
T = {1: 10, 2: 18, 3: 36}            # výnos sklizně (porce) podle úrovně plodin
anim = [1, 2, 4, 1, 2, 4, 2, 1]       # porce za 4 h u kupovaných zvířat
for ch in range(3, 11):
    prod = 4 * T[1] * 2 if ch == 3 else 4 * T[1] * 2 + 2 * T[2] * 2 if ch == 4 else 8 * T[3] * 2
    P = 2 + 3 + 2 + 3 + (2 if ch >= 5 else 0)   # dům, zoo, trh, farma, obchod
    people, animals, cap = P * 6, sum(anim[:ch - 2]) * 6, 100 if ch < 7 else 250
    cov = min(1, prod / (people + animals))
    print(f"kap. {ch}: produkce {prod}/den, lidé {people}, zvířata {animals}, doprava {cap} -> "
          f"pokrytí lidé {min(cov, cap / people):.2f}, zvířata {cov:.2f}")
