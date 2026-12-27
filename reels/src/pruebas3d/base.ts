import { useEffect, useState } from "react";
import { random, staticFile, useDelayRender } from "remotion";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { fontsReady } from "../fonts";
import tipografia from "./inter-tight-500.json";

export const FPS = 30;
export const C = {
  negro: "#0B0B0B",
  marfil: "#FFFCF5",
  pizarra: "#6B7C85",
  oro: "#E8AD0F",
  arena: "#E9E3D3",
  rojo: "#B3261E",
  crema: "#FFF6DC",
} as const;

export const fuente = new FontLoader().parse(
  tipografia as unknown as Parameters<FontLoader["parse"]>[0],
);

const LAMINAS = ["recargado", "gris", "claro", "claro-negro"] as const;
export type Laminas = Record<
  (typeof LAMINAS)[number] | "cartel",
  THREE.Texture
>;

/** Carga las texturas antes de dibujar el primer cuadro. */
export const useLaminas = (): Laminas | null => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando texturas 3D"));
  const [laminas, setLaminas] = useState<Laminas | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    // Las etiquetas se dibujan en un lienzo: necesitan la tipografía ya cargada.
    fontsReady
      .then(() =>
        Promise.all(
          LAMINAS.map((n) => loader.loadAsync(staticFile(`3d/${n}.png`))),
        ),
      )
      .then((ts) => {
        ts.forEach((t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
        });
        // El cartel del local usa la franja central de la misma lámina.
        const cartel = ts[LAMINAS.indexOf("claro")].clone();
        cartel.repeat.set(1, 0.389);
        cartel.offset.set(0, 0.3055);
        setLaminas({
          ...Object.fromEntries(LAMINAS.map((n, i) => [n, ts[i]])),
          cartel,
        } as Laminas);
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [cancelRender, continueRender, handle]);
  return laminas;
};

/** Textura dibujada una sola vez en un lienzo. */
const lienzos = new Map<string, THREE.CanvasTexture>();
export const lienzo = (
  clave: string,
  w: number,
  h: number,
  dibujar: (c: CanvasRenderingContext2D) => void,
  repetir?: [number, number],
) => {
  const previo = lienzos.get(clave);
  if (previo) return previo;
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  dibujar(el.getContext("2d") as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repetir) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repetir);
  }
  lienzos.set(clave, t);
  return t;
};

/** Grano de material: papel, asfalto o paño según la intensidad. */
export const grano = (
  clave: string,
  color: string,
  fuerza: number,
  repetir: [number, number],
) =>
  lienzo(
    `grano-${clave}`,
    512,
    512,
    (c) => {
      c.fillStyle = color;
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        const v = random(`${clave}v${i}`);
        c.fillStyle = `rgba(${v > 0.5 ? "255,255,255" : "0,0,0"},${fuerza * random(`${clave}a${i}`)})`;
        const s = 1 + 3 * random(`${clave}s${i}`);
        c.fillRect(
          512 * random(`${clave}x${i}`),
          512 * random(`${clave}y${i}`),
          s,
          s,
        );
      }
    },
    repetir,
  );

/** Tablones de madera. */
export const madera = (clave: string, tono: [number, number, number]) =>
  lienzo(
    `madera-${clave}`,
    1024,
    1024,
    (c) => {
      for (let t = 0; t < 6; t++) {
        const k = 0.82 + 0.3 * random(`${clave}t${t}`);
        c.fillStyle = `rgb(${tono.map((v) => Math.min(255, v * k)).join()})`;
        c.fillRect(t * 171, 0, 171, 1024);
        for (let i = 0; i < 46; i++) {
          c.strokeStyle = `rgba(0,0,0,${0.03 + 0.09 * random(`${clave}o${t}-${i}`)})`;
          c.lineWidth = 1 + 2 * random(`${clave}w${t}-${i}`);
          const x = t * 171 + 171 * random(`${clave}x${t}-${i}`);
          const d = 14 * (random(`${clave}d${t}-${i}`) - 0.5);
          c.beginPath();
          c.moveTo(x, 0);
          c.bezierCurveTo(x + d, 340, x - d, 680, x, 1024);
          c.stroke();
        }
        c.fillStyle = "rgba(0,0,0,.55)";
        c.fillRect(t * 171, 0, 4, 1024);
      }
    },
    [4, 2],
  );

export type Cuerpo = {
  p: [number, number, number];
  v: [number, number, number];
  radio: number;
  rebote: number;
  /** Cuadro en el que se suelta. */
  desde: number;
};

/** Caída con rebotes y rozamiento, precalculada: el mismo cuadro da siempre la misma posición. */
export const simular = (cuerpos: Cuerpo[], cuadros: number, g = 26) =>
  cuerpos.map(({ p, v, radio, rebote, desde }) => {
    const pos = [...p] as [number, number, number];
    const vel = [...v] as [number, number, number];
    let contacto = Infinity;
    const pasos: { p: [number, number, number]; contacto: number }[] = [];
    for (let f = 0; f <= cuadros; f++) {
      if (f >= desde) {
        for (let s = 0; s < 6; s++) {
          const dt = 1 / (FPS * 6);
          vel[1] -= g * dt;
          for (let i = 0; i < 3; i++) pos[i] += vel[i] * dt;
          if (pos[1] < radio) {
            pos[1] = radio;
            contacto = Math.min(contacto, f);
            vel[1] = Math.abs(vel[1]) < 1.2 ? 0 : -vel[1] * rebote;
            vel[0] *= 0.86;
            vel[2] *= 0.86;
          }
        }
      }
      pasos.push({ p: [...pos], contacto });
    }
    return pasos;
  });

/** Altura de un objeto que cae desde h y rebota. t en segundos. */
export const caer = (t: number, h: number, rebote = 0.32, g = 60) => {
  if (t <= 0) return h;
  let d = Math.sqrt((2 * h) / g);
  if (t < d) return h - (g * t * t) / 2;
  let resto = t - d;
  let v = Math.sqrt(2 * g * h) * rebote;
  while (v > 0.6) {
    d = (2 * v) / g;
    if (resto < d) return v * resto - (g * resto * resto) / 2;
    resto -= d;
    v *= rebote;
  }
  return 0;
};
