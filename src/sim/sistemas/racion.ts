import { RACION } from '../../data/economia';
import { TROPAS } from '../../data/tropas';
import type { Evento } from '../eventos';
import type { Mundo, Tropa } from '../mundo';
import { cerca } from '../vecinos';

function repostar(m: Mundo, t: Tropa): void {
  const max = TROPAS[t.tipo].comida, falta = max - t.racion;
  if (falta < 1) return;
  for (const l of m.lugares) {
    if (l.bando !== t.bando || l.comida < 1 || Math.hypot(l.x - t.x, l.z - t.z) > l.radio + RACION.distanciaLugar) continue;
    const c = Math.min(falta, Math.floor(l.comida));
    l.comida -= c; t.racion += c;
    return;
  }
  cerca(m, t.x, t.z, RACION.distanciaMula, (o) => {
    if (o.tipo !== 'mula' || o.bando !== t.bando || o.carga?.recurso !== 'comida' || o.carga.cantidad < 1) return false;
    const c = Math.min(max - t.racion, o.carga.cantidad);
    o.carga.cantidad -= c; t.racion += c;
    return true;
  });
}

/** A5: cada soldado gasta su ración; sin ración pierde vida poco a poco hasta quedarse casi sin fuerza. Repone en lugares propios y en mulas. */
export function racion(m: Mundo, _ev: Evento[]): void {
  for (const t of m.tropas.values()) {
    const d = TROPAS[t.tipo];
    if (!d.comida || t.bando === 2) continue;
    const fase = m.paso + t.id;
    if (fase % RACION.cada === 0 && t.racion > 0) t.racion--;
    if (t.racion <= 0 && fase % RACION.hambreCada === 0 && t.vida > t.vidaMax * RACION.hambreMinimo) t.vida = Math.max(t.vidaMax * RACION.hambreMinimo, t.vida - RACION.hambreDano);
    if (fase % RACION.repostarCada === 0) repostar(m, t);
  }
}
