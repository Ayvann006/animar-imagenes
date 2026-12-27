import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Isotipo } from "../Isotipo";
import { Reveal } from "../Reveal";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const trazo = { ...clamp, easing: Easing.bezier(0.7, 0, 0.15, 1) };
const guia = { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) };

const Paso: React.FC<{
  readonly numero: string;
  readonly palabra: string;
  readonly children: React.ReactNode;
  /** El oro pasa del número al acento del isotipo: nunca dos a la vez. */
  readonly cedeOro?: boolean;
  readonly ultimo?: boolean;
}> = ({ numero, palabra, children, cedeOro = false, ultimo = false }) => {
  const frame = useCurrentFrame();
  const out = ultimo ? undefined : 65;
  return (
    <div style={{ position: "absolute", left: 96, top: 1132, width: 830 }}>
      <div
        style={{
          fontSize: 48,
          fontWeight: 500,
          lineHeight: 1.1,
          color: cedeOro
            ? interpolateColors(frame, [15, 19], ["#B5860A", "#0B0B0B"])
            : "#B5860A",
        }}
      >
        <Reveal out={out}>{numero}</Reveal>
      </div>
      <div style={{ height: 14 }} />
      <div
        style={{
          fontSize: 148,
          fontWeight: 500,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
          color: "#0B0B0B",
        }}
      >
        <Reveal from={2} out={out}>
          {palabra}
        </Reveal>
      </div>
      <div style={{ height: 22 }} />
      <div
        style={{
          fontSize: 54,
          fontWeight: 300,
          lineHeight: 1.3,
          color: "#3A3D40",
        }}
      >
        <Reveal from={6} out={out}>
          {children}
        </Reveal>
      </div>
    </div>
  );
};

const Cota: React.FC<{
  readonly left: number;
  readonly top: number;
  readonly from: number;
  readonly children: React.ReactNode;
}> = ({ left, top, from, children }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: left - 60,
        top,
        width: 120,
        textAlign: "center",
        fontSize: 38,
        fontWeight: 400,
        lineHeight: 1,
        color: "#6B7C85",
        opacity: interpolate(
          frame,
          [from, from + 8, 266, 274],
          [0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      {children}
    </div>
  );
};

export const Trazos: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#FFFCF5", fontFamily: "Inter Tight, Arial" }}
    >
      {[96, 244, 318, 466, 801].map((x, i) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x - 1,
            top: 0,
            width: 2,
            height: 1090,
            backgroundColor: "#D9D4C7",
            transformOrigin: "50% 0%",
            scale: `1 ${interpolate(
              frame,
              [0, 1, 264 + i * 2, 280 + i],
              [1, 1, 1, 0],
              guia,
            )}`,
          }}
        />
      ))}
      {[330, 922, 1070].map((y, i) => (
        <div
          key={y}
          style={{
            position: "absolute",
            left: 0,
            top: y - 1,
            width: 1080,
            height: 2,
            backgroundColor: "#D9D4C7",
            transformOrigin: "0% 50%",
            scale: `${interpolate(
              frame,
              [6 + i * 3, 26 + i * 3, 264 + i * 2, 280 + i],
              [0, 1, 1, 0],
              guia,
            )} 1`,
          }}
        />
      ))}

      <Cota left={170} top={272} from={22}>
        X
      </Cota>
      <Cota left={281} top={272} from={86}>
        ½
      </Cota>
      <Cota left={392} top={272} from={94}>
        X
      </Cota>
      <Cota left={850} top={978} from={236}>
        X
      </Cota>

      <div
        style={{
          position: "absolute",
          left: 96,
          top: 330,
          width: 705,
          height: 740,
        }}
      >
        <Isotipo
          ink="#0B0B0B"
          pilar={interpolate(frame, [8, 30], [0, 1], trazo)}
          asta={interpolate(frame, [74, 96], [0, 1], trazo)}
          diagonal={interpolate(frame, [146, 170], [0, 1], trazo)}
          acento={interpolate(frame, [231, 241], [0, 1], trazo)}
        />
      </div>

      <Sequence name="01 Estrategia" from={4} durationInFrames={72}>
        <Paso numero="01" palabra="Estrategia">
          Primero, qué tiene que
          <br />
          decir tu marca.
        </Paso>
      </Sequence>
      <Sequence name="02 Sistema" from={74} durationInFrames={72}>
        <Paso numero="02" palabra="Sistema">
          Después, una regla
          <br />
          que sostenga todo.
        </Paso>
      </Sequence>
      <Sequence name="03 Dirección" from={146} durationInFrames={72}>
        <Paso numero="03" palabra="Dirección">
          Una diagonal: movimiento
          <br />
          con intención.
        </Paso>
      </Sequence>
      <Sequence name="04 Decisión" from={218}>
        <Paso numero="04" palabra="Decisión" cedeOro ultimo>
          Y un solo acento,
          <br />
          justo donde importa.
        </Paso>
      </Sequence>
    </AbsoluteFill>
  );
};
