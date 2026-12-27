import { LogoClaro } from "./LogoClaro";
import { LogoRecargado } from "./LogoRecargado";

const VENTANAS = [
  [-120, 250],
  [60, 250],
  [190, 250],
  [60, 440],
  [190, 440],
  [410, 300],
  [590, 300],
  [820, 200],
  [960, 200],
  [820, 390],
  [960, 390],
  [1130, 200],
];

/** Frente del local. `vista` es el recorte visible, en unidades de la calle. */
export const Calle: React.FC<{
  readonly vista: string;
  readonly cartel: "recargado" | "claro";
}> = ({ vista, cartel }) => (
  <svg
    viewBox={vista}
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    style={{ display: "block" }}
  >
    <rect x={-400} y={-400} width={1900} height={1900} fill="#E9E3D3" />
    <rect x={-300} y={170} width={630} height={770} fill="#C9D1D5" />
    <rect x={330} y={220} width={420} height={720} fill="#FFFCF5" />
    <rect x={750} y={110} width={700} height={830} fill="#A9B4BA" />
    {VENTANAS.map(([x, y]) => (
      <rect
        key={`${x}-${y}`}
        x={x}
        y={y}
        width={80}
        height={118}
        fill="#6B7C85"
      />
    ))}
    {/* Local vecino izquierdo y derecho: persianas cerradas. */}
    <rect x={20} y={690} width={250} height={250} fill="#6B7C85" />
    <rect x={810} y={690} width={250} height={250} fill="#6B7C85" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i} fill="#A9B4BA">
        <rect x={20} y={728 + i * 36} width={250} height={3} />
        <rect x={810} y={728 + i * 36} width={250} height={3} />
      </g>
    ))}
    {/* Vidriera, puerta y toldo */}
    <rect x={360} y={730} width={112} height={150} fill="#3A3F42" />
    <rect x={608} y={730} width={112} height={150} fill="#3A3F42" />
    <rect x={490} y={730} width={100} height={210} fill="#0B0B0B" />
    <rect x={574} y={830} width={5} height={34} fill="#C9D1D5" />
    <path d="M346 672H734L752 742H328Z" fill="#6B7C85" />
    {[1, 3, 5, 7].map((i) => (
      <path
        key={i}
        d={`M${346 + (388 * i) / 9} 672H${346 + (388 * (i + 1)) / 9}L${328 + (424 * (i + 1)) / 9} 742H${328 + (424 * i) / 9}Z`}
        fill="#FFFCF5"
      />
    ))}
    <rect x={-400} y={940} width={1900} height={46} fill="#D9D4C7" />
    <rect x={-400} y={986} width={1900} height={600} fill="#3A3F42" />
    <foreignObject x={330} y={530} width={420} height={140}>
      {cartel === "recargado" ? (
        <div style={{ width: 128, height: 128, margin: "4px auto" }}>
          <LogoRecargado />
        </div>
      ) : (
        <div
          style={{
            width: 396,
            height: 122,
            margin: "6px 12px",
            backgroundColor: "#B3261E",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LogoClaro tinta="#FFF6DC" fondo="#B3261E" ancho={336} />
        </div>
      )}
    </foreignObject>
  </svg>
);
