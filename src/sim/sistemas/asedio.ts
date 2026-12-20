import { ASEDIO } from '../../data/asedio';
import { NIVELES_MURALLA } from '../../data/muralla';
import { TROPAS } from '../../data/tropas';
import type { Evento } from '../eventos';
import type { Mundo, PiezaMuralla, Tropa } from '../mundo';
import { navCambio } from '../nav/cambios';

/** Punto de la pieza más cercano a (x, z) y la distancia a su eje. */
export function puntoPieza(p: PiezaMuralla, x: number, z: number): [number, number, number] {
  if (p.clase === 'torre') return [p.ax, p.az, Math.hypot(x - p.ax, z - p.az)];
  const lx = p.bx - p.ax, lz = p.bz - p.az, t = Math.max(0, Math.min(1, ((x - p.ax) * lx + (z - p.az) * lz) / (lx * lx + lz * lz || 1)));
  const px = p.ax + lx * t, pz = p.az + lz * t;
  return [px, pz, Math.hypot(x - px, z - pz)];
}

/** Sitio en el suelo, pegado a la pieza por el lado de la tropa, desde donde se la golpea. */
export function sitioContraPieza(p: PiezaMuralla, t: Tropa): [number, number] {
  const [px, pz, d] = puntoPieza(p, t.x, t.z), sep = NIVELES_MURALLA[p.nivel].grosor / 2 + 1.4;
  return d < 0.01 ? [px, pz] : [px + ((t.x - px) / d) * sep, pz + ((t.z - pz) / d) * sep];
}

export const puedeRomper = (t: Tropa): boolean => (ASEDIO.contraPieza[t.tipo] ?? 0) > 0;

/** Sistema: quien tiene por objetivo un tramo, torre o puerta enemiga se acerca y la golpea. A 0 de vida queda una brecha por la que pasa todo el mundo. */
export function asedio(m: Mundo, ev: Evento[]): void {
  for (const a of m.tropas.values()) {
    if (!a.objetivo || a.dentro || a.capa === 1) continue;
    const x = m.nav.piezas.get(a.objetivo);
    if (!x) continue;
    const p = x.p;
    if (p.vida <= 0 || x.l.bando === a.bando || !puedeRomper(a)) { a.objetivo = 0; a.postura = 'quieto'; continue; }
    const [, , d] = puntoPieza(p, a.x, a.z), alcance = NIVELES_MURALLA[p.nivel].grosor / 2 + TROPAS[a.tipo].alcance + 1.6;
    if (d > alcance) {
      if (!a.ruta.length || (m.paso + a.id) % 40 === 0) { const [sx, sz] = sitioContraPieza(p, a); a.ruta = [sx, sz, 0]; }
      continue;
    }
    a.ruta = [];
    const [px, pz] = puntoPieza(p, a.x, a.z);
    a.rumbo = Math.atan2(px - a.x, pz - a.z);
    if (a.recarga > 0) continue;
    a.recarga = Math.round(TROPAS[a.tipo].recarga * 20);
    p.vida -= (TROPAS[a.tipo].ataque * ASEDIO.contraPieza[a.tipo]!) / ASEDIO.dureza[p.nivel]!;
    ev.push({ tipo: 'danada', pieza: p.id });
    if (p.vida > 0) continue;
    p.vida = 0;
    ev.push({ tipo: 'brecha', pieza: p.id });
    navCambio(m);
    for (const t of m.tropas.values()) if (t.objetivo === p.id) { t.objetivo = 0; t.postura = 'quieto'; }
  }
}
