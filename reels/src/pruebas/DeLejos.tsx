import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Reveal } from "../Reveal";
import { Calle } from "./Calle";
import { Consigna } from "./Consigna";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Cuadros de la cuenta: tres segundos exactos.
export const CUENTA = 30;

export const DeLejos: React.FC = () => {
  const frame = useCurrentFrame();
  // Zoom perceptual: se interpola el logaritmo de la escala.
  const s = Math.exp(
    interpolate(frame, [8, 40], [Math.log(5.6), 0], {
      ...clamp,
      easing: Easing.bezier(0.65, 0, 0.15, 1),
    }),
  );
  const lado = 1080 / s;
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#FFFCF5", fontFamily: "Inter Tight, Arial" }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1056,
        }}
      >
        <Calle
          cartel="recargado"
          vista={`${540 - 540 / s} ${600 - 600 / s} ${lado} ${lado}`}
        />
      </div>
      {/* La línea se agota en tres segundos. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1056,
          width: 1080,
          height: 14,
          backgroundColor: "#0B0B0B",
          transformOrigin: "0% 50%",
          scale: `${interpolate(frame, [CUENTA, CUENTA + 90], [1, 0], clamp)} 1`,
        }}
      />
      {["3", "2", "1"].map((n, i) => (
        <Sequence
          key={n}
          name={`Cuenta ${n}`}
          from={CUENTA + i * 30}
          durationInFrames={30}
        >
          <div
            style={{
              position: "absolute",
              right: 96,
              top: 1106,
              fontSize: 96,
              fontWeight: 500,
              lineHeight: 1,
              letterSpacing: "-0.03em",
              color: "#6B7C85",
            }}
          >
            <Reveal out={24}>{n}</Reveal>
          </div>
        </Sequence>
      ))}
      <Consigna
        numero="03"
        titulo="Miralo de lejos."
        cambio={112}
        fondo="claro"
        consigna={
          <>
            Tres segundos, como quien
            <br />
            pasa caminando.
          </>
        }
        pregunta={
          <>
            ¿Se entiende
            <br />
            qué vendés?
          </>
        }
      />
    </AbsoluteFill>
  );
};
