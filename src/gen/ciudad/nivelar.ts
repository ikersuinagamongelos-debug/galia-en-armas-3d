import { EDIFICIOS } from '../../data/edificios';
import { NA } from '../../sim/nav/rejilla';
import type { EdificioGen } from './parcelas';

/** Allana con suavidad el suelo de cada parcela: los cimientos no flotan ni se hunden. */
export function nivelar(h: Float32Array, edificios: EdificioGen[]): void {
  for (const e of edificios) {
    const t = EDIFICIOS[e.tipo], r = Math.hypot(t.ancho, t.fondo) / 2 + 1, borde = 5;
    let s = 0, n = 0;
    for (let j = Math.floor(e.z - r); j <= e.z + r; j++) for (let i = Math.floor(e.x - r); i <= e.x + r; i++) {
      if (Math.hypot(i - e.x, j - e.z) <= r) { s += h[j * NA + i]!; n++; }
    }
    const media = s / Math.max(1, n);
    for (let j = Math.floor(e.z - r - borde); j <= e.z + r + borde; j++) for (let i = Math.floor(e.x - r - borde); i <= e.x + r + borde; i++) {
      if (i < 0 || j < 0 || i >= NA || j >= NA) continue;
      const d = Math.hypot(i - e.x, j - e.z), k = d <= r ? 1 : Math.max(0, 1 - (d - r) / borde);
      h[j * NA + i] = h[j * NA + i]! * (1 - k * k * (3 - 2 * k)) + media * (k * k * (3 - 2 * k));
    }
  }
}
