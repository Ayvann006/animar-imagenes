import { useMemo } from "react";
import { Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  C,
  caer,
  type Cuerpo,
  FPS,
  grano,
  type Laminas,
  lienzo,
  madera,
  simular,
} from "./base";
import { Camara, EnCamara, Luces, type Toma } from "./Camara";
import { Auto, AVATAR, Caja, Etiqueta, Hogaza3D, Telefono } from "./Objetos";
import { Desenfocado, Disco, Linea, Pared, Piso, Sello, Telon } from "./Piezas";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
type Props = { readonly laminas: Laminas };
type V3 = [number, number, number];

const BASE: V3 = [0, 3.9, 13];
const MIRA: V3 = [0, 3.4, 0];

const mezcla = (a: V3, b: V3, k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

/** Lámina plana de un logo, apoyada sobre otra pieza. */
const Lamina: React.FC<{
  readonly mapa: THREE.Texture;
  readonly pos?: V3;
  readonly lado: number;
  readonly alto?: number;
  readonly doble?: boolean;
}> = ({ mapa, pos = [0, 0, 0], lado, alto = lado, doble = false }) => (
  <mesh position={pos} receiveShadow>
    <planeGeometry args={[lado, alto]} />
    <meshStandardMaterial
      map={mapa}
      transparent
      roughness={0.6}
      side={doble ? THREE.DoubleSide : THREE.FrontSide}
    />
  </mesh>
);

// --- Gancho ---------------------------------------------------------------
export const TOMA_GANCHO: Toma = {
  k: [0, 40, 56, 126],
  p: [[0.55, 3.3, 11.9], BASE, [0, 3.7, 12.2], [-0.5, 4.1, 12.6]],
  m: [[0.1, 3.5, 0], MIRA, MIRA, MIRA],
  golpes: [12, 20, 28, 50, 72],
  dura: 126,
  sale: "lado",
};

const Hojas: React.FC<Props> = ({ laminas }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 15 }, (_, i) => {
        const r = (k: string) => random(`hoja${i}${k}`);
        const y = 10 - ((frame * (0.075 + 0.05 * r("v")) + 11 * r("y")) % 11);
        return (
          <group
            key={i}
            position={[
              (i % 2 ? 1 : -1) * (2 + 1.3 * r("x")) +
                0.3 * Math.sin(frame / 12 + i),
              y,
              -2.9 + 2.3 * r("z"),
            ]}
            rotation={[
              frame * 0.09 * (r("a") - 0.3) + i,
              frame * 0.11 * (r("b") - 0.5) + i,
              0.3 * Math.sin(frame / 9 + i),
            ]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.72, 0.96, 0.012]} />
              <meshStandardMaterial color={C.marfil} roughness={0.9} />
            </mesh>
            <Lamina mapa={laminas.recargado} lado={0.56} pos={[0, 0, 0.012]} />
            <group rotation={[0, Math.PI, 0]}>
              <Lamina
                mapa={laminas.recargado}
                lado={0.56}
                pos={[0, 0, 0.012]}
              />
            </group>
          </group>
        );
      })}
    </>
  );
};

export const EscenaGancho: React.FC<Props> = ({ laminas }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const salto = (d: number) =>
    frame < 50
      ? 0
      : 0.7 *
        Math.max(0, Math.sin((frame - 50 - d) / 3.4)) *
        Math.exp(-(frame - 50) / 7);
  const cajas: { x: number; y: number; z: number; desde: number; g: number }[] =
    [
      { x: -0.86, y: 0.72, z: 0.4, desde: 0.02, g: 0.16 },
      { x: 0.84, y: 0.72, z: 0.2, desde: 0.28, g: -0.12 },
      { x: -0.02, y: 2.16, z: 0.3, desde: 0.55, g: 0.06 },
    ];
  return (
    <Camara toma={TOMA_GANCHO}>
      <Luces />
      <Telon color="#5D7079" />
      <Piso mapa={madera("oscura", [122, 82, 52])} />
      <Hojas laminas={laminas} />
      {cajas.map((c, i) => (
        <group
          key={i}
          position={[c.x, c.y + caer(t - c.desde, 9, 0.22) + salto(i), c.z]}
          rotation={[0, c.g, salto(i) * 0.12 * (i - 1)]}
        >
          <Caja t={[1.44, 1.44, 1.44]} radio={0.03} color="#E9E3D3" />
          <Lamina mapa={laminas.recargado} lado={1.22} pos={[0, 0, 0.725]} />
        </group>
      ))}
      <Sello
        texto="TODAVÍA NO"
        ancho={2.2}
        pos={[0.05, 1.8, 1.5]}
        giro={-0.12}
        from={68}
      />
      <Linea
        texto="¿VAS A ABRIR"
        ancho={3.5}
        pos={[0, 5.45, 0.4]}
        from={-16}
        out={40}
      />
      <Linea
        texto="UN NEGOCIO?"
        ancho={3.5}
        pos={[0, 4.7, 0.4]}
        from={-12}
        out={42}
      />
      <Linea texto="NO IMPRIMAS" ancho={3.5} pos={[0, 5.45, 0.4]} from={46} />
      <Linea
        texto="NADA"
        ancho={3.0}
        max={1.5}
        pos={[0, 4.2, 0.4]}
        from={50}
        color={C.oro}
        canto="#8A6508"
        fondo={0.42}
      />
      <Etiqueta
        texto="Antes, hacele a tu logo"
        pos={[0, 3.72, 1.7]}
        from={82}
        alto={0.34}
      />
      <Etiqueta
        texto="estas 3 pruebas"
        pos={[0, 3.32, 1.75]}
        from={88}
        alto={0.34}
      />
      <EnCamara>
        <Desenfocado
          clave="papel"
          dibujar={(c) => {
            c.fillStyle = C.marfil;
            c.fillRect(110, 70, 290, 370);
            c.fillStyle = "#2E7D32";
            c.beginPath();
            c.arc(255, 250, 110, 0, 7);
            c.fill();
          }}
          pos={[0.8, -1.3, -4]}
          lado={0.95}
          giro={0.5}
        />
      </EnCamara>
    </Camara>
  );
};

// --- 01 Achicalo ----------------------------------------------------------
/** Logo dentro del chat, ya achicado: ahí se mete la cámara al salir. */
const EN_CHAT: V3 = [AVATAR[0] - 0.02, 1.95 + AVATAR[1], 0.2 + AVATAR[2]];
export const TOMA_CHICO: Toma = {
  k: [0, 60, 78, 129, 144],
  p: [
    BASE,
    [0.3, 3.9, 12.8],
    [-0.15, 3.8, 12],
    [-0.3, 3.75, 11.6],
    [EN_CHAT[0], EN_CHAT[1], 2.3],
  ],
  m: [MIRA, MIRA, [-0.1, 3.45, 0], [-0.15, 3.4, 0], EN_CHAT],
  golpes: [11, 62, 98],
  dura: 144,
  entra: "lado",
  sale: "corte",
};

export const EscenaChico: React.FC<Props> = ({ laminas }) => {
  const frame = useCurrentFrame();
  const sube = spring({
    frame: frame - 34,
    fps: FPS,
    config: { damping: 13, stiffness: 120 },
  });
  const achica = interpolate(frame, [42, 61], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const tel: V3 = [0, -3 + sube * 4.95, 0.2];
  const destino: V3 = [
    tel[0] + AVATAR[0] - 0.02,
    tel[1] + AVATAR[1],
    tel[2] + AVATAR[2],
  ];
  const cae = caer(frame / FPS + 0.15, 8, 0.36);
  const p = mezcla([0, 1.62 + cae, 1.2], destino, achica);
  p[2] += 2.4 * Math.sin(achica * Math.PI);
  const radio = 1.6 + (0.215 - 1.6) * achica;
  const bolas = useMemo(
    () =>
      simular(
        Array.from(
          { length: 9 },
          (_, i): Cuerpo => ({
            p: [
              (random(`bx${i}`) - 0.5) * 5,
              8 + 3 * random(`by${i}`),
              -1.8 + random(`bz${i}`) * 1.4,
            ],
            v: [(random(`bv${i}`) - 0.5) * 3, 0, 0],
            radio: 0.24,
            rebote: 0.5,
            desde: 6 + i * 2,
          }),
        ),
        150,
      ),
    [],
  );
  return (
    <Camara toma={TOMA_CHICO}>
      <Luces principal={[-5, 11, 9]} />
      <Pared mapa={grano("marfil", "#F6F0E2", 0.05, [5, 4])} />
      <Piso mapa={grano("pizarra", "#7B8B93", 0.12, [8, 6])} />
      {bolas.map((b, i) => (
        <group
          key={i}
          position={b[frame].p}
          rotation={[0, 0.5 * i, -(b[frame].p[0] - b[0].p[0]) / 0.24]}
        >
          <Disco laminas={laminas} radio={0.24} />
        </group>
      ))}
      <group position={tel} rotation={[0, (1 - sube) * 1.3 - 0.04, 0]}>
        <Telefono escala={1} />
      </group>
      <group
        position={p}
        rotation={[0, Math.PI * 4 * achica + 0.25 * Math.exp(-frame / 14), 0]}
      >
        <Disco laminas={laminas} radio={radio} />
      </group>
      <Etiqueta texto="Prueba 1" pos={[0, 6.35, 0.6]} from={0} alto={0.38} />
      <Linea
        texto="ACHICALO"
        ancho={3.5}
        pos={[0, 5.1, 0.4]}
        from={1}
        out={70}
        color={C.negro}
        canto={C.pizarra}
      />
      <Etiqueta
        texto="Al tamaño de tu foto"
        pos={[0, 4.78, 0.9]}
        from={36}
        out={70}
        alto={0.34}
      />
      <Etiqueta
        texto="de WhatsApp"
        pos={[0, 4.38, 0.95]}
        from={42}
        out={70}
        alto={0.34}
      />
      <Linea
        texto="¿SE LEE"
        ancho={2.2}
        pos={[0, 5.2, 0.4]}
        from={76}
        color={C.negro}
        canto={C.pizarra}
      />
      <Linea
        texto="EL NOMBRE?"
        ancho={3.2}
        pos={[0, 4.5, 0.4]}
        from={81}
        color={C.negro}
        canto={C.pizarra}
      />
      {frame < 134 ? (
        <Sello
          texto="NO SE LEE"
          ancho={2.0}
          pos={[0.3, 1.62, 1.1]}
          giro={0.13}
          from={94}
        />
      ) : null}
      <Etiqueta
        texto="¿Cómo se llama tu local?"
        pos={[-0.05, 0.86, 1.3]}
        alto={0.4}
        from={104}
        out={130}
        fondo="#2E7D32"
      />
      <EnCamara>
        <Desenfocado
          clave="disco"
          dibujar={(c) => {
            c.fillStyle = "#2E7D32";
            c.beginPath();
            c.arc(256, 256, 190, 0, 7);
            c.fill();
            c.strokeStyle = C.crema;
            c.lineWidth = 12;
            c.beginPath();
            c.arc(256, 256, 158, 0, 7);
            c.stroke();
          }}
          pos={[-0.84, -1.34, -4]}
          lado={0.9}
          giro={0.2}
        />
      </EnCamara>
    </Camara>
  );
};

// --- 02 Sacale el color ---------------------------------------------------
export const TOMA_GRIS: Toma = {
  k: [0, 22, 62, 128, 144],
  p: [[0, 1.78, 6.9], BASE, [0, 3.9, 12.2], [0.3, 3.8, 11.8], [0, 1.95, 4.3]],
  m: [[0, 1.78, 0], MIRA, MIRA, MIRA, [0, 1.78, 0]],
  golpes: [52, 98],
  dura: 144,
  entra: "corte",
  sale: "corte",
};
/** Cuánto color queda: 0 todo, 1 nada. */
export const sinColor = (f: number) => interpolate(f, [40, 52], [0, 1], clamp);

export const EscenaGris: React.FC<Props> = ({ laminas }) => {
  const frame = useCurrentFrame();
  const giro = interpolate(frame, [26, 60], [0, Math.PI * 6], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const salto = interpolate(frame, [26, 43, 60], [0, 0.55, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  return (
    <Camara toma={TOMA_GRIS}>
      <Luces principal={[4.5, 11, 9]} />
      <Telon color="#2A7231" />
      <Piso mapa={madera("rojiza", [168, 92, 58])} />
      <group position={[0, 1.78 + salto, 0.4]} rotation={[0, giro, 0]}>
        <Disco laminas={laminas} radio={1.74} gris={frame > 48} />
      </group>
      <Etiqueta texto="Prueba 2" pos={[0, 6.35, 0.6]} from={6} alto={0.38} />
      <Linea
        texto="SACALE"
        ancho={2.6}
        pos={[0, 5.2, 0.4]}
        from={8}
        out={62}
        color={C.crema}
        canto="#C2452F"
      />
      <Linea
        texto="EL COLOR"
        ancho={3.4}
        pos={[0, 4.35, 0.4]}
        from={13}
        out={64}
        color="#FF5A48"
        canto="#8E241D"
      />
      <Linea
        texto="¿Y EL"
        ancho={1.6}
        pos={[0, 5.2, 0.4]}
        from={68}
        out={128}
        color={C.crema}
        canto="#C2452F"
      />
      <Linea
        texto="NOMBRE?"
        ancho={3.4}
        pos={[0, 4.35, 0.4]}
        from={72}
        out={128}
        color={C.crema}
        canto="#C2452F"
      />
      {frame < 130 ? (
        <Sello
          texto="DESAPARECIÓ"
          ancho={2.4}
          pos={[0.05, 1.3, 1.25]}
          giro={-0.1}
          from={94}
        />
      ) : null}
      <Etiqueta
        texto="Un sello o un grabado"
        pos={[0, 4.02, 1.2]}
        from={38}
        out={64}
        alto={0.34}
      />
      <Etiqueta
        texto="suelen ir en un tono"
        pos={[0, 3.62, 1.25]}
        from={43}
        out={64}
        alto={0.34}
      />
      <EnCamara>
        <Desenfocado
          clave="tinta"
          dibujar={(c) => {
            c.fillStyle = "#E2463C";
            c.beginPath();
            c.arc(256, 256, 170, 0, 7);
            c.fill();
          }}
          pos={[0.88, -1.36, -4]}
          lado={0.85}
          giro={0}
        />
      </EnCamara>
    </Camara>
  );
};

// --- 03 Miralo de lejos ---------------------------------------------------
const CARTEL: V3 = [0, 4.55, 0.42];
export const TOMA_LEJOS: Toma = {
  k: [0, 5, 36, 130, 180],
  p: [
    [0, 4.55, 3.5],
    [0, 4.55, 3.7],
    [0.4, 4.3, 25],
    [-0.6, 4.5, 28.5],
    [0, 4.6, 27],
  ],
  m: [CARTEL, CARTEL, [0, 5.5, 0], [0, 5.7, 0], [0, 5.7, 0]],
  golpes: [40, 70, 100, 152],
  dura: 180,
  entra: "corte",
  sale: "lado",
};

const Edificio: React.FC<{
  readonly x: number;
  readonly w: number;
  readonly h: number;
  readonly color: string;
  readonly pisos: number;
}> = ({ x, w, h, color, pisos }) => (
  <group position={[x, 0, -1.6]}>
    <Caja t={[w, h, 3]} p={[0, h / 2, 0]} color={color} brillo={0.9} />
    <Caja t={[w + 0.24, 0.22, 3.24]} p={[0, h, 0]} color={C.pizarra} />
    {Array.from({ length: pisos }, (_, i) =>
      [-1, 1].map((l) => (
        <group
          key={`${i}${l}`}
          position={[l * w * 0.24, h - 1.25 - i * 1.6, 1.5]}
        >
          <Caja t={[0.84, 1.06, 0.12]} color="#F3EEE2" />
          <Caja t={[0.68, 0.9, 0.16]} color="#3F4C53" brillo={0.15} />
          <Caja t={[0.98, 0.09, 0.3]} p={[0, -0.56, 0.06]} color="#D9D4C7" />
        </group>
      )),
    )}
    <Caja t={[w * 0.74, 2.1, 0.1]} p={[0, 1.05, 1.52]} color={C.pizarra} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <Caja
        key={i}
        t={[w * 0.74, 0.04, 0.14]}
        p={[0, 0.3 + i * 0.28, 1.53]}
        color="#A9B4BA"
      />
    ))}
  </group>
);

const Persona: React.FC<{
  readonly desde: number;
  readonly v: number;
  readonly z: number;
  readonly color: string;
  readonly x0: number;
}> = ({ desde, v, z, color, x0 }) => {
  const f = useCurrentFrame() - desde;
  const paso = Math.sin(f / 3.1);
  return (
    <group position={[x0 + f * v, 0.06 * Math.abs(paso), z]}>
      <mesh position={[0, 1.12, 0]} castShadow>
        <capsuleGeometry args={[0.23, 0.5, 6, 16]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.78, 0]} castShadow>
        <sphereGeometry args={[0.2, 20, 16]} />
        <meshStandardMaterial color="#C99B77" roughness={0.8} />
      </mesh>
      {[1, -1].map((l) => (
        <group
          key={l}
          position={[0, 0.76, l * 0.1]}
          rotation={[0, 0, l * paso * 0.55]}
        >
          <Caja
            t={[0.17, 0.76, 0.17]}
            p={[0, -0.36, 0]}
            radio={0.05}
            color="#22272A"
          />
        </group>
      ))}
    </group>
  );
};

export const Toldo: React.FC<{
  readonly ancho: number;
  readonly color: string;
}> = ({ ancho, color }) => (
  <group rotation={[0.62, 0, 0]}>
    {Array.from({ length: 9 }, (_, i) => (
      <Caja
        key={i}
        t={[ancho / 9, 0.06, 1.25]}
        p={[(i - 4) * (ancho / 9), 0, 0.6]}
        color={i % 2 ? C.marfil : color}
      />
    ))}
  </group>
);

export const EscenaLejos: React.FC<Props> = ({ laminas }) => {
  const frame = useCurrentFrame();
  const calle = lienzo("calle", 1024, 512, (c) => {
    c.fillStyle = "#474E52";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(${random(`c${i}`) > 0.5 ? "255,255,255" : "0,0,0"},.08)`;
      c.fillRect(1024 * random(`cx${i}`), 512 * random(`cy${i}`), 2, 2);
    }
    c.fillStyle = C.marfil;
    for (let i = 0; i < 6; i++) c.fillRect(20 + i * 171, 250, 96, 12);
  });
  return (
    <Camara toma={TOMA_LEJOS}>
      <Luces principal={[-7, 15, 13]} alcance={13} fuerza={2.6} />
      <mesh position={[0, 10, -12]}>
        <planeGeometry args={[80, 50]} />
        <meshBasicMaterial color="#D7E0E3" />
      </mesh>
      {[
        [-7, 13.4, 0.012, 1.1],
        [3, 12.2, 0.009, 0.8],
        [7.5, 14.3, 0.015, 1],
      ].map(([x, y, v, s], i) => (
        <group key={i} position={[x + frame * v, y, -9]} scale={s}>
          {[
            [-1, 0, 0.7],
            [0, 0.35, 1],
            [1.1, 0, 0.75],
          ].map(([a, b, r], j) => (
            <mesh key={j} position={[a, b, 0]} scale={[1.3, 0.8, 0.5]}>
              <sphereGeometry args={[r, 24, 16]} />
              <meshStandardMaterial
                color={C.marfil}
                roughness={1}
                emissive={C.marfil}
                emissiveIntensity={0.25}
              />
            </mesh>
          ))}
        </group>
      ))}
      <Edificio x={-5} w={4.6} h={7.4} color="#B9C5CA" pisos={2} />
      <Edificio x={5} w={4.6} h={8.2} color="#8E9CA3" pisos={3} />
      <Edificio x={10} w={4.8} h={6.8} color="#D9D4C7" pisos={2} />
      <Edificio x={-10} w={4.8} h={8.4} color="#9AA8AE" pisos={3} />
      {/* El local */}
      <Caja t={[5, 6.4, 3]} p={[0, 3.2, -1.4]} color="#F6F0E2" brillo={0.9} />
      <Caja t={[5.2, 0.24, 3.24]} p={[0, 6.4, -1.4]} color="#D9D4C7" />
      <Caja
        t={[1.35, 1.9, 0.1]}
        p={[-1.55, 1.35, 0.12]}
        color="#2B3337"
        brillo={0.12}
      />
      <Caja
        t={[1.35, 1.9, 0.1]}
        p={[1.55, 1.35, 0.12]}
        color="#2B3337"
        brillo={0.12}
      />
      <Caja
        t={[1.15, 2.5, 0.12]}
        p={[0, 1.25, 0.12]}
        color={C.negro}
        brillo={0.3}
      />
      <group position={[0, 3.42, 0.12]}>
        <Toldo ancho={4.7} color={C.pizarra} />
      </group>
      <group position={CARTEL} rotation={[0, 0, 0.03 * Math.sin(frame / 11)]}>
        <Disco laminas={laminas} radio={0.86} />
      </group>
      {/* Vereda y calle */}
      <Caja t={[40, 0.16, 4]} p={[0, -0.08, 2]} color="#CFC9BA" brillo={0.95} />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.12, 9]}
        receiveShadow
      >
        <planeGeometry args={[40, 11]} />
        <meshStandardMaterial map={calle} roughness={0.95} />
      </mesh>
      <Persona desde={20} v={0.055} z={2.6} color="#3A3F42" x0={-5.4} />
      <Persona desde={34} v={-0.062} z={3.2} color="#A9824F" x0={6} />
      <Persona desde={96} v={0.05} z={2.9} color={C.pizarra} x0={-4.6} />
      <Auto color="#C9D1D5" x={-13 + Math.max(0, frame - 30) * 0.42} z={6.6} />
      <Auto color="#30383C" x={14 - Math.max(0, frame - 76) * 0.45} z={9.6} />
      <EnCamara>
        <group position={[0, 0, -13]}>
          <Etiqueta
            texto="Prueba 3"
            pos={[0, 2.95, 0]}
            from={18}
            out={176}
            alto={0.38}
          />
          <Linea
            texto="MIRALO"
            ancho={2.7}
            pos={[0, 2, 0]}
            from={14}
            out={36}
            color={C.negro}
            canto={C.pizarra}
          />
          <Linea
            texto="DE LEJOS"
            ancho={3.4}
            pos={[0, 1.15, 0]}
            from={18}
            out={37}
            color={C.negro}
            canto={C.pizarra}
          />
          {["3", "2", "1"].map((n, i) => (
            <Linea
              key={n}
              texto={n}
              ancho={3}
              max={2.1}
              pos={[0, 1.05, 0]}
              from={40 + i * 30}
              out={63 + i * 30}
              color={C.negro}
              canto={C.pizarra}
              fondo={0.3}
            />
          ))}
          <Etiqueta
            texto="Como quien pasa caminando"
            pos={[0, 0.72, 0.6]}
            from={44}
            out={126}
            alto={0.3}
          />
          <Linea
            texto="¿QUÉ"
            ancho={1.9}
            pos={[0, 2, 0]}
            from={132}
            color={C.negro}
            canto={C.pizarra}
          />
          <Linea
            texto="VENDE?"
            ancho={3}
            pos={[0, 1.05, 0]}
            from={135}
            color={C.negro}
            canto={C.pizarra}
          />
          <Sello
            texto="NO SE ENTIENDE"
            ancho={2.9}
            pos={[0.1, -0.75, 1]}
            giro={0.1}
            from={148}
          />
        </group>
      </EnCamara>
    </Camara>
  );
};

// --- Rediseñado -----------------------------------------------------------
export const TOMA_PASA: Toma = {
  k: [0, 26, 50, 126],
  p: [[-0.2, 3, 11.4], [0, 3.6, 12], BASE, [0.4, 3.9, 12.3]],
  m: [[0, 3.2, 0], MIRA, MIRA, MIRA],
  golpes: [10, 54, 66, 78],
  dura: 126,
  entra: "lado",
  sale: "lado",
};

const Pieza: React.FC<{
  readonly from: number;
  readonly x: number;
  readonly texto: string;
  readonly children: React.ReactNode;
}> = ({ from, x, texto, children }) => {
  const frame = useCurrentFrame();
  const s = spring({
    frame: frame - from,
    fps: FPS,
    config: { damping: 11, stiffness: 140 },
  });
  if (frame < from) return null;
  return (
    <group
      position={[x, -4 + 4 * s, 0.4]}
      scale={0.94}
      rotation={[0, (1 - s) * 2, 0]}
    >
      <Caja t={[1.32, 1.6, 1.2]} p={[0, 0.8, 0]} radio={0.03} color={C.crema} />
      <Etiqueta
        texto={texto}
        pos={[0, 0.72, 0.66]}
        from={from + 6}
        alto={0.26}
      />
      <group position={[0, 0.7, 0]}>{children}</group>
    </group>
  );
};

export const EscenaPasa: React.FC<Props> = ({ laminas }) => {
  const frame = useCurrentFrame();
  const sale = interpolate(frame, [28, 40], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const cae = caer(frame / FPS + 0.2, 9, 0.36);
  const lluvia = useMemo(
    () =>
      simular(
        Array.from(
          { length: 26 },
          (_, i): Cuerpo => ({
            p: [
              (random(`lx${i}`) - 0.5) * 6.4,
              9 + 2 * random(`ly${i}`),
              i % 3 === 0
                ? 2.2 + random(`lz${i}`)
                : -2.4 + 1.2 * random(`lz${i}`),
            ],
            v: [(random(`lv${i}`) - 0.5) * 3, 0, 0],
            radio: 0.2,
            rebote: 0.45,
            desde: 74 + Math.floor(i * 1.5),
          }),
        ),
        130,
      ),
    [],
  );
  return (
    <Camara toma={TOMA_PASA}>
      <Luces />
      <Telon color="#A82219" />
      <Piso mapa={madera("clara", [205, 160, 108])} />
      {sale < 1 ? (
        <group
          position={[0, 1.05 + cae + sale * 7, 0.8 + sale * 3]}
          rotation={[
            sale * 2,
            0.5 * Math.sin(frame / 9) * Math.exp(-frame / 30),
            0,
          ]}
          scale={1.75}
        >
          <Hogaza3D color={C.crema} corte={C.rojo} />
        </group>
      ) : null}
      <Pieza from={34} x={-1.4} texto="Chico">
        <group position={[0, 1.93, 0.1]}>
          <Telefono escala={0.46} />
          <mesh
            position={[AVATAR[0] * 0.46, AVATAR[1] * 0.46, 0.09]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.1, 0.1, 0.04, 40]} />
            <meshStandardMaterial color={C.rojo} />
          </mesh>
          <group
            position={[AVATAR[0] * 0.46, AVATAR[1] * 0.46, 0.115]}
            scale={[0.066, 0.066, 0.03]}
          >
            <Hogaza3D color={C.crema} corte={C.rojo} />
          </group>
        </group>
      </Pieza>
      <Pieza from={42} x={0} texto="Sin color">
        <group position={[0, 1.6, 0.1]} rotation={[-0.06, 0, 0]}>
          <Caja t={[1.24, 1.24, 0.08]} radio={0.02} color="#FFFCF5" />
          <Lamina
            mapa={laminas["claro-negro"]}
            lado={1.2}
            pos={[0, 0, 0.045]}
          />
        </group>
      </Pieza>
      <Pieza from={50} x={1.4} texto="De lejos">
        <group position={[0, 0.9, 0]}>
          <Caja t={[1.2, 1.5, 0.5]} p={[0, 0.75, 0]} color="#F6F0E2" />
          <Caja t={[0.3, 0.62, 0.04]} p={[0, 0.31, 0.26]} color={C.negro} />
          <Caja t={[0.32, 0.4, 0.04]} p={[-0.38, 0.38, 0.26]} color="#3F4C53" />
          <Caja t={[0.32, 0.4, 0.04]} p={[0.38, 0.38, 0.26]} color="#3F4C53" />
          <group position={[0, 0.88, 0.24]} scale={0.25}>
            <Toldo ancho={4.6} color={C.rojo} />
          </group>
          <Caja t={[1.1, 0.44, 0.06]} p={[0, 1.18, 0.28]} color={C.rojo} />
          <mesh position={[0, 1.18, 0.316]}>
            <planeGeometry args={[1.08, 0.42]} />
            <meshStandardMaterial map={laminas.cartel} />
          </mesh>
        </group>
      </Pieza>
      {[-1.4, 0, 1.4].map((x, i) => (
        <Sello
          key={x}
          texto="PASA"
          ancho={1.0}
          pos={[x + 0.03, 1.36 + (i % 2) * 0.06, 1.35]}
          giro={[0.12, -0.1, 0.09][i]}
          from={52 + i * 12}
        />
      ))}
      {lluvia.map((b, i) =>
        frame >= 74 ? (
          <group
            key={i}
            position={b[frame].p}
            rotation={[0, i, b[frame].p[1] * 0.9 - 0.18]}
            scale={0.34}
          >
            <Hogaza3D
              color={i % 2 ? C.crema : "#E0A458"}
              corte={i % 2 ? C.rojo : "#7A4A1C"}
            />
          </group>
        ) : null,
      )}
      <Linea
        texto="REDISEÑADO"
        ancho={3.6}
        pos={[0, 5.45, 0.4]}
        from={0}
        color={C.crema}
        canto="#5E120D"
      />
      <Linea
        texto="PASA LAS TRES"
        ancho={3.6}
        pos={[0, 4.75, 0.4]}
        from={78}
        color={C.crema}
        canto="#5E120D"
      />
      <Etiqueta
        texto="Negocio inventado para el ejemplo"
        pos={[0, 4.38, 0.8]}
        from={92}
        alto={0.26}
      />
    </Camara>
  );
};

// --- Seguime --------------------------------------------------------------
export const TOMA_CIERRE: Toma = {
  k: [0, 40, 108],
  p: [BASE, [0, 3.8, 12.4], [0, 3.8, 12]],
  m: [MIRA, MIRA, MIRA],
  golpes: [10, 48],
  dura: 108,
  entra: "lado",
};

const LETRAS = [..."aRgBeQkSñ"];

export const EscenaCierre: React.FC = () => {
  const frame = useCurrentFrame();
  const cinta = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.62, 0.95);
    s.lineTo(0.62, 0.95);
    s.lineTo(0.62, -0.95);
    s.lineTo(0, -0.42);
    s.lineTo(-0.62, -0.95);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.34,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 3,
    });
  }, []);
  const cae = caer(frame / FPS + 0.2, 9, 0.4);
  const sale = interpolate(frame, [36, 46], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const letras = useMemo(
    () =>
      simular(
        LETRAS.map(
          (_, i): Cuerpo => ({
            p: [
              -2.1 + (i % 5) * 1.02 + (i > 4 ? 0.5 : 0),
              8 + random(`q${i}`) * 2,
              i > 4 ? -1.5 : -0.25,
            ],
            v: [(random(`qv${i}`) - 0.5) * 1.2, 0, 0],
            radio: 0.02,
            rebote: 0.42,
            desde: 34 + i * 2,
          }),
        ),
        110,
      ),
    [],
  );
  return (
    <Camara toma={TOMA_CIERRE}>
      <Luces principal={[-4, 10, 10]} fuerza={3} />
      <Telon color="#1B1E20" />
      <Piso mapa={grano("negro", "#2A2F32", 0.1, [8, 6])} brillo={0.45} />
      {sale < 1 ? (
        <group
          position={[0, 1.95 + cae + sale * 8, 0.5]}
          rotation={[0, 0.35 * Math.sin(frame / 10), 0]}
          scale={1.5}
        >
          <mesh geometry={cinta} position={[0, -0.2, -0.17]} castShadow>
            <meshStandardMaterial color={C.marfil} roughness={0.4} />
          </mesh>
        </group>
      ) : null}
      <Linea texto="GUARDÁ" ancho={3.1} pos={[0, 5.2, 0.4]} from={0} out={38} />
      <Linea
        texto="ESTE VIDEO"
        ancho={3.4}
        pos={[0, 4.4, 0.4]}
        from={5}
        out={40}
      />
      <Linea texto="SEGUIME" ancho={3.5} pos={[0, 4.1, 0.4]} from={46} />
      <Etiqueta
        texto="En la próxima:"
        pos={[0, 3.72, 0.8]}
        from={56}
        alto={0.32}
        fondo={C.marfil}
        tinta={C.negro}
      />
      <Etiqueta
        texto="qué dice la letra de tu logo"
        pos={[0, 3.34, 0.85]}
        from={61}
        alto={0.32}
        fondo={C.marfil}
        tinta={C.negro}
      />
      {letras.map((b, i) => {
        const f = b[frame];
        return frame >= 34 + i * 2 ? (
          <group
            key={i}
            position={f.p}
            rotation={[
              0,
              0.25 * Math.sin(i * 7),
              f.p[1] * 0.16 * (i % 2 ? 1 : -1),
            ]}
          >
            <Linea
              texto={LETRAS[i]}
              ancho={3}
              max={1.7}
              pos={[0, 0, 0]}
              from={0}
              color={i % 2 ? C.marfil : C.pizarra}
              canto="#3A3F42"
              fondo={0.3}
            />
          </group>
        ) : null;
      })}
    </Camara>
  );
};
