import * as THREE from "three";

export type P2 = [number, number];
/** El corte sigue la inclinación de la diagonal del isotipo IV. */
export const CORTE = new THREE.Vector2(448, 1300).normalize();
export const NORMAL = new THREE.Vector2(CORTE.y, -CORTE.x);

/** Parte un glifo en dos con una recta. Devuelve los contornos y los tramos cortados. */
export const partir = (glifo: THREE.Shape, por: P2) => {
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
