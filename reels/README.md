# Reels IV

Reels verticales (1080 × 1920, 30 fps) con la marca IV, hechos con [Remotion](https://www.remotion.dev).

| Reel | Composición | Entrega |
| --- | --- | --- |
| 01 Construcción | `Construccion` | `entregas/01-construccion.mp4` |
| 02 Tres pruebas | `Pruebas` | `entregas/02-tres-pruebas.mp4` |

## Uso

```bash
npm install
```

Vista previa y edición:

```bash
npm run dev
```

Exportar:

```bash
npx remotion render Construccion entregas/01-construccion.mp4 --crf=16 --image-format=png --color-space=bt709
```

## Estructura

- `src/construccion/`: una escena por archivo (Gancho, Trazos, Formatos, Cierre).
- `src/pruebas/`: escenas del Reel 02 (Imprenta, Chico, SinColor, DeLejos, PasaLasTres, Seguime) y los dos logos de ejemplo. El rojo y el verde de `LogoRecargado` tienen la misma luminancia a propósito: si cambian, el nombre deja de desaparecer en gris.
- `src/Isotipo.tsx`: trazados oficiales del isotipo, con avance por trazo.
- `audio/`: una partitura por Reel (`construccion.py`, `pruebas.py`) sobre los instrumentos de `sintesis.py` (requiere `numpy`). Todas van a 100 bpm y están sincronizadas con los cuadros; si cambian los tiempos, hay que regenerar la pista.
- `public/`: logotipo oficial, Inter Tight, Great Vibes y Baloo 2 (licencia OFL) y pistas de audio. Las dos últimas son solo para los logos de ejemplo del Reel 02.

El contenido importante queda entre y = 250 e y = 1480, fuera de las zonas que tapa la interfaz de Instagram.
