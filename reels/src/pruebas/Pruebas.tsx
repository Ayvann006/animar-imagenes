import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { DiagonalWipe } from "../DiagonalWipe";
import { Chico } from "./Chico";
import { DeLejos } from "./DeLejos";
import { Imprenta } from "./Imprenta";
import { PasaLasTres } from "./PasaLasTres";
import { Seguime } from "./Seguime";
import { SinColor } from "./SinColor";

// 100 bpm a 30 fps: 18 cuadros por pulso. Cada escena sigue 16 cuadros más
// debajo del barrido de la siguiente.
export const Pruebas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B0B0B" }}>
    <Sequence name="Gancho" durationInFrames={160}>
      <Imprenta />
    </Sequence>
    <Sequence name="01 Achicalo" from={144} durationInFrames={178}>
      <DiagonalWipe>
        <Chico />
      </DiagonalWipe>
    </Sequence>
    <Sequence name="02 Sacale el color" from={306} durationInFrames={178}>
      <DiagonalWipe>
        <SinColor />
      </DiagonalWipe>
    </Sequence>
    <Sequence name="03 Miralo de lejos" from={468} durationInFrames={178}>
      <DiagonalWipe>
        <DeLejos />
      </DiagonalWipe>
    </Sequence>
    <Sequence name="Pasa las tres" from={630} durationInFrames={160}>
      <DiagonalWipe>
        <PasaLasTres />
      </DiagonalWipe>
    </Sequence>
    <Sequence name="Seguime" from={774} durationInFrames={126}>
      <DiagonalWipe>
        <Seguime />
      </DiagonalWipe>
    </Sequence>
    <Audio src={staticFile("pruebas.wav")} />
  </AbsoluteFill>
);
