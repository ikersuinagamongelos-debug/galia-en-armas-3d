import { ECONOMIA } from '../../data/economia';
import type { Evento } from '../eventos';
import type { Lugar, Mundo } from '../mundo';

/** Máximo de habitantes: una base más 10 por cada casa en pie. */
export function poblacionMaxima(l: Lugar): number {
  if (l.tipo !== 'ciudad' && l.tipo !== 'aldea') return 0;
  const casas = l.edificios.filter((e) => e.tipo === 'casa' && e.vida > 0).length;
  return (l.tipo === 'ciudad' ? ECONOMIA.baseCiudad : ECONOMIA.baseAldea) + casas * ECONOMIA.porCasa;
}

/** A4: la población crece sola si hay comida; los campesinos llamados se suman al llegar a una ciudad propia. */
export function poblacion(m: Mundo, _ev: Evento[]): void {
  if (m.paso % 20 === 0) {
    for (const t of m.tropas.values()) {
      if (t.tipo !== 'campesino' || t.ruta.length || !t.casa) continue;
      const l = m.lugares.find((x) => x.id === t.casa);
      if (!l || l.bando !== t.bando || Math.hypot(l.x - t.x, l.z - t.z) > l.radio) continue;
      l.poblacion = Math.min(l.poblacionMax, l.poblacion + 1);
      m.tropas.delete(t.id);
    }
  }
  if (m.paso % ECONOMIA.crecerCada !== 0) return;
  for (const l of m.lugares) {
    l.poblacionMax = poblacionMaxima(l);
    if (l.poblacion > l.poblacionMax) l.poblacion = l.poblacionMax;
    if (l.bando === 2 || l.poblacion >= l.poblacionMax || l.comida < ECONOMIA.comidaPorCrecer) continue;
    l.poblacion++; l.comida -= ECONOMIA.comidaPorCrecer;
  }
}
