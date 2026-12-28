import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { C, fuente, lienzo } from "../pruebas3d/base";
import { medir } from "../pruebas3d/Piezas";
import { NORMAL, partir } from "./partir";

export type V3 = [number, number, number];

// 100 px = 1 unidad en z = 0, con el centro del cuadro en el origen.
export const FOV = 30;
export const LEJOS = 9.6 / Math.tan((FOV * Math.PI) / 360);
export const enPx = (x: number, y: number, z = 0): V3 => [
  (x - 540) / 100,
  (960 - y) / 100,
  z,
];

/** Reflejos de estudio. */
export const Estudio: React.FC<{ readonly fuerza: number }> = ({ fuerza }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const mapa = useMemo(() => {
    const g = new THREE.PMREMGenerator(gl);
    const { texture } = g.fromScene(new RoomEnvironment(), 0.02);
    g.dispose();
    return texture;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = mapa;
    scene.environmentIntensity = fuerza;
  }, [fuerza, mapa, scene]);
  return null;
};

const GRUESO = 0.056;
const JUNTA = 0.013;
const BISEL = 0.006;
const CAPAS = 6;
/** La capa que lleva el color de acento. */
const VETA = 3;
const PASO = GRUESO + JUNTA;
export const FONDO = CAPAS * PASO - JUNTA;
/** Altura de una mayúscula, en unidades de cuerpo de letra. */
export const MAYUSCULA = 0.728;

export type Metal = "cromo" | "negro" | "blanco" | "tenue";
const TONOS: Record<
  Metal,
  { base: string; veta: string; metal: number; roce: number }
> = {
  cromo: { base: "#C3C9CC", veta: "#23282B", metal: 0.95, roce: 0.2 },
  negro: { base: "#101314", veta: "#93A1A8", metal: 0.55, roce: 0.3 },
  blanco: { base: "#FBF8F0", veta: "#3F4B52", metal: 0, roce: 0.32 },
  tenue: { base: "#9AA8AF", veta: "#3F4B52", metal: 0, roce: 0.5 },
};
const metales = new Map<Metal, THREE.Material[]>();
const material = (m: Metal, capa: number) => {
  let par = metales.get(m);
  if (!par) {
    const { base, veta, metal, roce } = TONOS[m];
    par = [base, veta].map(
      (color) =>
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: roce,
          metalness: metal,
          clearcoat: 0.6,
          clearcoatRoughness: 0.15,
        }),
    );
    metales.set(m, par);
  }
  return par[capa === VETA ? 1 : 0];
};

const extruir = (formas: THREE.Shape[]) =>
  new THREE.ExtrudeGeometry(formas, {
    depth: GRUESO,
    curveSegments: 14,
    bevelEnabled: true,
    bevelThickness: BISEL,
    bevelSize: BISEL,
    bevelOffset: -BISEL,
    bevelSegments: 2,
  });

const enteras = new Map<string, THREE.BufferGeometry>();
const entera = (c: string) => {
  let g = enteras.get(c);
  if (!g) {
    g = extruir(fuente.generateShapes(c, 1));
    enteras.set(c, g);
  }
  return g;
};

type Mitades = {
  geometrias: THREE.BufferGeometry[];
  caras: { p: [number, number]; largo: number }[];
};
let mitades: Mitades | null = null;
const partida = (): Mitades => {
  if (!mitades) {
    const [glifo] = fuente.generateShapes("A", 1);
    const { izquierda, derecha } = partir(glifo, [medir("A").ancho / 2, 0.42]);
    mitades = {
      geometrias: [izquierda, derecha].map((m) => extruir(m.formas)),
      caras: izquierda.tramos.map(([a, b]) => ({
        p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        largo: Math.hypot(b[0] - a[0], b[1] - a[1]),
      })),
    };
  }
  return mitades;
};

const Capas: React.FC<{
  readonly geometria: THREE.BufferGeometry;
  readonly metal: Metal;
}> = ({ geometria, metal }) => (
  <>
    {Array.from({ length: CAPAS }, (_, i) => (
      <mesh
        key={i}
        geometry={geometria}
        material={material(metal, i)}
        position={[0, 0, i * PASO]}
      />
    ))}
  </>
);

type Lugar = {
  /** Centro de la letra, en píxeles, y profundidad en unidades. */
  readonly x: number;
  readonly y: number;
  readonly z?: number;
  /** Cuerpo de la letra en píxeles. */
  readonly px: number;
  readonly giro: V3;
  readonly metal: Metal;
};

const Marco3D: React.FC<
  Lugar & { readonly letra: string; readonly children: React.ReactNode }
> = ({ x, y, z = 0, px, giro, letra, children }) => (
  <group position={enPx(x, y, z)} rotation={giro} scale={px / 100}>
    <group position={[-medir(letra).ancho / 2, -MAYUSCULA / 2, -FONDO / 2]}>
      {children}
    </group>
  </group>
);

/** Letra entera, hecha de capas. */
export const LetraCapas: React.FC<Lugar & { readonly letra: string }> = (p) => (
  <Marco3D {...p}>
    <Capas geometria={entera(p.letra)} metal={p.metal} />
  </Marco3D>
);

/**
 * La "A" de aire, partida en dos con la inclinación del isotipo. En el medio no
 * hay nada: la luz oro solo toca las caras del corte.
 */
export const LetraAbierta: React.FC<
  Lugar & {
    /** Ancho del hueco, en cuerpos de letra. */
    readonly abre: number;
    /** De 0 a 1. */
    readonly luz: number;
    /** Cuánto se va cada mitad hacia su lado, en cuerpos de letra. */
    readonly fuera?: number;
  }
> = ({ abre, luz, fuera = 0, ...lugar }) => {
  const { geometrias, caras } = partida();
  const oro = lienzo("luz-corte", 64, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#C08A08");
    g.addColorStop(0.5, "#F6C445");
    g.addColorStop(1, C.oro);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 256);
  });
  return (
    <Marco3D {...lugar} letra="A">
      {geometrias.map((geometria, b) => {
        const s = b ? 1 : -1;
        const d = (s * abre) / 2;
        return (
          <group
            key={b}
            position={[NORMAL.x * d + s * fuera, NORMAL.y * d, 0]}
            rotation={[0, 0, -s * fuera * 0.12]}
          >
            <Capas geometria={geometria} metal={lugar.metal} />
            {b === 0 && luz > 0
              ? caras.flatMap(({ p, largo }) =>
                  Array.from({ length: CAPAS }, (_, i) => (
                    <group
                      key={`${p[1]}${i}`}
                      position={[
                        p[0] + NORMAL.x * 0.002,
                        p[1] + NORMAL.y * 0.002,
                        i * PASO + GRUESO / 2,
                      ]}
                      rotation={[0, 0, Math.atan2(NORMAL.y, NORMAL.x)]}
                    >
                      <mesh rotation={[0, Math.PI / 2, 0]}>
                        <planeGeometry args={[GRUESO + BISEL, largo]} />
                        <meshBasicMaterial
                          map={oro}
                          transparent={luz < 1}
                          opacity={luz}
                        />
                      </mesh>
                    </group>
                  )),
                )
              : null}
          </group>
        );
      })}
    </Marco3D>
  );
};
