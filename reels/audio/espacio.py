"""Música y efectos del Reel "Espacio negativo": 22 s.

La voz va aparte y manda. La música también se queda sin cosas: arranca con todos
los instrumentos y, cuando la voz dice "espacio", sigue uno solo. Hay dos efectos
(un golpe seco en "cosas" y un roce de papel en "sacar") y medio segundo de
silencio digital antes de la última frase.

Uso: python3 audio/espacio.py public/espacio.wav
"""
import sys
import wave

import numpy as np

from sintesis import FPS, SR, Pista, band, hz, kick, pad, pluck, rng, t, tick

FIN = 660 / FPS
ESPACIO = 4.33
CALLA, VUELVE = 16.47, 16.98
COSAS, SACAR = 48 / FPS, 586 / FPS
PULSO = 0.27
db = lambda x: 10 ** (x / 20)


def cuerda(m, d=2.6):
    """El instrumento que queda: una nota de piano apagado."""
    x = t(d)
    f = hz(m)
    y = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * (1.5 + 1.3 * k)) for k, a in ((1, 1), (2, 0.42), (3, 0.16), (4, 0.06)))
    martillo = band(rng.standard_normal(len(x)), 300, 1800) * np.exp(-x * 70) * 0.25
    return (y + martillo) * np.minimum(1, x / 0.006) * np.minimum(1, (d - x) / 0.3)


# Todo junto: bajo, bombo, platillo, colchón, dos arpegios que se pisan.
lleno = Pista(FIN)
for a, d, acorde in ((0, 2.5, (45, 52, 57, 60, 64)), (2.16, 2.3, (41, 48, 57, 60, 65))):
    lleno.add(pad(acorde, d), a, 0.6, send=0.3)
for i, h in enumerate(np.arange(0, ESPACIO - 0.05, PULSO)):
    raiz = 45 if h < 2.1 else 41
    if i % 2 == 0:
        lleno.add(kick(), h, 0.5)
    lleno.add(tick(), h + PULSO / 2, 0.16, pan=0.5)
    lleno.add(tick(), h, 0.09, pan=-0.5)
    x = t(0.24)
    lleno.add(np.sin(2 * np.pi * hz(raiz) * x) * np.exp(-x * 7) * np.minimum(1, x / 0.01), h, 0.4)
    lleno.add(pluck((69, 72, 76, 81)[i % 4]), h, 0.2, pan=-0.5, send=0.5)
    lleno.add(pluck((76, 84, 79, 88)[i % 4]), h + PULSO / 2, 0.13, pan=0.55, send=0.6)

# Uno solo, con cada vez más aire entre las notas.
solo = Pista(FIN)
NOTAS = (
    (4.36, 57), (5.0, 64), (5.65, 69), (6.53, 72),
    (7.64, 53), (8.4, 60), (9.3, 65), (9.7, 69), (10.3, 72), (11.4, 67), (11.98, 76),
    (13.15, 48), (13.65, 60), (14.4, 64), (15.19, 67), (15.75, 72),
    (16.98, 57), (18.0, 64), (19.0, 67), (20.05, 53), (20.09, 60), (20.13, 69),
)
for h, m in NOTAS:
    solo.add(cuerda(m), h, 0.5 if m < 60 else 0.4, pan=(m - 62) / 40, send=0.55)

s = np.arange(int(SR * FIN)) / SR


def tapar(pista, nivel, curva, desde, hasta):
    m = pista.mezclar(1.2)
    m = np.stack([band(c, 40, 5200) for c in m]) * np.interp(s, *curva)
    tramo = (s >= desde) & (s < hasta)
    return m * db(nivel) / np.sqrt((m[:, tramo] ** 2).mean())


m = tapar(lleno, -28.5, ([0, 0.05, ESPACIO - 0.06, ESPACIO + 0.05, FIN], [0, 1, 1, 0, 0]), 0, 4.3)
m = m + tapar(solo, -30.5, ([0, 4.3, 4.34, FIN - 0.7, FIN], [0, 0, 1, 1, 0]), 4.4, 16.4)
m *= np.interp(s, [0, CALLA - 0.12, CALLA - 0.01, VUELVE, VUELVE + 0.01, FIN], [1, 1, 0, 0, 1, 1])


def golpe():
    """Una pila de cosas que cae sobre la mesa: seco, sin cola."""
    x = t(0.3)
    madera = np.sin(2 * np.pi * 172 * x) * np.exp(-x * 34) + 0.6 * np.sin(2 * np.pi * 331 * x) * np.exp(-x * 52)
    bajo = np.sin(2 * np.pi * (62 * x + 1.1 * (1 - np.exp(-34 * x)))) * np.exp(-x * 17)
    seco = band(rng.standard_normal(len(x)), 500, 4200) * np.exp(-x * 120)
    return bajo + 0.8 * madera + 0.7 * seco / np.abs(seco).max()


def papel():
    """Una hoja que se desliza y se va."""
    x = t(0.48)
    p = x / 0.48
    n = rng.standard_normal(len(x))
    fibra = 1 + 0.45 * band(rng.standard_normal(len(x)), 25, 110) / 0.05
    roce = band(n, 1100, 5200) * (1 - 0.5 * p) + 0.5 * band(n, 400, 1500) * p
    return roce * np.clip(fibra, 0.2, 2.2) * np.sin(np.pi * p**0.55) ** 1.4


efectos = Pista(FIN)
for y, donde, pico in ((golpe(), COSAS, -10), (papel(), SACAR, -15)):
    efectos.add(y / np.abs(y).max() * db(pico), donde, 2**0.5, send=0.06)
efectos.mezclar(1)
mezcla = m + efectos.dry
mezcla[:, (s >= CALLA) & (s < VUELVE)] = 0
assert np.abs(mezcla).max() < 0.95

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mezcla.T * 32767).astype("<i2").tobytes())
