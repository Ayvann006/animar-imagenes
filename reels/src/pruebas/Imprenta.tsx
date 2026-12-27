import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from "remotion";
import { Reveal } from "../Reveal";
import { LogoRecargado } from "./LogoRecargado";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const motor = Easing.bezier(0.3, 0, 0.4, 1);

export const Imprenta: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0B0B",
        fontFamily: "Inter Tight, Arial",
        color: "#FFFCF5",
      }}
    >
      {/* El gancho se lee desde el primer cuadro. */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 262,
          width: 900,
          fontSize: 112,
          fontWeight: 500,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
        }}
      >
        <div
          style={{
            color: interpolateColors(frame, [44, 56], ["#FFFCF5", "#6B7C85"]),
          }}
        >
          Si vas a abrir un
          <br />
          negocio este año,
        </div>
        <Reveal from={42}>
          no imprimas nada<span style={{ color: "#E8AD0F" }}>.</span>
        </Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 648,
          fontSize: 60,
          fontWeight: 300,
          lineHeight: 1.25,
          color: "#C9D1D5",
        }}
      >
        <Reveal from={74}>Antes, hacele a tu logo</Reveal>
        <Reveal from={79}>estas tres pruebas.</Reveal>
      </div>

      {/* Papel que sale a tirones, se frena y vuelve a entrar. */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 910,
          width: 800,
          height: 1010,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 0,
            width: 720,
            height: 1100,
            backgroundColor: "#FFFCF5",
            translate: `0 ${interpolate(
              frame,
              [0, 10, 18, 28, 36, 42, 118, 140],
              [-700, -520, -520, -330, -330, -270, -270, -1100],
              { ...clamp, easing: motor },
            )}px`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 60,
              top: 400,
              width: 600,
              height: 600,
            }}
          >
            <LogoRecargado />
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 890,
          width: 888,
          height: 26,
          backgroundColor: "#6B7C85",
        }}
      />
    </AbsoluteFill>
  );
};
