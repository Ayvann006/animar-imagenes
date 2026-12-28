import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Escena } from "./Escena";
import { Subtitulos } from "./Textos";
import { FIRMA } from "./tiempos";

/** Isotipo original, sin efectos. Entra cuando el oro ya dejó la palabra. */
const Firma: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [FIRMA + 7, FIRMA + 17], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (!k) return null;
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <Img
        src={staticFile("isotipo-negativo.png")}
        style={{
          position: "absolute",
          left: 540 - 81,
          top: 960 + (1 - k) * 18,
          height: 170,
        }}
      />
    </AbsoluteFill>
  );
};

export const Identidad: React.FC<{ readonly voz: boolean }> = ({ voz }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0B" }}>
      <ThreeCanvas
        width={width}
        height={height}
        flat
        shadows
        camera={{ fov: 36, near: 0.05, far: 120 }}
      >
        <color attach="background" args={["#0B0B0B"]} />
        <Escena />
      </ThreeCanvas>
      <Subtitulos />
      <Firma />
      <Audio src={staticFile("identidad.wav")} />
      {voz ? (
        <Audio src={staticFile("voz-identidad.wav")} volume={0.92} />
      ) : null}
    </AbsoluteFill>
  );
};
