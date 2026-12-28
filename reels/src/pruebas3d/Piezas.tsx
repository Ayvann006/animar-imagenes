import { useMemo } from "react";
import { Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { C, FPS, fuente, type Laminas, lienzo } from "./base";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const letras = new Map<string, THREE.BufferGeometry>();
export const letra = (c: string, fondo: number) => {
  const k = c + fondo;
  let g = letras.get(k);
  if (!g) {
    g = new TextGeometry(c, {
      font: fuente,
      size: 1,
      depth: fondo,
      curveSegments: 7,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    letras.set(k, g);
  }
  return g;
};

let regla: CanvasRenderingContext2D | null = null;
export const medir = (texto: string) => {
  regla ??= document.createElement("canvas").getContext("2d");
  if (!regla) return { xs: [], ancho: 0 };
  regla.font = '500 200px "Inter Tight"';
  const m = (s: string) => (regla?.measureText(s).width ?? 0) / 200;
  const aire = -0.012;
  const xs = [...texto].map(
    (c, i) => m(texto.slice(0, i + 1)) - m(c) + i * aire,
  );
  return { xs, ancho: m(texto) + (texto.length - 1) * aire };
};

/** Línea de texto con volumen que se levanta letra por letra, como un cartel. */
export const Linea: React.FC<{
  readonly texto: string;
  /** Ancho final de la línea. La altura sale de ahí. */
  readonly ancho: number;
  readonly max?: number;
  readonly pos: [number, number, number];
  readonly from: number;
  readonly out?: number;
  readonly color?: string;
  readonly canto?: string;
  readonly fondo?: number;
}> = ({
  texto,
  ancho,
  max = 1.5,
  pos,
  from,
  out = 1e6,
  color = C.marfil,
  canto = "#3A3F42",
  fondo = 0.34,
}) => {
  const frame = useCurrentFrame();
  const m = useMemo(() => medir(texto), [texto]);
  const tam = Math.min(max, ancho / m.ancho);
  const mats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({
        color,
        roughness: color === C.negro ? 1 : 0.5,
        envMapIntensity: color === C.negro ? 0 : 1,
      }),
      new THREE.MeshStandardMaterial({ color: canto, roughness: 0.7 }),
    ],
    [canto, color],
  );
  if (frame > out + 14 || frame < from) return null;
  return (
    <group
      position={pos}
      scale={tam}
      rotation={[-0.05, 0.13 * Math.sin((frame - from) / 21 + 0.6), 0]}
    >
      {[...texto].map((c, i) => {
        if (c === " ") return null;
        const sube = spring({
          frame: frame - from - i * 0.8,
          fps: FPS,
          config: { damping: 11, stiffness: 190, mass: 0.6 },
        });
        const baja = interpolate(
          frame,
          [out + i * 0.3, out + 7 + i * 0.3],
          [0, 1],
          { ...clamp, easing: Easing.in(Easing.quad) },
        );
        if (sube <= 0.001 || baja >= 1) return null;
        return (
          <group
            key={i}
            position={[m.xs[i] - m.ancho / 2, 0, 0]}
            rotation={[-(1 - sube) * 1.5 - baja * 1.5, 0, 0]}
          >
            <mesh
              geometry={letra(c, fondo)}
              material={mats}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}
    </group>
  );
};

/** Moneda gruesa con el logo recargado en la cara. */
export const Disco: React.FC<{
  readonly laminas: Laminas;
  readonly radio: number;
  readonly gris?: boolean;
  readonly canto?: string;
}> = ({ laminas, radio, gris = false, canto = "#1F5A23" }) => (
  <group scale={radio}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1, 1, 0.16, 72]} />
      <meshStandardMaterial color={gris ? "#4A4A4A" : canto} roughness={0.6} />
    </mesh>
    {[1, -1].map((s) => (
      <mesh
        key={s}
        position={[0, 0, s * 0.082]}
        rotation={[0, s > 0 ? 0 : Math.PI, 0]}
        receiveShadow
      >
        <circleGeometry args={[1, 72]} />
        <meshStandardMaterial
          map={gris ? laminas.gris : laminas.recargado}
          roughness={0.55}
        />
      </mesh>
    ))}
  </group>
);

/** Sello de goma: cae de golpe y queda apenas torcido. */
export const Sello: React.FC<{
  readonly texto: string;
  readonly ancho: number;
  readonly pos: [number, number, number];
  readonly giro: number;
  readonly from: number;
}> = ({ texto, ancho, pos, giro, from }) => {
  const frame = useCurrentFrame();
  const mapa = lienzo(`sello-${texto}`, 1024, 300, (c) => {
    c.fillStyle = "#E2463C";
    c.fillRect(0, 0, 1024, 300);
    c.strokeStyle = C.marfil;
    c.lineWidth = 12;
    c.strokeRect(26, 26, 972, 248);
    c.fillStyle = C.marfil;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    let t = 210;
    do {
      t -= 4;
      c.font = `500 ${t}px "Inter Tight"`;
    } while (c.measureText(texto).width > 880);
    c.fillText(texto, 512, 150 + t * 0.36);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = `rgba(226,70,60,${0.7 * random(`g${i}`)})`;
      c.fillRect(1024 * random(`gx${i}`), 300 * random(`gy${i}`), 5, 5);
    }
  });
  if (frame < from) return null;
  const s = interpolate(frame, [from, from + 5, from + 8], [3.4, 0.92, 1], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  return (
    <mesh position={pos} rotation={[0, 0, giro]} scale={s} castShadow>
      <boxGeometry args={[ancho, ancho * 0.293, 0.06]} />
      {[0, 1, 2, 3].map((i) => (
        <meshStandardMaterial
          key={i}
          attach={`material-${i}`}
          color="#8E241D"
        />
      ))}
      <meshStandardMaterial attach="material-4" map={mapa} roughness={0.7} />
      <meshStandardMaterial attach="material-5" color="#8E241D" />
    </mesh>
  );
};

/** Telón con pliegues reales: la luz dibuja las sombras. */
export const Telon: React.FC<{
  readonly color: string;
  readonly ancho?: number;
  readonly z?: number;
}> = ({ color, ancho = 30, z = -4 }) => {
  const g = useMemo(() => {
    const p = new THREE.PlaneGeometry(ancho, 20, 420, 1);
    const a = p.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i);
      a.setZ(
        i,
        0.34 * Math.sin(x * 4.2 + 0.7 * Math.sin(x * 0.9)) +
          0.12 * Math.sin(x * 9.7),
      );
    }
    p.computeVertexNormals();
    return p;
  }, [ancho]);
  return (
    <mesh geometry={g} position={[0, 9, z]} receiveShadow>
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
};

export const Pared: React.FC<{
  readonly mapa: THREE.Texture;
  readonly ancho?: number;
}> = ({ mapa, ancho = 30 }) => (
  <mesh position={[0, 9, -4]} receiveShadow>
    <planeGeometry args={[ancho, 20]} />
    <meshStandardMaterial map={mapa} roughness={0.95} />
  </mesh>
);

export const Piso: React.FC<{
  readonly mapa: THREE.Texture;
  readonly ancho?: number;
  readonly brillo?: number;
}> = ({ mapa, ancho = 30, brillo = 0.75 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6]} receiveShadow>
    <planeGeometry args={[ancho, 24]} />
    <meshStandardMaterial map={mapa} roughness={brillo} />
  </mesh>
);

/** Objeto fuera de foco pegado a la cámara: da profundidad. */
export const Desenfocado: React.FC<{
  readonly clave: string;
  readonly dibujar: (c: CanvasRenderingContext2D) => void;
  readonly pos: [number, number, number];
  readonly lado: number;
  readonly giro: number;
}> = ({ clave, dibujar, pos, lado, giro }) => {
  const frame = useCurrentFrame();
  const mapa = lienzo(`blur-${clave}`, 512, 512, (c) => {
    c.filter = "blur(16px)";
    dibujar(c);
  });
  return (
    <mesh
      position={[
        pos[0] + 0.12 * Math.sin(frame / 23 + giro),
        pos[1] + 0.1 * Math.sin(frame / 17 + giro),
        pos[2],
      ]}
      rotation={[0, 0, giro + 0.12 * Math.sin(frame / 31)]}
    >
      <planeGeometry args={[lado, lado]} />
      <meshBasicMaterial map={mapa} transparent depthWrite={false} />
    </mesh>
  );
};
