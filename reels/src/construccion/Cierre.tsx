import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Isotipo } from "../Isotipo";
import { Reveal } from "../Reveal";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const Cierre: React.FC = () => {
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
          top: 330,
          width: 362,
          height: 380,
        }}
      >
        <Isotipo ink="#FFFCF5" />
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 820,
          width: 720,
          height: 120,
          clipPath: `inset(0 ${interpolate(frame, [10, 28], [100, 0], {
            ...clamp,
            easing: Easing.bezier(0.7, 0, 0.1, 1),
          })}% 0 0)`,
        }}
      >
        <CanvasImage
          name="Logotipo"
          src={staticFile("logotipo-marfil.png")}
          style={{ width: 720, height: 120 }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 984,
          fontSize: 44,
          fontWeight: 400,
          lineHeight: 1.2,
          color: "#A9B4BA",
        }}
      >
        <Reveal from={18}>Diseñador multimedia · Brand Identity</Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1160,
          width: 804,
          height: 2,
          backgroundColor: "#3A3F42",
          transformOrigin: "0% 50%",
          scale: `${interpolate(frame, [20, 40], [0, 1], {
            ...clamp,
            easing: Easing.bezier(0.7, 0, 0.1, 1),
          })} 1`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1204,
          fontSize: 82,
          fontWeight: 500,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
        }}
      >
        <Reveal from={26}>Hablemos de tu marca.</Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1322,
          fontSize: 50,
          fontWeight: 400,
          lineHeight: 1.2,
          color: "#C9D1D5",
        }}
      >
        <Reveal from={32}>@iv.studiocreativo</Reveal>
      </div>
    </AbsoluteFill>
  );
};
