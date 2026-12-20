import { VISION } from '../../data/mapa';
import type { Evento } from '../eventos';
import type { Bando, Mundo, Tropa } from '../mundo';
import { celdaDe } from '../nav/rejilla';
import { alturaEn, CELDA, NN, type Terreno } from '../nav/rejilla';

const CADA = Math.round(20 / VISION.pasoPorSegundo);

/** Marca como visible lo que ve un ojo, con rayos que se cortan en las lomas. La altura da más alcance. */
export function mirar(v: Uint8Array, t: Terreno, x: number, z: number, radio: number, extra = 0): void {
  const ojo = alturaEn(t, x, z) + VISION.ojo + extra;
  const media = alturaEn(t, x + radio, z) + alturaEn(t, x - radio, z) + alturaEn(t, x, z + radio) + alturaEn(t, x, z - radio);
  const r = radio * (1 + Math.min(VISION.plusAltura, Math.max(0, (ojo - media / 4) / 40)));
  const rayos = Math.max(VISION.rayos, Math.ceil(((2 * Math.PI * r) / CELDA) * 1.4));
  for (let k = 0; k < rayos; k++) {
    const a = (k / rayos) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a);
    let maxima = -Infinity;
    for (let d = 1; d <= r; d += CELDA * 0.7) {
      const px = x + dx * d, pz = z + dz * d;
      if (px < 0 || pz < 0 || px >= NN * CELDA || pz >= NN * CELDA) break;
      const h = alturaEn(t, px, pz), c = Math.floor(pz / CELDA) * NN + Math.floor(px / CELDA);
      if ((h + 1.6 - ojo) / d >= maxima || d < 5) v[c] = 2;
      maxima = Math.max(maxima, (h - ojo) / d);
    }
  }
}

/** Sistema: 4 veces por segundo recalcula lo que ve cada bando. Lo visible pasa a explorado al dejar de verse. */
export function vision(m: Mundo, _ev: Evento[]): void {
  if (m.paso % CADA !== 0) return;
  for (let b = 0; b < 2; b++) {
    const v = m.vision[b]!;
    for (let c = 0; c < v.length; c++) if (v[c] === 2) v[c] = 1;
    for (const tr of m.tropas.values()) if (tr.bando === b) mirar(v, m.terreno, tr.x, tr.z, VISION.tropa, tr.capa ? 6 : 0);
    for (const l of m.lugares) if (l.bando === b) mirar(v, m.terreno, l.x, l.z, VISION.lugar + l.radio, 4);
  }
}

/** ¿Ve el bando `b` a la tropa `t`? Hace falta tenerla en lo visible; el bosque denso y la invisibilidad la ocultan si no hay nadie pegado. */
export function seVe(m: Mundo, b: Bando, t: Tropa, cercaDe = Infinity): boolean {
  if (t.bando === b) return true;
  if (t.dentro) return false;
  if (b !== 2 && m.vision[b]![celdaDe(t.x, t.z)] !== 2) return false;
  if (t.invisible > 0 && cercaDe > 3) return false;
  return !(m.terreno.bosque[celdaDe(t.x, t.z)]! > 150 && cercaDe > VISION.bosque);
}
