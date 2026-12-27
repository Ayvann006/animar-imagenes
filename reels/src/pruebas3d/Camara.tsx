import { useThree } from "@react-three/fiber";
import { createContext, useContext, useLayoutEffect, useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type V3 = [number, number, number];
export type Toma = {
  /** Cuadros, posiciones y puntos de mira. */
  readonly k: number[];
  readonly p: V3[];
  readonly m: V3[];
  /** Cuadros en los que algo golpea: la cámara tiembla. */
  readonly golpes?: number[];
  readonly dura: number;
  readonly entra?: "lado" | "corte";
  readonly sale?: "lado" | "corte";
};

const suave = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/** Desplazamiento de latigazo: entra frenando y sale acelerando. */
const latigazo = (f: number, dura: number) => {
  const entrada = f < 9 ? -9 * (1 - f / 9) ** 3 : 0;
  const salida = f > dura - 6 ? 9 * ((f - dura + 6) / 6) ** 3 : 0;
  return { entrada, salida };
};

export const barrido = (toma: Toma, f: number) => {
  const x = (g: number) => {
    const { entrada, salida } = latigazo(g, toma.dura);
    return (
      (toma.entra === "lado" ? entrada : 0) +
      (toma.sale === "lado" ? salida : 0)
    );
  };
  return { x: x(f), v: Math.abs(x(f + 0.5) - x(f - 0.5)) };
};

const resolver = (toma: Toma, f: number) => {
  const eje = (vs: V3[], i: number) =>
    toma.k.length === 1
      ? vs[0][i]
      : interpolate(
          f,
          toma.k,
          vs.map((v) => v[i]),
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: suave,
          },
        );
  const p = [0, 1, 2].map((i) => eje(toma.p, i)) as V3;
  const m = [0, 1, 2].map((i) => eje(toma.m, i)) as V3;
  // Respiración constante: nunca queda quieta.
  p[0] += 0.16 * Math.sin(f / 26);
  p[1] += 0.07 * Math.sin(f / 19 + 1);
  p[2] -= f * 0.006;
  for (const g of toma.golpes ?? []) {
    const d = f - g;
    if (d >= 0 && d < 12) {
      const a = 0.16 * Math.exp(-d / 3.2);
      p[0] += a * (random(`gx${g}${d}`) - 0.5) * 1.6;
      m[1] += a * Math.cos(d * 2.3);
    }
  }
  const b = barrido(toma, f);
  p[0] += b.x;
  m[0] += b.x;
  return { p, m };
};

const ContextoToma = createContext<Toma | null>(null);

export const Camara: React.FC<{
  readonly toma: Toma;
  readonly children: React.ReactNode;
}> = ({ toma, children }) => {
  const frame = useCurrentFrame();
  const camara = useThree((s) => s.camera);
  const { p, m } = resolver(toma, frame);
  useLayoutEffect(() => {
    camara.position.set(...p);
    camara.lookAt(...m);
    camara.updateMatrixWorld();
  });
  return <ContextoToma.Provider value={toma}>{children}</ContextoToma.Provider>;
};

/** Lo que va pegado a la cámara: títulos cuando la cámara viaja mucho. */
export const EnCamara: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const toma = useContext(ContextoToma);
  if (!toma) throw new Error("EnCamara va dentro de Camara");
  const { p, m } = resolver(toma, frame);
  const q = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().lookAt(
      new THREE.Vector3(...p),
      new THREE.Vector3(...m),
      new THREE.Vector3(0, 1, 0),
    ),
  );
  return (
    <group position={p} quaternion={q}>
      {children}
    </group>
  );
};

/** Luz principal con sombra, relleno y reflejos de estudio. */
export const Luces: React.FC<{
  readonly principal?: V3;
  readonly fuerza?: number;
  readonly alcance?: number;
}> = ({ principal = [-4, 11, 9], fuerza = 2.15, alcance = 8 }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const reflejo = useMemo(() => {
    const g = new THREE.PMREMGenerator(gl);
    const { texture } = g.fromScene(new RoomEnvironment(), 0.04);
    g.dispose();
    return texture;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = reflejo;
    scene.environmentIntensity = 0.2;
  }, [reflejo, scene]);
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={principal}
        intensity={fuerza}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-alcance, alcance, alcance, -alcance, 0.5, 45]}
        />
      </directionalLight>
    </>
  );
};
