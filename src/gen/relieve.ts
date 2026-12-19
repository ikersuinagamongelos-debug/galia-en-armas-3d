import { azar } from '../sim/azar';

/** Relieve provisional del bloque 0. El bloque 1 lo sustituye por la sección 4.2 de PLAN.md. */
export function relieve(semilla: number, n = 129): Float32Array {
  const r = azar(semilla), h = new Float32Array(n * n);
  const ondas = Array.from({ length: 14 }, (_, i) => {
    const f = 0.012 * 1.45 ** (i / 2), a = r() * Math.PI * 2;
    return { x: Math.cos(a) * f, y: Math.sin(a) * f, p: r() * 6.28, v: 14 / 1.4 ** (i / 2) };
  });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let z = 0;
    for (const o of ondas) z += Math.sin(i * 4 * o.x + j * 4 * o.y + o.p) * o.v;
    h[j * n + i] = z * 0.5;
  }
  return h;
}
