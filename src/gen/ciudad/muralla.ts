import { MURALLA, NIVELES_MURALLA } from '../../data/muralla';
import { NA } from '../../sim/nav/rejilla';

export interface Bloque { x: number; z: number; largo: number; ancho: number; giro: number; base: number; tope: number }
type PiezaPlana = { clase: 'tramo' | 'torre' | 'puerta'; ax: number; az: number; bx: number; bz: number };

const alt = (h: Float32Array, x: number, z: number): number => h[Math.round(Math.min(NA - 1, Math.max(0, z))) * NA + Math.round(Math.min(NA - 1, Math.max(0, x)))]!;

/**
 * Parte una pieza en bloques que se apoyan en el relieve. Cada bloque baja hasta el punto más bajo de su planta
 * (no flota) y su adarve queda a la altura media del suelo más la del muro: en cuesta, la muralla baja en escalones.
 */
export function bloques(h: Float32Array, p: PiezaPlana, nivel: 1 | 2 | 3): Bloque[] {
  const n = NIVELES_MURALLA[nivel], g = n.grosor;
  if (p.clase === 'torre') {
    const l = MURALLA.ladoTorre + nivel * 0.4;
    let lo = Infinity, s = 0;
    for (const [dx, dz] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const v = alt(h, p.ax + (dx * l) / 2, p.az + (dz * l) / 2); lo = Math.min(lo, v); s += v;
    }
    return [{ x: p.ax, z: p.az, largo: l, ancho: l, giro: 0, base: lo - MURALLA.cimiento, tope: s / 5 + n.altura + MURALLA.sobreTorre }];
  }
  const L = Math.hypot(p.bx - p.ax, p.bz - p.az), k = Math.max(1, Math.round(L / MURALLA.bloque)), giro = Math.atan2(p.bz - p.az, p.bx - p.ax);
  const nx = -Math.sin(giro), nz = Math.cos(giro), lista: Bloque[] = [];
  for (let i = 0; i < k; i++) {
    const t = (i + 0.5) / k, x = p.ax + (p.bx - p.ax) * t, z = p.az + (p.bz - p.az) * t;
    let lo = Infinity, s = 0, m = 0;
    for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0.5]) {
      const v = alt(h, x + ((p.bx - p.ax) / k) * a + nx * g * b, z + ((p.bz - p.az) / k) * a + nz * g * b);
      lo = Math.min(lo, v); s += v; m++;
    }
    lista.push({ x, z, largo: L / k + 0.05, ancho: g, giro, base: lo - MURALLA.cimiento, tope: Math.round((s / m + n.altura) * 2) / 2 });
  }
  return lista;
}
