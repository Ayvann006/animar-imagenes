import { useId } from "react";

// Rojo y verde con la misma luminancia (102 y 103 sobre 255): se distinguen
// por el tono y se vuelven el mismo gris al quitar el color.
const VERDE = "#2E7D32";
const ROJO = "#E2463C";
const CREMA = "#FFF6DC";
const TRIGO = "#F2C94C";

const Espiga: React.FC<{ readonly x: number; readonly giro: number }> = ({
  x,
  giro,
}) => (
  <g transform={`translate(${x} 585) rotate(${giro})`}>
    <path d="M0 0V-190" stroke={TRIGO} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <g key={i} transform={`translate(0 ${-62 - i * 21})`} fill={TRIGO}>
        <ellipse cx={-13} cy={0} rx={7} ry={15} transform="rotate(-32 -13 0)" />
        <ellipse cx={13} cy={0} rx={7} ry={15} transform="rotate(32 13 0)" />
      </g>
    ))}
    <ellipse cx={0} cy={-214} rx={7} ry={16} fill={TRIGO} />
  </g>
);

/** Logo de ejemplo con los errores que el Reel pone a prueba. */
export const LogoRecargado: React.FC = () => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      viewBox="0 0 700 700"
      width="100%"
      height="100%"
      style={{ display: "block" }}
    >
      <defs>
        <path id={`${id}a`} d="M74 350A276 276 0 0 1 626 350" />
        <path id={`${id}b`} d="M46 350A304 304 0 0 0 654 350" />
      </defs>
      <circle cx={350} cy={350} r={350} fill={VERDE} />
      <circle
        cx={350}
        cy={350}
        r={334}
        fill="none"
        stroke={CREMA}
        strokeWidth={4}
      />
      <circle
        cx={350}
        cy={350}
        r={258}
        fill="none"
        stroke={CREMA}
        strokeWidth={2}
      />
      <g fill={CREMA} fontFamily="Great Vibes" fontSize={50}>
        <text textAnchor="middle">
          <textPath href={`#${id}a`} startOffset="50%">
            Panes, Tortas, Dulces y Cafetería
          </textPath>
        </text>
        <text textAnchor="middle">
          <textPath href={`#${id}b`} startOffset="50%">
            Calidad y tradición desde 2027
          </textPath>
        </text>
      </g>
      <Espiga x={350} giro={-34} />
      <Espiga x={350} giro={34} />
      <Espiga x={350} giro={0} />
      {[-150, -75, 0, 75, 150].map((x) => (
        <path
          key={x}
          transform={`translate(${350 + x} ${166 + Math.abs(x) * 0.16})`}
          fill={TRIGO}
          d="M0-15 4-5 15-5 6 2 9 13 0 6-9 13-6 2-15-5-4-5Z"
        />
      ))}
      <g
        fill={ROJO}
        fontFamily="Great Vibes"
        textAnchor="middle"
        stroke={ROJO}
        strokeWidth={2.5}
      >
        <text x={344} y={302} fontSize={128}>
          Tu
        </text>
        <text x={346} y={424} fontSize={142}>
          Panadería
        </text>
      </g>
    </svg>
  );
};
