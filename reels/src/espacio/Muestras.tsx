import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Isotipo } from "../Isotipo";
import { C, fuente, lienzo } from "../pruebas3d/base";
import { letra, medir } from "../pruebas3d/Piezas";

type V3 = [number, number, number];
const LETRA = "Inter Tight";

/** Reflejos de estudio para los materiales con brillo. */
const Estudio: React.FC<{ readonly fuerza: number }> = ({ fuerza }) => {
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

// 100 px = 1 unidad en z = 0, con el centro del cuadro en el origen.
const FOV = 30;
const LEJOS = 9.6 / Math.tan((FOV * Math.PI) / 360);
const enPx = (x: number, y: number, z = 0): V3 => [
  (x - 540) / 100,
  (960 - y) / 100,
  z,
];

const Lienzo3D: React.FC<{
  readonly sombras?: "variance" | "percentage";
  readonly children: React.ReactNode;
}> = ({ sombras = "percentage", children }) => (
  <ThreeCanvas
    width={1080}
    height={1920}
    flat
    shadows={sombras}
    camera={{ fov: FOV, near: 1, far: 90, position: [0, 0, LEJOS] }}
    style={{ position: "absolute", inset: 0 }}
  >
    {children}
  </ThreeCanvas>
);

// --- A. Objeto con luz -----------------------------------------------------
const Mate: React.FC<{ readonly color: string }> = ({ color }) => (
  <meshStandardMaterial color={color} roughness={0.75} />
);

const Texto3D: React.FC<{
  readonly texto: string;
  readonly tam: number;
  readonly p: V3;
  readonly giro?: number;
  readonly color?: string;
}> = ({ texto, tam, p, giro = 0, color = C.negro }) => {
  const m = medir(texto);
  return (
    <group position={p} rotation={[0, 0, giro]} scale={tam}>
      {[...texto].map((c, i) =>
        c === " " ? null : (
          <mesh
            key={i}
            geometry={letra(c, 0.12)}
            position={[m.xs[i] - m.ancho / 2, -0.36, 0]}
            castShadow
            receiveShadow
          >
            <Mate color={color} />
          </mesh>
        ),
      )}
    </group>
  );
};

const Tubo: React.FC<{
  readonly a: [number, number];
  readonly b: [number, number];
  readonly r?: number;
}> = ({ a, b, r = 0.055 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return (
    <mesh
      position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]}
      rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}
      castShadow
      receiveShadow
    >
      <capsuleGeometry args={[r, Math.hypot(dx, dy), 6, 14]} />
      <Mate color={C.negro} />
    </mesh>
  );
};

const Bici: React.FC<{ readonly p: V3; readonly giro: number }> = ({
  p,
  giro,
}) => {
  const [atras, adelante, pedal, asiento, manubrio] = [
    [-1.25, 0],
    [1.25, 0],
    [-0.15, -0.05],
    [-0.5, 1.05],
    [0.85, 1.1],
  ] as [number, number][];
  return (
    <group position={p} rotation={[0, 0, giro]}>
      {[atras, adelante].map(([x]) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.8, 0.07, 14, 64]} />
            <Mate color={C.negro} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 24]} />
            <Mate color={C.negro} />
          </mesh>
        </group>
      ))}
      <Tubo a={atras} b={pedal} />
      <Tubo a={atras} b={[-0.45, 0.88]} />
      <Tubo a={pedal} b={asiento} />
      <Tubo a={pedal} b={[0.9, 0.86]} />
      <Tubo a={[-0.45, 0.88]} b={[0.9, 0.86]} />
      <Tubo a={adelante} b={manubrio} />
      <Tubo a={[-0.72, 1.1]} b={[-0.3, 1.1]} r={0.08} />
      <Tubo a={manubrio} b={[1.18, 1.22]} />
    </group>
  );
};

const Estrella: React.FC<{ readonly p: V3; readonly lado: number }> = ({
  p,
  lado,
}) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 ? 0.78 : 1;
      const a = (i / 24) * Math.PI * 2;
      s[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a));
    }
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false });
  }, []);
  return (
    <mesh geometry={g} position={p} scale={[lado, lado, 1]} castShadow>
      <Mate color={C.pizarra} />
    </mesh>
  );
};

const CENTRO_A = enPx(540, 1040);

export const MuestraA: React.FC = () => {
  const foco = useMemo(() => new THREE.Object3D(), []);
  foco.position.set(CENTRO_A[0], CENTRO_A[1] + 0.2, 0);
  return (
    <AbsoluteFill
      style={{ backgroundColor: C.negro, fontFamily: LETRA, color: C.marfil }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(60% 30% at 50% 4%, rgba(255,252,245,.13), rgba(255,252,245,0))",
        }}
      />
      {/* Haz de luz: nace angosto arriba y se abre hasta el hueco. */}
      {[
        [30, 0.15, 0],
        [16, 0.12, 5],
      ].map(([borde, fuerza, d]) => (
        <AbsoluteFill key={borde} style={{ filter: `blur(${borde}px)` }}>
          <div
            style={{
              position: "absolute",
              inset: "-60px 0 0",
              clipPath: `polygon(${46 + d / 3}% 0, ${54 - d / 3}% 0, ${86 - d}% 66%, ${14 + d}% 66%)`,
              background: `linear-gradient(rgba(255,252,245,${fuerza * 1.5}), rgba(255,252,245,${fuerza}) 30%, rgba(255,252,245,${fuerza * 0.45}) 66%)`,
            }}
          />
        </AbsoluteFill>
      ))}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 1452,
          width: 700,
          height: 120,
          background:
            "radial-gradient(50% 50% at 50% 50%, rgba(255,252,245,.12), rgba(255,252,245,0))",
        }}
      />
      <Lienzo3D sombras="variance">
        <ambientLight intensity={0.5} />
        <primitive object={foco} />
        <spotLight
          position={[0, 15, 20]}
          target={foco}
          angle={0.185}
          penumbra={0.9}
          decay={0}
          intensity={3.1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0002}
          shadow-normalBias={0.02}
          shadow-radius={5}
          shadow-blurSamples={20}
          shadow-camera-near={5}
          shadow-camera-far={50}
        />
        <group position={CENTRO_A} rotation={[-0.05, 0.07, 0]}>
          <mesh position={[0, 0, -0.06]} receiveShadow castShadow>
            <boxGeometry args={[7.9, 8.9, 0.12]} />
            <Mate color={C.marfil} />
          </mesh>
          <Texto3D
            texto="Arreglamos"
            tam={1.24}
            p={[-0.35, 3.45, 0.16]}
            giro={0.035}
          />
          <Texto3D
            texto="tu bici"
            tam={1.24}
            p={[-1.75, 2.3, 0.2]}
            giro={-0.025}
          />
          <Estrella p={[2.72, 2.35, 0.06]} lado={0.86} />
          <mesh
            position={[-3.12, 1.12, 0.08]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.46, 0.46, 0.1, 64]} />
            <Mate color={C.pizarra} />
          </mesh>
          <Texto3D
            texto="Frenos"
            tam={0.78}
            p={[-3.2, -0.75, 0.12]}
            giro={1.63}
          />
          <Texto3D
            texto="Cadenas"
            tam={0.78}
            p={[3.22, -0.2, 0.12]}
            giro={-1.53}
          />
          <mesh
            position={[-2.2, -2.62, 0.05]}
            rotation={[0, 0, 0.09]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[2.9, 1.05, 0.1]} />
            <Mate color={C.pizarra} />
          </mesh>
          <Texto3D
            texto="Taller"
            tam={0.78}
            p={[-2.2, -2.62, 0.1]}
            giro={0.09}
            color={C.marfil}
          />
          <Texto3D
            texto="Ruedas"
            tam={0.78}
            p={[-2, -3.72, 0.16]}
            giro={-0.03}
          />
          <Bici p={[1.58, -3.18, 0.3]} giro={0.05} />
        </group>
      </Lienzo3D>
      <div
        style={{
          position: "absolute",
          top: 292,
          width: "100%",
          textAlign: "center",
          fontWeight: 300,
          fontSize: 50,
          lineHeight: 1,
          letterSpacing: "-0.01em",
        }}
      >
        Ese espacio libre tiene un nombre:
      </div>
      <div
        style={{
          position: "absolute",
          top: 366,
          width: "100%",
          textAlign: "center",
          fontWeight: 500,
          fontSize: 122,
          lineHeight: 1,
          letterSpacing: "-0.035em",
        }}
      >
        espacio negativo<span style={{ color: C.oro }}>.</span>
      </div>
    </AbsoluteFill>
  );
};

// --- B. La pantalla es el diseño -------------------------------------------
type P2 = [number, number];
// El corte sigue la inclinación de la diagonal del isotipo IV.
const CORTE = new THREE.Vector2(448, 1300).normalize();
const NORMAL = new THREE.Vector2(CORTE.y, -CORTE.x);

/** Parte un glifo en dos con una recta. Devuelve los contornos y los tramos cortados. */
const partir = (glifo: THREE.Shape, por: P2) => {
  const { shape, holes } = glifo.extractPoints(12);
  const lado = ([x, y]: P2) =>
    (x - por[0]) * NORMAL.x + (y - por[1]) * NORMAL.y;
  const avance = ([x, y]: P2) => x * CORTE.x + y * CORTE.y;
  const mitad = (signo: number) => {
    const cadenas: P2[][] = [];
    const cerrados: P2[][] = [];
    for (const contorno of [shape, ...holes]) {
      const pts = contorno.map((v): P2 => [v.x, v.y]);
      const dentro = (q: P2) => lado(q) * signo > 0;
      const inicio = pts.findIndex(
        (q, k) => !dentro(q) && dentro(pts[(k + 1) % pts.length]),
      );
      if (inicio < 0) {
        if (dentro(pts[0])) cerrados.push(pts);
        continue;
      }
      let actual: P2[] | null = null;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[(inicio + k) % pts.length];
        const b = pts[(inicio + k + 1) % pts.length];
        if (dentro(a) !== dentro(b)) {
          const u = lado(a) / (lado(a) - lado(b));
          const cruce: P2 = [
            a[0] + (b[0] - a[0]) * u,
            a[1] + (b[1] - a[1]) * u,
          ];
          if (dentro(b)) actual = [cruce, b];
          else if (actual) {
            actual.push(cruce);
            cadenas.push(actual);
            actual = null;
          }
        } else if (dentro(b) && actual) actual.push(b);
      }
    }
    // Sobre la recta, los cruces ordenados de a dos encierran material.
    const cruces = cadenas
      .flatMap((c, n) => [
        { q: c[0], n, fin: false },
        { q: c[c.length - 1], n, fin: true },
      ])
      .sort((a, b) => avance(a.q) - avance(b.q));
    const pareja = (n: number, fin: boolean) => {
      const k = cruces.findIndex((c) => c.n === n && c.fin === fin);
      return cruces[k % 2 ? k - 1 : k + 1];
    };
    const usadas = new Set<number>();
    cadenas.forEach((_, n0) => {
      if (usadas.has(n0)) return;
      const lazo: P2[] = [];
      let n = n0;
      while (!usadas.has(n)) {
        usadas.add(n);
        lazo.push(...cadenas[n]);
        n = pareja(n, true).n;
      }
      cerrados.push(lazo);
    });
    const tramos: [P2, P2][] = [];
    for (let k = 0; k < cruces.length; k += 2)
      tramos.push([cruces[k].q, cruces[k + 1].q]);
    return {
      formas: cerrados.map(
        (c) => new THREE.Shape(c.map(([x, y]) => new THREE.Vector2(x, y))),
      ),
      tramos,
    };
  };
  return { izquierda: mitad(-1), derecha: mitad(1) };
};

const GRUESO = 0.056;
const JUNTA = 0.013;
const BISEL = 0.006;
const CAPAS = [
  "#101314",
  "#101314",
  "#101314",
  "#93A1A8",
  "#101314",
  "#101314",
];
const FONDO = CAPAS.length * (GRUESO + JUNTA) - JUNTA;

/** La "A" de aire, partida en dos: en el medio no hay nada, solo la luz en las caras del corte. */
const LetraAbierta: React.FC<{ readonly abre: number }> = ({ abre }) => {
  const { ancho } = medir("A");
  const { mitades, caras } = useMemo(() => {
    const [glifo] = fuente.generateShapes("A", 1);
    const { izquierda, derecha } = partir(glifo, [medir("A").ancho / 2, 0.42]);
    return {
      mitades: [izquierda, derecha].map(
        ({ formas }) =>
          new THREE.ExtrudeGeometry(formas, {
            depth: GRUESO,
            bevelEnabled: true,
            bevelThickness: BISEL,
            bevelSize: BISEL,
            bevelOffset: -BISEL,
            bevelSegments: 2,
          }),
      ),
      caras: izquierda.tramos,
    };
  }, []);
  const luz = lienzo("luz-corte", 64, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#C08A08");
    g.addColorStop(0.5, "#F6C445");
    g.addColorStop(1, C.oro);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 256);
  });
  return (
    <group position={enPx(532, 680)} rotation={[0.12, -0.56, 0.01]} scale={6.7}>
      <group position={[-ancho / 2, -0.365, -FONDO / 2]}>
        {mitades.map((geometria, b) => {
          const d = (b ? 1 : -1) * (abre / 2);
          return (
            <group key={b} position={[NORMAL.x * d, NORMAL.y * d, 0]}>
              {CAPAS.map((color, i) => (
                <mesh
                  key={i}
                  geometry={geometria}
                  position={[0, 0, i * (GRUESO + JUNTA)]}
                >
                  <meshPhysicalMaterial
                    color={color}
                    roughness={0.3}
                    metalness={0.55}
                    clearcoat={0.6}
                    clearcoatRoughness={0.15}
                  />
                </mesh>
              ))}
              {b === 0
                ? caras.map(([a, z]) => {
                    const largo = Math.hypot(z[0] - a[0], z[1] - a[1]);
                    return CAPAS.map((_, i) => (
                      <group
                        key={`${a[1]}${i}`}
                        position={[
                          (a[0] + z[0]) / 2 + NORMAL.x * 0.002,
                          (a[1] + z[1]) / 2 + NORMAL.y * 0.002,
                          i * (GRUESO + JUNTA) + GRUESO / 2,
                        ]}
                        rotation={[0, 0, Math.atan2(NORMAL.y, NORMAL.x)]}
                      >
                        <mesh rotation={[0, Math.PI / 2, 0]}>
                          <planeGeometry args={[GRUESO + BISEL, largo]} />
                          <meshBasicMaterial map={luz} />
                        </mesh>
                      </group>
                    ));
                  })
                : null}
            </group>
          );
        })}
      </group>
    </group>
  );
};

const LINEA = "rgba(11,11,11,.26)";
const Marco: React.FC = () => {
  const xs = [140, 940];
  const ys = [404, 944];
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}
    >
      <text
        x={540}
        y={1010}
        textAnchor="middle"
        fontFamily={LETRA}
        fontWeight={500}
        fontSize={880}
        fill="none"
        stroke="rgba(11,11,11,.13)"
        strokeWidth={2}
      >
        A
      </text>
      <g stroke={LINEA} strokeWidth={1.5}>
        <path d="M78 286H1002" />
        {ys.map((y) => (
          <path key={y} d={`M0 ${y}H1080`} />
        ))}
        {xs.map((x) => (
          <path key={x} d={`M${x} 362V986`} />
        ))}
        <path d="M0 674H1080" strokeDasharray="8 10" />
        <path d="M78 1510H1002" />
      </g>
      <g stroke="rgba(11,11,11,.75)" strokeWidth={2}>
        {xs.flatMap((x) =>
          ys.map((y) => (
            <path key={`${x}${y}`} d={`M${x - 10} ${y}h20M${x} ${y - 10}v20`} />
          )),
        )}
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            d={`M${190 + i * 50} 404v${(i + 1) % 4 ? -7 : -14}`}
            strokeWidth={1.5}
          />
        ))}
        <path d="M78 1510H308" />
      </g>
      <rect x={303} y={1504} width={11} height={12} fill={C.oro} />
    </svg>
  );
};

const rotulo = {
  position: "absolute",
  fontWeight: 400,
  fontSize: 27,
  lineHeight: 1,
  letterSpacing: "0.09em",
} as const;

export const MuestraB: React.FC = () => (
  <AbsoluteFill
    style={{
      fontFamily: LETRA,
      color: C.negro,
      background:
        "radial-gradient(75% 48% at 50% 36%, #FFFCF5 30%, #F4F0E8 75%, #EAE5DD)",
    }}
  >
    <Marco />
    <div style={{ position: "absolute", left: 78, top: 179, height: 70 }}>
      <div style={{ height: 70, width: (70 * 1770) / 1858 }}>
        <Isotipo ink="#0B0B0B" />
      </div>
    </div>
    <div style={{ ...rotulo, right: 76, top: 205 }}>DISEÑO EN MOVIMIENTO</div>
    <div
      style={{
        position: "absolute",
        left: 270,
        top: 940,
        width: 580,
        height: 64,
        background:
          "radial-gradient(50% 50% at 50% 50%, rgba(11,11,11,.42), rgba(11,11,11,0))",
      }}
    />
    <Lienzo3D>
      <Estudio fuerza={0.62} />
      <directionalLight position={[-6, 9, 12]} intensity={1.6} />
      <LetraAbierta abre={0.2} />
    </Lienzo3D>
    {(
      [
        ["Ese espacio libre", 1036, 92],
        ["tiene un nombre:", 1134, 92],
      ] as const
    ).map(([texto, top, px]) => (
      <div
        key={texto}
        style={{
          position: "absolute",
          top,
          width: "100%",
          textAlign: "center",
          fontWeight: 500,
          fontSize: px,
          lineHeight: 1,
          letterSpacing: "-0.035em",
        }}
      >
        {texto}
      </div>
    ))}
    <div
      style={{
        position: "absolute",
        top: 1258,
        width: "100%",
        textAlign: "center",
        fontWeight: 500,
        fontSize: 128,
        lineHeight: 1,
        letterSpacing: "-0.04em",
      }}
    >
      espacio negativo<span style={{ color: C.oro }}>.</span>
    </div>
    <div style={{ ...rotulo, left: 78, top: 1548 }}>02 / 05</div>
    <div
      style={{
        ...rotulo,
        right: 78,
        top: 1546,
        fontSize: 30,
        letterSpacing: "-0.01em",
      }}
    >
      @iv.studiocreativo
    </div>
  </AbsoluteFill>
);
