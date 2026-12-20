import type { Bando, Mundo } from '../mundo';
import { pasable } from './cambios';
import { Monticulo } from './monticulo';
import { NN, Paso } from './rejilla';

const COSTE = [0, 1, 2.5, 1.5]; // por tipo de Paso
const VEC = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
const MAX_CAMPOS = 120;

/** Celda pisable más cercana a otra (si la pedida es agua, muro o edificio). */
export function celdaPisable(m: Mundo, b: Bando, c: number): number {
  if (pasable(m, b, c)) return c;
  const ci = c % NN, cj = (c / NN) | 0;
  for (let r = 1; r < 40; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const i = ci + di, j = cj + dj;
    if (i >= 0 && j >= 0 && i < NN && j < NN && pasable(m, b, j * NN + i)) return j * NN + i;
  }
  return c;
}

/** Campo de rutas: coste para llegar a la meta desde cada celda. Se guardan los 120 últimos. */
export function campo(m: Mundo, b: Bando, meta: number): Float32Array {
  const clave = `${b}:${meta}`, guardado = m.nav.campos.get(clave);
  if (guardado) { m.nav.campos.delete(clave); m.nav.campos.set(clave, guardado); return guardado; }
  const d = new Float32Array(NN * NN).fill(Infinity), cola = new Monticulo(), paso = m.terreno.paso;
  d[meta] = 0; cola.meter(meta, 0);
  while (!cola.vacio) {
    const c = cola.sacar(), i = c % NN, j = (c / NN) | 0, dc = d[c]!;
    for (const [di, dj] of VEC) {
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= NN || nj >= NN) continue;
      const n = nj * NN + ni;
      if (!pasable(m, b, n)) continue;
      if (di && dj && (!pasable(m, b, j * NN + ni) || !pasable(m, b, nj * NN + i))) continue; // sin cortar esquinas
      const k = dc + (di && dj ? 1.4142 : 1) * COSTE[paso[n] as Paso]!;
      if (k < d[n]!) { d[n] = k; cola.meter(n, k); }
    }
  }
  m.nav.campos.set(clave, d);
  if (m.nav.campos.size > MAX_CAMPOS) m.nav.campos.delete(m.nav.campos.keys().next().value!);
  return d;
}

/** Siguiente celda hacia la meta desde c, o -1 si no hay camino. */
export function siguiente(m: Mundo, b: Bando, d: Float32Array, c: number): number {
  const i = c % NN, j = (c / NN) | 0;
  let mejor = -1, v = d[c]!;
  for (const [di, dj] of VEC) {
    const ni = i + di, nj = j + dj;
    if (ni < 0 || nj < 0 || ni >= NN || nj >= NN) continue;
    const n = nj * NN + ni;
    if (d[n]! >= v) continue;
    if (di && dj && (!pasable(m, b, j * NN + ni) || !pasable(m, b, nj * NN + i))) continue;
    v = d[n]!; mejor = n;
  }
  return mejor;
}
