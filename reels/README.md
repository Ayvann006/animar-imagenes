# Reels IV

Reels verticales (1080 × 1920, 30 fps) con la marca IV, hechos con [Remotion](https://www.remotion.dev).

| Reel | Composición | Entrega |
| --- | --- | --- |
| 01 Construcción | `Construccion` | `entregas/01-construccion.mp4` |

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
- `src/Isotipo.tsx`: trazados oficiales del isotipo, con avance por trazo.
- `audio/construccion.py`: genera la pista original (requiere `numpy`). Sincronizada a 100 bpm con los cuadros de la animación; si cambian los tiempos, hay que regenerarla.
- `public/`: logotipo oficial, Inter Tight (licencia OFL) y pista de audio.

El contenido importante queda entre y = 250 e y = 1480, fuera de las zonas que tapa la interfaz de Instagram.
