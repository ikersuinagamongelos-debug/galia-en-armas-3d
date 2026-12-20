import { beforeAll, expect, test } from 'vitest';
import { generarMapa, type Mapa } from '../src/gen/mapa';
import { aplicar } from '../src/sim/aplicar';
import { crearMundo, nuevaTropa } from '../src/sim/crear';
import type { Lugar, Mundo } from '../src/sim/mundo';
import { darPaso } from '../src/sim/paso';
import { dentro } from '../src/gen/ciudad/parcelas';

let mapa: Mapa;
beforeAll(() => { mapa = generarMapa(4); });
const correr = (m: Mundo, pasos: number, hasta?: () => boolean): void => { for (let i = 0; i < pasos && !hasta?.(); i++) darPaso(m, [], aplicar); };
const contorno = (m: Mapa, l: Lugar): [number, number][] => m.ciudades.find((c) => c.nombre === l.nombre)!.trazado!.contorno;
/** Punto fuera de la puerta, a 14 m. */
const fuera = (l: Lugar): [number, number] => {
  const p = l.muralla.find((x) => x.clase === 'puerta')!, mx = (p.ax + p.bx) / 2, mz = (p.az + p.bz) / 2, d = Math.hypot(mx - l.x, mz - l.z);
  return [mx + ((mx - l.x) / d) * 14, mz + ((mz - l.z) / d) * 14];
};

test('R2 una tropa entra por la puerta andando y llega a la plaza', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = m.lugares.find((x) => x.bando === 0)!;
  const [x, z] = fuera(l), t = nuevaTropa(m, 'infanteria', 0, x, z);
  expect(dentro(contorno(mapa, l), t.x, t.z)).toBe(false);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [t.id], x: l.x, z: l.z } })).toBe('');
  correr(m, 1200, () => !t.ruta.length);
  expect(Math.hypot(t.x - l.x, t.z - l.z)).toBeLessThan(10);
  expect(dentro(contorno(mapa, l), t.x, t.z)).toBe(true);
});

test('R3 la tropa sube al adarve por la escalera, recorre tres tramos y baja', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = m.lugares.find((x) => x.bando === 0)!;
  const t = nuevaTropa(m, 'arquero', 0, l.x + 3, l.z + 3);
  const [bx, bz, tx, tz] = l.escaleras[0]!;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [t.id], x: tx, z: tz, capa: 1 } })).toBe('');
  correr(m, 1500, () => !t.ruta.length);
  expect(t.capa).toBe(1);
  // Tres tramos más allá por el adarve.
  const i = l.muralla.findIndex((p) => Math.hypot(p.ax - tx, p.az - tz) + Math.hypot(p.bx - tx, p.bz - tz) - Math.hypot(p.bx - p.ax, p.bz - p.az) < 0.5);
  let j = i, tramos = 0;
  while (tramos < 3) { j = (j + 1) % l.muralla.length; if (l.muralla[j]!.clase !== 'torre') tramos++; }
  const meta = l.muralla[j]!, mx = (meta.ax + meta.bx) / 2, mz = (meta.az + meta.bz) / 2;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [t.id], x: mx, z: mz, capa: 1 } })).toBe('');
  correr(m, 1500, () => !t.ruta.length);
  expect(t.capa).toBe(1);
  expect(Math.hypot(t.x - mx, t.z - mz)).toBeLessThan(1);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [t.id], x: l.x, z: l.z } })).toBe('');
  correr(m, 2500, () => !t.ruta.length);
  expect(t.capa).toBe(0);
  expect(Math.hypot(t.x - l.x, t.z - l.z)).toBeLessThan(10);
  expect([bx, bz]).toHaveLength(2);
});

test('R2 con la puerta cerrada el enemigo no entra; los tuyos sí cuando la abres', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = m.lugares.find((x) => x.bando === 0)!;
  const [x, z] = fuera(l), enemigo = nuevaTropa(m, 'infanteria', 1, x, z), propio = nuevaTropa(m, 'infanteria', 0, x + 1, z);
  for (const p of l.muralla.filter((q) => q.clase === 'puerta')) expect(aplicar(m, { bando: 0, orden: { tipo: 'puerta', pieza: p.id, abrir: false } })).toBe('');
  aplicar(m, { bando: 1, orden: { tipo: 'mover', tropas: [enemigo.id], x: l.x, z: l.z } });
  aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [propio.id], x: l.x, z: l.z } });
  correr(m, 1500);
  expect(dentro(contorno(mapa, l), enemigo.x, enemigo.z)).toBe(false);
  expect(dentro(contorno(mapa, l), propio.x, propio.z)).toBe(false);
  for (const p of l.muralla.filter((q) => q.clase === 'puerta')) aplicar(m, { bando: 0, orden: { tipo: 'puerta', pieza: p.id, abrir: true } });
  aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [propio.id], x: l.x, z: l.z } });
  aplicar(m, { bando: 1, orden: { tipo: 'mover', tropas: [enemigo.id], x: l.x, z: l.z } });
  correr(m, 1500);
  expect(dentro(contorno(mapa, l), propio.x, propio.z)).toBe(true);
  expect(dentro(contorno(mapa, l), enemigo.x, enemigo.z)).toBe(false);
});
