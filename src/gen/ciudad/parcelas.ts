import { EDIFICIOS, REPARTO_ALDEA, REPARTO_CIUDAD, type TipoEdificio } from '../../data/edificios';
import { CIUDAD } from '../../data/muralla';
import { CELDA, NN } from '../../sim/nav/rejilla';
import type { Sitio } from '../emplazamientos';

export interface EdificioGen { tipo: TipoEdificio; x: number; z: number; giro: number }

const dentro = (pol: [number, number][], x: number, z: number): boolean => {
  let si = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, zi] = pol[i]!, [xj, zj] = pol[j]!;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) si = !si;
  }
  return si;
};

/** Foro en la plaza, calles de cada puerta a la plaza y parcelas a los lados de las calles. */
export function parcelar(s: Sitio, contorno: [number, number][], puertas: number[], paso: Uint8Array, r: () => number): EdificioGen[] {
  const lista: EdificioGen[] = [], ocupado: [number, number, number][] = [];
  const cabe = (x: number, z: number, radio: number): boolean => {
    if (ocupado.some(([ox, oz, or]) => Math.hypot(ox - x, oz - z) < or + radio + 1)) return false;
    for (let a = 0; a < 6.28; a += 0.785) {
      const px = x + Math.cos(a) * (radio + CIUDAD.margenMuro * 0.4), pz = z + Math.sin(a) * (radio + CIUDAD.margenMuro * 0.4);
      if (contorno.length && !dentro(contorno, px, pz)) return false;
      if (!contorno.length && Math.hypot(px - s.x, pz - s.z) > s.radio) return false;
      if (!paso[Math.floor(pz / CELDA) * NN + Math.floor(px / CELDA)]) return false;
    }
    return true;
  };
  const poner = (tipo: TipoEdificio, x: number, z: number, giro: number): boolean => {
    const e = EDIFICIOS[tipo], radio = Math.max(e.ancho, e.fondo) * 0.55;
    if (!cabe(x, z, radio)) return false;
    lista.push({ tipo, x, z, giro }); ocupado.push([x, z, radio]);
    return true;
  };
  const plaza = puertas[0] ?? r() * 6.28;
  poner('foro', s.x - Math.cos(plaza) * 4, s.z - Math.sin(plaza) * 4, -plaza + Math.PI / 2);
  ocupado.push([s.x + Math.cos(plaza) * 6, s.z + Math.sin(plaza) * 6, 5]); // la plaza queda libre
  const cola = [...(s.clase === 'aldea' ? REPARTO_ALDEA : REPARTO_CIUDAD)];
  const calles = puertas.length ? puertas : [plaza, plaza + 2.1, plaza + 4.2];
  // Recorre las calles de dentro a fuera y prueba a cada lado.
  for (let d = 12; d < s.radio * 1.2; d += 4) for (const a of calles) for (const lado of [1, -1]) {
    const tipo = cola[0] ?? 'casa', e = EDIFICIOS[tipo], off = 5 + e.fondo / 2;
    const x = s.x + Math.cos(a) * d - Math.sin(a) * off * lado, z = s.z + Math.sin(a) * d + Math.cos(a) * off * lado;
    if (poner(tipo, x, z, -a + (lado > 0 ? 0 : Math.PI))) cola.shift();
  }
  // Lo que falte, en anillo entre las calles.
  for (let k = 0; k < 500 && (cola.length || lista.length < (s.clase === 'aldea' ? 6 : 22)); k++) {
    const a = r() * 6.28, d = 9 + r() * s.radio * 0.9, tipo = cola[0] ?? 'casa';
    if (poner(tipo, s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, -a)) cola.shift();
  }
  return lista;
}
export { dentro };
