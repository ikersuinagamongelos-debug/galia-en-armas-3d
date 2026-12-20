import type { Bando, Lugar, Mundo, PiezaMuralla } from '../mundo';
import { EDIFICIOS } from '../../data/edificios';
import { NIVELES_MURALLA, MURALLA } from '../../data/muralla';
import { CELDA, NN } from './rejilla';
import { vecinosVacios, type Vecinos } from '../vecinos';

/** Datos de navegación que salen del mundo: dónde hay muro o edificio, y los campos de rutas ya calculados. No se guardan. */
export interface Nav { muro: Int32Array; piezas: Map<number, { p: PiezaMuralla; l: Lugar }>; version: number; campos: Map<string, Float32Array>; vecinos: Vecinos; ejercitos: Map<number, number> }

export function navVacia(): Nav { return { muro: new Int32Array(NN * NN), piezas: new Map(), version: 0, campos: new Map(), vecinos: vecinosVacios(), ejercitos: new Map() }; }

const marcar = (muro: Int32Array, id: number, dentro: (x: number, z: number) => boolean, x0: number, z0: number, x1: number, z1: number): void => {
  for (let j = Math.max(0, Math.floor(z0 / CELDA)); j <= Math.min(NN - 1, Math.floor(z1 / CELDA)); j++)
    for (let i = Math.max(0, Math.floor(x0 / CELDA)); i <= Math.min(NN - 1, Math.floor(x1 / CELDA)); i++)
      if (dentro(i * CELDA + 1, j * CELDA + 1)) muro[j * NN + i] = id;
};

/** Pasa murallas y edificios a la rejilla. Muro: id de la pieza. Edificio: id en negativo. */
export function rehacerNav(m: Mundo): void {
  const n = m.nav;
  n.muro.fill(0); n.piezas.clear(); n.campos.clear(); n.version++;
  for (const l of m.lugares) {
    for (const e of l.edificios) {
      const d = EDIFICIOS[e.tipo], c = Math.cos(e.giro), s = Math.sin(e.giro), r = Math.hypot(d.ancho, d.fondo) / 2;
      marcar(n.muro, -e.id, (x, z) => { const u = (x - e.x) * c + (z - e.z) * s, v = -(x - e.x) * s + (z - e.z) * c; return Math.abs(u) < d.ancho / 2 && Math.abs(v) < d.fondo / 2; }, e.x - r, e.z - r, e.x + r, e.z + r);
    }
    for (const p of l.muralla) {
      n.piezas.set(p.id, { p, l });
      const g = NIVELES_MURALLA[p.nivel].grosor / 2 + 0.6;
      if (p.clase === 'torre') { const h = MURALLA.ladoTorre / 2 + 0.6; marcar(n.muro, p.id, (x, z) => Math.abs(x - p.ax) < h && Math.abs(z - p.az) < h, p.ax - h, p.az - h, p.ax + h, p.az + h); continue; }
      const lx = p.bx - p.ax, lz = p.bz - p.az, l2 = lx * lx + lz * lz;
      marcar(n.muro, p.id, (x, z) => {
        const t = ((x - p.ax) * lx + (z - p.az) * lz) / l2;
        return t >= -0.05 && t <= 1.05 && Math.hypot(x - p.ax - lx * t, z - p.az - lz * t) < g;
      }, Math.min(p.ax, p.bx) - g, Math.min(p.az, p.bz) - g, Math.max(p.ax, p.bx) + g, Math.max(p.az, p.bz) + g);
    }
  }
}

/** Algo ha cambiado (puerta, brecha, captura): los campos de rutas guardados ya no valen. */
export function navCambio(m: Mundo): void { m.nav.version++; m.nav.campos.clear(); }

/** ¿Puede pisar esta celda una tropa de este bando? La puerta solo deja pasar a los suyos si está abierta; una brecha deja pasar a todos. */
export function pasable(m: Mundo, bando: Bando, c: number): boolean {
  if (!m.terreno.paso[c]) return false;
  const w = m.nav.muro[c]!;
  if (w === 0) return true;
  if (w < 0) return false;
  const x = m.nav.piezas.get(w);
  if (!x || x.p.vida <= 0) return true;
  return x.p.clase === 'puerta' && x.p.abierta && x.l.bando === bando;
}
