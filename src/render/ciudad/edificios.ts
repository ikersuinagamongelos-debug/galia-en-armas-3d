import * as THREE from 'three';
import { EDIFICIOS } from '../../data/edificios';
import type { Edificio } from '../../sim/mundo';
import { alturaEn, type Terreno } from '../../sim/nav/rejilla';
import { Piezas } from './geometria';
import type { ModelosEdificios } from './modelosEdificios';

const R = { muro: '#d8cdb4', piedra: '#a89c86', teja: '#9b4a30', columna: '#e6dcc6', madera: '#6a4b2e', paja: '#a8904f', barro: '#9c8462', oscuro: '#3d2c1d', metal: '#5b5b5b' };

/** Pinta un edificio. Cada tipo tiene su forma; Roma usa piedra y teja, los galos madera, barro y paja. */
function edificio(P: Piezas, e: Edificio, y: number, romano: boolean): void {
  const d = EDIFICIOS[e.tipo], { x, z, giro } = e, A = d.ancho, F = d.fondo;
  const pared = romano ? R.muro : R.barro, techo = romano ? R.teja : R.paja;
  const loc = (dx: number, dz: number): [number, number] => [x + Math.cos(giro) * dx - Math.sin(giro) * dz, z + Math.sin(giro) * dx + Math.cos(giro) * dz];
  P.caja(x, y - 0.8, z, A + 0.6, 1.1, F + 0.6, giro, R.piedra, 0.85); // cimiento
  switch (e.tipo) {
    case 'foro':
      if (romano) {
        P.caja(x, y, z, A, 1, F, giro, R.piedra);
        P.caja(x, y + 1, z, A - 3, 6, F - 2, giro, pared);
        for (let i = 0; i < 6; i++) { const [cx, cz] = loc(-A / 2 + 1 + (i * (A - 2)) / 5, F / 2 - 0.6); P.cilindro(cx, y + 1, cz, 0.35, 5.5, 8, R.columna); }
        P.dosAguas(x, y + 7, z, A, F, 2.6, giro, techo);
      } else {
        P.caja(x, y, z, A, 3.2, F - 2, giro, pared);
        P.dosAguas(x, y + 3.2, z, A + 1, F, 6, giro, techo);
        const [px, pz] = loc(0, F / 2); P.caja(px, y, pz, 3, 2.6, 1, giro, R.madera);
      }
      break;
    case 'cuartel':
      P.caja(x, y, z, A, 3.6, F * 0.55, giro, pared);
      P.dosAguas(x, y + 3.6, z, A + 0.6, F * 0.55 + 0.8, 2.2, giro, techo);
      for (let i = 0; i < 9; i++) { const [cx, cz] = loc(-A / 2 + (i * A) / 8, F / 2); P.caja(cx, y, cz, 0.25, 1.6, 0.25, giro, R.madera); }
      { const [cx, cz] = loc(0, F / 2); P.caja(cx, y + 1.2, cz, A, 0.15, 0.15, giro, R.madera); }
      break;
    case 'establo':
      for (const s of [-1, 1]) for (const t of [-1, 0, 1]) { const [cx, cz] = loc((t * A) / 2.2, (s * F) / 2.4); P.caja(cx, y, cz, 0.35, 3, 0.35, giro, R.madera); }
      { const [cx, cz] = loc(0, -F / 2.4); P.caja(cx, y, cz, A, 3, 0.4, giro, R.madera); }
      P.dosAguas(x, y + 3, z, A + 0.4, F, 2, giro, techo);
      P.caja(x, y, z, A * 0.8, 0.5, 0.3, giro, R.paja);
      break;
    case 'herreria':
      P.caja(x, y, z, A, 3, F, giro, romano ? R.piedra : pared);
      P.dosAguas(x, y + 3, z, A + 0.6, F + 0.6, 2.2, giro, techo);
      { const [cx, cz] = loc(A / 2 - 1.2, -F / 4); P.caja(cx, y, cz, 1.4, 6.5, 1.4, giro, R.piedra, 0.7); }
      { const [cx, cz] = loc(-1, F / 2 + 1.2); P.caja(cx, y, cz, 0.9, 0.8, 0.5, giro, R.metal); }
      break;
    case 'arena':
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2, cx = x + Math.cos(a) * A * 0.45, cz = z + Math.sin(a) * F * 0.45;
        P.caja(cx, y, cz, 2.4, romano ? 4.5 : 2.2, 1.2, -a + Math.PI / 2, romano ? R.piedra : R.madera, 0.9 + (i % 2) * 0.1);
      }
      P.caja(x, y - 0.1, z, A * 0.7, 0.15, F * 0.7, 0, '#b49a6a');
      break;
    case 'templo':
      if (romano) {
        P.caja(x, y, z, A, 1.8, F, giro, R.piedra);
        { const [cx, cz] = loc(0, -1.2); P.caja(cx, y + 1.8, cz, A - 2, 5, F - 4, giro, pared); }
        for (let i = 0; i < 4; i++) { const [cx, cz] = loc(-A / 2 + 1 + (i * (A - 2)) / 3, F / 2 - 0.8); P.cilindro(cx, y + 1.8, cz, 0.35, 5, 8, R.columna); }
        P.dosAguas(x, y + 6.8, z, F, A, 1.8, giro + Math.PI / 2, techo);
      } else {
        P.cilindro(x, y, z, A / 2, 3, 12, pared);
        P.tejado(x, y + 3, z, A / 2 + 0.6, 6, 12, 0, techo);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; P.caja(x + Math.cos(a) * (A / 2 + 2.5), y, z + Math.sin(a) * (A / 2 + 2.5), 0.7, 2.4, 0.5, -a, R.piedra); }
      }
      break;
    case 'taberna':
      P.caja(x, y, z, A, 3.4, F, giro, pared);
      P.dosAguas(x, y + 3.4, z, A + 0.6, F + 0.6, 2.4, giro, techo);
      for (let i = 0; i < 3; i++) { const [cx, cz] = loc(-A / 2 + 1 + i * 1.1, F / 2 + 0.8); P.cilindro(cx, y, cz, 0.45, 1, 8, R.madera); }
      { const [cx, cz] = loc(A / 2 - 1, F / 2 + 0.3); P.caja(cx, y + 2.2, cz, 1.2, 0.8, 0.1, giro, '#7d2f1f'); }
      break;
    case 'taller':
      for (const s of [-1, 1]) for (const t of [-1, 1]) { const [cx, cz] = loc((t * A) / 2.3, (s * F) / 2.3); P.caja(cx, y, cz, 0.4, 3.4, 0.4, giro, R.madera); }
      P.dosAguas(x, y + 3.4, z, A, F, 1.8, giro, techo);
      { const [cx, cz] = loc(A / 2 + 1.4, 0); P.caja(cx, y, cz, 0.3, 6.5, 0.3, giro, R.madera); P.caja(cx - Math.cos(giro), y + 6, cz - Math.sin(giro), 3, 0.25, 0.25, giro, R.madera); }
      { const [cx, cz] = loc(-1, 0); P.caja(cx, y, cz, 3.5, 0.6, 1, giro + 0.3, R.madera, 0.8); }
      break;
    case 'casa':
      if (romano) { P.caja(x, y, z, A, 3, F, giro, pared); P.tejado(x, y + 3, z, A * 0.75, 1.6, 4, giro + Math.PI / 4, techo); }
      else { P.cilindro(x, y, z, A / 2 - 0.3, 2.2, 10, pared); P.tejado(x, y + 2.2, z, A / 2 + 0.4, 3.8, 10, 0, techo); }
      break;
  }
}

/** Todos los edificios de un lugar en una geometría. Usa el modelo de Blender si lo hay; si no, el de cajas. Destruido: bajo y quemado. */
export function mallaEdificios(t: Terreno, edificios: Edificio[], romano: boolean, modelos?: ModelosEdificios): THREE.BufferGeometry {
  const P = new Piezas();
  for (const e of edificios) {
    const g = modelos?.get(`${romano ? 'roma' : 'galo'}_${e.tipo}`), y = alturaEn(t, e.x, e.z), roto = e.vida <= 0;
    if (g) P.meterModelo(g, e.x, y, e.z, e.giro, roto ? 0.35 : 1, roto ? 0.3 : 1);
    else edificio(P, e, y, romano);
  }
  return P.geometria();
}
