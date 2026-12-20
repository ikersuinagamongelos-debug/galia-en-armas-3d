import { createNoise2D } from 'simplex-noise';
import { MAPA } from '../data/mapa';
import { CELDA, NA, NN } from '../sim/nav/rejilla';

/** Distancia en metros de cada celda de navegación al agua, por capas. */
function distanciaAgua(h: Float32Array, agua: Float32Array): Float32Array {
  const d = new Float32Array(NN * NN).fill(1e9);
  let frente: number[] = [];
  for (let c = 0; c < NN * NN; c++) {
    const k = ((c / NN) | 0) * 2 * NA + (c % NN) * 2;
    if (agua[k]! > h[k]!) { d[c] = 0; frente.push(c); }
  }
  for (let paso = 1; frente.length && paso < 60; paso++) {
    const nuevo: number[] = [];
    for (const c of frente) for (const v of [c - 1, c + 1, c - NN, c + NN]) {
      if (v < 0 || v >= NN * NN || d[v]! <= paso * CELDA) continue;
      d[v] = paso * CELDA; nuevo.push(v);
    }
    frente = nuevo;
  }
  return d;
}

export interface Bosque { densidad: Uint8Array; arboles: Float32Array } // arboles: x, z, escala, tipo (0 pino, 1 roble)

/** Fase final: bosques según humedad, altura y pendiente. Devuelve la densidad por celda y la posición de cada árbol. */
export function hacerBosques(h: Float32Array, agua: Float32Array, r: () => number, claros: number[][] = []): Bosque {
  const ruido = createNoise2D(r), humedad = distanciaAgua(h, agua), densidad = new Uint8Array(NN * NN);
  const lista: number[] = [];
  for (let cj = 1; cj < NN - 1; cj++) for (let ci = 1; ci < NN - 1; ci++) {
    const k = cj * 2 * NA + ci * 2, alt = h[k]!;
    if (agua[k]! > alt - 0.3) continue;
    if (claros.some(([cx, cz, cr]) => Math.hypot(ci * CELDA - cx!, cj * CELDA - cz!) < cr!)) continue;
    const pend = Math.max(Math.abs(h[k + 2]! - h[k - 2]!), Math.abs(h[k + 2 * NA]! - h[k - 2 * NA]!)) / 4;
    const x = ci * CELDA, z = cj * CELDA;
    const n = ruido(x / 70, z / 70) * 0.6 + ruido(x / 18, z / 18) * 0.25;
    const hum = Math.exp(-humedad[cj * NN + ci]! / 45) * 0.45;
    const v = n + hum - Math.max(0, alt - 42) * 0.03 - Math.max(0, pend - 0.5) * 1.5 - 0.12;
    if (v <= 0) continue;
    densidad[cj * NN + ci] = Math.min(255, Math.round(v * 420));
    if (r() < Math.min(0.55, v * 0.9)) lista.push(x + r() * CELDA, z + r() * CELDA, 0.75 + r() * 0.6, alt > 30 || n > 0.45 ? 0 : 1);
  }
  // Si hay demasiados árboles se quitan al azar, siempre igual para la misma semilla.
  const deja = Math.min(1, MAPA.arbolesMax / (lista.length / 4)), arboles: number[] = [];
  for (let i = 0; i < lista.length; i += 4) if (r() < deja) arboles.push(...lista.slice(i, i + 4));
  return { densidad, arboles: Float32Array.from(arboles) };
}
