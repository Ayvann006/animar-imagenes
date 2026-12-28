import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C } from "../pruebas3d/base";
import { clamp } from "./Pagina";
import { AIRE, COSAS } from "./tiempos";

// Todo lo que sobra en la escena 1. Las palabras "más cosas" recién aparecen
// cuando la voz las dice.
const I = C.marfil;
const P = C.pizarra;
const G = "#4A5257";

const Trama: React.FC<{
  w: number;
  h: number;
  paso: number;
  color: string;
}> = ({ w, h, paso, color }) => (
  <path
    d={Array.from(
      { length: Math.ceil(w / paso) },
      (_, i) => `M${-w / 2 + i * paso} ${h / 2}l${h * 0.45} ${-h}`,
    ).join("")}
    stroke={color}
    strokeWidth={paso * 0.36}
  />
);
const Puntos: React.FC<{ n: number; m: number; color: string }> = ({
  n,
  m,
  color,
}) => (
  <>
    {Array.from({ length: n * m }, (_, i) => (
      <circle
        key={i}
        cx={((i % n) - (n - 1) / 2) * 26}
        cy={(Math.floor(i / n) - (m - 1) / 2) * 26}
        r={5.5}
        fill={color}
      />
    ))}
  </>
);
const Barras: React.FC<{ color: string }> = ({ color }) => {
  let x = -170;
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const w = 3 + ((i * 7) % 5) * 2;
        x += w + 4 + ((i * 5) % 3) * 2;
        return (
          <rect key={i} x={x - w} y={-65} width={w} height={130} fill={color} />
        );
      })}
    </>
  );
};
const Cifra: React.FC<{
  n: string;
  px: number;
  relleno?: string;
  linea?: string;
}> = ({ n, px, relleno = "none", linea = "none" }) => (
  <text
    y={px * 0.36}
    textAnchor="middle"
    fontFamily="Inter Tight"
    fontWeight={500}
    fontSize={px}
    letterSpacing="-0.05em"
    fill={relleno}
    stroke={linea}
    strokeWidth={3}
  >
    {n}
  </text>
);

type Trasto = { x: number; y: number; giro: number; dibujo: React.ReactNode };
const ATRAS: readonly Trasto[] = [
  {
    x: 300,
    y: 540,
    giro: 0,
    dibujo: <circle r={330} fill="none" stroke={I} strokeWidth={3} />,
  },
  { x: 872, y: 470, giro: 0, dibujo: <circle r={190} fill={P} /> },
  {
    x: 230,
    y: 430,
    giro: -8,
    dibujo: <Trama w={420} h={230} paso={26} color={I} />,
  },
  {
    x: 640,
    y: 372,
    giro: 5,
    dibujo: <rect x={-230} y={-62} width={460} height={124} fill={P} />,
  },
  { x: 838, y: 850, giro: -4, dibujo: <Cifra n="01" px={430} linea={I} /> },
  { x: 150, y: 900, giro: 7, dibujo: <Cifra n="02" px={330} relleno={G} /> },
  {
    x: 540,
    y: 690,
    giro: 14,
    dibujo: (
      <rect
        x={-300}
        y={-250}
        width={600}
        height={500}
        fill="none"
        stroke={P}
        strokeWidth={5}
      />
    ),
  },
  { x: 985, y: 660, giro: 0, dibujo: <Puntos n={6} m={9} color={I} /> },
  {
    x: 560,
    y: 1240,
    giro: -2,
    dibujo: (
      <rect
        x={-440}
        y={-190}
        width={880}
        height={380}
        fill="none"
        stroke={G}
        strokeWidth={3}
      />
    ),
  },
  {
    x: 90,
    y: 1190,
    giro: 4,
    dibujo: <Trama w={200} h={330} paso={22} color="#2B3033" />,
  },
  { x: 965, y: 1300, giro: 0, dibujo: <Puntos n={5} m={10} color={G} /> },
  { x: 300, y: 1420, giro: -5, dibujo: <Cifra n="04" px={260} linea={G} /> },
  {
    x: 860,
    y: 1440,
    giro: 6,
    dibujo: <Trama w={300} h={90} paso={18} color="#2B3033" />,
  },
];
const DELANTE: readonly Trasto[] = [
  { x: 214, y: 772, giro: 0, dibujo: <circle r={78} fill={I} /> },
  {
    x: 906,
    y: 700,
    giro: 11,
    dibujo: (
      <>
        <rect x={-92} y={-92} width={184} height={184} fill={P} />
        <Cifra n="03" px={130} relleno={I} />
      </>
    ),
  },
  {
    x: 640,
    y: 560,
    giro: -31,
    dibujo: <rect x={-560} y={-9} width={1120} height={18} fill={I} />,
  },
  { x: 770, y: 965, giro: 3, dibujo: <Barras color={I} /> },
  {
    x: 400,
    y: 930,
    giro: -6,
    dibujo: <Trama w={330} h={110} paso={20} color={P} />,
  },
  {
    x: 430,
    y: 395,
    giro: 0,
    dibujo: (
      <path
        d="M-90 0A90 90 0 0 1 90 0M-60 0A60 60 0 0 1 60 0M-30 0A30 30 0 0 1 30 0"
        fill="none"
        stroke={I}
        strokeWidth={9}
      />
    ),
  },
  {
    x: 118,
    y: 610,
    giro: 18,
    dibujo: <rect x={-60} y={-60} width={120} height={120} fill={G} />,
  },
];

/** Con "aire", cada cosa sale empujada desde el centro. */
const useEmpuje = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [AIRE - 1, AIRE + 13], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.3, 0, 0.4, 1),
  });
  // Antes de soltarse, todo se aprieta un poco más.
  const aprieta = interpolate(frame, [COSAS + 6, AIRE - 2], [0, 1], clamp);
  return { frame, k, aprieta };
};

export const Trastos: React.FC<{ readonly capa: "atras" | "delante" }> = ({
  capa,
}) => {
  const { frame, k, aprieta } = useEmpuje();
  if (k >= 1) return null;
  const vivo = 1 - aprieta;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", width: 1080, height: 1920 }}
    >
      {(capa === "atras" ? ATRAS : DELANTE).map(({ x, y, giro, dibujo }, i) => {
        const dx = x - 540;
        const dy = y - 690;
        const l = Math.hypot(dx, dy) || 1;
        const golpe = frame >= COSAS ? 14 * Math.exp(-(frame - COSAS) / 3) : 0;
        const r = -26 * aprieta + 1500 * k + golpe;
        const s = i % 2 ? 1 : -1;
        return (
          <g
            key={`${x}-${y}`}
            transform={`translate(${x + (dx / l) * r + vivo * 9 * Math.sin(frame / 9 + i * 2)} ${y + (dy / l) * r + vivo * 9 * Math.cos(frame / 11 + i)}) rotate(${giro + s * (vivo * 2.5 * Math.sin(frame / 13 + i) + 50 * k)})`}
          >
            {dibujo}
          </g>
        );
      })}
    </svg>
  );
};

const FAJAS = [
  { y: 498, giro: -5, llega: COSAS + 1, lado: -1, fondo: I, tinta: C.negro },
  { y: 902, giro: 3.5, llega: COSAS + 4, lado: 1, fondo: P, tinta: I },
  { y: 706, giro: -2, llega: COSAS + 7, lado: -1, fondo: C.negro, tinta: I },
] as const;

/** Tres fajas repiten lo que sobra y tapan la letra. */
export const Fajas: React.FC = () => {
  const { frame, k, aprieta } = useEmpuje();
  if (frame < COSAS - 4 || k >= 1) return null;
  return (
    <AbsoluteFill>
      {FAJAS.map(({ y, giro, llega, lado, fondo, tinta }) => {
        const entra = interpolate(frame, [llega - 4, llega], [1, 0], {
          ...clamp,
          easing: Easing.out(Easing.quad),
        });
        const corre = lado * 2.4 * (frame - llega) * (1 - 0.8 * aprieta);
        return (
          <div
            key={y}
            style={{
              position: "absolute",
              left: -300,
              width: 1680,
              top: y - 72,
              height: 144,
              overflow: "hidden",
              backgroundColor: fondo,
              color: tinta,
              borderBlock: fondo === C.negro ? `3px solid ${I}` : undefined,
              rotate: `${giro}deg`,
              translate: `${lado * 1700 * entra - lado * 1900 * k}px 0`,
              whiteSpace: "nowrap",
              fontWeight: 500,
              fontSize: 122,
              lineHeight: "136px",
              letterSpacing: "-0.045em",
            }}
          >
            <div style={{ translate: `${corre - 260}px 0` }}>
              {"más cosas ".repeat(6)}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
