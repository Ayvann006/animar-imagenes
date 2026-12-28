import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { C, caer, FPS, lienzo } from "../pruebas3d/base";
import { Luces } from "../pruebas3d/Camara";
import { Camara, CERCA, EnCamara, PX } from "./Camara";
import {
  Bolsa,
  Cartel,
  Cuerdas,
  Gancho,
  Letrero,
  llega,
  Pintura,
  Publicacion,
  Recibo,
  Tarjeta,
  Toldo,
  type V3,
  Web,
} from "./Negocio";
import { TextoConVolumen } from "./Textos";
import {
  CADA,
  COHERENTE,
  COLORES,
  COMBINAN,
  CONSTRUYE,
  FIRMA,
  IMAGENES,
  JUNTO,
  LETRAS,
  MANERA,
  MARCA,
  RECONOCER,
  SILENCIO,
  SOLO,
  SOLO_LOGO,
  VEN,
} from "./tiempos";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const mezcla = (a: V3, b: V3, k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
const resorte = (frame: number, amortigua = 13, rigidez = 150) =>
  spring({
    frame,
    fps: FPS,
    config: { damping: amortigua, stiffness: rigidez, mass: 0.7 },
  });

// --- Lugar -----------------------------------------------------------------
const Lugar: React.FC = () => {
  const tablas = lienzo(
    "tablas-identidad",
    1024,
    1024,
    (c) => {
      c.fillStyle = "#0F1112";
      c.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = `rgba(255,255,255,${0.012 * random(`tb${i}`)})`;
        c.fillRect(0, i * 256, 1024, 256);
        c.fillStyle = "rgba(0,0,0,.75)";
        c.fillRect(0, i * 256, 1024, 7);
        c.fillStyle = "rgba(255,255,255,.05)";
        c.fillRect(0, i * 256 + 7, 1024, 4);
      }
    },
    [8, 8],
  );
  return (
    <>
      <mesh position={[0, 0, -0.14]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial map={tablas} roughness={0.95} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -6.5, 6]}
        receiveShadow
      >
        <planeGeometry args={[36, 14]} />
        <meshStandardMaterial color="#161819" roughness={0.9} />
      </mesh>
    </>
  );
};

// --- Letrero ---------------------------------------------------------------
const LARGO = 1.25;

/** Colgado de un gancho; se balancea hasta que llegan las otras piezas. */
const LetreroColgado: React.FC = () => {
  const frame = useCurrentFrame();
  const f = frame - 74;
  const fuerza =
    interpolate(f, [0, 12], [0, 0.27], clamp) *
    Math.exp(-Math.max(0, frame - SOLO - 10) / 5);
  const giro = f > 0 ? fuerza * Math.sin((2 * Math.PI * f) / 36) : 0;
  return (
    <group position={[0, LARGO, 0.06]}>
      <Gancho />
      <group rotation={[0, 0, giro]}>
        <Cuerdas largo={LARGO} />
        <group position={[0, -LARGO, 0]}>
          <Letrero />
        </group>
      </group>
    </group>
  );
};

// --- Fachada: escenas 2, 3 y comienzo de la 4 ------------------------------
type Apoyo = {
  readonly p: V3;
  readonly cae: number;
  /** Cómo queda torcida al caer, y cómo se despega en "manera". */
  readonly tuerce: number;
  readonly suelta: { p: V3; r: V3 };
};
const APOYOS = {
  toldo: {
    p: [0, -1.2, 0],
    cae: SOLO,
    tuerce: -0.045,
    suelta: { p: [0.1, 0.25, 1.5], r: [0.1, -0.22, 0.09] },
  },
  cartel: {
    p: [-1.35, -3.58, 0],
    cae: SOLO + 4,
    tuerce: 0.085,
    suelta: { p: [-0.3, -0.25, 1.9], r: [-0.06, 0.34, -0.13] },
  },
  bolsa: {
    p: [1.45, -3.72, 0],
    cae: SOLO + 8,
    tuerce: -0.1,
    suelta: { p: [0.28, 0.1, 2.3], r: [0.05, -0.36, 0.17] },
  },
} satisfies Record<string, Apoyo>;

const EnPared: React.FC<{
  readonly apoyo: Apoyo;
  readonly children: React.ReactNode;
}> = ({ apoyo, children }) => {
  const frame = useCurrentFrame();
  if (frame < apoyo.cae) return null;
  const alto = caer((frame - apoyo.cae) / FPS, 8.5, 0.2, 95);
  const asienta = Math.exp(-Math.max(0, frame - apoyo.cae - 12) / 4);
  const despega = resorte(frame - MANERA, 15, 90);
  // Todas llegan juntas: el clic suena cuando encajan.
  const encaja = interpolate(frame, [COMBINAN - 2, COMBINAN + 2], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const s = despega * (1 - encaja);
  const flota = s * 0.09 * Math.sin(frame / 7 + apoyo.p[0]);
  const t = apoyo.tuerce * (1 - encaja) * (1 + 0.8 * asienta);
  return (
    <group
      position={[
        apoyo.p[0] + s * apoyo.suelta.p[0],
        apoyo.p[1] + alto + s * apoyo.suelta.p[1] + flota,
        s * apoyo.suelta.p[2] + (alto > 0.4 ? 0.5 : 0),
      ]}
      rotation={[
        s * apoyo.suelta.r[0],
        s * apoyo.suelta.r[1],
        t + s * apoyo.suelta.r[2],
      ]}
    >
      {children}
    </group>
  );
};

const CENTRO: V3 = [0, -2, 0];

const Fachada: React.FC = () => {
  const frame = useCurrentFrame();
  const planos = useMemo(
    () => [
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), 0),
    ],
    [],
  );
  // El color nace en el toldo y corre hacia arriba y hacia abajo.
  const avance = interpolate(frame, [COLORES, COLORES + 17], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  planos[0].constant = 1.45 + 3.7 * avance;
  planos[1].constant = -1.45 + 2.3 * avance;
  const pintura = avance <= 0 ? false : avance >= 1 ? true : planos;

  // En "junto", la fachada se cierra como un libro y se vuelve tarjeta.
  const k = interpolate(frame, [JUNTO, JUNTO + 7], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  if (frame >= JUNTO + 7) return null;
  return (
    <group
      position={[
        CENTRO[0],
        CENTRO[1],
        1.5 * k + 2.8 * Math.sin((k * Math.PI) / 2),
      ]}
      rotation={[0, (-Math.PI / 2) * k, 0]}
      scale={1 - 0.42 * k}
    >
      <group position={[-CENTRO[0], -CENTRO[1], 0]}>
        <Pintura.Provider value={pintura}>
          <LetreroColgado />
          <EnPared apoyo={APOYOS.toldo}>
            <Toldo letras={LETRAS - 3} alinea={LETRAS + 4} />
          </EnPared>
          <EnPared apoyo={APOYOS.cartel}>
            <Cartel
              letras={LETRAS - 3}
              alinea={LETRAS + 5}
              plantas={IMAGENES}
            />
          </EnPared>
          <EnPared apoyo={APOYOS.bolsa}>
            <Bolsa
              letras={LETRAS - 3}
              alinea={LETRAS + 6}
              plantas={IMAGENES + 2}
            />
          </EnPared>
        </Pintura.Provider>
      </group>
    </group>
  );
};

// --- Aplicaciones: escena 4 ------------------------------------------------
type Lugares = { p: V3; r: V3; s: number };
const SOLA: Lugares = { p: [0, -2, 1.5], r: [0, 0, 0], s: 1.42 };
const TRIO = {
  tarjeta: { p: [0.98, -2.86, 1.3], r: [0.02, -0.2, -0.05], s: 0.94 },
  publicacion: { p: [-1.52, -2.66, 1.4], r: [0, 0.24, 0.04], s: 1.02 },
  web: { p: [0.34, -0.42, 0.2], r: [0.02, -0.12, 0.015], s: 1.08 },
} satisfies Record<string, Lugares>;

const Aplicacion: React.FC<{
  readonly de: Lugares;
  readonly a: Lugares;
  readonly desde: number;
  /** Hacia dónde se va cuando vuelve la pared vacía. */
  readonly sale: V3;
  readonly children: React.ReactNode;
}> = ({ de, a, desde, sale, children }) => {
  const frame = useCurrentFrame();
  const k = resorte(frame - desde, 14, 130);
  const fuera = interpolate(frame, [CONSTRUYE, CONSTRUYE + 11], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  // Sin logo, las tres hacen el mismo gesto a la vez: siguen siendo un conjunto.
  const g = frame - RECONOCER - 9;
  const gesto = g > 0 ? 0.07 * Math.sin(g / 3.2) * Math.exp(-g / 9) : 0;
  const p = mezcla(de.p, a.p, k);
  const vuelo = Math.sin(Math.min(1, k) * Math.PI);
  return (
    <group
      position={[
        p[0] + sale[0] * fuera,
        p[1] + sale[1] * fuera + 0.05 * Math.sin(frame / 15 + a.p[0]),
        p[2] + 0.9 * vuelo + sale[2] * fuera,
      ]}
      rotation={[
        de.r[0] + (a.r[0] - de.r[0]) * k,
        de.r[1] + (a.r[1] - de.r[1]) * k + 0.03 * Math.sin(frame / 21 + a.p[1]),
        de.r[2] + (a.r[2] - de.r[2]) * k + fuera * 0.5 * Math.sign(sale[0]),
      ]}
      scale={(de.s + (a.s - de.s) * k) * (1 + gesto)}
    >
      {children}
    </group>
  );
};

const Aplicaciones: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < JUNTO + 7 || frame > CONSTRUYE + 11) return null;
  const abre = resorte(frame - JUNTO - 7, 12, 170);
  return (
    <>
      <Aplicacion de={SOLA} a={TRIO.tarjeta} desde={MARCA} sale={[8, -3, 1]}>
        <group rotation={[0, (1 - abre) * (Math.PI / 2), 0]}>
          <Tarjeta logo={RECONOCER + 2} />
        </group>
      </Aplicacion>
      {frame >= MARCA ? (
        <Aplicacion
          de={{ p: [0.4, -2.1, 1.1], r: [0, 2.6, 0], s: 0.2 }}
          a={TRIO.publicacion}
          desde={MARCA}
          sale={[-8, 0, 1]}
        >
          <Publicacion logo={RECONOCER} />
        </Aplicacion>
      ) : null}
      {frame >= COHERENTE ? (
        <Aplicacion
          de={{ p: [0.8, -3, 0.5], r: [-1.2, 0.5, 0.3], s: 0.2 }}
          a={TRIO.web}
          desde={COHERENTE}
          sale={[3, 9, 1]}
        >
          <Web logo={RECONOCER + 1} />
        </Aplicacion>
      ) : null}
    </>
  );
};

// --- La pared completa: escenas 5 y 6 --------------------------------------
type Ladrillo = {
  readonly nombre: string;
  readonly p: V3;
  readonly s: number;
  readonly desde: number;
  readonly viene: V3;
  readonly Pieza: React.FC;
};
const PARES = [CADA, CADA + 11, CADA + 21];
const LADRILLOS: readonly Ladrillo[] = [
  {
    nombre: "publicacion",
    p: [-2.72, -0.93, 0.1],
    s: 1.16,
    desde: PARES[0],
    viene: [-7, 2, 7],
    Pieza: Publicacion,
  },
  {
    nombre: "tarjeta",
    p: [2.42, -2.42, 0.05],
    s: 0.8,
    desde: PARES[0] + 2,
    viene: [7, -3, 7],
    Pieza: Tarjeta,
  },
  {
    nombre: "web",
    p: [-0.27, -2.42, 0.05],
    s: 0.8,
    desde: PARES[1],
    viene: [-1, -8, 7],
    Pieza: Web,
  },
  {
    nombre: "bolsa",
    p: [2.42, -0.62, 0],
    s: 1.13,
    desde: PARES[1] + 2,
    viene: [8, 2, 7],
    Pieza: Bolsa,
  },
  {
    nombre: "recibo",
    p: [-1.28, -0.16, 0.05],
    s: 1,
    desde: PARES[2],
    viene: [-7, 5, 8],
    Pieza: Recibo,
  },
  {
    nombre: "toldo",
    p: [0, 2.72, 0],
    s: 1.38,
    desde: PARES[2] + 2,
    viene: [0, 7, 6],
    Pieza: Toldo,
  },
];

const Pared: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CADA) return null;
  return (
    <Pintura.Provider value={true}>
      {LADRILLOS.map(({ nombre, p, s, desde, viene, Pieza }, i) => {
        const r = (k: string) => random(`${nombre}${k}`) - 0.5;
        const t = Math.max(0, frame - SOLO_LOGO - i * 0.7) / FPS;
        if (frame < desde || t > 1.1) return null;
        const k = 1 - llega(frame - desde);
        return (
          <group
            key={nombre}
            position={[
              p[0] + viene[0] * k + 2.4 * r("x") * t,
              p[1] + viene[1] * k + 1.2 * t - 26 * t * t,
              p[2] + Math.max(-0.02, viene[2] * k) + 3.2 * t,
            ]}
            rotation={[
              0.4 * k * r("a") + 3 * r("b") * t,
              0.8 * k * r("c") + 3 * r("d") * t,
              0.9 * k * r("e") + 5 * r("f") * t,
            ]}
            scale={s}
          >
            <Pieza />
          </group>
        );
      })}
    </Pintura.Provider>
  );
};

/** El mismo letrero de la escena 1, ahora como una pieza más. */
const LogoFinal: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < VEN || frame > FIRMA + 8) return null;
  const k = llega(frame - VEN, SILENCIO[0] - VEN);
  const sale = interpolate(frame, [FIRMA, FIRMA + 8], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.back(1.6)),
  });
  return (
    <group position={[0, 0, 0.06 + 6 * (1 - Math.min(1, k))]} scale={k * sale}>
      <Letrero />
    </group>
  );
};

/** Velo entre la pared y la pregunta. */
const Velo: React.FC = () => {
  const frame = useCurrentFrame();
  const opacidad = interpolate(
    frame,
    [
      SILENCIO[1],
      SILENCIO[1] + 8,
      SOLO_LOGO,
      SOLO_LOGO + 16,
      FIRMA,
      FIRMA + 12,
    ],
    [0, 0.7, 0.7, 0.1, 0.1, 1],
    clamp,
  );
  if (!opacidad) return null;
  return (
    <mesh position={[0, 0, -CERCA - 0.06]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial color={C.negro} transparent opacity={opacidad} />
    </mesh>
  );
};

/** Base oscura para que los subtítulos se lean sobre cualquier objeto. */
const BaseTexto: React.FC = () => {
  const mapa = lienzo("base-texto", 16, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0.585, "rgba(11,11,11,0)");
    g.addColorStop(0.64, "rgba(11,11,11,.92)");
    g.addColorStop(1, "rgba(11,11,11,.92)");
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 1024);
  });
  const frame = useCurrentFrame();
  const opacidad = interpolate(
    frame,
    [SILENCIO[1], SILENCIO[1] + 12],
    [1, 0],
    clamp,
  );
  const alto = 1920 * PX * ((CERCA + 0.03) / CERCA);
  return (
    <mesh position={[0, 0, -CERCA - 0.03]}>
      <planeGeometry args={[alto * 0.6, alto]} />
      <meshBasicMaterial
        map={mapa}
        transparent
        depthWrite={false}
        opacity={opacidad}
      />
    </mesh>
  );
};

export const Escena: React.FC = () => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return (
    <>
      <Camara />
      <Luces principal={[-5, 11, 9]} fuerza={2.1} alcance={11} />
      <Lugar />
      <Fachada />
      <Aplicaciones />
      <Pared />
      <LogoFinal />
      <EnCamara>
        <Velo />
        <BaseTexto />
        <TextoConVolumen />
      </EnCamara>
    </>
  );
};
