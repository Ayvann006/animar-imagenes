import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { C, FPS } from "../pruebas3d/base";
import { medir } from "../pruebas3d/Piezas";
import {
  enPx,
  Estudio,
  FOV,
  LEJOS,
  LetraAbierta,
  LetraCapas,
  MAYUSCULA,
  type Metal,
  type V3,
} from "./Letra";
import { clamp, Marca, Pagina, Texto } from "./Pagina";
import { Fajas, Trastos } from "./Ruido";
import {
  AIRE,
  AYUDA,
  CORTES,
  COSAS,
  DESTACAR,
  DISENO,
  ENTIENDA,
  escenaDe,
  LIBRE,
  LUGAR,
  MIRA,
  MISMA,
  NEGATIVO,
  ORDENAR,
  PERDIDO,
  RESPIRAR,
  SACAR,
  SILENCIO,
} from "./tiempos";

const suave = Easing.inOut(Easing.cubic);
const frena = Easing.out(Easing.cubic);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const tramo = (
  f: number,
  a: number,
  b: number,
  easing: (x: number) => number = suave,
) => interpolate(f, [a, b], [0, 1], { ...clamp, easing });
const resorte = (f: number, damping = 13, stiffness = 170) =>
  spring({ frame: f, fps: FPS, config: { damping, stiffness, mass: 0.7 } });

// --- Fondos ----------------------------------------------------------------
const NOCHE =
  "radial-gradient(80% 46% at 50% 34%, #1B1D1F, #0F1011 55%, #0B0B0B)";
const PAPEL =
  "radial-gradient(75% 48% at 50% 36%, #FFFCF5 30%, #F4F0E8 75%, #EAE5DD)";
const PIZARRA =
  "radial-gradient(80% 50% at 50% 36%, #788891, #6B7C85 45%, #4C585F)";
const FONDOS = [NOCHE, PAPEL, PIZARRA, NOCHE, PAPEL] as const;
const TINTAS = [C.marfil, C.negro, C.marfil, C.marfil, C.negro] as const;
/** Cuánto reflejo de estudio pide cada material. */
const ESTUDIO = [1.15, 0.62, 0.5, 0.6, 0.62] as const;
const LUZ = [1.4, 1.6, 1.5, 1.6, 1.6] as const;

const CENTRO = { x: 532, y: 680, px: 670 } as const;

/** Sombra de apoyo de la letra. */
const Sombra: React.FC<{ readonly fuerza: number }> = ({ fuerza }) =>
  fuerza > 0 ? (
    <div
      style={{
        position: "absolute",
        left: 270,
        top: 940,
        width: 580,
        height: 64,
        opacity: fuerza,
        background:
          "radial-gradient(50% 50% at 50% 50%, rgba(11,11,11,.42), rgba(11,11,11,0))",
      }}
    />
  ) : null;

// --- Escena 3: el mensaje se arma ------------------------------------------
type Pose = { x: number; y: number; px: number; giro: V3 };
/** Centros de cada letra de un renglón. */
const fila = (
  texto: string,
  px: number,
  x0: number,
  base: number,
  aire: number,
  yaw: number,
): Pose[] => {
  const { xs } = medir(texto);
  return [...texto].map((c, i) => ({
    x: x0 + (xs[i] + medir(c).ancho / 2 + i * aire) * px,
    y: base - (MAYUSCULA / 2) * px,
    px,
    giro: [0.08, yaw, 0],
  }));
};
const LETRAS = [..."MÁSAIRE"];
const LETRA_A = 3;
const poses = () => {
  const dos = (a: Pose[], b: Pose[]) => [...a, ...b];
  return {
    caos: LETRAS.map(
      (_, i): Pose => ({
        x: 540 + 640 * (random(`cx${i}`) - 0.5),
        y: 680 + 330 * (random(`cy${i}`) - 0.5),
        px: 330 + 130 * random(`cp${i}`),
        giro: [
          0.9 * (random(`ca${i}`) - 0.5),
          -0.5 + 1.1 * (random(`cb${i}`) - 0.5),
          2.6 * (random(`cc${i}`) - 0.5),
        ],
      }),
    ),
    orden: dos(
      fila("MÁS", 300, 168, 646, 0, -0.42),
      fila("AIRE", 300, 168, 912, 0, -0.42),
    ),
    jerarquia: dos(
      fila("MÁS", 138, 164, 530, 0, -0.3),
      fila("AIRE", 344, 158, 900, 0, -0.34),
    ),
    lectura: dos(
      fila("MÁS", 138, 164, 530, 0.03, -0.1),
      fila("AIRE", 330, 158, 900, 0.045, -0.12),
    ),
  };
};
const entre = (a: Pose, b: Pose, k: number): Pose => ({
  x: mezcla(a.x, b.x, k),
  y: mezcla(a.y, b.y, k),
  px: mezcla(a.px, b.px, k),
  giro: a.giro.map((v, i) => mezcla(v, b.giro[i], k)) as V3,
});

const Mensaje: React.FC<{ readonly desdeA: Pose }> = ({ desdeA }) => {
  const frame = useCurrentFrame();
  const { caos, orden, jerarquia, lectura } = poses();
  return LETRAS.map((letra, i) => {
    const secundaria = i < LETRA_A;
    const llega = resorte(frame - AYUDA - i * 0.6, 14, 150);
    if (i !== LETRA_A && frame < AYUDA) return null;
    const dx = caos[i].x - 540;
    const dy = caos[i].y - 680;
    const l = Math.hypot(dx, dy) || 1;
    const lejos: Pose =
      i === LETRA_A
        ? desdeA
        : {
            ...caos[i],
            x: caos[i].x + (dx / l) * 900,
            y: caos[i].y + (dy / l) * 900,
          };
    let p = entre(lejos, caos[i], llega);
    p = entre(
      p,
      orden[i],
      resorte(frame - ORDENAR + 1 - (i % 4) * 0.7, 15, 210),
    );
    p = entre(p, jerarquia[i], resorte(frame - DESTACAR + 1, 14, 160));
    p = entre(p, lectura[i], resorte(frame - ENTIENDA + 1, 16, 110));
    const vivo = 0.035 * Math.sin(frame / 17 + i * 0.5);
    const giro: V3 = [p.giro[0], p.giro[1] + vivo, p.giro[2]];
    const metal: Metal =
      secundaria && frame >= DESTACAR + 2 ? "tenue" : "blanco";
    const z = (i % 3) * 0.5 * (1 - resorte(frame - ORDENAR + 1, 15, 210));
    return i === LETRA_A ? (
      <LetraAbierta
        key={i}
        {...p}
        z={z}
        giro={giro}
        metal={metal}
        abre={0.2 * (1 - tramo(frame, AYUDA - 2, AYUDA + 7))}
        luz={1 - tramo(frame, AYUDA - 4, AYUDA + 3)}
      />
    ) : (
      <LetraCapas
        key={i}
        {...p}
        z={z}
        giro={giro}
        metal={metal}
        letra={letra}
      />
    );
  });
};

/** Algo intenta ocupar el hueco y rebota. */
const Intruso: React.FC = () => {
  const frame = useCurrentFrame();
  const f = frame - PERDIDO;
  if (f < -13 || f > 30) return null;
  const x = f < 0 ? 592 : 592 + 21 * f;
  const y = f < 0 ? 398 - 3.4 * f * f - 6 * -f : 398 - 25 * f + 2 * f * f;
  const aplasta = f >= 0 && f < 4 ? 0.16 * (1 - f / 4) : 0;
  return (
    <mesh
      position={enPx(x, y + 60 * aplasta, 0.4)}
      scale={[1 + aplasta, 1 - aplasta, 1]}
    >
      <sphereGeometry args={[0.6, 48, 32]} />
      <meshPhysicalMaterial
        color="#101314"
        roughness={0.28}
        metalness={0.4}
        clearcoat={0.7}
      />
    </mesh>
  );
};

// --- Escena 4: la misma información, dos veces -----------------------------
const PAREJAS = [0, 7, 14, 21].map((d) => MISMA + d);
/** Cuánto se destaca cada pareja: sube con su turno y las demás esperan. */
const turno = (f: number, n: number) => {
  const activo = PAREJAS.filter((p) => f >= p).length - 1;
  if (activo < 0 || f >= PAREJAS[3] + 8) return { brillo: 1, late: 0 };
  const d = f - PAREJAS[n];
  return {
    brillo: activo === n ? 1 : 0.22,
    late: d >= 0 && d < 9 ? Math.sin((d / 9) * Math.PI) : 0,
  };
};
const useFranjas = () => {
  const f = Math.min(useCurrentFrame(), SILENCIO[0] - 2);
  const abre = tramo(f, LUGAR - 3, LUGAR + 15);
  const respira = tramo(f, RESPIRAR, RESPIRAR + 16);
  return {
    f,
    abre,
    respira,
    arriba:
      -1100 * (1 - tramo(f, MIRA, MIRA + 9, frena)) -
      1200 * tramo(f, LUGAR - 3, LUGAR + 9, Easing.in(Easing.cubic)),
    abajo: 1100 * (1 - tramo(f, MIRA + 3, MIRA + 12, frena)),
  };
};

const Franjas: React.FC = () => {
  const { f, abre, respira, arriba, abajo } = useFranjas();
  const [, frase, rotulo, usuario] = PAREJAS.map((_, n) => turno(f, n));
  const comun = {
    position: "absolute",
    lineHeight: 1,
    whiteSpace: "nowrap",
  } as const;
  const techo = mezcla(982, 690, abre);
  const alto = mezcla(292, 780, abre);
  const borde = mezcla(78, 92, respira);
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 690,
          left: 0,
          width: 1080,
          height: 292,
          translate: `${arriba}px 0`,
          background: C.pizarra,
          color: C.marfil,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            ...comun,
            left: 172,
            top: 6,
            fontWeight: 500,
            fontSize: 272,
            letterSpacing: "-0.06em",
            opacity: frase.brillo,
            scale: 1 + 0.04 * frase.late,
          }}
        >
          más aire
        </div>
        <div
          style={{
            ...comun,
            left: 60,
            top: 176,
            fontWeight: 400,
            fontSize: 80,
            opacity: rotulo.brillo,
            scale: 1 + 0.04 * rotulo.late,
          }}
        >
          DISEÑO EN MOVIMIENTO
        </div>
        <div
          style={{
            ...comun,
            left: 330,
            top: 24,
            fontWeight: 400,
            fontSize: 92,
            letterSpacing: "-0.02em",
            opacity: usuario.brillo,
            scale: 1 + 0.04 * usuario.late,
          }}
        >
          @iv.studiocreativo
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: techo,
          left: 0,
          width: 1080,
          height: alto,
          translate: `${abajo}px 0`,
          background: "linear-gradient(#FFFCF5, #F6F2EA)",
          color: C.negro,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            ...comun,
            left: mezcla(292, borde, abre),
            bottom: mezcla(92, borde + 2, abre),
            fontWeight: 500,
            fontSize: mezcla(106, 176, abre),
            letterSpacing: "-0.04em",
            opacity: frase.brillo,
            scale: 1 + 0.08 * frase.late,
          }}
        >
          más aire
        </div>
        <div
          style={{
            ...comun,
            right: borde,
            top: mezcla(58, borde, abre),
            fontWeight: 400,
            fontSize: 24,
            letterSpacing: "0.09em",
            opacity: rotulo.brillo,
            scale: 1 + 0.12 * rotulo.late,
          }}
        >
          DISEÑO EN MOVIMIENTO
        </div>
        <div
          style={{
            ...comun,
            right: borde,
            bottom: mezcla(56, borde + 34, abre),
            fontWeight: 400,
            fontSize: 28,
            letterSpacing: "-0.01em",
            opacity: usuario.brillo,
            scale: 1 + 0.12 * usuario.late,
          }}
        >
          @iv.studiocreativo
        </div>
      </div>
    </>
  );
};

const LetrasFranjas: React.FC = () => {
  const { f, abre, respira, arriba, abajo } = useFranjas();
  const { late } = turno(f, 0);
  const yaw = -0.5 + 0.06 * Math.sin(f / 14);
  return (
    <>
      <LetraAbierta
        x={148 + arriba}
        y={838}
        z={0}
        px={372 * (1 + 0.06 * late)}
        giro={[0.1, yaw, 0.12]}
        metal="blanco"
        abre={0}
        luz={0}
      />
      <LetraAbierta
        x={mezcla(172, 238 + 10 * respira, abre) + abajo}
        y={mezcla(1128, 884 + 8 * respira, abre)}
        px={mezcla(176, 330, abre) * (1 + 0.12 * late)}
        giro={[0.1, yaw, 0]}
        metal="negro"
        abre={0.2 * respira}
        luz={respira}
      />
    </>
  );
};

// --- La letra a lo largo del video -----------------------------------------
const giroDeA = (f: number): V3 => [
  0.12,
  interpolate(
    f,
    [0, 40, AIRE, CORTES[1], NEGATIVO, CORTES[2], AYUDA],
    [0.85, 0.32, 0.12, -0.18, -0.52, -0.6, -0.5],
    { ...clamp, easing: Easing.inOut(Easing.sin) },
  ) +
    0.04 * Math.sin(f / 16),
  0.01,
];

const Objetos: React.FC = () => {
  const frame = useCurrentFrame();
  const n = escenaDe(frame);
  const giro = giroDeA(frame);
  if (n === 0) {
    const golpe = frame >= COSAS ? Math.exp(-(frame - COSAS) / 4) : 0;
    return (
      <LetraAbierta
        {...CENTRO}
        px={CENTRO.px * (1 - 0.05 * golpe)}
        giro={[giro[0], giro[1], giro[2] - 0.05 * golpe]}
        metal="cromo"
        abre={0.05 * resorte(frame - AIRE, 12, 150)}
        luz={0}
      />
    );
  }
  if (n === 1) {
    return (
      <LetraAbierta
        {...CENTRO}
        giro={giro}
        metal="negro"
        abre={0.05 + 0.15 * resorte(frame - LIBRE, 11, 120)}
        luz={tramo(frame, NEGATIVO - 1, NEGATIVO + 7, frena)}
      />
    );
  }
  if (n === 2) {
    if (frame < AYUDA - 4) {
      const d = frame - PERDIDO;
      const tiembla = d >= 0 ? Math.exp(-d / 5) * Math.cos(d * 0.9) : 0;
      return (
        <>
          <LetraAbierta
            {...CENTRO}
            y={CENTRO.y + 14 * tiembla}
            giro={giro}
            metal="blanco"
            abre={0.2 + 0.03 * tiembla}
            luz={1}
          />
          <Intruso />
        </>
      );
    }
    return (
      <>
        <Intruso />
        <Mensaje desdeA={{ ...CENTRO, giro }} />
      </>
    );
  }
  if (n === 3) return <LetrasFranjas />;
  const fuera = tramo(frame, SACAR, SACAR + 18, Easing.in(Easing.quad));
  if (fuera >= 1) return null;
  return (
    <LetraAbierta
      {...CENTRO}
      giro={[
        0.12,
        interpolate(frame, [CORTES[4], SACAR], [-0.42, -0.62], clamp),
        0.01,
      ]}
      metal="negro"
      abre={0.2}
      luz={1}
      fuera={1.7 * fuera}
    />
  );
};

export const Espacio: React.FC<{ readonly voz: boolean }> = ({ voz }) => {
  const frame = useCurrentFrame();
  const n = escenaDe(frame);
  const tinta = TINTAS[n];
  // Escena 1: de muy cerca a la página entera. Las demás entran con un ajuste leve.
  const zoom =
    n === 0
      ? mezcla(
          2.3,
          1,
          tramo(frame, 0, DISENO + 6, Easing.bezier(0.2, 0, 0.1, 1)),
        )
      : n === 4
        ? 1
        : 1 + 0.025 * (1 - tramo(frame, CORTES[n], CORTES[n] + 10, frena));
  const d = frame - COSAS;
  const sacude =
    d >= 0 && d < 10 ? 15 * Math.exp(-d / 2.8) * Math.cos(d * 2.4) : 0;
  const cuadricula =
    n === 3
      ? 0
      : n === 4
        ? 1 - tramo(frame, SACAR + 1, SACAR + 15)
        : n === 2
          ? 1 - 0.65 * tramo(frame, ENTIENDA, ENTIENDA + 12)
          : 1;
  const marco = n === 4 ? 1 - tramo(frame, SACAR + 5, SACAR + 19) : 1;
  const cierre = (a: number, b: number) =>
    n === 4 ? tramo(frame, SACAR + a, SACAR + b) : 0;
  const sombra =
    n === 1
      ? 1
      : n === 2
        ? 1 - tramo(frame, AYUDA - 4, AYUDA + 4)
        : n === 4
          ? 1 - tramo(frame, SACAR, SACAR + 10)
          : 0;
  return (
    <AbsoluteFill
      style={{
        background: FONDOS[n],
        fontFamily: "Inter Tight",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          scale: String(zoom),
          translate: `0 ${sacude}px`,
          transformOrigin: "540px 690px",
        }}
      >
        <Pagina
          tinta={tinta}
          numero={n + 1}
          cuadricula={cuadricula}
          marco={marco}
          fantasma={n === 2 && frame > AYUDA ? undefined : "A"}
        />
        {n === 0 ? <Trastos capa="atras" /> : null}
        {n === 3 ? <Franjas /> : null}
        <Sombra fuerza={sombra} />
        <ThreeCanvas
          width={1080}
          height={1920}
          flat
          camera={{ fov: FOV, near: 1, far: 90, position: [0, 0, LEJOS] }}
          style={{ position: "absolute", inset: 0 }}
        >
          <Estudio fuerza={ESTUDIO[n]} />
          <directionalLight position={[-6, 9, 12]} intensity={LUZ[n]} />
          <Objetos />
        </ThreeCanvas>
        {n === 0 ? (
          <>
            <Trastos capa="delante" />
            <Fajas />
          </>
        ) : null}
        <Marca tinta={tinta} baja={cierre(9, 28)} entra={cierre(24, 40)} />
        <Texto tinta={tinta} sube={400 * cierre(9, 29)} />
      </AbsoluteFill>
      <Audio src={staticFile("espacio.wav")} />
      {voz ? <Audio src={staticFile("voz-espacio.wav")} volume={0.92} /> : null}
    </AbsoluteFill>
  );
};
