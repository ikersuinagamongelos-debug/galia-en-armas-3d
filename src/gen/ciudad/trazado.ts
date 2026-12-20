import { CIUDAD, MURALLA } from '../../data/muralla';
import { CELDA, NA, NN } from '../../sim/nav/rejilla';
import type { Sitio } from '../emplazamientos';

export interface PiezaGen { clase: 'tramo' | 'torre' | 'puerta'; ax: number; az: number; bx: number; bz: number }
export interface Trazado { contorno: [number, number][]; piezas: PiezaGen[]; escaleras: [number, number, number, number][]; puertas: number[] } // puertas: ángulo hacia fuera

interface Datos { h: Float32Array; agua: Float32Array; paso: Uint8Array }
const alt = (h: Float32Array, x: number, z: number): number => h[Math.round(Math.min(NA - 1, Math.max(0, z))) * NA + Math.round(Math.min(NA - 1, Math.max(0, x)))]!;
const pisable = (d: Datos, x: number, z: number): boolean => !!d.paso[Math.floor(Math.min(511, Math.max(0, z)) / CELDA) * NN + Math.floor(Math.min(511, Math.max(0, x)) / CELDA)];
const mojado = (d: Datos, x: number, z: number): boolean => {
  for (let dz = -3; dz <= 3; dz += 1.5) for (let dx = -3; dx <= 3; dx += 1.5) {
    const k = Math.round(Math.min(NA - 1, Math.max(0, z + dz))) * NA + Math.round(Math.min(NA - 1, Math.max(0, x + dx)));
    if (d.agua[k]! > d.h[k]! - 0.2) return true;
  }
  return false;
};

/** Radio de la muralla en cada dirección según el tipo de emplazamiento. */
function radios(d: Datos, s: Sitio, n: number): number[] {
  const r: number[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, c = Math.cos(a), si = Math.sin(a);
    let v = s.radio;
    if (s.tipo === 'colina') {
      // Sigue la curva de nivel: se para donde la ladera ya ha bajado unos metros.
      const h0 = alt(d.h, s.x, s.z);
      v = s.radio * 1.3;
      for (let t = s.radio * 0.7; t <= s.radio * 1.3; t += 1) if (h0 - alt(d.h, s.x + c * t, s.z + si * t) > 3.5) { v = t; break; }
    } else if (s.tipo === 'meandro') {
      // Llega hasta la orilla: el río hace de foso.
      for (let t = s.radio * 0.6; t <= s.radio * 1.25; t += 1) { v = t; if (mojado(d, s.x + c * (t + 3), s.z + si * (t + 3))) break; }
    } else if (s.tipo === 'canon') v = s.radio * 0.95;
    r.push(v);
  }
  return r.map((v, k) => (s.tipo === 'llano' ? v : (r[(k + n - 1) % n]! + v * 2 + r[(k + 1) % n]!) / 4));
}

/** ¿Hace falta muro aquí, o lo cierra el terreno (agua o pared de roca)? */
function hayQueCerrar(d: Datos, ax: number, az: number, bx: number, bz: number): boolean {
  for (let t = 0.2; t <= 0.8; t += 0.3) {
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    if (mojado(d, x, z) || !pisable(d, x, z)) return false;
  }
  return true;
}

/** Polígono de muralla, puertas mirando a los vecinos, torres en las esquinas y escaleras interiores. */
export function trazar(d: Datos, s: Sitio, vecinos: [number, number][], r: () => number): Trazado {
  const n = CIUDAD.ladosMin + Math.floor(r() * (CIUDAD.ladosMax - CIUDAD.ladosMin + 1)), rs = radios(d, s, n);
  const contorno = rs.map((v, k) => [s.x + Math.cos((k / n) * Math.PI * 2) * v, s.z + Math.sin((k / n) * Math.PI * 2) * v] as [number, number]);
  const lado = contorno.map((a, k) => { const b = contorno[(k + 1) % n]!; return hayQueCerrar(d, a[0], a[1], b[0], b[1]); });
  // Direcciones de las puertas: hacia los lugares vecinos; en el cañón, hacia el paso y al lado contrario.
  const dirs = s.tipo === 'canon' ? [s.eje, s.eje + Math.PI] : vecinos.slice(0, s.tipo === 'colina' ? 1 : s.tipo === 'llano' ? 3 : 2).map(([x, z]) => Math.atan2(z - s.z, x - s.x));
  const conPuerta = new Set<number>(), puertas: number[] = [];
  for (const a of dirs) {
    let mejor = -1, dif = Infinity;
    for (let k = 0; k < n; k++) {
      const p = contorno[k]!, q = contorno[(k + 1) % n]!, am = Math.atan2((p[1] + q[1]) / 2 - s.z, (p[0] + q[0]) / 2 - s.x);
      const dd = Math.abs(Math.atan2(Math.sin(am - a), Math.cos(am - a)));
      if (lado[k] && !conPuerta.has(k) && Math.hypot(q[0] - p[0], q[1] - p[1]) > MURALLA.anchoPuerta + 4 && dd < dif) { dif = dd; mejor = k; }
    }
    if (mejor >= 0 && (dif < 1.2 || !puertas.length)) { conPuerta.add(mejor); puertas.push(a); }
  }
  const piezas: PiezaGen[] = [], escaleras: Trazado['escaleras'] = [];
  for (let k = 0; k < n; k++) {
    if (!lado[k]) continue;
    const [ax, az] = contorno[k]!, [bx, bz] = contorno[(k + 1) % n]!;
    if (!lado[(k + n - 1) % n] || k === 0 || s.tipo === 'llano' || r() < (s.capital ? 0.55 : 0.3)) piezas.push({ clase: 'torre', ax, az, bx: ax, bz: az });
    if (conPuerta.has(k)) {
      const l = Math.hypot(bx - ax, bz - az), t0 = 0.5 - MURALLA.anchoPuerta / 2 / l, t1 = 0.5 + MURALLA.anchoPuerta / 2 / l;
      const p0: [number, number] = [ax + (bx - ax) * t0, az + (bz - az) * t0], p1: [number, number] = [ax + (bx - ax) * t1, az + (bz - az) * t1];
      piezas.push({ clase: 'tramo', ax, az, bx: p0[0], bz: p0[1] }, { clase: 'puerta', ax: p0[0], az: p0[1], bx: p1[0], bz: p1[1] }, { clase: 'tramo', ax: p1[0], az: p1[1], bx, bz });
      // Escalera junto a la puerta, por dentro y pegada al muro.
      const ux = (bx - ax) / l, uz = (bz - az) / l, nx = s.x - (ax + bx) / 2, nz = s.z - (az + bz) / 2, nl = Math.hypot(nx, nz);
      const tx = p0[0] - ux * 4, tz = p0[1] - uz * 4;
      escaleras.push([tx + (nx / nl) * MURALLA.largoEscalera, tz + (nz / nl) * MURALLA.largoEscalera, tx, tz]);
    } else {
      if (s.tipo === 'llano' && Math.hypot(bx - ax, bz - az) > 16) {
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        piezas.push({ clase: 'tramo', ax, az, bx: mx, bz: mz }, { clase: 'torre', ax: mx, az: mz, bx: mx, bz: mz }, { clase: 'tramo', ax: mx, az: mz, bx, bz });
      } else piezas.push({ clase: 'tramo', ax, az, bx, bz });
    }
    if (!lado[(k + 1) % n]) piezas.push({ clase: 'torre', ax: bx, az: bz, bx, bz });
  }
  if (!escaleras.length) {
    const t = piezas.find((p) => p.clase === 'tramo');
    if (t) {
      const mx = (t.ax + t.bx) / 2, mz = (t.az + t.bz) / 2, nl = Math.hypot(s.x - mx, s.z - mz);
      escaleras.push([mx + ((s.x - mx) / nl) * MURALLA.largoEscalera, mz + ((s.z - mz) / nl) * MURALLA.largoEscalera, mx, mz]);
    }
  }
  return { contorno, piezas, escaleras, puertas };
}
