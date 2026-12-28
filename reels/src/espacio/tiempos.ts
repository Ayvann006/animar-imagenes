// Cuadro (30 fps) en el que la voz empieza cada palabra que mueve algo.
// Si cambia la toma de voz, se ajusta aquí y en los TRAMOS.
export const DISENO = 11;
export const MAS = 39;
export const COSAS = 47;
export const AIRE = 86;
export const LIBRE = 138;
export const NEGATIVO = 196;
export const PERDIDO = 251;
export const AYUDA = 279;
export const ORDENAR = 291;
export const DESTACAR = 309;
export const MENSAJE = 342;
export const ENTIENDA = 359;
export const MIRA = 395;
export const MISMA = 410;
export const LUGAR = 456;
export const RESPIRAR = 473;
/** Medio segundo sin música ni movimiento. */
export const SILENCIO = [494, 509] as const;
export const SACAR = 586;
/** Lo que queda ocupa su lugar y ya no se mueve. */
export const QUIETO = 628;
export const FIN = 660;

/** Cambios de fondo: siempre justo antes de que empiece la frase. */
export const CORTES: readonly number[] = [0, 104, 226, 391, SILENCIO[1]];
export const escenaDe = (f: number) => CORTES.filter((c) => f >= c).length - 1;

export type Palabra = readonly [texto: string, segundo: number];
export type Renglon = {
  /** Línea de base, en píxeles. */
  readonly y: number;
  readonly px: number;
  readonly palabras: readonly Palabra[];
  /** Tamaño de una palabra que se destaca dentro del renglón. */
  readonly grande?: { readonly texto: string; readonly px: number };
};
export type Tramo = {
  readonly de: number;
  readonly a: number;
  readonly renglones: readonly Renglon[];
};

export const TRAMOS: readonly Tramo[] = [
  {
    de: 0,
    a: 71,
    renglones: [
      {
        y: 1118,
        px: 98,
        palabras: [
          ["¿Y", 0],
          ["si", 0.1],
          ["tu", 0.22],
          ["diseño", 0.38],
        ],
      },
      {
        y: 1224,
        px: 98,
        palabras: [
          ["no", 0.84],
          ["necesita", 0.96],
        ],
      },
      {
        y: 1330,
        px: 98,
        palabras: [
          ["más", 1.3],
          ["cosas…", 1.58],
        ],
      },
    ],
  },
  {
    de: 71,
    a: CORTES[1],
    renglones: [
      {
        y: 1118,
        px: 98,
        palabras: [
          ["sino", 2.4],
          ["más", 2.62],
        ],
      },
      { y: 1346, px: 264, palabras: [["aire?", 2.86]] },
    ],
  },
  {
    de: CORTES[1],
    a: CORTES[2],
    renglones: [
      {
        y: 1118,
        px: 94,
        palabras: [
          ["Ese", 3.57],
          ["espacio", 4.33],
          ["libre", 4.61],
        ],
      },
      {
        y: 1216,
        px: 94,
        palabras: [
          ["tiene", 4.95],
          ["un", 5.27],
          ["nombre:", 5.49],
        ],
      },
      {
        y: 1376,
        px: 120,
        palabras: [
          ["espacio", 6.1],
          ["negativo.", 6.53],
        ],
      },
    ],
  },
  {
    de: CORTES[2],
    a: 276,
    renglones: [
      {
        y: 1150,
        px: 118,
        palabras: [
          ["No", 7.64],
          ["es", 7.8],
          ["espacio", 7.92],
        ],
      },
      { y: 1276, px: 118, palabras: [["perdido.", 8.38]] },
    ],
  },
  {
    de: 276,
    a: 325,
    renglones: [
      {
        y: 1150,
        px: 118,
        palabras: [
          ["Ayuda", 9.3],
          ["a", 9.62],
        ],
      },
      {
        y: 1276,
        px: 118,
        palabras: [["ordenar,", 9.7]],
      },
      { y: 1402, px: 118, palabras: [["destacar", 10.3]] },
    ],
  },
  {
    de: 325,
    a: CORTES[3],
    renglones: [
      {
        y: 1118,
        px: 86,
        palabras: [
          ["y", 10.86],
          ["hacer", 10.95],
          ["que", 11.15],
          ["el", 11.28],
          ["mensaje", 11.4],
        ],
      },
      {
        y: 1286,
        px: 86,
        palabras: [
          ["se", 11.85],
          ["entienda", 11.98],
        ],
        grande: { texto: "entienda", px: 168 },
      },
      { y: 1396, px: 86, palabras: [["mejor.", 12.42]] },
    ],
  },
  {
    de: CORTES[3],
    a: 434,
    renglones: [
      {
        y: 460,
        px: 94,
        palabras: [
          ["Mirá", 13.15],
          ["la", 13.5],
          ["misma", 13.65],
        ],
        grande: { texto: "misma", px: 168 },
      },
      { y: 580, px: 94, palabras: [["información", 13.83]] },
    ],
  },
  {
    de: 434,
    a: CORTES[4],
    renglones: [
      {
        y: 452,
        px: 98,
        palabras: [
          ["cuando", 14.52],
          ["tiene", 14.85],
          ["lugar", 15.19],
        ],
      },
      {
        y: 560,
        px: 98,
        palabras: [
          ["para", 15.5],
          ["respirar.", 15.75],
        ],
      },
    ],
  },
  {
    de: CORTES[4],
    a: 1e6,
    renglones: [
      {
        y: 1096,
        px: 86,
        palabras: [
          ["A", 16.98],
          ["veces,", 17.1],
        ],
      },
      {
        y: 1190,
        px: 86,
        palabras: [
          ["diseñar", 17.4],
          ["también", 18.05],
        ],
      },
      {
        y: 1284,
        px: 86,
        palabras: [
          ["es", 18.6],
          ["saber", 18.98],
          ["qué", 19.36],
        ],
      },
      { y: 1440, px: 184, palabras: [["sacar.", 19.54]] },
    ],
  },
];

export const cuadro = (segundo: number) => Math.ceil(segundo * 30 - 0.01);
