import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Isotipo } from "../Isotipo";
import { C } from "../pruebas3d/base";
import { cuadro, FIN, SILENCIO, TRAMOS } from "./tiempos";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const frena = Easing.out(Easing.cubic);

type Tinta = "#0B0B0B" | "#FFFCF5";
const TRAZO = { "#0B0B0B": "11,11,11", "#FFFCF5": "255,252,245" } as const;

const rotulo = {
  position: "absolute",
  fontWeight: 400,
  fontSize: 27,
  lineHeight: 1,
  letterSpacing: "0.09em",
} as const;

/**
 * La página: encabezado, cuadrícula y pie. Cada parte lleva cuánto queda de ella,
 * de 1 a 0, para poder sacarlas de a una.
 */
export const Pagina: React.FC<{
  readonly tinta: Tinta;
  readonly numero: number;
  readonly cuadricula?: number;
  readonly marco?: number;
  readonly fantasma?: string;
}> = ({ tinta, numero, cuadricula = 1, marco = 1, fantasma }) => {
  const frame = useCurrentFrame();
  const rgb = TRAZO[tinta];
  const xs = [140, 940];
  const ys = [404, 944];
  // La barra también se detiene en el silencio.
  const [calla, vuelve] = SILENCIO;
  const f = frame < calla ? frame : Math.max(calla, frame - (vuelve - calla));
  const avance = 78 + 924 * Math.min(1, f / (FIN - 74));
  const g = cuadricula;
  const m = marco;
  return (
    <AbsoluteFill style={{ color: tinta }}>
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", width: 1080, height: 1920 }}
      >
        {fantasma && g > 0 ? (
          <text
            x={540}
            y={1010}
            textAnchor="middle"
            fontFamily="Inter Tight"
            fontWeight={500}
            fontSize={880}
            fill="none"
            stroke={`rgba(${rgb},${0.13 * g})`}
            strokeWidth={2}
          >
            {fantasma}
          </text>
        ) : null}
        <g stroke={`rgba(${rgb},.28)`} strokeWidth={1.5}>
          {m > 0 ? <path d={`M${1002 - 924 * m} 286H1002`} /> : null}
          {m > 0 ? <path d={`M${1002 - 924 * m} 1510H1002`} /> : null}
          {g > 0 ? (
            <>
              <path d={`M0 404H${1080 * g}`} />
              <path d={`M${1080 * (1 - g)} 944H1080`} />
              <path d={`M140 ${362 + 624 * (1 - g)}V986`} />
              <path d={`M940 362V${986 - 624 * (1 - g)}`} />
              <path d={`M0 674H${1080 * g}`} strokeDasharray="8 10" />
            </>
          ) : null}
        </g>
        <g stroke={`rgba(${rgb},.75)`} strokeWidth={2} opacity={g}>
          {xs.flatMap((x) =>
            ys.map((y) => (
              <path
                key={`${x}${y}`}
                d={`M${x - 10} ${y}h20M${x} ${y - 10}v20`}
              />
            )),
          )}
          {Array.from({ length: 15 }, (_, i) =>
            i / 15 < g ? (
              <path
                key={i}
                d={`M${190 + i * 50} 404v${(i + 1) % 4 ? -7 : -14}`}
                strokeWidth={1.5}
              />
            ) : null,
          )}
        </g>
        {m > 0 && avance > 78 ? (
          <path
            d={`M${avance - (avance - 78) * m} 1510H${avance}`}
            stroke={`rgba(${rgb},.8)`}
            strokeWidth={2}
          />
        ) : null}
        <rect
          x={avance - 5.5}
          y={1504}
          width={11}
          height={12}
          fill={C.oro}
          opacity={m}
        />
      </svg>
      <div
        style={{
          ...rotulo,
          right: 76,
          top: 205,
          clipPath: `inset(-4px 0 -4px ${100 * (1 - m)}%)`,
        }}
      >
        DISEÑO EN MOVIMIENTO
      </div>
      <div
        style={{
          ...rotulo,
          left: 78,
          top: 1548,
          clipPath: `inset(-4px ${100 * (1 - m)}% -4px 0)`,
        }}
      >
        0{numero} / 05
      </div>
      <div
        style={{
          ...rotulo,
          right: 78,
          top: 1546,
          fontSize: 30,
          letterSpacing: "-0.01em",
          clipPath: `inset(-6px 0 -10px ${100 * (1 - m)}%)`,
        }}
      >
        @iv.studiocreativo
      </div>
    </AbsoluteFill>
  );
};

/** Isotipo oficial. Solo cambia de lugar y de tamaño, siempre en proporción. */
export const Marca: React.FC<{
  readonly tinta: Tinta;
  /** 0 en el encabezado, 1 a la altura de la firma: baja por el margen. */
  readonly baja: number;
  /** 0 en el margen, 1 al centro: entra por debajo del texto, sin cruzarlo. */
  readonly entra: number;
}> = ({ tinta, baja, entra }) => {
  const v = (a: number, b: number, k: number) => a + (b - a) * k;
  const alto = v(70, 138, entra);
  const ancho = (alto * 1770) / 1858;
  return (
    <div
      style={{
        position: "absolute",
        left: v(78, 540 - (138 * 1770) / 1858 / 2, entra),
        top: v(179, 1206, baja),
        height: alto,
        width: ancho,
      }}
    >
      <Isotipo ink={tinta} />
    </div>
  );
};

/** El texto de la voz: cada palabra sube desde su renglón cuando se oye. */
export const Texto: React.FC<{
  readonly tinta: Tinta;
  readonly sube?: number;
}> = ({ tinta, sube = 0 }) => {
  const frame = useCurrentFrame();
  const tramo = TRAMOS.find((t) => frame >= t.de && frame < t.a);
  if (!tramo) return null;
  return (
    <AbsoluteFill
      style={{ fontWeight: 500, color: tinta, translate: `0 ${-sube}px` }}
    >
      {tramo.renglones.map(({ y, px, palabras, grande }) => (
        <div
          key={y}
          style={{
            position: "absolute",
            top: y - 400,
            height: 400,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: px * 0.23,
            letterSpacing: "-0.035em",
            lineHeight: 1,
          }}
        >
          {/* Fija la línea de base del renglón en `y`. */}
          <span style={{ height: 400, width: 0, marginRight: -px * 0.23 }} />
          {palabras.map(([texto, s]) => {
            const f = cuadro(s);
            const k = interpolate(frame, [f - 1, f + 6], [0, 1], {
              ...clamp,
              easing: frena,
            });
            const cierre = /[.?]$/.test(texto) ? texto.slice(-1) : "";
            return (
              <span
                key={`${texto}${s}`}
                style={{
                  fontSize: grande?.texto === texto ? grande.px : px,
                  display: "inline-block",
                  clipPath: `inset(-20% -10% ${k < 1 ? -4 : -40}% -10%)`,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    translate: `0 ${(1 - k) * 105}%`,
                    opacity: Math.min(1, k * 2.5),
                  }}
                >
                  {cierre ? texto.slice(0, -1) : texto}
                  {cierre ? (
                    <span style={{ color: C.oro }}>{cierre}</span>
                  ) : null}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};
