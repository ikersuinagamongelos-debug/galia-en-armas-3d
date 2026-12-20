import { FORMACIONES, HEROE } from '../../data/combate';
import type { Evento } from '../eventos';
import type { Mundo, Tropa } from '../mundo';
import { TROPAS } from '../../data/tropas';

/** Puestos de cada tropa respecto al héroe, mirando hacia (dx, dz). Línea: filas anchas; bloque: cuadro; alas: dos grupos a los lados. */
export function huecosFormacion(f: 'linea' | 'bloque' | 'alas', n: number, dx: number, dz: number): [number, number][] {
  const l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, px = -fz, pz = fx, r: [number, number][] = [];
  const ancho = f === 'linea' ? 12 : f === 'bloque' ? Math.ceil(Math.sqrt(n)) : 5;
  for (let k = 0; k < n; k++) {
    let lado = (k % ancho) - (ancho - 1) / 2, fondo = Math.floor(k / ancho) + 1;
    if (f === 'alas') { const ala = k % 2 ? 1 : -1, j = Math.floor(k / 2); lado = ala * (3 + (j % ancho)); fondo = Math.floor(j / ancho); }
    r.push([px * lado * 1.7 - fx * fondo * 1.8, pz * lado * 1.7 - fz * fondo * 1.8]);
  }
  return r;
}

/** A8: la formación solo da ventaja si el ejército está quieto. */
export function bonoFormacion(m: Mundo, t: Tropa): { ataque: number; armadura: number; alcance: number } {
  const h = t.tipo === 'heroe' ? t : t.heroe ? m.tropas.get(t.heroe) : undefined;
  if (!h?.formacion || t.ruta.length || h.ruta.length) return { ataque: 0, armadura: 0, alcance: 1 };
  return FORMACIONES[h.formacion];
}

/** Sistema: velocidad de cada ejército, la del más lento (el ejército marcha al paso). */
export function ejercitos(m: Mundo, _ev: Evento[]): void {
  const e = m.nav.ejercitos;
  e.clear();
  for (const t of m.tropas.values()) {
    const k = t.tipo === 'heroe' ? t.id : t.heroe;
    if (!k) continue;
    const v = TROPAS[t.tipo].velocidad;
    e.set(k, Math.min(e.get(k) ?? Infinity, v));
  }
}

/** Une tropas al ejército de un héroe, hasta 50. Devuelve cuántas entraron. */
export function unir(m: Mundo, h: Tropa, tropas: Tropa[]): number {
  let n = [...m.tropas.values()].filter((t) => t.heroe === h.id && t.tipo !== 'mula').length, k = 0;
  for (const t of tropas) {
    if (t === h || t.tipo === 'heroe' || t.bando !== h.bando || (t.tipo !== 'mula' && n >= HEROE.maxTropas)) continue; // las mulas no cuentan
    if (t.tipo !== 'mula') n++;
    t.heroe = h.id; k++;
  }
  return k;
}
