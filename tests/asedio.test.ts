import { beforeAll, expect, test } from 'vitest';
import { generarMapa, type Mapa } from '../src/gen/mapa';
import { dentro } from '../src/gen/ciudad/parcelas';
import { aplicar } from '../src/sim/aplicar';
import { crearMundo, nuevaTropa } from '../src/sim/crear';
import type { Bando, Lugar, Mundo, PiezaMuralla, Tropa, TipoTropa } from '../src/sim/mundo';
import { darPaso } from '../src/sim/paso';
import { puntoCaptura } from '../src/sim/sistemas/captura';

let mapa: Mapa;
beforeAll(() => { mapa = generarMapa(4); });
const correr = (m: Mundo, pasos: number, hasta?: () => boolean): number => { let i = 0; for (; i < pasos && !hasta?.(); i++) darPaso(m, [], aplicar); return i; };
const vivas = (ts: Tropa[]): number => ts.filter((t) => t.vida > 0).length;
const medio = (p: PiezaMuralla): [number, number] => [(p.ax + p.bx) / 2, (p.az + p.bz) / 2];
/** Punto a d metros fuera de la pieza, mirando desde el centro de la ciudad. */
const fuera = (l: Lugar, p: PiezaMuralla, d: number): [number, number] => {
  const [mx, mz] = medio(p), r = Math.hypot(mx - l.x, mz - l.z);
  return [mx + ((mx - l.x) / r) * d, mz + ((mz - l.z) / r) * d];
};
const grupo = (m: Mundo, tipo: TipoTropa, bando: Bando, n: number, x: number, z: number): Tropa[] =>
  Array.from({ length: n }, (_, k) => nuevaTropa(m, tipo, bando, x + (k % 4) * 1.6 - 2.4, z + Math.floor(k / 4) * 1.6));
const ids = (ts: Tropa[]): number[] => ts.map((t) => t.id);
const ciudad = (m: Mundo, bando: Bando): Lugar => m.lugares.find((x) => x.tipo === 'ciudad' && x.bando === bando)!;
/** Sube n arqueros al adarve repartidos por los tramos más cercanos a la pieza. */
function aLaMuralla(m: Mundo, l: Lugar, cerca: PiezaMuralla, n: number): Tropa[] {
  const [cx, cz] = medio(cerca);
  const tramos = l.muralla.filter((p) => p.clase === 'tramo').sort((a, b) => Math.hypot(medio(a)[0] - cx, medio(a)[1] - cz) - Math.hypot(medio(b)[0] - cx, medio(b)[1] - cz));
  return Array.from({ length: n }, (_, k) => {
    const p = tramos[Math.floor(k / 4)]!, f = ((k % 4) + 0.5) / 4, t = nuevaTropa(m, 'arquero', l.bando, p.ax + (p.bx - p.ax) * f, p.az + (p.bz - p.az) * f);
    t.capa = 1; t.postura = 'guarnicion';
    return t;
  });
}

test('R4 ocho arqueros en la muralla ganan a doce iguales abajo', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = ciudad(m, 0);
  for (const p of l.muralla) if (p.clase === 'torre') p.vida = 0; // sin torres: solo cuenta la ventaja del adarve
  const tramo = l.muralla.find((p) => p.clase === 'tramo')!;
  const arriba = aLaMuralla(m, l, tramo, 8);
  const [x, z] = fuera(l, tramo, 24), abajo = grupo(m, 'arquero', 1, 12, x, z);
  expect(aplicar(m, { bando: 1, orden: { tipo: 'avanzar', tropas: ids(abajo), x: l.x, z: l.z } })).toBe('');
  correr(m, 20 * 180, () => !vivas(arriba) || !vivas(abajo));
  expect(vivas(abajo)).toBe(0);
  expect(vivas(arriba)).toBeGreaterThan(0);
});

test('R4 un ariete rompe una puerta de nivel 1 y abre una brecha', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = ciudad(m, 2);
  const puerta = l.muralla.find((p) => p.clase === 'puerta')!;
  expect(puerta.nivel).toBe(1); // las ciudades neutrales empiezan con empalizada
  const [x, z] = fuera(l, puerta, 16), ariete = nuevaTropa(m, 'ariete', 0, x, z), infante = nuevaTropa(m, 'infanteria', 0, x + 2, z);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'atacar', tropas: [ariete.id], objetivo: puerta.id } })).toBe('');
  const ev: string[] = [];
  for (let i = 0; i < 20 * 120 && puerta.vida > 0; i++) for (const e of darPaso(m, [], aplicar)) ev.push(e.tipo);
  expect(puerta.vida).toBe(0);
  expect(ev).toContain('brecha');
  // Por la brecha se entra, aunque la puerta sea enemiga.
  const contorno = mapa.ciudades.find((c) => c.nombre === l.nombre)!.trazado!.contorno;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [infante.id], x: l.x, z: l.z } })).toBe('');
  correr(m, 20 * 90, () => !infante.ruta.length);
  expect(dentro(contorno, infante.x, infante.z)).toBe(true);
});

test('R4 la infantería sola casi no hace mella en la muralla', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = ciudad(m, 1);
  const puerta = l.muralla.find((p) => p.clase === 'puerta')!, [x, z] = fuera(l, puerta, 10);
  const ts = grupo(m, 'infanteria', 0, 4, x, z);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'atacar', tropas: ids(ts), objetivo: puerta.id } })).toBe('');
  correr(m, 20 * 30);
  expect(puerta.vida).toBeGreaterThan(puerta.vidaMax * 0.5);
});

test('R4 mejorar la muralla sube su nivel y su vida; reparar cierra la brecha', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = ciudad(m, 0);
  const sinTaller = aplicar(m, { bando: 0, orden: { tipo: 'mejorar', lugar: l.id, que: 'muralla' } });
  if (!l.edificios.some((e) => e.tipo === 'taller')) { expect(sinTaller).toBe('Hace falta un taller'); l.edificios.push({ id: m.siguienteId++, tipo: 'taller', x: l.x, z: l.z, giro: 0, vida: 900, vidaMax: 900, dentro: [] }); }
  l.oro = 100000;
  const p = l.muralla[0]!, antes = p.vidaMax, nivel = p.nivel;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mejorar', lugar: l.id, que: 'muralla' } })).toBe('');
  expect(p.nivel).toBe(nivel + 1);
  expect(p.vidaMax).toBeGreaterThan(antes);
  p.vida = 0;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'reparar', lugar: l.id, que: 'muralla' } })).toBe('');
  expect(p.vida).toBe(p.vidaMax);
  expect(l.oro).toBeLessThan(100000);
});

test('R4 se conquista una ciudad de principio a fin: arqueros, ariete, brecha, calles y foro', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = ciudad(m, 1);
  const puerta = l.muralla.find((p) => p.clase === 'puerta')!;
  const centinelas = aLaMuralla(m, l, puerta, 4);
  const [fx, fz] = puntoCaptura(l), guardias = grupo(m, 'infanteria', 1, 4, fx + 3, fz + 3);
  const [x, z] = fuera(l, puerta, 22);
  const arqueros = grupo(m, 'arquero', 0, 10, x, z), infantes = grupo(m, 'infanteria', 0, 12, x, z + 8), ariete = nuevaTropa(m, 'ariete', 0, x, z - 4);
  // 1. Vaciar la muralla de arqueros.
  expect(aplicar(m, { bando: 0, orden: { tipo: 'atacar', tropas: ids(arqueros), objetivo: centinelas[0]!.id } })).toBe('');
  correr(m, 20 * 120, () => !vivas(centinelas));
  expect(vivas(centinelas)).toBe(0);
  // 2. Abrir hueco con el ariete.
  expect(aplicar(m, { bando: 0, orden: { tipo: 'atacar', tropas: [ariete.id], objetivo: puerta.id } })).toBe('');
  correr(m, 20 * 150, () => puerta.vida <= 0);
  expect(puerta.vida).toBe(0);
  // 3. Entrar y limpiar las calles.
  const todos = [...arqueros, ...infantes].filter((t) => t.vida > 0);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'avanzar', tropas: ids(todos), x: fx, z: fz } })).toBe('');
  correr(m, 20 * 150, () => !vivas(guardias));
  expect(vivas(guardias)).toBe(0);
  // 4. Capturar el foro.
  expect(aplicar(m, { bando: 0, orden: { tipo: 'capturar', tropas: ids(todos.filter((t) => t.vida > 0)), lugar: l.id } })).toBe('');
  correr(m, 20 * 240, () => l.bando === 0);
  expect(l.bando).toBe(0);
}, 120000);

test('R4 con escalas la infantería sube al adarve y vence a los arqueros de arriba', () => {
  const m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades), l = ciudad(m, 1);
  // Un tramo cerca de la puerta, pero no pegado a ella: por fuera se llega andando.
  const [gx, gz] = medio(l.muralla.find((p) => p.clase === 'puerta')!);
  const tramo = l.muralla.filter((p) => p.clase === 'tramo').sort((a, b) => Math.hypot(medio(a)[0] - gx, medio(a)[1] - gz) - Math.hypot(medio(b)[0] - gx, medio(b)[1] - gz))[2]!;
  const arriba = aLaMuralla(m, l, tramo, 3);
  const [x, z] = fuera(l, tramo, 12), infantes = grupo(m, 'infanteria', 0, 8, x, z);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'escalar', tropas: ids(infantes), pieza: tramo.id } })).toBe('');
  correr(m, 20 * 30, () => l.escalas.some((e) => e.falta <= 0));
  expect(l.escalas.find((e) => e.pieza === tramo.id)?.falta).toBe(0);
  correr(m, 20 * 90, () => !vivas(arriba));
  expect(infantes.some((t) => t.vida > 0 && t.capa === 1)).toBe(true);
  expect(vivas(arriba)).toBe(0);
});
