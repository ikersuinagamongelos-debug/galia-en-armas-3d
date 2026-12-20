import * as THREE from 'three';
import { MURALLA, NIVELES_MURALLA } from '../../data/muralla';
import { bloques, type Bloque } from '../../gen/ciudad/muralla';
import type { Lugar, PiezaMuralla } from '../../sim/mundo';
import { alturaEn, type Terreno } from '../../sim/nav/rejilla';
import { Piezas } from './geometria';

const COLOR = {
  1: { muro: '#6b5435', remate: '#5a4128', tierra: '#6d5a3c', tejado: '#8a7442' },
  2: { muro: '#8a8172', remate: '#4a3522', tierra: '#7a705f', tejado: '#7d6a40' },
  3: { muro: '#b2a690', remate: '#9c917d', tierra: '#958a76', tejado: '#8c4b32' },
} as const;

/** Lado de fuera del bloque: +1 si la normal del tramo mira lejos del centro de la ciudad. */
const fuera = (b: Bloque, l: Lugar): number => ((-Math.sin(b.giro)) * (b.x - l.x) + Math.cos(b.giro) * (b.z - l.z) > 0 ? 1 : -1);

function tramo(P: Piezas, b: Bloque, nivel: 1 | 2 | 3, s: number, roto: boolean): void {
  const c = COLOR[nivel], nx = -Math.sin(b.giro) * s, nz = Math.cos(b.giro) * s, tope = roto ? b.base + (b.tope - b.base) * 0.35 : b.tope;
  if (nivel === 1) {
    // Terraplén de tierra y, por fuera, troncos afilados.
    P.caja(b.x - nx * 0.4, b.base, b.z - nz * 0.4, b.largo, tope - b.base - 0.2, b.ancho - 0.8, b.giro, c.tierra);
    if (roto) return;
    const n = Math.max(2, Math.round(b.largo / 0.5));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5, x = b.x + Math.cos(b.giro) * b.largo * t + nx * (b.ancho / 2 - 0.3), z = b.z + Math.sin(b.giro) * b.largo * t + nz * (b.ancho / 2 - 0.3);
      const alto = tope + 1.1 + ((i * 7) % 3) * 0.15 - b.base;
      P.cilindro(x, b.base, z, 0.24, alto, 5, c.muro, 0.2);
      P.tejado(x, b.base + alto, z, 0.2, 0.5, 5, 0, c.remate);
    }
    return;
  }
  P.caja(b.x, b.base, b.z, b.largo, tope - b.base, b.ancho, b.giro, c.muro, 0.95 + ((b.x * 3) % 1) * 0.1);
  if (roto) return;
  if (nivel === 2) {
    // Muro galo: cabezas de vigas en la cara de fuera y parapeto de madera arriba.
    for (let y = b.base + 1.6; y < tope - 0.6; y += 1.1) P.caja(b.x + nx * (b.ancho / 2), y, b.z + nz * (b.ancho / 2), b.largo * 0.92, 0.22, 0.12, b.giro, c.remate);
    P.caja(b.x + nx * (b.ancho / 2 - 0.15), tope, b.z + nz * (b.ancho / 2 - 0.15), b.largo, 1.1, 0.25, b.giro, c.remate);
  } else {
    // Sillería: almenas y cornisa.
    P.caja(b.x + nx * (b.ancho / 2), tope - 0.35, b.z + nz * (b.ancho / 2), b.largo, 0.35, 0.3, b.giro, c.remate);
    const n = Math.max(1, Math.round(b.largo / 1.6));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5;
      P.caja(b.x + Math.cos(b.giro) * b.largo * t + nx * (b.ancho / 2 - 0.3), tope, b.z + Math.sin(b.giro) * b.largo * t + nz * (b.ancho / 2 - 0.3), 0.9, 1.2, 0.55, b.giro, c.muro);
    }
    P.caja(b.x - nx * (b.ancho / 2 - 0.15), tope, b.z - nz * (b.ancho / 2 - 0.15), b.largo, 0.8, 0.25, b.giro, c.muro);
  }
}

function torre(P: Piezas, b: Bloque, nivel: 1 | 2 | 3, roto: boolean): void {
  const c = COLOR[nivel], tope = roto ? b.base + (b.tope - b.base) * 0.4 : b.tope;
  P.caja(b.x, b.base, b.z, b.largo, tope - b.base, b.ancho, 0, nivel === 1 ? c.muro : c.muro, 0.92);
  if (roto) return;
  if (nivel < 3) {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) P.caja(b.x + dx * (b.largo / 2 - 0.2), tope, b.z + dz * (b.ancho / 2 - 0.2), 0.3, 2.2, 0.3, 0, c.remate);
    P.tejado(b.x, tope + 2.2, b.z, b.largo * 0.85, 2.4, 4, Math.PI / 4, c.tejado);
  } else {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const t = (i + 0.5) / 4 - 0.5;
      P.caja(b.x + t * b.largo, tope, b.z + s * (b.ancho / 2 - 0.3), 0.9, 1.3, 0.6, 0, c.muro);
      P.caja(b.x + s * (b.largo / 2 - 0.3), tope, b.z + t * b.ancho, 0.6, 1.3, 0.9, 0, c.muro);
    }
  }
}

function puerta(P: Piezas, b: Bloque[], p: PiezaMuralla, nivel: 1 | 2 | 3, h: (x: number, z: number) => number): void {
  const c = COLOR[nivel], giro = Math.atan2(p.bz - p.az, p.bx - p.ax), mx = (p.ax + p.bx) / 2, mz = (p.az + p.bz) / 2;
  const tope = Math.max(...b.map((x) => x.tope)), suelo = h(mx, mz), g = NIVELES_MURALLA[nivel].grosor;
  for (const [x, z] of [[p.ax, p.az], [p.bx, p.bz]] as const) {
    P.caja(x, Math.min(h(x, z), suelo) - 1, z, 1.6, tope + 1.5 - Math.min(h(x, z), suelo) + 1, g + 0.6, giro, nivel === 1 ? c.remate : c.muro);
  }
  if (p.vida <= 0) return;
  P.caja(mx, suelo + 3.8, mz, MURALLA.anchoPuerta + 1.6, tope + 1.5 - suelo - 3.8, g + 0.4, giro, nivel === 1 ? c.remate : c.muro, 0.9);
  const hoja = MURALLA.anchoPuerta / 2;
  if (p.abierta) {
    for (const s of [-1, 1]) {
      const x = mx + Math.cos(giro) * s * hoja * 0.95, z = mz + Math.sin(giro) * s * hoja * 0.95;
      P.caja(x - Math.sin(giro) * hoja * 0.5, suelo, z + Math.cos(giro) * hoja * 0.5, 0.2, 3.7, hoja, giro, '#4a3420');
    }
  } else P.caja(mx, suelo, mz, MURALLA.anchoPuerta, 3.7, 0.3, giro, '#4a3420');
}

/** Geometría entera de la muralla de un lugar. Se rehace cuando una pieza cambia de nivel o se rompe. */
export function mallaMuralla(t: Terreno, l: Lugar, escaleras: [number, number, number, number][]): THREE.BufferGeometry {
  const P = new Piezas(), h = (x: number, z: number): number => alturaEn(t, x, z);
  for (const p of l.muralla) {
    const bs = bloques(t.alturas, p, p.nivel), roto = p.vida <= 0;
    if (p.clase === 'torre') torre(P, bs[0]!, p.nivel, roto);
    else if (p.clase === 'puerta') puerta(P, bs, p, p.nivel, h);
    else for (const b of bs) tramo(P, b, p.nivel, fuera(b, l), roto);
  }
  for (const [bx, bz, tx, tz] of escaleras) {
    // Escalera de madera: peldaños desde el suelo de dentro hasta el adarve.
    const giro = Math.atan2(tz - bz, tx - bx), y0 = h(bx, bz), y1 = h(tx, tz) + NIVELES_MURALLA[l.muralla[0]?.nivel ?? 1].altura, n = Math.ceil((y1 - y0) / 0.45);
    for (let i = 0; i < n; i++) {
      const k = i / n, x = bx + (tx - bx) * k * 0.82, z = bz + (tz - bz) * k * 0.82;
      P.caja(x, Math.min(y0, h(x, z)) - 0.5, z, 0.7, y0 + (y1 - y0) * (i + 1) / n - Math.min(y0, h(x, z)) + 0.5, 2, giro, '#6a5034', 0.9 + (i % 2) * 0.1);
    }
  }
  return P.geometria();
}
