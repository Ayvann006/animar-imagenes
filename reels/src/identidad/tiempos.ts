// Cuadro (30 fps) en el que la voz empieza cada palabra que mueve algo.
// Medidos sobre la toma C con reconocimiento de voz; margen de unos 3 cuadros.
export const LOGO = 14;
export const TODA = 39;
export const SOLO = 132;
export const COLORES = 201;
export const LETRAS = 225;
export const IMAGENES = 246;
export const MANERA = 276;
export const COMBINAN = 300;
export const JUNTO = 353;
export const MARCA = 375;
export const COHERENTE = 400;
export const RECONOCER = 436;
export const CONSTRUYE = 490;
export const CADA = 507;
export const VEN = 542;
/** Medio segundo sin música ni movimiento. */
export const SILENCIO = [551, 566] as const;
export const SOLO_LOGO = 612;
/** Sale el logo ficticio y entra la firma. */
export const FIRMA = 654;
export const FIN = 705;

type Palabra = readonly [texto: string, segundo: number];
type Tramo = {
  readonly hasta: number;
  /** Renglones con su altura en pantalla. */
  readonly renglones: readonly { y: number; palabras: readonly Palabra[] }[];
  readonly destacada?: { texto: string; desde: number; y: number; px: number };
};

export const TRAMOS: readonly Tramo[] = [
  {
    hasta: 75,
    renglones: [
      {
        y: 1212,
        palabras: [
          ["Tu", 0],
          ["logo", 0.44],
          ["no", 0.7],
          ["es", 1.12],
        ],
      },
      {
        y: 1452,
        palabras: [
          ["tu", 1.48],
          ["marca.", 1.7],
        ],
      },
    ],
    destacada: { texto: "toda", desde: TODA, y: 1376, px: 200 },
  },
  {
    hasta: 152,
    renglones: [
      {
        y: 1180,
        palabras: [
          ["Es", 2.53],
          ["importante,", 2.79],
        ],
      },
      {
        y: 1256,
        palabras: [
          ["pero", 3.71],
          ["no", 3.81],
          ["trabaja", 3.95],
        ],
      },
    ],
    destacada: { texto: "solo.", desde: SOLO, y: 1424, px: 200 },
  },
  {
    hasta: 196,
    renglones: [
      {
        y: 1280,
        palabras: [
          ["Tu", 5.05],
          ["identidad", 5.13],
        ],
      },
      {
        y: 1356,
        palabras: [
          ["también", 5.71],
          ["vive", 5.95],
          ["en", 6.25],
        ],
      },
    ],
  },
  {
    hasta: 271,
    renglones: [
      {
        y: 1242,
        palabras: [
          ["los", 6.57],
          ["colores,", 6.67],
        ],
      },
      {
        y: 1318,
        palabras: [
          ["las", 7.39],
          ["letras,", 7.47],
        ],
      },
      {
        y: 1394,
        palabras: [
          ["las", 8.13],
          ["imágenes", 8.19],
        ],
      },
    ],
  },
  {
    hasta: 325,
    renglones: [
      {
        y: 1236,
        palabras: [
          ["y", 8.9],
          ["la", 9.07],
          ["manera", 9.17],
          ["en", 9.45],
          ["que", 9.79],
          ["se", 9.87],
        ],
      },
    ],
    destacada: { texto: "combinan.", desde: COMBINAN, y: 1396, px: 184 },
  },
  {
    hasta: 370,
    renglones: [
      {
        y: 1280,
        palabras: [
          ["Cuando", 10.82],
          ["todo", 11.04],
        ],
      },
      {
        y: 1356,
        palabras: [
          ["trabaja", 11.28],
          ["junto,", 11.74],
        ],
      },
    ],
  },
  {
    hasta: 417,
    renglones: [
      {
        y: 1280,
        palabras: [
          ["tu", 12.38],
          ["marca", 12.48],
          ["se", 12.66],
          ["vuelve", 12.88],
        ],
      },
      {
        y: 1356,
        palabras: [
          ["más", 13.2],
          ["coherente", 13.32],
        ],
      },
    ],
  },
  {
    hasta: 464,
    renglones: [
      {
        y: 1236,
        palabras: [
          ["y", 13.94],
          ["fácil", 14.1],
          ["de", 14.38],
        ],
      },
    ],
    destacada: { texto: "reconocer.", desde: RECONOCER, y: 1396, px: 184 },
  },
  {
    hasta: 503,
    renglones: [
      {
        y: 1280,
        palabras: [
          ["Una", 15.48],
          ["marca", 15.88],
        ],
      },
      {
        y: 1356,
        palabras: [
          ["se", 16.12],
          ["construye", 16.32],
        ],
      },
    ],
  },
  {
    // Espera al final del silencio para irse: ahí nada se mueve.
    hasta: SILENCIO[1] + 6,
    renglones: [
      { y: 1212, palabras: [["en", 16.8]] },
      {
        y: 1452,
        palabras: [
          ["lugar", 17.06],
          ["donde", 17.38],
          ["la", 17.78],
          ["ven.", 18.04],
        ],
      },
    ],
    destacada: { texto: "cada", desde: CADA, y: 1376, px: 200 },
  },
];

/** La pregunta final, a pantalla completa. */
export const PREGUNTA: readonly {
  y: number;
  palabras: readonly Palabra[];
}[] = [
  {
    y: 420,
    palabras: [
      ["¿Tu", 18.85],
      ["marca", 18.9],
      ["tiene", 19.08],
    ],
  },
  {
    y: 556,
    palabras: [
      ["una", 19.42],
      ["identidad", 19.58],
    ],
  },
  {
    y: 692,
    palabras: [
      ["o", 20.1],
      ["solo", 20.4],
      ["un", 20.62],
      ["logo?", 20.78],
    ],
  },
];

export const cuadro = (segundo: number) => Math.ceil(segundo * 30 - 0.01);
