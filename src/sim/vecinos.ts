import type { Mundo, Tropa } from './mundo';

/** Índice espacial: rejilla de 8 m que se rehace al empezar cada paso. Buscar vecinos siempre por aquí. */
const LADO = 8, N = 64;
export interface Vecinos { cabeza: Int32Array; siguiente: Int32Array; lista: Tropa[] }
export function vecinosVacios(): Vecinos { return { cabeza: new Int32Array(N * N).fill(-1), siguiente: new Int32Array(1024), lista: [] }; }

const celda = (x: number, z: number): number => Math.min(N - 1, Math.max(0, Math.floor(z / LADO))) * N + Math.min(N - 1, Math.max(0, Math.floor(x / LADO)));

export function rehacerVecinos(m: Mundo): void {
  const v = m.nav.vecinos;
  v.cabeza.fill(-1); v.lista.length = 0;
  for (const t of m.tropas.values()) {
    if (t.dentro) continue;
    const i = v.lista.length;
    if (i >= v.siguiente.length) { const s = new Int32Array(v.siguiente.length * 2); s.set(v.siguiente); v.siguiente = s; }
    v.lista.push(t);
    const c = celda(t.x, t.z);
    v.siguiente[i] = v.cabeza[c]!; v.cabeza[c] = i;
  }
}

/** Llama a `f` con cada tropa a menos de r metros. Si `f` devuelve true, para. */
export function cerca(m: Mundo, x: number, z: number, r: number, f: (t: Tropa, d: number) => boolean | void): void {
  const v = m.nav.vecinos;
  const i0 = Math.max(0, Math.floor((x - r) / LADO)), i1 = Math.min(N - 1, Math.floor((x + r) / LADO));
  const j0 = Math.max(0, Math.floor((z - r) / LADO)), j1 = Math.min(N - 1, Math.floor((z + r) / LADO));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    for (let k = v.cabeza[j * N + i]!; k >= 0; k = v.siguiente[k]!) {
      const t = v.lista[k]!, d = Math.hypot(t.x - x, t.z - z);
      if (d <= r && f(t, d)) return;
    }
  }
}

/** Sistema: rehace el índice. Va el primero. */
export function vecinos(m: Mundo): void { rehacerVecinos(m); }
