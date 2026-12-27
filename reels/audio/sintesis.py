"""Instrumentos y mezcla compartidos por las pistas de los Reels."""
import wave

import numpy as np

SR = 48000
FPS = 30
BEAT = 0.6  # 100 bpm: 18 cuadros por pulso
BAR = BEAT * 4
rng = np.random.default_rng(4)


def t(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (f / hi) ** 4)
    if lo:
        g = g * (1 - 1 / (1 + (f / lo) ** 4))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


class Pista:
    def __init__(self, segundos):
        self.n = int(SR * segundos)
        self.dry = np.zeros((2, self.n))
        self.wet = np.zeros((2, self.n))

    def add(self, x, at, gain=1.0, pan=0.0, send=0.0):
        i = int(at * SR)
        x = x[: max(0, self.n - i)]
        lr = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)])[:, None]
        self.dry[:, i : i + len(x)] += x * lr * gain
        self.wet[:, i : i + len(x)] += x * lr * gain * send

    def mezclar(self, empuje=1.5):
        """Suma la reverberación y satura suave."""
        n = self.n
        L = int(1.8 * SR)
        size = 1 << int(np.ceil(np.log2(n + L)))
        for c in range(2):
            ir = band(rng.standard_normal(L), 250, 5000) * np.exp(-np.arange(L) / SR * 3.6)
            ir /= np.sqrt((ir**2).sum())
            self.dry[c] += 0.45 * np.fft.irfft(np.fft.rfft(self.wet[c], size) * np.fft.rfft(ir, size), size)[:n]
        return np.tanh(self.dry * empuje)


def guardar(mix, ruta):
    mix[:, -int(0.9 * SR) :] *= np.linspace(1, 0, int(0.9 * SR)) ** 1.5
    mix *= 0.79 / np.abs(mix).max()
    with wave.open(ruta, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix.T * 32767).astype("<i2").tobytes())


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
