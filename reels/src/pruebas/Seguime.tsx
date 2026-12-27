import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Isotipo } from "../Isotipo";
import { Reveal } from "../Reveal";

export const Seguime: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0B0B",
        fontFamily: "Inter Tight, Arial",
        color: "#FFFCF5",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 320,
          width: 229,
          height: 240,
        }}
      >
        <Isotipo ink="#FFFCF5" />
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 690,
          fontSize: 124,
          fontWeight: 500,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
        }}
      >
        <Reveal from={8}>Guardá estas</Reveal>
        <Reveal from={12}>tres pruebas.</Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1016,
          width: 888,
          height: 2,
          backgroundColor: "#3A3F42",
          transformOrigin: "0% 50%",
          scale: `${interpolate(frame, [18, 38], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.7, 0, 0.1, 1),
          })} 1`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1064,
          fontSize: 62,
          fontWeight: 300,
          lineHeight: 1.25,
          color: "#C9D1D5",
        }}
      >
        <Reveal from={24}>Seguime. En la próxima:</Reveal>
        <Reveal from={28}>qué dice la letra de tu logo,</Reveal>
        <Reveal from={32}>aunque no la hayas elegido.</Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1364,
          fontSize: 54,
          fontWeight: 500,
          lineHeight: 1.2,
        }}
      >
        <Reveal from={38}>@iv.studiocreativo</Reveal>
      </div>
    </AbsoluteFill>
  );
};
