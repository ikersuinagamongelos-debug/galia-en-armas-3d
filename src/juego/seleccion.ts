import * as THREE from 'three';
import { EDIFICIOS } from '../data/edificios';
import { MURALLA, NIVELES_MURALLA } from '../data/muralla';
import { alturaPie } from '../render/ciudad/adarve';
import type { Mundo, Tropa } from '../sim/mundo';
import { murallaCerca, puntoAdarve } from '../sim/nav/capas';
import { alturaEn } from '../sim/nav/rejilla';

export type Toque =
  | { tipo: 'tropa'; id: number }
  | { tipo: 'pieza'; id: number; lugar: number }
  | { tipo: 'edificio'; id: number; lugar: number }
  | { tipo: 'suelo'; x: number; z: number };

const RADIO_DEDO = 26; // px: un dedo no es un puntero fino
const v = new THREE.Vector3(), rayo = new THREE.Raycaster();

/** Posición en pantalla (px) de un punto del mundo, o null si queda detrás de la cámara. */
export function aPantalla(c: THREE.Camera, x: number, y: number, z: number): [number, number] | null {
  v.set(x, y, z).project(c);
  if (v.z > 1) return null;
  return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
}

/** La tropa más cercana al dedo que cumpla el filtro. */
export function tropaEnPantalla(m: Mundo, c: THREE.Camera, sx: number, sy: number, vale: (t: Tropa) => boolean): Tropa | null {
  let mejor: Tropa | null = null, dm = RADIO_DEDO;
  for (const t of m.tropas.values()) {
    if (t.dentro || !vale(t)) continue;
    const p = aPantalla(c, t.x, alturaPie(m, t.x, t.z, t.capa) + 1, t.z);
    if (!p) continue;
    const d = Math.hypot(p[0] - sx, p[1] - sy);
    if (d < dm) { dm = d; mejor = t; }
  }
  return mejor;
}

/** Tropas que caen dentro de un recuadro de pantalla. */
export function tropasEnRecuadro(m: Mundo, c: THREE.Camera, r: [number, number, number, number], vale: (t: Tropa) => boolean): number[] {
  const [x0, x1] = [Math.min(r[0], r[2]), Math.max(r[0], r[2])], [y0, y1] = [Math.min(r[1], r[3]), Math.max(r[1], r[3])], ids: number[] = [];
  for (const t of m.tropas.values()) {
    if (t.dentro || !vale(t)) continue;
    const p = aPantalla(c, t.x, alturaPie(m, t.x, t.z, t.capa) + 1, t.z);
    if (p && p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) ids.push(t.id);
  }
  return ids;
}

/** Lo primero que toca el rayo del dedo: muralla, edificio o suelo. Se avanza por el rayo a pasos de medio metro. */
export function tocarMundo(m: Mundo, c: THREE.Camera, sx: number, sy: number): Toque | null {
  rayo.setFromCamera(new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1), c);
  const o = rayo.ray.origin, d = rayo.ray.direction;
  for (let s = 0; s < 700; s += 0.5) {
    const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s;
    if (x < 0 || z < 0 || x > 512 || z > 512) { if (s > 50) break; continue; }
    const suelo = alturaEn(m.terreno, x, z);
    const l = murallaCerca(m, x, z, 2.2);
    if (l) {
      const a = puntoAdarve(l, x, z), p = l.muralla[a.i];
      if (p && p.vida > 0 && a.d < NIVELES_MURALLA[p.nivel].grosor / 2 + 0.3 && y < suelo + NIVELES_MURALLA[p.nivel].altura + (p.clase === 'torre' ? MURALLA.sobreTorre : 0) + 0.8) return { tipo: 'pieza', id: p.id, lugar: l.id };
    }
    for (const lg of m.lugares) {
      if (Math.abs(lg.x - x) > lg.radio * 1.5 || Math.abs(lg.z - z) > lg.radio * 1.5) continue;
      for (const e of lg.edificios) {
        const dx = x - e.x, dz = z - e.z, cs = Math.cos(e.giro), sn = Math.sin(e.giro), u = dx * cs - dz * sn, w = dx * sn + dz * cs, ed = EDIFICIOS[e.tipo];
        if (Math.abs(u) < ed.ancho / 2 && Math.abs(w) < ed.fondo / 2 && y < suelo + (e.tipo === 'arena' ? 4 : 7)) return { tipo: 'edificio', id: e.id, lugar: lg.id };
      }
    }
    if (y < suelo) return { tipo: 'suelo', x, z };
  }
  return null;
}
