import { IA } from '../../data/ia';
import { TROPAS } from '../../data/tropas';
import type { Bando, Lugar, Mundo, PiezaMuralla, Tropa } from '../mundo';
import { campo, celdaPisable } from '../nav/campo';
import { celdaDe } from '../nav/rejilla';
import { seVe } from '../sistemas/vision';

/** Lo que la IA sabe de la partida: lo suyo, las tropas que ve y dónde están los lugares (el mapa de la Galia, como el jugador). No ve tropas fuera de su vista. */
export interface Vista {
  mias: Tropa[];
  enemigas: Tropa[]; // tropas de otros bandos que ve ahora mismo
  propios: Lugar[];
  conocidos: Lugar[]; // lugares ajenos
}

export function mirarPartida(m: Mundo, b: Bando): Vista {
  const mias: Tropa[] = [], enemigas: Tropa[] = [];
  for (const t of m.tropas.values()) {
    if (t.bando === b) mias.push(t);
    else if (t.tipo !== 'mula' && seVe(m, b, t)) enemigas.push(t);
  }
  const propios = m.lugares.filter((l) => l.bando === b);
  const conocidos = m.lugares.filter((l) => l.bando !== b);
  return { mias, enemigas, propios, conocidos };
}

/** Fuerza de un grupo: vida por ataque. Sirve para comparar y para saber cuándo retirarse. */
export const fuerza = (ts: Tropa[]): number => ts.reduce((s, t) => s + t.vida * (TROPAS[t.tipo].ataque + 2), 0);
export const distancia = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);
export const centro = (ts: Tropa[]): { x: number; z: number } => ({ x: ts.reduce((s, t) => s + t.x, 0) / ts.length, z: ts.reduce((s, t) => s + t.z, 0) / ts.length });
export const ids = (ts: Tropa[]): number[] => ts.map((t) => t.id);
export const medio = (p: PiezaMuralla): { x: number; z: number } => ({ x: (p.ax + p.bx) / 2, z: (p.az + p.bz) / 2 });

/** Punto a d metros fuera de una pieza, mirando desde el centro de la ciudad. */
export function fuera(l: Lugar, p: PiezaMuralla, d: number): { x: number; z: number } {
  const c = medio(p), r = Math.hypot(c.x - l.x, c.z - l.z) || 1;
  return { x: Math.min(508, Math.max(4, c.x + ((c.x - l.x) / r) * d)), z: Math.min(508, Math.max(4, c.z + ((c.z - l.z) / r) * d)) };
}

/** La puerta por la que entrar: la más cercana a la que se llega andando por fuera. */
export function puertaDeAsalto(m: Mundo, l: Lugar, desde: Tropa): PiezaMuralla | null {
  const puertas = l.muralla.filter((p) => p.clase === 'puerta').sort((a, b) => distancia(fuera(l, a, IA.distanciaAsalto), desde) - distancia(fuera(l, b, IA.distanciaAsalto), desde));
  for (const p of puertas) {
    const s = fuera(l, p, IA.distanciaAsalto), d = campo(m, desde.bando, celdaPisable(m, desde.bando, celdaDe(s.x, s.z)));
    const pie = fuera(l, p, 5); // justo delante de la puerta: una puerta que da al río no sirve
    if (d[celdaPisable(m, desde.bando, celdaDe(desde.x, desde.z))]! < Infinity && d[celdaDe(pie.x, pie.z)]! < Infinity) return p; // se llega andando por fuera
  }
  return null;
}

/** Tramo para las escalas: de los más bajos, cerca de la puerta pero no pegado a ella. */
export function tramoDebil(l: Lugar, puerta: PiezaMuralla): PiezaMuralla | null {
  const c = medio(puerta);
  const tramos = l.muralla.filter((p) => p.clase === 'tramo' && p.vida > 0).sort((a, b) => a.nivel - b.nivel || distancia(medio(a), c) - distancia(medio(b), c));
  const bajos = tramos.filter((p) => p.nivel === tramos[0]?.nivel);
  return bajos[Math.min(2, bajos.length - 1)] ?? null;
}

/** ¿Hay ya un hueco por el que entrar? Solo cuenta si por fuera da a tierra firme. */
export const abierta = (m: Mundo, l: Lugar): boolean => !l.muralla.length || l.muralla.some((p) => { if (p.vida > 0) return false; const pie = fuera(l, p, 5); return m.terreno.paso[celdaDe(pie.x, pie.z)] !== 0; });
