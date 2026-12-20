import { expect, test } from 'vitest';
import { generarMapa } from '../src/gen/mapa';
import { aplicar } from '../src/sim/aplicar';
import { crearMundo, nuevaTropa, nuevoLugar, tropasIniciales } from '../src/sim/crear';
import type { Evento } from '../src/sim/eventos';
import type { Mundo } from '../src/sim/mundo';
import { darPaso } from '../src/sim/paso';
import { seVe } from '../src/sim/sistemas/vision';
import { correr, mundoPequeno } from './ayuda';

test('A10 lo explorado que ya no se ve queda sin tropas enemigas; lo visible sí las enseña', () => {
  const m = mundoPequeno(), mia = nuevaTropa(m, 'infanteria', 0, 300, 300), suya = nuevaTropa(m, 'infanteria', 1, 315, 300);
  nuevoLugar(m, 'ciudad', 'Suya', 1, 470, 470, 20); // con ciudad propia (sin ciudades se ve siempre, A15)
  suya.postura = mia.postura = 'aguantar';
  correr(m, 0.3);
  expect(seVe(m, 0, suya)).toBe(true);
  mia.x = 450; mia.z = 450;
  correr(m, 0.3);
  expect(m.vision[0]![Math.floor(300 / 2) * 256 + Math.floor(315 / 2)]).toBe(1);
  expect(seVe(m, 0, suya)).toBe(false);
});

test('A11 el puesto de piedra da oro, el de madera cambia comida por oro y la primera captura da 500', () => {
  const m = mundoPequeno(), p = nuevoLugar(m, 'puesto', 'P', 2, 300, 300, 10), q = nuevoLugar(m, 'puesto', 'Q', 0, 350, 300, 10);
  p.emplazamiento = 'piedra'; q.emplazamiento = 'madera'; q.comida = 40;
  const t = nuevaTropa(m, 'infanteria', 0, 310, 300);
  aplicar(m, { bando: 0, orden: { tipo: 'capturar', tropas: [t.id], lugar: p.id } });
  correr(m, 8);
  expect(p.bando).toBe(0);
  expect(p.oro).toBeGreaterThanOrEqual(500);
  const antes = p.oro;
  correr(m, 4);
  expect(p.oro).toBeGreaterThan(antes);
  expect(q.oro).toBeGreaterThan(0);
  expect(q.comida).toBeLessThan(40);
});

test('A14 el campamento germano se defiende, no persigue lejos y al vaciarlo da recompensa; la ruina da un objeto al héroe con nivel', () => {
  const m = mundoPequeno(), c = nuevoLugar(m, 'campamento', 'G', 2, 300, 300, 10), r = nuevoLugar(m, 'ruina', 'R', 2, 400, 400, 10);
  const g = nuevaTropa(m, 'infanteria', 2, 300, 302);
  g.casa = c.id;
  const cebo = nuevaTropa(m, 'caballeria', 0, 315, 300);
  correr(m, 1);
  expect(g.objetivo).toBe(cebo.id);
  aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [cebo.id], x: 400, z: 300 } });
  correr(m, 20);
  expect(Math.hypot(g.x - c.x, g.z - c.z)).toBeLessThan(40);
  m.tropas.delete(g.id);
  aplicar(m, { bando: 0, orden: { tipo: 'capturar', tropas: [cebo.id], lugar: c.id } });
  correr(m, 40);
  expect(c.bando).toBe(0);
  expect(c.oro).toBe(300);
  const h = nuevaTropa(m, 'heroe', 0, 380, 400);
  h.nivel = 3;
  aplicar(m, { bando: 0, orden: { tipo: 'entrar', tropas: [h.id], objetivo: r.id } });
  correr(m, 10);
  expect(h.objeto).toBe('amuleto');
});

test('A15 un bando sin ciudades se ve aunque esté lejos', () => {
  const m = mundoPequeno(), suya = nuevaTropa(m, 'heroe', 1, 450, 450);
  correr(m, 0.3);
  expect(seVe(m, 0, suya)).toBe(true);
  nuevoLugar(m, 'ciudad', 'Suya', 1, 470, 470, 20);
  expect(seVe(m, 0, suya)).toBe(false);
});

test('A15 pierde quien se queda sin ciudades y sin héroes', () => {
  const m = mundoPequeno(), ev: Evento[] = [];
  nuevaTropa(m, 'heroe', 1, 400, 400);
  for (let i = 0; i < 25; i++) ev.push(...darPaso(m, [], aplicar));
  expect(m.ganador).toBe(null);
  for (const t of m.tropas.values()) if (t.bando === 1) m.tropas.delete(t.id);
  for (let i = 0; i < 25; i++) ev.push(...darPaso(m, [], aplicar));
  expect(m.ganador).toBe(0);
  expect(ev.some((e) => e.tipo === 'fin')).toBe(true);
});

test('A16 órdenes: atacar, aguantar, patrullar, entrar en edificio, retirarse y explorar (subir a la muralla, en ciudad.test)', () => {
  const m = mundoPequeno(), [c] = m.lugares, t = nuevaTropa(m, 'infanteria', 0, 300, 300), e = nuevaTropa(m, 'campesino', 1, 320, 300);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'atacar', tropas: [t.id], objetivo: e.id } })).toBe('');
  correr(m, 15);
  expect(m.tropas.has(e.id)).toBe(false);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'patrullar', tropas: [t.id], x: 330, z: 300 } })).toBe('');
  correr(m, 20);
  expect(t.ruta.length).toBeGreaterThan(0);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'aguantar', tropas: [t.id] } })).toBe('');
  expect(t.ruta).toHaveLength(0);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'retirar', tropas: [t.id] } })).toBe('');
  correr(m, 90);
  expect(Math.hypot(t.x - c!.x, t.z - c!.z)).toBeLessThan(15);
  const cuartel = c!.edificios.find((x) => x.tipo === 'cuartel')!;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'entrar', tropas: [t.id], objetivo: cuartel.id } })).toBe('');
  correr(m, 10);
  expect(t.dentro).toBe(cuartel.id);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'soltar', tropas: [t.id] } })).toBe('');
  expect(t.dentro).toBe(0);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'explorar', tropas: [t.id] } })).toBe('');
  expect(t.ruta.length).toBeGreaterThan(0);
});

/** Comprueba que no hay valores imposibles. */
function sano(m: Mundo): string {
  for (const l of m.lugares) if (!(l.oro >= 0 && l.comida >= 0 && l.poblacion >= 0 && l.poblacion <= Math.max(l.poblacionMax, 0) && l.lealtad <= 100)) return `lugar ${l.nombre} imposible`;
  for (const t of m.tropas.values()) if (!(Number.isFinite(t.x) && Number.isFinite(t.z) && t.vida > 0 && t.vida <= t.vidaMax && t.x >= 0 && t.z >= 0 && t.x <= 512 && t.z <= 512 && t.racion >= 0)) return `tropa ${t.id} ${t.tipo} imposible`;
  return '';
}

test('Partida simulada de 10 minutos: produce, transporta, recluta, pasa hambre y captura', () => {
  const mapa = generarMapa(4), m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
  tropasIniciales(m);
  const capital = m.lugares.find((l) => l.tipo === 'ciudad' && l.bando === 0)!, ev: Evento[] = [];
  const aldea = m.lugares.filter((l) => l.tipo === 'aldea').sort((a, b) => Math.hypot(a.x - capital.x, a.z - capital.z) - Math.hypot(b.x - capital.x, b.z - capital.z))[0]!;
  const mias = (): number[] => [...m.tropas.values()].filter((t) => t.bando === 0 && t.tipo !== 'mula').map((t) => t.id);
  const caballo = [...m.tropas.values()].find((t) => t.bando === 0 && t.tipo === 'caballeria')!;
  caballo.heroe = 0; caballo.racion = 2;
  const ordenes: Record<number, () => string> = {
    1: () => aplicar(m, { bando: 0, orden: { tipo: 'capturar', tropas: mias().filter((id) => id !== caballo.id), lugar: aldea.id } }),
    2: () => aplicar(m, { bando: 0, orden: { tipo: 'explorar', tropas: [caballo.id] } }),
    5: () => aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: capital.id, que: 'infanteria' } }),
    6: () => aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: capital.id, que: 'arquero' } }),
  };
  let recluta = 0;
  for (let s = 0; s < 600; s++) {
    const o = ordenes[s];
    if (o) expect(o()).toBe('');
    if (s === 80) expect(aplicar(m, { bando: 0, orden: { tipo: 'ruta', lugar: aldea.id, hasta: capital.id, recurso: 'comida' } })).toBe('');
    if (s % 60 === 30 && capital.oro > 80) aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: capital.id, que: 'infanteria' } });
    if (s % 40 === 0 && !caballo.ruta.length && m.tropas.has(caballo.id)) aplicar(m, { bando: 0, orden: { tipo: 'explorar', tropas: [caballo.id] } });
    for (let k = 0; k < 20; k++) ev.push(...darPaso(m, [], aplicar));
    expect(sano(m)).toBe('');
  }
  recluta = ev.filter((e) => e.tipo === 'reclutada').length;
  expect(aldea.bando).toBe(0);
  expect(recluta).toBeGreaterThanOrEqual(3);
  expect(capital.oro + recluta * 60).toBeGreaterThan(400);
  expect(ev.some((e) => e.tipo === 'capturado')).toBe(true);
  expect(capital.comida).toBeGreaterThan(0);
  if (m.tropas.has(caballo.id)) expect(caballo.vida).toBeLessThan(caballo.vidaMax);
}, 240_000);
