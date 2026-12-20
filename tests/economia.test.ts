import { expect, test } from 'vitest';
import { correr, mundoPequeno } from './ayuda';
import { aplicar } from '../src/sim/aplicar';
import { nuevaTropa } from '../src/sim/crear';

test('A1 las aldeas producen comida y las ciudades oro, según su población', () => {
  const m = mundoPequeno(), [c, a] = m.lugares;
  correr(m, 10.05);
  expect(c!.oro).toBe(60); // 10 por cada 2 s con 100 habitantes: en los pasos 0, 2, 4, 6, 8 y 10 s
  expect(a!.comida).toBe(36 - 4); // 6 cosechas de 6, menos 2 crecimientos de población a 2 de comida
});

test('A2 cada lugar guarda lo suyo y solo gasta lo suyo', () => {
  const m = mundoPequeno(), [c, a] = m.lugares;
  a!.oro = 500; c!.oro = 0;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: c!.id, que: 'infanteria' } })).toBe('Falta oro');
  expect(a!.oro).toBe(500);
});

test('A3 la mula lleva la carga de la aldea a la ciudad y la ruta automática manda mulas solas', () => {
  const m = mundoPequeno(), [c, a] = m.lugares;
  a!.comida = 600;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mula', lugar: a!.id, hasta: c!.id, recurso: 'comida', cantidad: 500 } })).toBe('');
  expect(a!.comida).toBe(100);
  correr(m, 45);
  expect(c!.comida).toBeGreaterThan(450);
  expect(aplicar(m, { bando: 0, orden: { tipo: 'ruta', lugar: a!.id, hasta: c!.id, recurso: 'comida' } })).toBe('');
  a!.comida = 300;
  const antes = c!.comida;
  correr(m, 80);
  expect(c!.comida).toBeGreaterThan(antes + 250);
});

test('A3 el enemigo roba la mula que va sin escolta y se pierde la carga', () => {
  const m = mundoPequeno(), [c, a] = m.lugares;
  a!.comida = 100;
  aplicar(m, { bando: 0, orden: { tipo: 'mula', lugar: a!.id, hasta: c!.id, recurso: 'comida', cantidad: 100 } });
  const mula = [...m.tropas.values()].find((t) => t.tipo === 'mula')!;
  nuevaTropa(m, 'infanteria', 1, mula.x - 2, mula.z);
  correr(m, 1);
  expect(mula.bando).toBe(1);
});

test('A4 reclutar gasta un habitante; la población crece con comida; se llaman campesinos', () => {
  const m = mundoPequeno(), [c, a] = m.lugares;
  c!.oro = 100; c!.comida = 50;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: c!.id, que: 'infanteria' } })).toBe('');
  expect(c!.poblacion).toBe(99);
  correr(m, 9);
  expect([...m.tropas.values()].some((t) => t.tipo === 'infanteria')).toBe(true);
  correr(m, 21);
  expect(c!.poblacion).toBeGreaterThan(99);
  const enAldea = a!.poblacion;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: a!.id, que: 'campesinos' } })).toBe('');
  expect(a!.poblacion).toBe(enAldea - 5);
  const p = c!.poblacion;
  correr(m, 50);
  expect(c!.poblacion).toBeGreaterThan(p + 3);
});

test('A5 sin ración la tropa pierde vida poco a poco, sin morir, y repone en su ciudad', () => {
  const m = mundoPequeno(), t = nuevaTropa(m, 'infanteria', 0, 300, 300);
  t.racion = 1;
  correr(m, 13);
  expect(t.racion).toBe(0);
  correr(m, 200);
  expect(t.vida).toBeLessThan(t.vidaMax);
  expect(t.vida).toBeGreaterThanOrEqual(t.vidaMax * 0.15);
  m.lugares[0]!.comida = 100;
  t.x = 100; t.z = 110;
  correr(m, 2);
  expect(t.racion).toBe(20);
}, 30_000);
