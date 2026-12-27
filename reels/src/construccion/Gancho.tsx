import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from "remotion";
import { Reveal } from "../Reveal";

// Mismas columnas que la grilla de construcción de la escena siguiente.
const COLUMNAS = [96, 244, 318, 466, 801];

export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#0B0B0B", fontFamily: "Inter Tight, Arial" }}
    >
      {COLUMNAS.map((x, i) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x - 1,
            top: 0,
            width: 2,
            height: 1920,
            backgroundColor: "#3A3F42",
            opacity: 0.55,
            transformOrigin: "50% 0%",
            scale: `1 ${interpolate(frame, [3 + i * 4, 30 + i * 4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            })}`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 640,
          fontSize: 146,
          fontWeight: 500,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
          color: "#FFFCF5",
        }}
      >
        <div
          style={{
            color: interpolateColors(frame, [34, 44], ["#FFFCF5", "#6B7C85"]),
          }}
        >
          Un logo
          <br />
          no se dibuja.
        </div>
        <Reveal from={36}>
          Se construye<span style={{ color: "#E8AD0F" }}>.</span>
        </Reveal>
      </div>
    </AbsoluteFill>
  );
};
