import * as THREE from 'three';
import type { Lugar } from '../../sim/mundo';
import { alturaEn, type Terreno } from '../../sim/nav/rejilla';
import { Piezas } from './geometria';

/** Lugares pequeños sin edificios propios: puesto de piedra o de madera, campamento germano y ruinas. */
export function mallaLugar(t: Terreno, l: Lugar): THREE.BufferGeometry | null {
  const P = new Piezas(), y = alturaEn(t, l.x, l.z), { x, z } = l;
  if (l.tipo === 'puesto' && l.emplazamiento === 'piedra') {
    P.caja(x, y - 1, z, 6, 10, 6, 0.3, '#a49a86');
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const c = (i - 1.5) * 1.5; P.caja(x + c, y + 9, z + s * 2.7, 0.8, 1.2, 0.6, 0, '#a49a86'); P.caja(x + s * 2.7, y + 9, z + c, 0.6, 1.2, 0.8, 0, '#a49a86'); }
    P.caja(x + 4, y - 0.5, z + 2, 5, 3, 4, 0.3, '#d2c6ad'); P.dosAguas(x + 4, y + 2.5, z + 2, 5.4, 4.4, 1.5, 0.3, '#9b4a30');
  } else if (l.tipo === 'puesto') {
    for (let a = 0; a < 6.28; a += 0.25) { const cx = x + Math.cos(a) * 7, cz = z + Math.sin(a) * 7; P.cilindro(cx, alturaEn(t, cx, cz) - 0.5, cz, 0.22, 3.4, 5, '#6b5435', 0.18); }
    P.caja(x, y - 0.5, z, 3, 7, 3, 0, '#6b5435'); P.tejado(x, y + 6.5, z, 2.6, 2, 4, Math.PI / 4, '#a8904f');
  } else if (l.tipo === 'campamento') {
    for (let k = 0; k < 6; k++) { const a = k * 1.05, cx = x + Math.cos(a) * 6, cz = z + Math.sin(a) * 6; P.tejado(cx, alturaEn(t, cx, cz) - 0.2, cz, 1.8, 2.6, 6, a, k % 2 ? '#8a6e4b' : '#7a6145'); }
    P.cilindro(x, y - 0.2, z, 0.9, 0.4, 8, '#3a2e24');
    P.caja(x + 2, y, z - 2, 0.25, 4, 0.25, 0, '#5a4128'); P.caja(x + 2.6, y + 3, z - 2, 1.2, 0.8, 0.05, 0, '#7d2f1f');
  } else if (l.tipo === 'ruina') {
    P.caja(x, y - 0.5, z, 11, 1.2, 8, 0.4, '#9e9480');
    for (let k = 0; k < 7; k++) { const cx = x - 4 + (k % 4) * 2.7, cz = z + (k < 4 ? -2.8 : 2.8); P.cilindro(cx, y + 0.7, cz, 0.4, [4, 1.5, 3.2, 0.8, 2.4, 4, 1.1][k]!, 8, '#c8bfa9'); }
    P.caja(x + 3, y + 0.7, z + 4, 2.2, 0.6, 0.9, 1.1, '#c8bfa9');
  } else return null;
  return P.geometria();
}
