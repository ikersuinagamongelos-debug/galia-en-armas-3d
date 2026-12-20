import type { Lugar, Mundo, PiezaMuralla } from '../mundo';

/** Punto del adarve más cercano a (x, z) en la muralla de un lugar: pieza, parámetro y distancia. */
export function puntoAdarve(l: Lugar, x: number, z: number): { i: number; t: number; d: number; x: number; z: number } {
  let mejor = { i: -1, t: 0, d: Infinity, x, z };
  l.muralla.forEach((p, i) => {
    if (p.vida <= 0) return;
    const lx = p.bx - p.ax, lz = p.bz - p.az, l2 = lx * lx + lz * lz;
    const t = l2 ? Math.min(1, Math.max(0, ((x - p.ax) * lx + (z - p.az) * lz) / l2)) : 0;
    const px = p.ax + lx * t, pz = p.az + lz * t, d = Math.hypot(x - px, z - pz);
    if (d < mejor.d) mejor = { i, t, d, x: px, z: pz };
  });
  return mejor;
}

const unidas = (a: PiezaMuralla, b: PiezaMuralla): boolean => a.vida > 0 && b.vida > 0 && Math.hypot(a.bx - b.ax, a.bz - b.az) < 0.6;

/**
 * Camino por el adarve entre dos puntos de la misma muralla, por el lado más corto que no esté cortado.
 * Devuelve los puntos de paso (x, z) o null si una brecha o un hueco natural lo impide.
 */
export function rutaAdarve(l: Lugar, ax: number, az: number, bx: number, bz: number): number[] | null {
  const a = puntoAdarve(l, ax, az), b = puntoAdarve(l, bx, bz), M = l.muralla, n = M.length;
  if (a.i < 0 || b.i < 0) return null;
  if (a.i === b.i) return [b.x, b.z];
  const anillo = n > 2 && unidas(M[n - 1]!, M[0]!);
  const probar = (paso: 1 | -1): number[] | null => {
    const r: number[] = [];
    for (let i = a.i, k = 0; i !== b.i && k < n; k++) {
      const j = i + paso;
      if (!anillo && (j < 0 || j >= n)) return null;
      const jj = (j + n) % n;
      if (paso > 0 ? !unidas(M[i]!, M[jj]!) : !unidas(M[jj]!, M[i]!)) return null;
      const p = M[i]!;
      r.push(paso > 0 ? p.bx : p.ax, paso > 0 ? p.bz : p.az);
      i = jj;
    }
    r.push(b.x, b.z);
    return r;
  };
  const largo = (r: number[] | null): number => {
    if (!r) return Infinity;
    let s = Math.hypot(r[0]! - a.x, r[1]! - a.z);
    for (let k = 2; k < r.length; k += 2) s += Math.hypot(r[k]! - r[k - 2]!, r[k + 1]! - r[k - 1]!);
    return s;
  };
  const ida = probar(1), vuelta = probar(-1);
  return largo(ida) <= largo(vuelta) ? ida : vuelta;
}

/** Lugar cuya muralla pasa más cerca de (x, z), si está a menos de `max` metros. */
export function murallaCerca(m: Mundo, x: number, z: number, max = 6): Lugar | null {
  let mejor: Lugar | null = null, d = max;
  for (const l of m.lugares) {
    if (!l.muralla.length || Math.hypot(l.x - x, l.z - z) > l.radio * 1.6) continue;
    const p = puntoAdarve(l, x, z);
    if (p.d < d) { d = p.d; mejor = l; }
  }
  return mejor;
}

/**
 * Plan completo de una tropa como puntos (x, z, capa). Si cambia de capa usa la escalera que menos rodeo da.
 * Suelo → adarve: ir al pie de la escalera, subir, andar por el adarve. Adarve → suelo: al revés.
 */
export function planear(m: Mundo, desde: { x: number; z: number; capa: 0 | 1; bando?: number }, x: number, z: number, capa: 0 | 1): number[] {
  if (desde.capa === 0 && capa === 0) return [x, z, 0];
  const l = murallaCerca(m, capa ? x : desde.x, capa ? z : desde.z, capa ? 8 : 4);
  const pasos = l ? [...l.escaleras, ...l.escalas.filter((e) => e.bando === desde.bando && e.falta <= 0).map((e): [number, number, number, number] => [e.x, e.z, e.tx, e.tz])] : [];
  if (!l || !pasos.length) return capa ? [] : [x, z, 0];
  if (desde.capa === 1 && capa === 1) { const r = rutaAdarve(l, desde.x, desde.z, x, z); return r ? conCapa(r, 1) : []; }
  let mejor: number[] = [], coste = Infinity;
  for (const [ex, ez, tx, tz] of pasos) {
    const arriba = desde.capa === 1 ? rutaAdarve(l, desde.x, desde.z, tx, tz) : rutaAdarve(l, tx, tz, x, z);
    if (!arriba) continue;
    const c = desde.capa === 1 ? Math.hypot(ex - x, ez - z) + arriba.length : Math.hypot(ex - desde.x, ez - desde.z) + arriba.length;
    if (c >= coste) continue;
    coste = c;
    mejor = desde.capa === 1 ? [...conCapa(arriba, 1), ex, ez, 0, x, z, 0] : [ex, ez, 0, tx, tz, 1, ...conCapa(arriba, 1)];
  }
  return mejor;
}
const conCapa = (r: number[], capa: 0 | 1): number[] => { const s: number[] = []; for (let k = 0; k < r.length; k += 2) s.push(r[k]!, r[k + 1]!, capa); return s; };
