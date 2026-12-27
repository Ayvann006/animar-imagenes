import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Isotipo } from "../Isotipo";
import { useLaminas } from "./base";
import { barrido } from "./Camara";
import {
  EscenaChico,
  EscenaCierre,
  EscenaGancho,
  EscenaGris,
  EscenaLejos,
  EscenaPasa,
  sinColor,
  TOMA_CHICO,
  TOMA_CIERRE,
  TOMA_GANCHO,
  TOMA_GRIS,
  TOMA_LEJOS,
  TOMA_PASA,
} from "./Escenas";

// 100 bpm a 30 fps: 18 cuadros por pulso. Todos los cortes caen en un pulso.
const GUION = [
  { nombre: "Gancho", toma: TOMA_GANCHO, Escena: EscenaGancho },
  { nombre: "01 Achicalo", toma: TOMA_CHICO, Escena: EscenaChico },
  { nombre: "02 Sacale el color", toma: TOMA_GRIS, Escena: EscenaGris },
  { nombre: "03 Miralo de lejos", toma: TOMA_LEJOS, Escena: EscenaLejos },
  { nombre: "Pasa las tres", toma: TOMA_PASA, Escena: EscenaPasa },
  { nombre: "Seguime", toma: TOMA_CIERRE, Escena: EscenaCierre },
].map((e, i, todas) => ({
  ...e,
  desde: todas.slice(0, i).reduce((s, x) => s + x.toma.dura, 0),
}));
export const DURACION = GUION.reduce((s, e) => s + e.toma.dura, 0);

const Firma: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [62, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: k }}>
      <div style={{ position: "absolute", top: 256, height: 160, width: 152 }}>
        <Isotipo ink="#FFFCF5" />
      </div>
      <div
        style={{
          position: "absolute",
          top: 462,
          fontFamily: "Inter Tight",
          fontWeight: 400,
          fontSize: 44,
          color: "#C9D1D5",
        }}
      >
        @iv.studiocreativo
      </div>
    </AbsoluteFill>
  );
};

export const Pruebas3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const laminas = useLaminas();
  const actual = GUION.filter((e) => frame >= e.desde).at(-1) ?? GUION[0];
  const f = frame - actual.desde;
  const { v } = barrido(actual.toma, f);
  // Desenfoque de movimiento del latigazo, en píxeles.
  const blur = Math.min(80, v * 60);
  const gris = actual.Escena === EscenaGris ? sinColor(f) : 0;
  const filtro = [
    blur > 0.6 ? "url(#latigazo)" : "",
    gris ? `grayscale(${gris})` : "",
  ].join(" ");
  if (!laminas) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0B0B" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="latigazo" x="0" y="0" width="1" height="1">
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: filtro.trim() || undefined }}>
        <ThreeCanvas
          width={width}
          height={height}
          flat
          shadows
          camera={{ fov: 36, near: 0.1, far: 120 }}
        >
          <color attach="background" args={["#0B0B0B"]} />
          <Sequence
            key={actual.nombre}
            name={actual.nombre}
            from={actual.desde}
            durationInFrames={actual.toma.dura}
            layout="none"
          >
            <actual.Escena laminas={laminas} />
          </Sequence>
        </ThreeCanvas>
      </AbsoluteFill>
      <Sequence from={GUION[5].desde} name="Firma">
        <Firma />
      </Sequence>
      <Audio src={staticFile("pruebas3d.wav")} />
    </AbsoluteFill>
  );
};
