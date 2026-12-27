import { useMemo } from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { C, FPS, lienzo } from "./base";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const Caja: React.FC<{
  readonly t: [number, number, number];
  readonly p?: [number, number, number];
  readonly r?: [number, number, number];
  readonly radio?: number;
  readonly color: string;
  readonly brillo?: number;
}> = ({ t, p = [0, 0, 0], r = [0, 0, 0], radio = 0, color, brillo = 0.65 }) => {
  const [w, h, d] = t;
  const g = useMemo(
    () =>
      radio
        ? new RoundedBoxGeometry(w, h, d, 4, radio)
        : new THREE.BoxGeometry(w, h, d),
    [w, h, d, radio],
  );
  return (
    <mesh geometry={g} position={p} rotation={r} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={brillo} />
    </mesh>
  );
};

/** Etiqueta de apoyo: una placa oscura que gira hasta quedar de frente. */
export const Etiqueta: React.FC<{
  readonly texto: string;
  readonly pos: [number, number, number];
  readonly alto?: number;
  readonly from: number;
  readonly out?: number;
  readonly fondo?: string;
  readonly tinta?: string;
}> = ({
  texto,
  pos,
  alto = 0.4,
  from,
  out = 1e6,
  fondo = C.negro,
  tinta = C.marfil,
}) => {
  const frame = useCurrentFrame();
  const { mapa, w } = useMemo(() => {
    const c = document.createElement("canvas").getContext("2d");
    if (!c) throw new Error("Sin lienzo 2D");
    c.font = '500 100px "Inter Tight"';
    const ancho = Math.ceil(c.measureText(texto).width) + 96;
    return {
      w: ancho / 170,
      mapa: lienzo(`et-${texto}-${fondo}`, ancho, 170, (x) => {
        x.fillStyle = fondo;
        x.fillRect(0, 0, ancho, 170);
        x.fillStyle = tinta;
        x.font = '500 100px "Inter Tight"';
        x.textBaseline = "alphabetic";
        x.fillText(texto, 48, 120);
      }),
    };
  }, [fondo, texto, tinta]);
  if (frame < from || frame > out + 6) return null;
  const s = spring({
    frame: frame - from,
    fps: FPS,
    config: { damping: 12, stiffness: 180, mass: 0.6 },
  });
  const b = interpolate(frame, [out, out + 6], [0, 1], clamp);
  return (
    <mesh
      position={pos}
      rotation={[(1 - s) * 1.55 + b * 1.55, 0, 0]}
      scale={[alto * w, alto, alto]}
      castShadow
    >
      <boxGeometry args={[1, 1, 0.16]} />
      {[0, 1, 2, 3, 5].map((i) => (
        <meshStandardMaterial key={i} attach={`material-${i}`} color={fondo} />
      ))}
      <meshBasicMaterial attach="material-4" map={mapa} />
    </mesh>
  );
};

let hogaza: { pan: THREE.BufferGeometry; cortes: THREE.BufferGeometry } | null;
const formaHogaza = () => {
  if (hogaza) return hogaza;
  const u = (x: number, y: number): [number, number] => [
    (x - 100) / 100,
    (110 - y) / 100,
  ];
  const s = new THREE.Shape();
  s.moveTo(...u(22, 110));
  s.bezierCurveTo(...u(8, 110), ...u(0, 100), ...u(0, 84));
  s.bezierCurveTo(...u(0, 34), ...u(40, 0), ...u(100, 0));
  s.bezierCurveTo(...u(160, 0), ...u(200, 34), ...u(200, 84));
  s.bezierCurveTo(...u(200, 100), ...u(192, 110), ...u(178, 110));
  s.closePath();
  const pan = new THREE.ExtrudeGeometry(s, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelOffset: -0.08,
    bevelSegments: 6,
    curveSegments: 28,
  });
  pan.translate(0, -0.55, -0.21);
  const cortes = new THREE.CapsuleGeometry(0.062, 0.46, 6, 14);
  hogaza = { pan, cortes };
  return hogaza;
};

/** La hogaza del rediseño, con volumen. Ancho: 2 unidades. */
export const Hogaza3D: React.FC<{
  readonly color?: string;
  readonly corte?: string;
}> = ({ color = C.rojo, corte = C.crema }) => {
  const g = formaHogaza();
  return (
    <group>
      <mesh geometry={g.pan} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.38} />
      </mesh>
      {[-0.43, 0, 0.43].flatMap((x) =>
        [1, -1].map((l) => (
          <mesh
            key={`${x}${l}`}
            geometry={g.cortes}
            position={[x, 0.05, l * 0.325]}
            rotation={[0, 0, -0.463]}
          >
            <meshStandardMaterial color={corte} roughness={0.5} />
          </mesh>
        )),
      )}
    </group>
  );
};

/** Teléfono con una lista de chats. El segundo renglón queda libre para el logo. */
export const Telefono: React.FC<{ readonly escala?: number }> = ({
  escala = 1,
}) => {
  const pantalla = lienzo("chats", 720, 1440, (c) => {
    c.fillStyle = C.marfil;
    c.fillRect(0, 0, 720, 1440);
    c.fillStyle = C.negro;
    c.font = '500 76px "Inter Tight"';
    c.fillText("Chats", 52, 150);
    for (let i = 0; i < 5; i++) {
      const y = 320 + i * 236;
      c.fillStyle = "#D9D4C7";
      c.fillRect(230, y + 112, 490, 3);
      if (i === 1) {
        c.fillStyle = C.negro;
        c.font = '500 58px "Inter Tight"';
        c.fillText("Tu negocio", 230, y - 8);
        c.fillStyle = C.pizarra;
        c.font = '400 44px "Inter Tight"';
        c.fillText("Hola, ¿están abiertos?", 230, y + 56);
        continue;
      }
      c.fillStyle = "#E4DFCF";
      c.beginPath();
      c.arc(130, y, 74, 0, 7);
      c.fill();
      c.beginPath();
      c.roundRect(230, y - 48, 210 + ((i * 97) % 130), 32, 16);
      c.roundRect(230, y + 14, 330 + ((i * 61) % 110), 26, 13);
      c.fill();
    }
  });
  return (
    <group scale={escala}>
      <Caja t={[2.2, 4.3, 0.26]} radio={0.12} color="#16181A" brillo={0.35} />
      <mesh position={[0, 0, 0.134]} receiveShadow>
        <planeGeometry args={[2.02, 4.04]} />
        <meshStandardMaterial map={pantalla} roughness={0.35} />
      </mesh>
    </group>
  );
};
/** Centro del avatar libre, en unidades del teléfono. */
export const AVATAR: [number, number, number] = [
  -1.01 + (130 / 720) * 2.02,
  2.02 - (556 / 1440) * 4.04,
  0.17,
];

export const Auto: React.FC<{
  readonly color: string;
  readonly x: number;
  readonly z: number;
}> = ({ color, x, z }) => (
  <group position={[x, 0, z]}>
    <Caja
      t={[3.6, 0.8, 1.5]}
      p={[0, 0.72, 0]}
      radio={0.24}
      color={color}
      brillo={0.3}
    />
    <Caja
      t={[2, 0.72, 1.32]}
      p={[-0.1, 1.32, 0]}
      radio={0.24}
      color="#22272A"
      brillo={0.2}
    />
    {[-1.1, 1.1].flatMap((a) =>
      [-0.72, 0.72].map((b) => (
        <mesh
          key={`${a}${b}`}
          position={[a, 0.36, b]}
          rotation={[Math.PI / 2, 0, x * 2]}
          castShadow
        >
          <cylinderGeometry args={[0.36, 0.36, 0.22, 24]} />
          <meshStandardMaterial color="#111314" roughness={0.8} />
        </mesh>
      )),
    )}
  </group>
);
