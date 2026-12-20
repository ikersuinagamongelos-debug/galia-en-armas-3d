import { MAPA } from '../data/mapa';
import { NA } from '../sim/nav/rejilla';

export interface Canon { ax: number; az: number; bx: number; bz: number; ancho: number }

/** Fase 4: un cañón que corta la zona más alta. Fondo estrecho y casi llano, paredes casi verticales. */
export function hacerCanon(h: Float32Array, r: () => number): Canon | null {
  const L = MAPA.largoCanon, alt = (x: number, z: number): number => h[Math.round(z) * NA + Math.round(x)]!;
  let mejor: Canon | null = null, puntos = 0;
  for (let k = 0; k < 160; k++) {
    const cx = 90 + r() * (NA - 180), cz = 90 + r() * (NA - 180), a = r() * Math.PI;
    const dx = (Math.cos(a) * L) / 2, dz = (Math.sin(a) * L) / 2;
    const medio = (alt(cx, cz) + alt(cx + dx * 0.4, cz + dz * 0.4) + alt(cx - dx * 0.4, cz - dz * 0.4)) / 3;
    const extremos = Math.max(alt(cx + dx, cz + dz), alt(cx - dx, cz - dz));
    const p = medio - extremos;
    if (p > puntos) { puntos = p; mejor = { ax: cx - dx, az: cz - dz, bx: cx + dx, bz: cz + dz, ancho: MAPA.anchoCanon }; }
  }
  if (!mejor || puntos < 12) return null;
  const { ax, az, bx, bz, ancho } = mejor, ha = alt(ax, az), hb = alt(bx, bz), lx = bx - ax, lz = bz - az, l2 = lx * lx + lz * lz;
  const B = ancho / 2 + 40;
  for (let j = Math.max(0, Math.floor(Math.min(az, bz) - B)); j <= Math.min(NA - 1, Math.max(az, bz) + B); j++)
    for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - B)); i <= Math.min(NA - 1, Math.max(ax, bx) + B); i++) {
      const t = Math.min(1, Math.max(0, ((i - ax) * lx + (j - az) * lz) / l2));
      const d = Math.hypot(i - ax - lx * t, j - az - lz * t);
      const fondo = ha + (hb - ha) * t;
      // Paredes de más de 80° hasta el borde del corte y una rampa en cada boca.
      const corte = d < ancho / 2 ? fondo : fondo + (d - ancho / 2) * MAPA.paredCanon;
      const c = j * NA + i;
      if (corte < h[c]!) h[c] = corte;
    }
  return mejor;
}
