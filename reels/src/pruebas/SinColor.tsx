import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Consigna } from "./Consigna";
import { LogoRecargado } from "./LogoRecargado";

const LADO = 760;
// Misma inclinación que la diagonal de la V.
const SESGO = (LADO * 448) / 1300;

export const SinColor: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [46, 78], [-SESGO, LADO], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.6, 0, 0.3, 1),
  });
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#0B0B0B", fontFamily: "Inter Tight, Arial" }}
    >
      <div
        style={{
          position: "absolute",
          left: 540 - LADO / 2,
          top: 280,
          width: LADO,
          height: LADO,
        }}
      >
        <LogoRecargado />
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `polygon(0px 0px, ${x + SESGO}px 0px, ${x}px ${LADO}px, 0px ${LADO}px)`,
          }}
        >
          {/* Conversión real a escala de grises, sin retoques. */}
          <div style={{ width: LADO, height: LADO, filter: "grayscale(1)" }}>
            <LogoRecargado />
          </div>
        </div>
      </div>
      <Consigna
        numero="02"
        titulo="Sacale el color."
        cambio={92}
        fondo="oscuro"
        consigna={
          <>
            Un sello, una factura o un
            <br />
            grabado suelen ir en un tono.
          </>
        }
        pregunta={
          <>
            ¿Y el nombre?
            <br />
            Dependía del color.
          </>
        }
      />
    </AbsoluteFill>
  );
};
