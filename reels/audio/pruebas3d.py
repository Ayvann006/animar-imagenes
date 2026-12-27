"""Pista original del Reel "Tres pruebas" en 3D: 27,6 s, 100 bpm, un golpe por cada caída.

Uso: python3 audio/pruebas3d.py public/pruebas3d.wav
"""
import sys

import numpy as np

from sintesis import FPS, SR, Pista, band, bell, guardar, hz, kick, pad, pluck, rng, slide, t, thud, tick

CORTES = GANCHO, CHICO, GRIS, LEJOS, PASA, CIERRE = 0, 126, 270, 414, 594, 720
FIN = 828
pista = Pista(FIN / FPS)
add = pista.add
at = lambda cuadro: cuadro / FPS


def palma():
    x = t(0.22)
    n = band(rng.standard_normal(len(x)), 900, 6500)
    return n * (np.exp(-x * 26) + 0.7 * np.exp(-np.abs(x - 0.012) * 260))


def bajo(m, d):
    x = t(d)
    f = hz(m)
    y = np.tanh(2.2 * (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)))
    return y * np.minimum(1, x / 0.006) * np.minimum(1, (d - x) / 0.03) * np.exp(-x * 2.2)


def ficha(m):
    """Clic de una letra que se levanta."""
    x = t(0.05)
    return (np.sin(2 * np.pi * hz(m) * x) + 0.5 * band(rng.standard_normal(len(x)), 2500, 9000)) * np.exp(-x * 95)


def sello():
    x = t(0.4)
    seco = band(rng.standard_normal(len(x)), 500, 5200) * np.exp(-x * 55)
    return 1.1 * seco + thud(58)[: len(x)]


def giro(d, vueltas):
    """Aire de algo que da vueltas."""
    x = t(d)
    return band(rng.standard_normal(len(x)), 300, 2600) * np.sin(np.pi * x / d) ** 2 * (0.45 + 0.55 * np.sin(np.pi * vueltas * x / d) ** 2)


def letras(cuadro, n, m=86, g=0.055):
    for i in range(n):
        add(ficha(m + (i * 5) % 12), at(cuadro + i * 0.8), g, pan=-0.5 + i / n, send=0.2)


DM, BB, F, C = (50, 57, 62, 65, 69), (46, 53, 62, 65, 70), (41, 53, 60, 65, 69), (48, 55, 60, 64, 67)
armonia = [
    (0, 72, DM), (72, 126, BB),
    (126, 198, F), (198, 270, C),
    (270, 342, DM), (342, 414, BB),
    (414, 504, DM), (504, 594, BB),
    (594, 666, F), (666, 720, C),
    (720, 774, BB), (774, 828, F),
]
acorde = lambda c: next(ch for a, z, ch in armonia if a <= c < z)
for a, z, ch in armonia:
    add(pad(ch, at(z - a) + (0.4 if z < FIN else 0)), at(a), 0.10, send=0.5)

cuenta = lambda c: LEJOS + 40 <= c < LEJOS + 130
for c in range(0, FIN - 27, 9):
    ch, i = acorde(c), c // 9
    if cuenta(c):
        continue  # la cuenta queda a solas con sus golpes
    add(bajo(ch[0] - (12 if ch[0] > 45 else 0), 0.26), at(c), 0.17 if i % 4 != 3 else 0.10)
    if c % 18 == 0:
        add(kick(), at(c), 0.55)
        if (c // 18) % 2:
            add(palma(), at(c), 0.17, send=0.25)
    add(tick(), at(c), 0.05 if i % 2 else 0.025, pan=0.25, send=0.1)
    add(tick(), at(c + 4.5), 0.022, pan=-0.25)
    if c >= CHICO:
        m = [ch[2], ch[4], ch[3], ch[4], ch[2] + 12, ch[4], ch[3], ch[4]][i % 8]
        add(pluck(m + 12), at(c), 0.10 if c >= PASA else 0.07, pan=0.35 * (-1) ** i, send=0.5)

# Cortes: latigazo que arranca antes del corte y golpea en él.
for c in CORTES[1:3] + CORTES[4:]:
    add(slide(at(13)), at(c - 7), 0.85, send=0.3)
    add(thud(46), at(c), 0.35, send=0.4)

# Gancho: cajas que caen, "NO IMPRIMAS NADA" y el sello.
letras(0, 9)
for c, f in ((12, 70), (20, 64), (28, 58)):
    add(thud(f), at(c + 4), 0.5, pan=(20 - c) / 40, send=0.3)
letras(46, 11); add(thud(44), at(50), 0.85, send=0.6); add(bell(50), at(50), 0.12, send=0.8)
add(sello(), at(73), 0.75, send=0.3)
letras(82, 8, 90, 0.04)

# 01: cae el logo, se achica dentro del teléfono y el sello.
letras(CHICO + 1, 8); add(thud(52), at(CHICO + 11), 0.7, send=0.4)
add(giro(at(22), 4), at(CHICO + 40), 0.6, send=0.3)
x = t(at(20)); f = hz(81) * 0.25 ** (x / at(20))
add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / at(20)) ** 0.7, at(CHICO + 42), 0.16, send=0.4)
add(ficha(96), at(CHICO + 61), 0.3, send=0.6)
for i in range(9):
    add(ficha(64 + i % 5), at(CHICO + 31 + i * 2.2), 0.07, pan=-0.6 + i * 0.15, send=0.3)
add(pluck(88), at(CHICO + 105), 0.15, send=0.5); add(pluck(93), at(CHICO + 108), 0.15, send=0.5)  # mensaje
letras(CHICO + 76, 14); add(sello(), at(CHICO + 99), 0.75, send=0.3)

# 02: tres vueltas y se va el color.
letras(GRIS + 8, 13)
add(giro(at(36), 6), at(GRIS + 25), 0.8, send=0.3); add(thud(52), at(GRIS + 59), 0.6, send=0.4)
letras(GRIS + 68, 11); add(sello(), at(GRIS + 99), 0.85, send=0.3)

# 03: la cámara sale disparada, cuenta y sello.
add(slide(at(34)), at(LEJOS + 2), 0.7, send=0.5)
letras(LEJOS + 14, 13)
for i in range(3):
    c = LEJOS + 40 + i * 30
    add(thud(60 - 5 * i), at(c), 0.75, send=0.7)
    add(ficha(76), at(c), 0.5, send=0.5)
    add(ficha(71), at(c + 15), 0.22, send=0.5)
for c in range(LEJOS + 44, LEJOS + 130, 5):  # pasos
    add(ficha(40 + c % 3), at(c), 0.05, pan=0.4 * np.sin(c), send=0.2)
add(giro(at(44), 1), at(LEJOS + 42), 0.3, pan=0.2, send=0.2)
add(giro(at(40), 1), at(LEJOS + 92), 0.3, pan=-0.2, send=0.2)
letras(LEJOS + 132, 10); add(sello(), at(LEJOS + 153), 0.85, send=0.3)

# Rediseñado: pan, tres sellos afinados y la lluvia.
letras(PASA, 10); add(thud(50), at(PASA + 10), 0.8, send=0.5)
add(slide(at(12)), at(PASA + 28), 0.4, send=0.3)
for i, m in enumerate((77, 81, 84)):
    c = PASA + 57 + i * 12
    add(sello(), at(c), 0.5, pan=-0.35 + 0.35 * i, send=0.2)
    add(bell(m), at(c), 0.15, pan=-0.25 + 0.25 * i, send=0.8)
letras(PASA + 78, 11)
for i in range(26):
    add(thud(74 + (i * 7) % 20), at(PASA + 98 + i * 1.5), 0.13, pan=0.7 * np.sin(i * 2.4), send=0.2)

# Cierre.
letras(CIERRE, 15); add(thud(50), at(CIERRE + 10), 0.7, send=0.4)
add(thud(44), at(CIERRE + 48), 0.8, send=0.6); add(bell(65), at(CIERRE + 48), 0.10, send=0.9)
letras(CIERRE + 46, 7)
for i in range(9):
    add(thud(66 + (i * 5) % 16), at(CIERRE + 58 + i * 2), 0.2, pan=-0.5 + i * 0.12, send=0.3)
add(bell(77), at(CIERRE + 66), 0.13, send=1.0)

mix = pista.mezclar(1.9)

# Sin color, la música también lo pierde; vuelve de golpe en la calle.
apagada = np.stack([band(c, 0, 420) for c in mix]) * 1.3
cuadros = np.arange(mix.shape[1]) / SR * FPS
k = np.interp(cuadros, [GRIS + 38, GRIS + 52, LEJOS - 6, LEJOS], [0, 0.88, 0.88, 0])
guardar(mix * (1 - k) + apagada * k, sys.argv[1])
