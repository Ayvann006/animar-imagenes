import { createContext, useContext, useMemo } from "react";
import { Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { C, FPS } from "../pruebas3d/base";
import { letra, medir } from "../pruebas3d/Piezas";

export type V3 = [number, number, number];
const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// El vivero es inventado. Su sistema: gris azulado, hojas que crecen desde el
// borde de abajo y el mismo rótulo. El logo es una pieza más.
const BLANCO = "#F4F0E6";
const TINTA = C.negro;

/**
 * Cuánto color tiene el negocio: `false` en blanco, `true` pintado, o los
 * planos que encierran la franja ya pintada mientras el color avanza.
 */
export const Pintura = createContext<boolean | THREE.Plane[]>(true);

const Material: React.FC<{
  readonly color: string;
  readonly planos?: THREE.Plane[] | null;
  readonly brillo?: number;
}> = ({ color, planos = null, brillo = 0.7 }) => (
  <meshStandardMaterial
    color={color}
    roughness={brillo}
    clippingPlanes={planos}
    polygonOffset={planos !== null}
    polygonOffsetFactor={-2}
    polygonOffsetUnits={-4}
  />
);

/** Malla que nace en blanco y toma su color cuando la franja pintada la alcanza. */
export const Pintable: React.FC<{
  readonly geometria: THREE.BufferGeometry;
  readonly color: string;
  readonly base?: string;
  readonly p?: V3;
  readonly r?: V3;
}> = ({ geometria, color, base = BLANCO, p = [0, 0, 0], r = [0, 0, 0] }) => {
  const pintura = useContext(Pintura);
  const entera = pintura === true;
  return (
    <group position={p} rotation={r}>
      <mesh geometry={geometria} castShadow receiveShadow>
        <Material color={entera ? color : base} />
      </mesh>
      {Array.isArray(pintura) ? (
        <mesh geometry={geometria} scale={1.006} receiveShadow>
          <Material color={color} planos={pintura} />
        </mesh>
      ) : null}
    </group>
  );
};

const cajas = new Map<string, THREE.BufferGeometry>();
export const caja = (w: number, h: number, d: number, radio = 0) => {
  const k = [w, h, d, radio].join();
  let g = cajas.get(k);
  if (!g) {
    g = radio
      ? new RoundedBoxGeometry(w, h, d, 4, radio)
      : new THREE.BoxGeometry(w, h, d);
    cajas.set(k, g);
  }
  return g;
};

const Bloque: React.FC<{
  readonly t: V3;
  readonly p: V3;
  readonly color: string;
  readonly radio?: number;
}> = ({ t, p, color, radio = 0 }) => (
  <mesh geometry={caja(...t, radio)} position={p} castShadow receiveShadow>
    <Material color={color} />
  </mesh>
);

// --- Logo: una hoja hecha con dos curvas ----------------------------------
const extruir = (s: THREE.Shape, fondo: number, bisel = 0.012) =>
  new THREE.ExtrudeGeometry(s, {
    depth: fondo,
    bevelEnabled: true,
    bevelThickness: bisel,
    bevelSize: bisel,
    bevelOffset: -bisel,
    bevelSegments: 3,
    curveSegments: 48,
  });

let mitades: THREE.BufferGeometry[] | null = null;
const geometriaLogo = () => {
  mitades ??= [1, -1].map((s) => {
    const f = new THREE.Shape();
    f.moveTo(s * 0.03, -0.62);
    f.lineTo(s * 0.03, -0.4);
    f.bezierCurveTo(s * 0.42, -0.36, s * 0.46, 0.16, 0, 0.62);
    f.lineTo(0, 0.24);
    f.lineTo(s * -0.004, -0.62);
    return extruir(f, 0.08, 0.008);
  });
  return mitades;
};

export const LogoHoja: React.FC<{
  readonly lado: number;
  readonly p?: V3;
  readonly color?: string;
}> = ({ lado, p = [0, 0, 0], color = C.marfil }) => (
  <group position={p} scale={lado} rotation={[0, 0, -0.62]}>
    {geometriaLogo().map((g, i) => (
      <mesh key={i} geometry={g} castShadow receiveShadow>
        <Material color={color} brillo={0.55} />
      </mesh>
    ))}
  </group>
);

/** Logo de una pieza: a partir de `cae` se despega y se va. */
export const LogoSuelto: React.FC<{
  readonly lado: number;
  readonly p: V3;
  readonly cae?: number;
  readonly color?: string;
}> = ({ lado, p, cae = 1e6, color }) => {
  const frame = useCurrentFrame();
  const t = (frame - cae) / FPS;
  if (t > 0.8) return null;
  const u = Math.max(0, t);
  return (
    <group
      position={[p[0] + 0.5 * u, p[1] + 1.6 * u - 17 * u * u, p[2] + 2.6 * u]}
      rotation={[u * 5, u * 3, -u * 7]}
    >
      <LogoHoja lado={lado} color={color} />
    </group>
  );
};

// --- Plantas ---------------------------------------------------------------
let brotes: { hoja: THREE.BufferGeometry; disco: THREE.BufferGeometry } | null =
  null;
const geometriaPlanta = () => {
  if (!brotes) {
    const h = new THREE.Shape();
    h.moveTo(0, 0);
    h.lineTo(0.05, 0);
    h.bezierCurveTo(0.1, 0.35, 0.11, 0.7, 0, 1);
    h.bezierCurveTo(-0.11, 0.7, -0.1, 0.35, -0.05, 0);
    const d = new THREE.Shape();
    d.moveTo(0, 0);
    d.bezierCurveTo(0.42, 0.02, 0.56, 0.5, 0.3, 0.86);
    d.bezierCurveTo(-0.06, 0.78, -0.16, 0.34, 0, 0);
    brotes = { hoja: extruir(h, 0.03, 0.006), disco: extruir(d, 0.03, 0.006) };
  }
  return brotes;
};

type Hoja = {
  p: [number, number];
  giro: number;
  largo: number;
  ancho?: number;
  disco?: boolean;
};
const ESPADA: Hoja[] = [
  { p: [0, 0], giro: 0, largo: 1.1 },
  { p: [-0.13, 0], giro: 0.1, largo: 0.84 },
  { p: [0.13, 0], giro: -0.1, largo: 0.94 },
  { p: [-0.26, 0], giro: 0.24, largo: 0.6 },
  { p: [0.26, 0], giro: -0.24, largo: 0.68 },
];
const TALLO: Hoja[] = [
  { p: [0, 0], giro: 0, largo: 1.04, ancho: 0.3 },
  { p: [0, 0.18], giro: 0.72, largo: 0.42, disco: true },
  { p: [0, 0.18], giro: -0.72, largo: 0.42, disco: true },
  { p: [0, 0.46], giro: 0.62, largo: 0.38, disco: true },
  { p: [0, 0.46], giro: -0.62, largo: 0.38, disco: true },
  { p: [0, 0.76], giro: 0.42, largo: 0.32, disco: true },
  { p: [0, 0.76], giro: -0.42, largo: 0.32, disco: true },
];

/** Silueta que crece desde el suelo de la pieza, hoja por hoja. */
export const Planta: React.FC<{
  readonly tipo: "espada" | "tallo";
  readonly alto: number;
  readonly p: V3;
  readonly color: string;
  readonly from?: number;
}> = ({ tipo, alto, p, color, from = -100 }) => {
  const frame = useCurrentFrame();
  const g = geometriaPlanta();
  return (
    <group position={p} scale={alto}>
      {(tipo === "espada" ? ESPADA : TALLO).map((h, i) => {
        const k = spring({
          frame: frame - from - i * 1.4,
          fps: FPS,
          config: { damping: 12, stiffness: 170, mass: 0.6 },
        });
        if (k < 0.01) return null;
        const espejo = h.disco && h.giro > 0 ? -1 : 1;
        return (
          <mesh
            key={i}
            geometry={h.disco ? g.disco : g.hoja}
            position={[h.p[0], h.p[1], i * 0.004]}
            rotation={[0, 0, h.giro]}
            scale={[h.largo * (h.ancho ?? 1) * k * espejo, h.largo * k, 0.6]}
            castShadow
          >
            <meshStandardMaterial
              color={color}
              roughness={0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};

// --- Rótulos ---------------------------------------------------------------
/** Palabra en Inter Tight Medium. Con `from`, nace despareja y se ordena en `alinea`. */
export const Rotulo: React.FC<{
  readonly texto: string;
  readonly alto: number;
  readonly p: V3;
  readonly color: string;
  readonly centro?: boolean;
  readonly from?: number;
  readonly alinea?: number;
}> = ({
  texto,
  alto,
  p,
  color,
  centro = false,
  from = -100,
  alinea = -100,
}) => {
  const frame = useCurrentFrame();
  const m = useMemo(() => medir(texto), [texto]);
  if (frame < from) return null;
  const x0 = centro ? -m.ancho / 2 : 0;
  return (
    <group position={p} scale={alto}>
      {[...texto].map((c, i) => {
        const r = (k: string) => random(`${texto}${i}${k}`) - 0.5;
        const nace = spring({
          frame: frame - from - i * 0.4,
          fps: FPS,
          config: { damping: 13, stiffness: 260, mass: 0.5 },
        });
        const orden = spring({
          frame: frame - alinea - i * 0.6,
          fps: FPS,
          config: { damping: 13, stiffness: 220, mass: 0.6 },
        });
        const d = 1 - orden;
        const s = nace * (1 + d * (i % 2 ? -0.42 : 0.42 + 0.4 * r("s")));
        if (s <= 0.01) return null;
        return (
          <mesh
            key={i}
            geometry={letra(c, 0.07)}
            position={[
              x0 + m.xs[i] * (1 + 0.2 * d) + d * 0.1 * r("x"),
              d * 0.55 * r("y"),
              d * 0.1,
            ]}
            rotation={[0, 0, d * 1.5 * r("g")]}
            scale={[s, s, 1]}
            castShadow
          >
            <Material color={color} />
          </mesh>
        );
      })}
    </group>
  );
};

// --- Fachada ---------------------------------------------------------------
/** Letrero redondo con el logo. */
export const Letrero: React.FC = () => {
  const { plato, aro } = useMemo(() => {
    const c = new THREE.CylinderGeometry(0.65, 0.65, 0.1, 96);
    c.rotateX(Math.PI / 2);
    return { plato: c, aro: new THREE.TorusGeometry(0.645, 0.022, 14, 96) };
  }, []);
  return (
    <group>
      <Pintable geometria={plato} color={C.pizarra} base="#1D2022" />
      <mesh geometry={aro} position={[0, 0, 0.05]} castShadow>
        <Material color={C.marfil} />
      </mesh>
      <LogoHoja lado={0.86} p={[0.02, 0.01, 0.06]} />
    </group>
  );
};

/** Gancho y cuerdas del letrero, con el origen en el gancho. */
export const Cuerdas: React.FC<{ readonly largo: number }> = ({ largo }) => (
  <>
    {[-1, 1].map((s) => {
      const x = 0.42 * s;
      const y = -largo + 0.5;
      return (
        <mesh
          key={s}
          position={[x / 2, y / 2, 0]}
          rotation={[0, 0, Math.atan2(-x, y) + Math.PI]}
          castShadow
        >
          <cylinderGeometry args={[0.013, 0.013, Math.hypot(x, y), 8]} />
          <Material color="#9AA5AB" />
        </mesh>
      );
    })}
  </>
);

export const Gancho: React.FC = () => (
  <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]} castShadow>
    <cylinderGeometry args={[0.055, 0.055, 0.34, 20]} />
    <Material color="#C9D1D5" brillo={0.35} />
  </mesh>
);

type Entradas = {
  /** Cuadros en los que nacen y se ordenan las letras, y en el que crecen las plantas. */
  readonly letras?: number;
  readonly alinea?: number;
  readonly plantas?: number;
};

export const ANCHO_TOLDO = 5.2;
const FRANJAS = 10;
const FRANJA = ANCHO_TOLDO / FRANJAS;
const CAIDA = 0.88;

export const Toldo: React.FC<Entradas> = ({ letras, alinea }) => {
  const onda = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-FRANJA / 2, 0.1);
    s.lineTo(-FRANJA / 2, 0);
    s.absarc(0, 0, FRANJA / 2, Math.PI, 0, false);
    s.lineTo(FRANJA / 2, 0.1);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.04,
      bevelEnabled: false,
      curveSegments: 24,
    });
    g.translate(0, 0, -0.02);
    return g;
  }, []);
  const [dy, dz] = [CAIDA * Math.sin(0.78), CAIDA * Math.cos(0.78)];
  return (
    <group>
      <Pintable
        geometria={caja(ANCHO_TOLDO, 0.48, 0.24)}
        color={C.pizarra}
        p={[0, 0, 0.12]}
      />
      <Rotulo
        texto="Vivero"
        alto={0.36}
        p={[0, -0.125, 0.25]}
        color={C.marfil}
        centro
        from={letras}
        alinea={alinea}
      />
      {Array.from({ length: FRANJAS }, (_, i) => {
        const x = (i - (FRANJAS - 1) / 2) * FRANJA;
        const color = i % 2 ? BLANCO : C.pizarra;
        return (
          <group key={i} position={[x, -0.22, 0.2]}>
            <Pintable
              geometria={caja(FRANJA, CAIDA, 0.04)}
              color={color}
              p={[0, -dy / 2, dz / 2]}
              r={[-(Math.PI / 2 - 0.78), 0, 0]}
            />
            <Pintable geometria={onda} color={color} p={[0, -dy - 0.06, dz]} />
          </group>
        );
      })}
    </group>
  );
};

export const Cartel: React.FC<Entradas> = ({ letras, alinea, plantas }) => (
  <group>
    <Pintable geometria={caja(2.3, 2.2, 0.09)} color={C.pizarra} />
    <Rotulo
      texto="Plantas"
      alto={0.42}
      p={[-0.96, 0.62, 0.05]}
      color={C.marfil}
      from={letras}
      alinea={alinea}
    />
    <Planta
      tipo="tallo"
      alto={1.32}
      p={[0.34, -1.08, 0.05]}
      color={C.marfil}
      from={plantas}
    />
    <Planta
      tipo="espada"
      alto={0.98}
      p={[-0.62, -1.08, 0.07]}
      color={TINTA}
      from={plantas === undefined ? undefined : plantas + 4}
    />
  </group>
);

export const Bolsa: React.FC<Entradas> = ({ letras, alinea, plantas }) => {
  const asa = useMemo(() => {
    const g = new THREE.TorusGeometry(0.32, 0.032, 12, 48, Math.PI);
    g.scale(1, 1.15, 1);
    return g;
  }, []);
  return (
    <group>
      {[0.14, 0.46].map((z) => (
        <Pintable key={z} geometria={asa} color={C.pizarra} p={[0, 0.86, z]} />
      ))}
      <mesh
        geometry={caja(1.85, 1.75, 0.56)}
        position={[0, 0, 0.3]}
        castShadow
        receiveShadow
      >
        <Material color={BLANCO} />
      </mesh>
      <Pintable
        geometria={caja(1.86, 0.34, 0.57)}
        color={C.pizarra}
        p={[0, 0.71, 0.3]}
      />
      <Rotulo
        texto="Vivero"
        alto={0.36}
        p={[-0.76, 0.16, 0.585]}
        color={TINTA}
        from={letras}
        alinea={alinea}
      />
      <Planta
        tipo="espada"
        alto={0.96}
        p={[0.44, -0.87, 0.59]}
        color={C.pizarra}
        from={plantas}
      />
      <Planta
        tipo="tallo"
        alto={0.62}
        p={[-0.36, -0.87, 0.6]}
        color={TINTA}
        from={plantas === undefined ? undefined : plantas + 5}
      />
    </group>
  );
};

// --- Aplicaciones ----------------------------------------------------------
type ConLogo = {
  /** Cuadro en el que el logo se despega. Sin valor, la pieza va sin logo. */
  readonly logo?: number;
};

export const Tarjeta: React.FC<ConLogo> = ({ logo }) => (
  <group>
    <Bloque t={[2.9, 1.7, 0.07]} p={[0, 0, 0]} color={C.pizarra} radio={0.03} />
    {logo === undefined ? null : (
      <LogoSuelto lado={0.52} p={[-1.02, 0.42, 0.05]} cae={logo} />
    )}
    <Rotulo
      texto="Vivero"
      alto={0.36}
      p={[-1.24, -0.62, 0.04]}
      color={C.marfil}
    />
    <Planta tipo="tallo" alto={1.18} p={[0.96, -0.82, 0.04]} color={C.marfil} />
    <Planta tipo="espada" alto={0.72} p={[0.34, -0.82, 0.06]} color={TINTA} />
  </group>
);

export const Publicacion: React.FC<ConLogo> = ({ logo }) => (
  <group>
    <Bloque t={[1.56, 3.1, 0.16]} p={[0, 0, 0]} color="#3A4146" radio={0.07} />
    <Bloque t={[1.42, 2.94, 0.02]} p={[0, 0, 0.08]} color={BLANCO} />
    <group position={[0, 0, 0.095]}>
      <mesh position={[-0.48, 1.16, 0]}>
        <circleGeometry args={[0.17, 40]} />
        <Material color={C.pizarra} />
      </mesh>
      {logo === undefined ? null : (
        <LogoSuelto lado={0.26} p={[-0.48, 1.16, 0.01]} cae={logo} />
      )}
      <Bloque t={[0.52, 0.07, 0.01]} p={[0, 1.21, 0]} color={TINTA} />
      <Bloque t={[0.34, 0.05, 0.01]} p={[-0.09, 1.09, 0]} color="#B9BFC1" />
      <Bloque t={[1.42, 1.62, 0.02]} p={[0, 0.08, 0]} color={C.pizarra} />
      <Rotulo
        texto="Plantas"
        alto={0.28}
        p={[-0.6, 0.52, 0.015]}
        color={C.marfil}
      />
      <Planta
        tipo="tallo"
        alto={0.98}
        p={[0.2, -0.72, 0.015]}
        color={C.marfil}
      />
      <Planta tipo="espada" alto={0.72} p={[-0.4, -0.72, 0.03]} color={TINTA} />
      <Bloque t={[1.14, 0.06, 0.01]} p={[-0.03, -0.94, 0]} color="#B9BFC1" />
      <Bloque t={[0.8, 0.06, 0.01]} p={[-0.2, -1.08, 0]} color="#B9BFC1" />
    </group>
  </group>
);

export const Web: React.FC<ConLogo> = ({ logo }) => (
  <group>
    <Bloque t={[3.7, 2.4, 0.1]} p={[0, 0, 0]} color={BLANCO} radio={0.04} />
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[-1.66 + i * 0.13, 1.06, 0.056]}>
        <circleGeometry args={[0.04, 24]} />
        <Material color={C.pizarra} />
      </mesh>
    ))}
    {[0, 1, 2].map((i) => (
      <Bloque
        key={i}
        t={[0.34, 0.05, 0.01]}
        p={[0.62 + i * 0.44, 1.06, 0.052]}
        color="#B9BFC1"
      />
    ))}
    <Bloque t={[3.56, 1.98, 0.02]} p={[0, -0.13, 0.05]} color={C.pizarra} />
    {logo === undefined ? null : (
      <LogoSuelto lado={0.44} p={[-1.42, 0.52, 0.07]} cae={logo} />
    )}
    <Rotulo
      texto="Plantas"
      alto={0.44}
      p={[-1.6, -0.36, 0.06]}
      color={C.marfil}
    />
    <Bloque
      t={[0.72, 0.22, 0.03]}
      p={[-1.24, -0.76, 0.065]}
      color={C.marfil}
      radio={0.014}
    />
    <Planta tipo="tallo" alto={1.42} p={[0.98, -1.11, 0.06]} color={C.marfil} />
    <Planta tipo="espada" alto={0.98} p={[0.12, -1.11, 0.08]} color={TINTA} />
  </group>
);

export const Recibo: React.FC = () => {
  const papel = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.46, 1);
    s.lineTo(0.46, 1);
    s.lineTo(0.46, -0.96);
    for (let i = 0; i < 8; i++) {
      s.lineTo(0.46 - (i + 0.5) * 0.115, -1.04);
      s.lineTo(0.46 - (i + 1) * 0.115, -0.96);
    }
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.03,
      bevelEnabled: false,
    });
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={papel} castShadow receiveShadow>
        <Material color={BLANCO} />
      </mesh>
      <Bloque t={[0.92, 0.36, 0.02]} p={[0, 0.82, 0.03]} color={C.pizarra} />
      <Rotulo
        texto="Vivero"
        alto={0.19}
        p={[-0.36, 0.755, 0.042]}
        color={C.marfil}
      />
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[0, 0.46 - i * 0.17, 0.034]}>
          <Bloque
            t={[0.3 + ((i * 7) % 3) * 0.06, 0.045, 0.006]}
            p={[-0.2, 0, 0]}
            color="#B9BFC1"
          />
          <Bloque t={[0.14, 0.045, 0.006]} p={[0.28, 0, 0]} color="#B9BFC1" />
        </group>
      ))}
      <Planta
        tipo="espada"
        alto={0.68}
        p={[0.12, -0.93, 0.034]}
        color={C.pizarra}
      />
      <Planta tipo="tallo" alto={0.42} p={[-0.22, -0.93, 0.04]} color={TINTA} />
    </group>
  );
};

/** Avance con salida al ritmo de un resorte seco. */
export const llega = (f: number, dura = 9) =>
  interpolate(f, [0, dura * 0.72, dura], [0, 1.025, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
