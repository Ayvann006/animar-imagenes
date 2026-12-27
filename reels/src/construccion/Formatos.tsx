import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Isotipo } from "../Isotipo";
import { Reveal } from "../Reveal";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const paso = Easing.bezier(0.7, 0, 0.1, 1);

const FORMATOS = [
  { nombre: "Perfil", medida: "1:1" },
  { nombre: "Post", medida: "4:5" },
  { nombre: "Historia", medida: "9:16" },
  { nombre: "Video", medida: "16:9" },
];

const CX = 540;
const CY = 700;

export const Formatos: React.FC = () => {
  const frame = useCurrentFrame();

  // El formato cambia; el isotipo y su aire se mantienen.
  const tiempos = [7, 20, 36, 50, 72, 86, 108, 122];
  const suave = { ...clamp, easing: paso };
  const w = interpolate(
    frame,
    tiempos,
    [1080, 720, 720, 688, 688, 484, 484, 888],
    suave,
  );
  const h = interpolate(
    frame,
    tiempos,
    [2440, 720, 720, 860, 860, 860, 860, 500],
    suave,
  );

  // Arranca exactamente donde terminó la escena anterior.
  const isoH = interpolate(
    frame,
    tiempos,
    [740, 330, 330, 330, 330, 270, 270, 230],
    suave,
  );
  const isoW = (isoH * 1770) / 1858;
  const isoCX = interpolate(frame, [7, 20], [448.5, CX], suave);
  // Borde superior del negro mientras sube, medido dentro del recuadro.
  const subida = interpolate(frame, [0, 8], [1920 - (CY - 1220), 0], {
    ...clamp,
    easing: Easing.bezier(0.5, 0, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        // Transparente mientras el negro todavía no cubre la escena anterior.
        backgroundColor: frame < 8 ? undefined : "#E9E3D3",
        fontFamily: "Inter Tight, Arial",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: CX - w / 2,
          top: CY - h / 2,
          width: w,
          height: h,
          backgroundColor: "#0B0B0B",
          clipPath: `inset(${subida}px 0 0 0)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: isoW,
            height: isoH,
            left: w / 2 + (isoCX - CX) - isoW / 2,
            top: (h - isoH) / 2,
          }}
        >
          <Isotipo ink="#FFFCF5" />
        </div>
      </div>

      {FORMATOS.map(({ nombre, medida }, i) => (
        <Sequence
          key={nombre}
          name={nombre}
          from={i * 36 + (i === 0 ? 16 : 2)}
          durationInFrames={i === 3 ? 60 : i === 0 ? 22 : 36}
        >
          <div
            style={{
              position: "absolute",
              left: 96,
              top: 1186,
              width: 804,
              fontSize: 50,
              lineHeight: 1.1,
              color: "#0B0B0B",
            }}
          >
            <Reveal out={i === 3 ? undefined : i === 0 ? 15 : 29}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 500 }}>{nombre}</span>
                <span style={{ fontWeight: 400, color: "#3A3D40" }}>
                  {medida}
                </span>
              </div>
            </Reveal>
          </div>
        </Sequence>
      ))}

      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1266,
          width: 804,
          height: 2,
          backgroundColor: "#0B0B0B",
          transformOrigin: "0% 50%",
          scale: `${interpolate(frame, [12, 30], [0, 1], suave)} 1`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1306,
          fontSize: 92,
          fontWeight: 500,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          color: "#0B0B0B",
        }}
      >
        <Reveal from={14}>Una identidad.</Reveal>
        <Reveal from={19}>Todos los formatos.</Reveal>
      </div>
    </AbsoluteFill>
  );
};
