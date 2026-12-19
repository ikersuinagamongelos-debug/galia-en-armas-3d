import { expect, test } from 'vitest';
import { darPaso } from '../src/sim/paso';
import type { Mundo } from '../src/sim/mundo';
test('el paso aplica primero las órdenes y luego los sistemas, en orden', () => {
  const m = { paso: 0 } as Mundo, r: string[] = [];
  darPaso(m, [{ bando: 0, orden: { tipo: 'aguantar', tropas: [] } }], () => (r.push('orden'), ''), [() => r.push('a'), () => r.push('b')]);
  expect(r).toEqual(['orden', 'a', 'b']);
  expect(m.paso).toBe(1);
});
