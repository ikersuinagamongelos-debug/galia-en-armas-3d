import { VISION } from '../../data/mapa';
import type { Evento } from '../eventos';
import type { Bando, Mundo, Tropa } from '../mundo';
import { celdaDe } from '../nav/rejilla';
import { alturaEn, CELDA, NN, type Terreno } from '../nav/rejilla';

const CADA = Math.round(20 / VISION.pasoPorSegundo);

/** Marca como visible lo que ve un ojo, con rayos que se cortan en las lomas. La altura da más alcance. */
export function mirar(v: Uint8Array, t: Terreno, x: number, z: number, radio: number, extra = 0): void {
  for (const c of celdasVistas(t, x, z, radio, extra)) v[c] = 2;
}

/** Lo que se ve desde un punto no cambia nunca (el terreno es fijo): se guarda por terreno y por casilla de 4 m. Es memoria, no estado. */
const MEMORIA = new WeakMap<Terreno, Map<string, Int32Array>>();
const LADO = 4, MAXIMO = 6000;
function celdasVistas(t: Terreno, x: number, z: number, radio: number, extra: number): Int32Array {
  let mapa = MEMORIA.get(t);
  if (!mapa) MEMORIA.set(t, (mapa = new Map()));
  const qx = Math.floor(x / LADO), qz = Math.floor(z / LADO), clave = `${qx},${qz},${radio},${extra}`;
  let celdas = mapa.get(clave);
  if (!celdas) {
    if (mapa.size >= MAXIMO) mapa.clear();
    celdas = calcular(t, (qx + 0.5) * LADO, (qz + 0.5) * LADO, radio, extra);
    mapa.set(clave, celdas);
  }
  return celdas;
}

function calcular(t: Terreno, x: number, z: number, radio: number, extra: number): Int32Array {
  const vistas = new Set<number>();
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
      if ((h + 1.6 - ojo) / d >= maxima || d < 5) vistas.add(c);
      maxima = Math.max(maxima, (h - ojo) / d);
    }
  }
  return Int32Array.from(vistas);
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
  if (t.bando < 2 && !m.lugares.some((l) => l.bando === t.bando && l.tipo === 'ciudad')) return true; // sin ciudades no hay dónde esconderse
  if (b !== 2 && m.vision[b]![celdaDe(t.x, t.z)] !== 2) return false;
  if (t.invisible > 0 && cercaDe > 3) return false;
  return !(m.terreno.bosque[celdaDe(t.x, t.z)]! > 150 && cercaDe > VISION.bosque);
}
