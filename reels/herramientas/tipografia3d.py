"""Convierte Inter Tight Medium al formato que usa three.js para extruir texto.

Uso: python3 herramientas/tipografia3d.py   (requiere fonttools, brotli y skia-pathops)
"""
import json

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps

LETRAS = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚ0123456789¿?¡!.,abcdefghijklmnñopqrstuvwxyzáéíóú@-"


class Trazo(BasePen):
    def __init__(self, gs):
        super().__init__(gs)
        self.o = []

    def _moveTo(self, p):
        self.o += ["m", *p]

    def _lineTo(self, p):
        self.o += ["l", *p]

    def _qCurveToOne(self, c, p):
        self.o += ["q", *p, *c]

    def _curveToOne(self, a, b, p):
        self.o += ["b", *p, *a, *b]


f = TTFont("public/InterTight-500.woff2")
# Los trazos superpuestos dejarían costuras en el frente de las letras.
removeOverlaps(f, [f.getBestCmap()[ord(c)] for c in LETRAS])
gs, cmap = f.getGlyphSet(), f.getBestCmap()
glyphs = {}
for c in LETRAS + " ":
    n = cmap[ord(c)]
    t = Trazo(gs)
    gs[n].draw(t)
    glyphs[c] = {"ha": f["hmtx"][n][0], "o": " ".join(str(round(v)) if not isinstance(v, str) else v for v in t.o)}
h = f["head"]
json.dump(
    {
        "glyphs": glyphs,
        "familyName": "Inter Tight",
        "resolution": h.unitsPerEm,
        "ascender": f["hhea"].ascent,
        "descender": f["hhea"].descent,
        "underlinePosition": -100,
        "underlineThickness": 50,
        "boundingBox": {"xMin": h.xMin, "xMax": h.xMax, "yMin": h.yMin, "yMax": h.yMax},
    },
    open("src/pruebas3d/inter-tight-500.json", "w"),
    ensure_ascii=False,
)
