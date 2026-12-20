import { bloques, type Bloque } from '../../gen/ciudad/muralla';
import type { Mundo } from '../../sim/mundo';
import { puntoAdarve, murallaCerca } from '../../sim/nav/capas';
import { alturaEn } from '../../sim/nav/rejilla';

const cache = new Map<string, Bloque[]>();

/** Altura a la que pisa una tropa: el suelo, o el adarve del bloque de muralla sobre el que está. */
export function alturaPie(m: Mundo, x: number, z: number, capa: 0 | 1): number {
  const suelo = alturaEn(m.terreno, x, z);
  if (!capa) return suelo;
  const l = murallaCerca(m, x, z, 4);
  if (!l) return suelo;
  const p = l.muralla[puntoAdarve(l, x, z).i];
  if (!p) return suelo;
  const clave = `${p.id}:${p.nivel}`;
  let bs = cache.get(clave);
  if (!bs) { bs = bloques(m.terreno.alturas, p, p.nivel); cache.set(clave, bs); }
  let mejor = bs[0]!, d = Infinity;
  for (const b of bs) { const e = Math.hypot(b.x - x, b.z - z); if (e < d) { d = e; mejor = b; } }
  return mejor.tope;
}
