import { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
} from "remotion";
import * as THREE from "three";
import { C, FPS } from "../pruebas3d/base";
import { letra, medir } from "../pruebas3d/Piezas";
import { CERCA, PX } from "./Camara";
import { cuadro, FIRMA, PREGUNTA, SOLO_LOGO, TRAMOS } from "./tiempos";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

type Parte = {
  readonly texto: string;
  readonly desde: number;
  readonly oro?: boolean;
};

/** Renglón con volumen, pegado a la cámara. Cada palabra se levanta cuando la voz la dice. */
const Renglon3D: React.FC<{
  readonly partes: readonly Parte[];
  readonly px: number;
  readonly y: number;
  readonly hasta?: number;
  /** Cuadro en el que el oro pasa a marfil. */
  readonly apaga?: number;
}> = ({ partes, px, y, hasta = 1e6, apaga = 1e6 }) => {
  const frame = useCurrentFrame();
  const texto = partes.map((p) => p.texto).join(" ");
  const m = useMemo(() => medir(texto), [texto]);
  const mats = useMemo(() => {
    const par = () => [
      new THREE.MeshStandardMaterial({ roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ roughness: 0.7 }),
    ];
    return { marfil: par(), oro: par() };
  }, []);
  mats.marfil[0].color.set(C.marfil);
  mats.marfil[1].color.set("#4A5054");
  const k = [apaga, apaga + 8];
  mats.oro[0].color.set(interpolateColors(frame, k, [C.oro, C.marfil]));
  mats.oro[1].color.set(interpolateColors(frame, k, ["#8A6508", "#4A5054"]));
  if (frame < partes[0].desde || frame > hasta + 10) return null;
  let i = -1;
  return (
    <group
      position={[-(m.ancho / 2) * px * PX, (960 - y) * PX, -CERCA]}
      scale={px * PX}
      rotation={[-0.04, 0, 0]}
    >
      {partes.flatMap((parte, n) => {
        if (n) i++;
        return [...parte.texto].map((c, j) => {
          i++;
          const sube = spring({
            frame: frame - parte.desde - j * 0.7,
            fps: FPS,
            config: { damping: 12, stiffness: 210, mass: 0.6 },
          });
          const baja = interpolate(
            frame,
            [hasta - 6 + j * 0.2, hasta - 1 + j * 0.2],
            [0, 1],
            { ...clamp, easing: Easing.in(Easing.quad) },
          );
          if (sube <= 0.001 || baja >= 1) return null;
          return (
            <group
              key={`${n}-${j}`}
              position={[m.xs[i], 0, 0]}
              rotation={[-(1 - sube) * 1.5 - baja * 1.5, 0, 0]}
            >
              <mesh
                geometry={letra(c, 0.26)}
                material={parte.oro ? mats.oro : mats.marfil}
              />
            </group>
          );
        });
      })}
    </group>
  );
};

/** La palabra destacada de cada escena y la pregunta final. */
export const TextoConVolumen: React.FC = () => (
  <>
    {TRAMOS.map((t) =>
      t.destacada ? (
        <Renglon3D
          key={t.hasta}
          partes={[{ ...t.destacada, oro: true }]}
          px={t.destacada.px}
          y={t.destacada.y}
          hasta={t.hasta}
        />
      ) : null,
    )}
    {PREGUNTA.map((r) => (
      <Renglon3D
        key={r.y}
        px={126}
        y={r.y}
        apaga={FIRMA}
        partes={r.palabras.map(([texto, s]) => ({
          texto,
          desde: cuadro(s),
          oro: cuadro(s) === SOLO_LOGO,
        }))}
      />
    ))}
  </>
);

/** Subtítulos en Regular: cada palabra aparece cuando se oye, nunca antes. */
export const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const i = TRAMOS.findIndex((t) => frame < t.hasta);
  if (i < 0) return null;
  const { renglones, hasta } = TRAMOS[i];
  const sale = interpolate(frame, [hasta - 4, hasta], [1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        fontFamily: "Inter Tight",
        fontWeight: 400,
        fontSize: 70,
        letterSpacing: "-0.01em",
        color: C.marfil,
        opacity: hasta === TRAMOS.at(-1)?.hasta ? 1 : sale,
      }}
    >
      {renglones.map(({ y, palabras }) => (
        <div
          key={y}
          style={{
            position: "absolute",
            top: y,
            width: "100%",
            lineHeight: 1,
            translate: "0 -80%",
            display: "flex",
            justifyContent: "center",
            gap: "0.26em",
          }}
        >
          {palabras.map(([texto, s]) => {
            const k = interpolate(
              frame,
              [cuadro(s) - 1, cuadro(s) + 4],
              [0, 1],
              { ...clamp, easing: Easing.out(Easing.cubic) },
            );
            return (
              <span
                key={texto}
                style={{ opacity: k, translate: `0 ${(1 - k) * 22}px` }}
              >
                {texto}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};
