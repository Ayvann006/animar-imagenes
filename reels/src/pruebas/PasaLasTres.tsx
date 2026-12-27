import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Reveal } from "../Reveal";
import { Calle } from "./Calle";
import { Hogaza, LogoClaro } from "./LogoClaro";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const PRUEBAS = [
  {
    numero: "01",
    nombre: "Chico",
    muestra: (
      <div
        style={{
          width: 148,
          height: 148,
          borderRadius: "50%",
          backgroundColor: "#B3261E",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ width: 100, height: 55 }}>
          <Hogaza tinta="#FFF6DC" fondo="#B3261E" />
        </div>
      </div>
    ),
  },
  {
    numero: "02",
    nombre: "Sin color",
    muestra: <LogoClaro tinta="#0B0B0B" fondo="#E9E3D3" ancho={440} />,
  },
  {
    numero: "03",
    nombre: "De lejos",
    muestra: (
      <div style={{ width: 440, height: 226 }}>
        <Calle cartel="claro" vista="200 500 680 349" />
      </div>
    ),
  },
];

export const PasaLasTres: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E9E3D3",
        fontFamily: "Inter Tight, Arial",
        color: "#0B0B0B",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 270,
          fontSize: 120,
          fontWeight: 500,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
        }}
      >
        <Reveal from={2}>Rediseñado,</Reveal>
        <Reveal from={6}>
          pasa las tres<span style={{ color: "#E8AD0F" }}>.</span>
        </Reveal>
      </div>
      {PRUEBAS.map(({ numero, nombre, muestra }, i) => {
        const desde = 18 + i * 18;
        return (
          <div
            key={numero}
            style={{
              position: "absolute",
              left: 96,
              top: 596 + i * 274,
              width: 888,
              height: 274,
            }}
          >
            <div
              style={{
                height: 2,
                backgroundColor: "#0B0B0B",
                transformOrigin: "0% 50%",
                scale: `${interpolate(frame, [desde - 6, desde + 12], [0, 1], {
                  ...clamp,
                  easing: Easing.bezier(0.7, 0, 0.1, 1),
                })} 1`,
              }}
            />
            <div style={{ position: "absolute", left: 0, top: 78 }}>
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 400,
                  lineHeight: 1.1,
                  color: "#3A3D40",
                }}
              >
                <Reveal from={desde}>{numero}</Reveal>
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 72,
                  fontWeight: 500,
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                <Reveal from={desde + 2}>{nombre}</Reveal>
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 2,
                height: 272,
                width: 440,
                display: "flex",
                alignItems: "center",
                clipPath: `inset(0 ${interpolate(
                  frame,
                  [desde, desde + 16],
                  [100, 0],
                  { ...clamp, easing: Easing.bezier(0.7, 0, 0.1, 1) },
                )}% 0 0)`,
              }}
            >
              {muestra}
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1434,
          fontSize: 36,
          fontWeight: 400,
          lineHeight: 1.2,
          color: "#3A3D40",
        }}
      >
        <Reveal from={66}>Negocio inventado para el ejemplo.</Reveal>
      </div>
    </AbsoluteFill>
  );
};
