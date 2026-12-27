"""Pista original del Reel "Construcción": 20 s, 100 bpm, sincronizada con los trazos.

Uso: python3 audio/construccion.py public/construccion.wav
"""
import sys
import wave

import numpy as np

SR = 48000
FPS = 30
N = SR * 20
BEAT = 0.6
rng = np.random.default_rng(4)


def t(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (f / hi) ** 4)
    if lo:
        g = g * (1 - 1 / (1 + (f / lo) ** 4))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


dry = np.zeros((2, N))
wet = np.zeros((2, N))


def add(x, at, gain=1.0, pan=0.0, send=0.0):
    i = int(at * SR)
    x = x[: max(0, N - i)]
    lr = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)])[:, None]
    dry[:, i : i + len(x)] += x * lr * gain
    wet[:, i : i + len(x)] += x * lr * gain * send


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def pad(notes, d):
    x = t(d)
    env = np.minimum(1, x / 0.5) * np.minimum(1, (d - x) / 0.6)
    out = np.zeros(len(x))
    for m in notes:
        for det in (-0.06, 0.05):
            for k, a in ((1, 1), (2, 0.35), (3, 0.12)):
                out += a * np.sin(2 * np.pi * hz(m + det) * k * x + rng.uniform(0, 6))
    return out * env / len(notes) / 2


def pluck(m):
    x = t(0.5)
    f = hz(m)
    body = np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x) * np.exp(-x * 18)
    return body * np.exp(-x * 9) * np.minimum(1, x / 0.003)


def kick():
    x = t(0.35)
    ph = 2 * np.pi * (46 * x + (118 - 46) / 28 * (1 - np.exp(-28 * x)))
    return np.sin(ph) * np.exp(-x * 11) * np.minimum(1, x / 0.002)


def tick():
    x = t(0.05)
    return band(rng.standard_normal(len(x)), 6000, 14000) * np.exp(-x * 90)


def slide(d):
    """Roce de material que termina en un golpe: un trazo que se apoya."""
    x = t(d)
    p = x / d
    n = rng.standard_normal(len(x))
    return (band(n, 300, 1400) * (1 - p) + band(n, 900, 4200) * p) * np.sin(np.pi * p**1.6) ** 2


def thud(f=62):
    x = t(0.5)
    low = np.sin(2 * np.pi * (f * x + 1.2 * (1 - np.exp(-30 * x)))) * np.exp(-x * 9)
    knock = band(rng.standard_normal(len(x)), 180, 900) * np.exp(-x * 45)
    return low + 0.8 * knock


def bell(m):
    x = t(2.6)
    f = hz(m)
    parts = ((1, 1, 2.0), (2.0, 0.45, 3.2), (2.99, 0.22, 4.5), (5.4, 0.08, 8))
    return sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * d) for r, a, d in parts) * np.minimum(1, x / 0.002)


BAR = BEAT * 4
AM, F, C, G = (45, 52, 57, 60, 64), (41, 48, 57, 60, 64), (48, 55, 60, 64, 67), (43, 50, 59, 62, 67)
chords = [AM, AM, F, C, G, AM, F, C]
for b, ch in enumerate(chords):
    d = BAR + 0.5 if b < 7 else 20 - b * BAR
    add(pad(ch, d), b * BAR, 0.16 if b else 0.11, send=0.5)

# Arpegio en corcheas: entra con el primer trazo y crece en los formatos.
for b in range(1, 7):
    ch = chords[b]
    seq = [ch[2], ch[4], ch[3], ch[4], ch[2] + 12, ch[4], ch[3], ch[4]]
    for i, m in enumerate(seq):
        add(pluck(m + 12), b * BAR + i * BEAT / 2, 0.085 if b < 5 else 0.12, pan=0.35 * (-1) ** i, send=0.7)

for i in range(4, 28):
    add(kick(), i * BEAT, 0.42 if i >= 20 else 0.3)
    add(tick(), (i + 0.5) * BEAT, 0.05, pan=0.2, send=0.2)

at = lambda frame: frame / FPS
add(thud(55), at(36), 0.5, send=0.5)  # "Se construye."
for cut in (72, 504):  # barridos diagonales
    add(slide(16 / FPS), at(cut), 0.55, send=0.3)
for a, z, f in ((80, 102, 62), (146, 168, 58), (218, 242, 66)):  # I, asta, diagonal
    add(slide((z - a) / FPS), at(a), 0.4, send=0.25)
    add(thud(f), at(z) - 0.07, 0.42, send=0.4)
add(bell(88), at(309), 0.17, pan=0.25, send=1.0)  # acento oro
add(bell(81), at(309), 0.09, pan=0.1, send=1.0)
for f in (360, 396, 432, 468):  # cambios de formato
    add(slide(14 / FPS), at(f), 0.26, send=0.2)
    add(thud(70), at(f + 11), 0.24, send=0.3)
add(thud(48), at(520), 0.5, send=0.6)
add(bell(84), at(530), 0.08, send=1.0)

L = int(1.8 * SR)
size = 1 << int(np.ceil(np.log2(N + L)))
for c in range(2):
    ir = band(rng.standard_normal(L), 250, 5000) * np.exp(-np.arange(L) / SR * 3.6)
    ir /= np.sqrt((ir**2).sum())
    dry[c] += 0.45 * np.fft.irfft(np.fft.rfft(wet[c], size) * np.fft.rfft(ir, size), size)[:N]

mix = np.tanh(dry * 1.5)
mix[:, -int(0.9 * SR) :] *= np.linspace(1, 0, int(0.9 * SR)) ** 1.5
mix *= 0.79 / np.abs(mix).max()
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype("<i2").tobytes())
