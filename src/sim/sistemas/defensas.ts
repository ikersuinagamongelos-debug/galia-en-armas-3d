import { ASEDIO } from '../../data/asedio';
import { MURALLA } from '../../data/muralla';
import type { Evento } from '../eventos';
import type { Bando, Mundo, Tropa } from '../mundo';
import { cerca } from '../vecinos';
import { herir } from './combate';
import { seVe } from './vision';

/** Enemigo más cercano y visible para 'bando' dentro del radio. */
function blanco(m: Mundo, bando: Bando, x: number, z: number, r: number): Tropa | null {
  let mejor: Tropa | null = null, dm = Infinity;
  cerca(m, x, z, r, (o, d) => { if (o.bando !== bando && d < dm && !o.dentro && seVe(m, bando, o, d)) { mejor = o; dm = d; } });
  return mejor;
}

function disparar(m: Mundo, x: number, alto: number, z: number, d: Tropa, dano: number, ev: Evento[]): void {
  ev.push({ tipo: 'flecha', desde: [x, alto, z], hasta: [d.x, d.capa, d.z] });
  herir(m, null, d, d.capa === 1 ? dano * MURALLA.arribaFlechasRecibidas : dano, ev);
}

/** Sistema: las torres en pie disparan solas; los puestos disparan una flecha por cada tropa suya que tengan cerca (A11). */
export function defensas(m: Mundo, ev: Evento[]): void {
  const cadaTorre = Math.round(ASEDIO.torre.recarga * 20), cadaPuesto = Math.round(ASEDIO.puesto.recarga * 20);
  for (const l of m.lugares) {
    if (l.tipo === 'puesto' && (m.paso + l.id) % cadaPuesto === 0) {
      let suyos = 0;
      cerca(m, l.x, l.z, l.radio, (t) => { if (t.bando === l.bando && t.tipo !== 'mula') suyos++; });
      for (let k = 0; k < Math.min(ASEDIO.puesto.max, suyos); k++) {
        const d = blanco(m, l.bando, l.x, l.z, ASEDIO.puesto.alcance);
        if (d) disparar(m, l.x, 1, l.z, d, ASEDIO.puesto.dano, ev);
      }
    }
    for (const p of l.muralla) {
      if (p.clase !== 'torre' || p.vida <= 0 || (m.paso + p.id) % cadaTorre) continue;
      const d = blanco(m, l.bando, p.ax, p.az, ASEDIO.torre.alcance);
      if (d) disparar(m, p.ax, 1, p.az, d, ASEDIO.torre.dano, ev);
    }
  }
}
