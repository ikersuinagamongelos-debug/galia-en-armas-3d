import { CIUDAD } from '../data/muralla';
import { CELDA, NA, NN } from '../sim/nav/rejilla';
import type { Canon } from './canones';
import type { Rio } from './rios';

export type Emplazamiento = 'colina' | 'meandro' | 'canon' | 'llano';
export interface Sitio { x: number; z: number; tipo: Emplazamiento; radio: number; bando: number; clase: 'ciudad' | 'aldea' | 'puesto' | 'campamento' | 'ruina'; capital: boolean; eje: number; subtipo?: string }

interface Datos { h: Float32Array; paso: Uint8Array; rios: Rio[]; canon: Canon | null }
const alt = (h: Float32Array, x: number, z: number): number => h[Math.round(Math.min(NA - 1, Math.max(0, z))) * NA + Math.round(Math.min(NA - 1, Math.max(0, x)))]!;

/** Lo que sube el centro sobre el anillo de alrededor: defensa natural. */
const prominencia = (h: Float32Array, x: number, z: number, r: number): number => {
  let s = 0;
  for (let k = 0; k < 16; k++) s += alt(h, x + Math.cos(k * 0.3927) * r, z + Math.sin(k * 0.3927) * r);
  return alt(h, x, z) - s / 16;
};
/** Parte del círculo que se puede pisar y desnivel máximo dentro: suelo para construir. */
function suelo(d: Datos, x: number, z: number, r: number): { pisable: number; desnivel: number } {
  let bien = 0, n = 0, lo = Infinity, hi = -Infinity;
  for (let dz = -r; dz <= r; dz += 4) for (let dx = -r; dx <= r; dx += 4) {
    if (dx * dx + dz * dz > r * r) continue;
    const px = x + dx, pz = z + dz;
    if (px < 4 || pz < 4 || px > 508 || pz > 508) return { pisable: 0, desnivel: 99 };
    n++;
    if (d.paso[Math.floor(pz / CELDA) * NN + Math.floor(px / CELDA)]) bien++;
    const h = alt(d.h, px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  return { pisable: bien / n, desnivel: hi - lo };
}
const distRio = (rios: Rio[], x: number, z: number): number => {
  let m = Infinity;
  for (const r of rios) for (let i = 0; i < r.puntos.length; i += 9) m = Math.min(m, Math.hypot(r.puntos[i]! - x, r.puntos[i + 1]! - z) - r.ancho / 2);
  return m;
};
/** Cuánto del contorno a distancia r toca el río: un meandro lo abraza por más de un cuarto. */
const abrazoRio = (d: Datos, x: number, z: number, r: number): number => {
  let n = 0;
  for (let k = 0; k < 24; k++) if (distRio(d.rios, x + Math.cos(k * 0.2618) * r, z + Math.sin(k * 0.2618) * r) < 6) n++;
  return n / 24;
};

/** Elige dónde va cada ciudad y aldea, y de qué tipo es según el terreno. */
export function elegirSitios(d: Datos, inicios: [number, number][], r: () => number): Sitio[] {
  const sitios: Sitio[] = [], lejos = (x: number, z: number, m: number): boolean => sitios.every((s) => Math.hypot(s.x - x, s.z - z) > m);
  const tipoDe = (x: number, z: number, radio: number): Emplazamiento => {
    if (abrazoRio(d, x, z, radio * 1.1) > 0.2 && distRio(d.rios, x, z) > radio * 0.5) return 'meandro';
    return prominencia(d.h, x, z, radio * 1.8) > 4 ? 'colina' : 'llano';
  };
  const candidatos: [number, number][] = [];
  for (let z = 56; z < 460; z += 12) for (let x = 56; x < 460; x += 12) candidatos.push([x + (r() - 0.5) * 8, z + (r() - 0.5) * 8]);
  const mejor = (filtro: (x: number, z: number) => boolean, nota: (x: number, z: number) => number, radio: number): [number, number] | null => {
    let m: [number, number] | null = null, top = -Infinity;
    for (const [x, z] of candidatos) {
      if (!filtro(x, z)) continue;
      const s = suelo(d, x, z, radio * 0.75);
      if (s.pisable < 0.92 || s.desnivel > 14) continue;
      const v = nota(x, z) - s.desnivel * 0.25;
      if (v > top) { top = v; m = [x, z]; }
    }
    return m;
  };
  // Capitales cerca de cada inicio, con ventaja si el sitio se defiende bien.
  inicios.forEach(([ix, iz], b) => {
    const radio = CIUDAD.radioCapital;
    const p = mejor((x, z) => Math.hypot(x - ix, z - iz) < 90 && lejos(x, z, 220), (x, z) => prominencia(d.h, x, z, 70) * 0.5 + abrazoRio(d, x, z, radio * 1.1) * 8, radio) ?? [ix, iz];
    sitios.push({ x: p[0], z: p[1], tipo: tipoDe(p[0], p[1], radio), radio, bando: b, clase: 'ciudad', capital: true, eje: 0 });
  });
  // Puerta del cañón: la ciudad se apoya en las paredes de una boca del paso.
  if (d.canon) {
    const c = d.canon, eje = Math.atan2(c.bz - c.az, c.bx - c.ax), radio = CIUDAD.radioCiudad;
    for (const [ex, ez, s] of [[c.ax, c.az, -1], [c.bx, c.bz, 1]] as const) {
      const x = ex + Math.cos(eje) * s * radio * 0.55, z = ez + Math.sin(eje) * s * radio * 0.55;
      if (lejos(x, z, 130) && x > 40 && z > 40 && x < 472 && z < 472) { sitios.push({ x, z, tipo: 'canon', radio, bando: 2, clase: 'ciudad', capital: false, eje: eje + (s < 0 ? 0 : Math.PI) }); break; }
    }
  }
  // Una ciudad de colina y otra de meandro, si el mapa las ofrece.
  const radio = CIUDAD.radioCiudad;
  const colina = mejor((x, z) => lejos(x, z, 150), (x, z) => prominencia(d.h, x, z, 60), radio);
  if (colina && prominencia(d.h, colina[0], colina[1], 60) > 5) sitios.push({ x: colina[0], z: colina[1], tipo: 'colina', radio, bando: 2, clase: 'ciudad', capital: false, eje: 0 });
  const meandro = mejor((x, z) => lejos(x, z, 150) && distRio(d.rios, x, z) > radio * 0.5, (x, z) => abrazoRio(d, x, z, radio * 1.1) * 10, radio);
  if (meandro && abrazoRio(d, meandro[0], meandro[1], radio * 1.1) > 0.2) sitios.push({ x: meandro[0], z: meandro[1], tipo: 'meandro', radio, bando: 2, clase: 'ciudad', capital: false, eje: 0 });
  // Aldeas sin muralla en suelo llano y repartidas.
  for (let k = 0; k < 4; k++) {
    const p = mejor((x, z) => lejos(x, z, 95), () => r(), CIUDAD.radioAldea);
    if (p) sitios.push({ x: p[0], z: p[1], tipo: 'llano', radio: CIUDAD.radioAldea, bando: 2, clase: 'aldea', capital: false, eje: 0 });
  }
  // Puestos avanzados, campamentos germanos y ruinas (A11, A14): sitios pequeños y repartidos.
  const pequenos: [Sitio['clase'], string | undefined][] = [['puesto', 'piedra'], ['puesto', 'madera'], ['campamento', undefined], ['campamento', undefined], ['ruina', undefined]];
  for (const [clase, subtipo] of pequenos) {
    const p = mejor((x, z) => lejos(x, z, 70), () => r(), 10);
    if (p) sitios.push({ x: p[0], z: p[1], tipo: 'llano', radio: 10, bando: 2, clase, capital: false, eje: 0, subtipo });
  }
  return sitios;
}
