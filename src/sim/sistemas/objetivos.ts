import { COMBATE } from '../../data/combate';
import { MURALLA } from '../../data/muralla';
import { TROPAS } from '../../data/tropas';
import type { Evento } from '../eventos';
import type { Mundo, Tropa } from '../mundo';
import { cerca } from '../vecinos';
import { seVe } from './vision';

const PACIFICOS = new Set(['mula', 'campesino', 'sanador', 'ariete']); // el ariete solo va contra la muralla
export const enemigos = (a: Tropa, b: Tropa): boolean => a.bando !== b.bando;
export const alcanceDe = (t: Tropa, extra = 1): number => TROPAS[t.tipo].alcance * (t.capa && TROPAS[t.tipo].alcance > 5 ? MURALLA.arribaAlcance : 1) * extra + 0.8;

/** Sistema: cada medio segundo, quien no tiene objetivo busca al enemigo visible más cercano. Marchar (mover) no se para; aguantar y la muralla solo miran a lo que está a tiro. */
export function objetivos(m: Mundo, _ev: Evento[]): void {
  for (const t of m.tropas.values()) {
    if (t.objetivo || t.dentro || PACIFICOS.has(t.tipo) || (m.paso + t.id) % COMBATE.buscarCada) continue;
    if (t.postura === 'mover' || t.postura === 'entrar' || t.postura === 'escalar' || t.postura === 'capturar' && t.ruta.length) continue;
    const cuerpo = TROPAS[t.tipo].alcance < 5;
    const quieto = t.postura === 'aguantar' || t.postura === 'guarnicion' || (t.capa === 1 && !cuerpo); // a pie en el adarve (tras escalar) sí persigue
    const radio = quieto ? alcanceDe(t) : t.bando === 2 ? 18 : TROPAS[t.tipo].vision;
    let mejor: Tropa | null = null, dm = Infinity;
    cerca(m, t.x, t.z, radio, (o, d) => {
      if (!enemigos(t, o) || o.tipo === 'mula' || d >= dm || !seVe(m, t.bando, o, d)) return;
      if (cuerpo && o.capa !== t.capa) return; // a pie no se llega al adarve
      mejor = o; dm = d;
    });
    if (mejor) t.objetivo = (mejor as Tropa).id;
  }
}
