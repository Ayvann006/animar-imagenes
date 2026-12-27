"""Pista original del Reel "Tres pruebas": 30 s, 100 bpm, sincronizada con cada prueba.

Uso: python3 audio/pruebas.py public/pruebas.wav
"""
import sys

import numpy as np

from sintesis import BEAT, FPS, SR, Pista, band, bell, guardar, hz, kick, pad, pluck, rng, slide, t, thud, tick

pista = Pista(30)
add = pista.add
at = lambda cuadro: cuadro / FPS
pulso = lambda cuadro: cuadro // 18


def motor(d):
    """Arrastre de papel de una impresora: ruido con dientes a 26 Hz."""
    x = t(d)
    dientes = 0.35 + 0.65 * (np.sin(2 * np.pi * 26 * x) > 0)
    zumbido = 0.35 * np.sign(np.sin(2 * np.pi * 116 * x))
    env = np.minimum(1, x / 0.015) * np.minimum(1, (d - x) / 0.03)
    return band((rng.standard_normal(len(x)) + zumbido) * dientes, 350, 3800) * env


def caida(d, a, b):
    """Tono que baja de la nota a a la b: el logo que se achica."""
    x = t(d)
    f = hz(a) * (hz(b) / hz(a)) ** (x / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 0.7


def madera(m):
    """Golpe corto de madera para la cuenta."""
    x = t(0.12)
    return np.sin(2 * np.pi * hz(m) * x) * np.exp(-x * 55) * np.minimum(1, x / 0.001)


DM, BB, F, C = (50, 57, 62, 65, 69), (46, 53, 62, 65, 70), (41, 53, 60, 65, 69), (48, 55, 60, 64, 67)

# (cuadro inicial, cuadro final, acorde)
armonia = [
    (0, 72, DM), (72, 144, DM),
    (144, 225, BB), (225, 306, F),
    (306, 387, DM), (387, 468, BB),
    (468, 549, F), (549, 630, C),
    (630, 702, F), (702, 774, C),
    (774, 900, F),
]
for a, z, ch in armonia:
    add(pad(ch, at(z - a) + (0.5 if z < 900 else 0)), at(a), 0.10 if a < 144 else 0.14, send=0.5)

acorde = lambda c: next(ch for a, z, ch in armonia if a <= c < z)
for c in range(144, 774, 9):  # corcheas
    if 498 <= c < 588:
        continue  # la cuenta de tres segundos queda casi en silencio
    ch = acorde(c)
    i = (c - 144) // 9
    m = [ch[2], ch[4], ch[3], ch[4], ch[2] + 12, ch[4], ch[3], ch[4]][i % 8]
    add(pluck(m + 12), at(c), 0.12 if c >= 630 else 0.085, pan=0.35 * (-1) ** i, send=0.6)

for p in range(pulso(144), pulso(774)):
    c = p * 18
    if 498 <= c < 588:
        continue
    add(kick(), at(c), 0.42 if c >= 630 else 0.32)
    add(tick(), at(c + 9), 0.05, pan=0.2, send=0.2)

# Gancho: tres tirones de papel, freno y vuelta atrás.
for a, z in ((0, 10), (18, 28), (36, 42)):
    add(motor(at(z - a) + 0.03), at(a), 0.3, pan=-0.1, send=0.15)
add(thud(50), at(42), 0.7, send=0.5)
add(motor(at(20)) * np.linspace(0.6, 1, len(t(at(20)))), at(119), 0.26, send=0.15)

for corte in (144, 306, 468, 630, 774):  # barridos diagonales
    add(slide(at(16)), at(corte), 0.5, send=0.3)

add(caida(at(22), 81, 57), at(174), 0.2, send=0.5)  # 01: se achica
add(thud(70), at(195), 0.35, send=0.4)
add(slide(at(32)), at(352), 0.4, send=0.3)  # 02: se va el color
add(slide(at(32)), at(476), 0.3, send=0.4)  # 03: la cámara se aleja
for i, c in enumerate((498, 528, 558)):
    add(madera(76), at(c), 0.5, send=0.35)
add(thud(48), at(588), 0.55, send=0.6)
for i, m in enumerate((77, 81, 84)):  # pasa las tres
    add(bell(m), at(650 + i * 18), 0.15, pan=-0.25 + 0.25 * i, send=0.9)
add(thud(48), at(790), 0.5, send=0.6)
add(bell(89), at(812), 0.08, send=1.0)

mix = pista.mezclar(2.4)

# Sin color, la música también lo pierde: se apaga el brillo y vuelve en la 03.
apagada = np.stack([band(c, 0, 420) for c in mix]) * 1.25
cuadros = np.arange(mix.shape[1]) / SR * FPS
k = np.interp(cuadros, [352, 384, 462, 476], [0, 1, 1, 0])
guardar(mix * (1 - k) + apagada * k, sys.argv[1])
