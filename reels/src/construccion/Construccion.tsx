import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { DiagonalWipe } from "../DiagonalWipe";
import { Cierre } from "./Cierre";
import { Formatos } from "./Formatos";
import { Gancho } from "./Gancho";
import { Trazos } from "./Trazos";

// 100 bpm a 30 fps: 18 cuadros por pulso, 72 por compás.
export const Construccion: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0B" }}>
    <Sequence name="Gancho" durationInFrames={88}>
      <Gancho />
    </Sequence>
    <Sequence name="Trazos" from={72} durationInFrames={296}>
      <DiagonalWipe>
        <Trazos />
      </DiagonalWipe>
    </Sequence>
    <Sequence name="Formatos" from={360} durationInFrames={160}>
      <Formatos />
    </Sequence>
    <Sequence name="Cierre" from={504} durationInFrames={96}>
      <DiagonalWipe>
        <Cierre />
      </DiagonalWipe>
    </Sequence>
    <Audio src={staticFile("construccion.wav")} />
  </AbsoluteFill>
);
