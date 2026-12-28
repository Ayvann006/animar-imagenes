"""Música y efectos del Reel "Tu logo no es toda tu marca": 23,5 s.

La voz va aparte y manda: la música queda siempre por debajo. Solo hay dos
efectos (un clic en "combinan" y un golpe grave en "solo") y medio segundo de
silencio digital antes de la pregunta.

Uso: python3 audio/identidad.py public/identidad.wav
"""
import sys
import wave

import numpy as np

from sintesis import FPS, SR, Pista, band, hz, pad, pluck, rng, t

FIN = 705 / FPS
CALLA, VUELVE = 18.34, 18.84
CLIC, GOLPE = 302 / FPS, 612 / FPS
db = lambda x: 10 ** (x / 20)

musica = Pista(FIN)
add = musica.add

# (inicio, duración, acorde, arpegio): los cambios caen en cada idea del guion.
ACORDES = [
    (0.0, 2.9, (45, 52, 59, 60), ()),
    (2.4, 3.2, (41, 48, 57, 64), (69, 72)),
    (5.1, 3.2, (48, 55, 62, 64), (67, 72, 76, 74)),
    (7.8, 3.4, (43, 50, 59, 62), (67, 71, 74, 76)),
    (10.8, 2.9, (45, 52, 60, 64), (69, 72, 76, 79)),
    (13.2, 2.9, (41, 48, 57, 64), (69, 72, 77, 76)),
    (15.6, 2.8, (48, 55, 64, 67), (72, 76, 79, 84)),
    (18.84, 2.9, (45, 52, 59, 60), ()),
    (21.2, 2.3, (41, 48, 57, 64), (76, 72)),
]
for n, (a, d, acorde, arpegio) in enumerate(ACORDES):
    add(pad(acorde, min(d, FIN - a)), a, 0.62, send=0.35)
    if not arpegio:
        continue
    # Pulso de 0,3 s: más denso a medida que el negocio se arma.
    paso = 0.6 if len(arpegio) == 2 else 0.3
    fin = ACORDES[n + 1][0] if n + 1 < len(ACORDES) else FIN - 0.9
    for i, h in enumerate(np.arange(a, min(fin, CALLA) - 0.05 if a < CALLA else fin, paso)):
        add(pluck(arpegio[i % len(arpegio)]), h, 0.13 if i % 4 else 0.18, pan=0.45 * (-1) ** i, send=0.7)
        if len(arpegio) == 4 and i % 4 == 0:
            x = t(0.55)
            f = hz(acorde[0])
            add(np.sin(2 * np.pi * f * x) * np.exp(-x * 5) * np.minimum(1, x / 0.01), h, 0.32)

m = musica.mezclar(1.2)
m = np.stack([band(c, 40, 5200) for c in m])
m *= db(-30) / np.sqrt((m**2).mean())

# Silencio digital: corta también las colas de la reverberación.
s = np.arange(m.shape[1]) / SR
m *= np.interp(s, [0, 0.25, CALLA - 0.12, CALLA - 0.01, VUELVE, VUELVE + 0.5, FIN - 1.0, FIN], [0, 1, 1, 0, 0, 1, 1, 0])


def clic():
    """Dos piezas rígidas que encajan."""
    x = t(0.12)
    seco = band(rng.standard_normal(len(x)), 1400, 7000) * np.exp(-x * 150)
    cuerpo = np.sin(2 * np.pi * 410 * x) * np.exp(-x * 70) + 0.5 * np.sin(2 * np.pi * 960 * x) * np.exp(-x * 110)
    return seco / np.abs(seco).max() + 0.7 * cuerpo


def golpe():
    x = t(0.9)
    bajo = np.sin(2 * np.pi * (44 * x + 1.5 * (1 - np.exp(-26 * x)))) * np.exp(-x * 5.5)
    cuerpo = np.sin(2 * np.pi * 88 * x) * np.exp(-x * 11)
    roce = band(rng.standard_normal(len(x)), 90, 420) * np.exp(-x * 20)
    return (bajo + 0.45 * cuerpo + 0.5 * roce / np.abs(roce).max()) * np.minimum(1, x / 0.004)


efectos = Pista(FIN)
for y, donde, pico in ((clic(), CLIC, -11), (golpe(), GOLPE, -9)):
    efectos.add(y / np.abs(y).max() * db(pico), donde, 2**0.5, send=0.12)
efectos.mezclar(1)
mezcla = m + efectos.dry
mezcla[:, (s >= CALLA) & (s < VUELVE)] = 0
assert np.abs(mezcla).max() < 0.95

with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mezcla.T * 32767).astype("<i2").tobytes())
