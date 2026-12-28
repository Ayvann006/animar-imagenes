import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  CADA,
  COHERENTE,
  COMBINAN,
  CONSTRUYE,
  FIRMA,
  IMAGENES,
  JUNTO,
  MANERA,
  RECONOCER,
  SILENCIO,
  SOLO,
  SOLO_LOGO,
  TODA,
} from "./tiempos";

type V3 = [number, number, number];
const FOV = 36;
const MEDIO = Math.tan((FOV * Math.PI) / 360);

/** Unidades por píxel para lo que va pegado a la cámara. */
export const CERCA = 0.45;
export const PX = (2 * CERCA * MEDIO) / 1920;

type Clave = {
  readonly f: number;
  /** Punto que queda en el centro de la zona de imagen (y = 670 px). */
  readonly en: readonly [number, number];
  readonly z: number;
  /** Corrimiento lateral: gira la cámara alrededor del punto. */
  readonly lado?: number;
  readonly curva?: (x: number) => number;
};

const suave = Easing.inOut(Easing.cubic);
const frena = Easing.out(Easing.cubic);
const PARED_VACIA = { en: [0, 0], z: 22 } as const;

const CLAVES: readonly Clave[] = [
  { f: 0, en: [0.02, 0.03], z: 0.86, lado: 0.02 },
  { f: 17, en: [0, 0], z: 4.1, lado: 0.5, curva: frena },
  { f: TODA, en: [0, 0], z: 3.75, lado: 0.2, curva: Easing.linear },
  {
    f: TODA + 26,
    ...PARED_VACIA,
    lado: 0,
    curva: Easing.inOut(Easing.poly(4)),
  },
  { f: 80, ...PARED_VACIA, z: 21.5, lado: 0.4, curva: Easing.linear },
  { f: 110, en: [0, 0.1], z: 9.6, lado: -1.4 },
  { f: SOLO, en: [0, 0], z: 9, lado: -0.4, curva: Easing.linear },
  { f: SOLO + 24, en: [0, -1.95], z: 18.2, lado: 1.2 },
  { f: 200, en: [0, -1.95], z: 17.4, lado: -1.6 },
  { f: IMAGENES - 6, en: [0, -2.2], z: 15.6, lado: -3 },
  { f: IMAGENES + 14, en: [0.02, -2.75], z: 15, lado: 0.8 },
  { f: MANERA + 16, en: [-0.2, -2], z: 18.8, lado: 3.8 },
  { f: COMBINAN + 4, en: [0, -1.95], z: 17.4, lado: 0.6 },
  { f: JUNTO - 4, en: [0, -2], z: 16, lado: -1 },
  { f: JUNTO + 16, en: [0, -2], z: 13.5, lado: 0 },
  { f: COHERENTE - 8, en: [-0.12, -2.1], z: 15.6, lado: 0.4 },
  { f: COHERENTE + 14, en: [-0.12, -1.8], z: 16.6, lado: 1.2 },
  { f: RECONOCER, en: [-0.12, -1.8], z: 16.2, lado: 0.9, curva: Easing.linear },
  { f: CONSTRUYE - 2, en: [-0.12, -1.8], z: 15.6, lado: 0.2 },
  { f: CADA - 3, ...PARED_VACIA, lado: 0 },
  { f: SILENCIO[0], ...PARED_VACIA, lado: 0 },
  { f: SILENCIO[1], ...PARED_VACIA, lado: 0 },
  { f: SILENCIO[1] + 20, en: [0, 3.64], z: 22, lado: 0, curva: frena },
  { f: SOLO_LOGO, en: [0, 3.64], z: 21.4, lado: 1, curva: Easing.linear },
  { f: FIRMA, en: [0, 3.5], z: 20.6, lado: 0, curva: Easing.linear },
];

/** Golpes que hacen temblar la cámara, con su fuerza. */
const GOLPES: readonly [number, number][] = [
  [SOLO + 13, 0.7],
  [SOLO + 21, 0.5],
  [COMBINAN + 2, 1],
  [SOLO_LOGO + 2, 0.8],
];

export const camara = (f: number): { p: V3; m: V3 } => {
  const i = Math.max(0, CLAVES.filter((c) => c.f <= f).length - 1);
  const a = CLAVES[i];
  const b = CLAVES[Math.min(CLAVES.length - 1, i + 1)];
  const k =
    b.f > a.f ? (b.curva ?? suave)(Math.min(1, (f - a.f) / (b.f - a.f))) : 0;
  const v = (x: number, y: number) => x + (y - x) * k;
  // La distancia se interpola en escala logarítmica: el alejamiento se siente parejo.
  const z = Math.exp(v(Math.log(a.z), Math.log(b.z)));
  const x = v(a.en[0], b.en[0]);
  // La zona de imagen queda 290 px por encima del centro del cuadro.
  const y = v(a.en[1], b.en[1]) - (290 / 1920) * 2 * z * MEDIO;
  // Respiración constante, salvo en el silencio y en la firma.
  const vida = interpolate(
    f,
    [
      SILENCIO[0] - 14,
      SILENCIO[0],
      SILENCIO[1],
      SILENCIO[1] + 20,
      FIRMA,
      FIRMA + 20,
    ],
    [1, 0, 0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const p: V3 = [
    x + v(a.lado ?? 0, b.lado ?? 0) + vida * 0.012 * z * Math.sin(f / 26),
    y + vida * 0.006 * z * Math.sin(f / 19 + 1),
    z,
  ];
  const m: V3 = [x, y, 0];
  for (const [g, fuerza] of GOLPES) {
    const d = f - g;
    if (d >= 0 && d < 12) {
      const s = 0.13 * fuerza * Math.exp(-d / 3.2);
      p[0] += s * (random(`g${g}${d}`) - 0.5) * 1.6;
      m[1] += s * Math.cos(d * 2.3);
    }
  }
  return { p, m };
};

export const Camara: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = useThree((s) => s.camera);
  const { p, m } = camara(frame);
  useLayoutEffect(() => {
    cam.position.set(...p);
    cam.lookAt(...m);
    cam.updateMatrixWorld();
  });
  return null;
};

/** Grupo pegado a la cámara, para el texto en 3D. */
export const EnCamara: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const { p, m } = camara(frame);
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
