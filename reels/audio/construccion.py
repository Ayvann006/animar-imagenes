"""Pista original del Reel "Construcción": 20 s, 100 bpm, sincronizada con los trazos.

Uso: python3 audio/construccion.py public/construccion.wav
"""
import sys

from sintesis import BAR, BEAT, FPS, Pista, bell, guardar, kick, pad, pluck, slide, thud, tick

pista = Pista(20)
add = pista.add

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

guardar(pista.mezclar(), sys.argv[1])
