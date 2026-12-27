import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Consigna } from "./Consigna";
import { LogoRecargado } from "./LogoRecargado";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const caida = { ...clamp, easing: Easing.bezier(0.7, 0, 0.1, 1) };
const entra = { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) };

// Medidas reales: un avatar de chat ocupa cerca del 14% del ancho del teléfono.
const AVATAR = 148;
const FILA = 214;
const TOP = 292;

export const Chico: React.FC = () => {
  const frame = useCurrentFrame();
  const lado = interpolate(frame, [30, 52], [680, AVATAR], caida);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFCF5",
        fontFamily: "Inter Tight, Arial",
        color: "#0B0B0B",
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 96,
            top: TOP + i * FILA,
            width: 888,
            height: AVATAR,
            opacity: interpolate(
              frame,
              [48 + i * 3, 62 + i * 3],
              [0, 1],
              entra,
            ),
            translate: `0 ${interpolate(
              frame,
              [48 + i * 3, 66 + i * 3],
              [60, 0],
              entra,
            )}px`,
          }}
        >
          {i === 1 ? null : (
            <div
              style={{
                position: "absolute",
                width: AVATAR,
                height: AVATAR,
                borderRadius: "50%",
                backgroundColor: "#E9E3D3",
              }}
            />
          )}
          <div style={{ position: "absolute", left: 188, top: 24 }}>
            {i === 1 ? (
              <>
                <div style={{ fontSize: 48, fontWeight: 500, lineHeight: 1.1 }}>
                  Tu negocio
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 40,
                    fontWeight: 400,
                    lineHeight: 1.1,
                    color: "#6B7C85",
                  }}
                >
                  Hola, ¿están abiertos?
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    width: [310, 0, 250, 340][i],
                    height: 30,
                    marginTop: 12,
                    backgroundColor: "#E9E3D3",
                  }}
                />
                <div
                  style={{
                    width: [520, 0, 590, 450][i],
                    height: 24,
                    marginTop: 26,
                    backgroundColor: "#F3EEE2",
                  }}
                />
              </>
            )}
          </div>
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: interpolate(frame, [30, 52], [540, 96 + AVATAR / 2], caida),
          top: interpolate(
            frame,
            [30, 52],
            [660, TOP + FILA + AVATAR / 2],
            caida,
          ),
          width: lado,
          height: lado,
          translate: "-50% -50%",
        }}
      >
        <LogoRecargado />
      </div>
      <Consigna
        numero="01"
        titulo="Achicalo."
        cambio={96}
        fondo="claro"
        consigna={
          <>
            Al tamaño de tu foto
            <br />
            de WhatsApp.
          </>
        }
        pregunta={
          <>
            Así lo ven tus clientes.
            <br />
            ¿Se lee el nombre?
          </>
        }
      />
    </AbsoluteFill>
  );
};
