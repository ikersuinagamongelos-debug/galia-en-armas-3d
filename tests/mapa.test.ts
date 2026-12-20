import { expect, test } from 'vitest';
import { generarCandidato, generarMapa } from '../src/gen/mapa';
import { relieve } from '../src/gen/relieve';
import { NN, Paso } from '../src/sim/nav/rejilla';

test('la misma semilla da el mismo relieve y otra semilla da otro', () => {
  expect(relieve(5, 65)).toEqual(relieve(5, 65));
  expect(relieve(5, 65)).not.toEqual(relieve(6, 65));
});

test('50 semillas dan mapas válidos, con ríos, bosques y capitales unidas', () => {
  let validas = 0, conCanon = 0;
  for (let s = 1; s <= 50; s++) {
    const m = generarMapa(s);
    const { fallo } = generarCandidato(m.semilla);
    if (!fallo) validas++;
    if (m.canon) conCanon++;
    expect(m.rios.length).toBeGreaterThanOrEqual(1);
    expect(m.arboles.length).toBeGreaterThan(400);
  }
  console.info('válidas', validas, 'con cañón', conCanon);
  expect(validas).toBe(50);
}, 240_000);

test('el agua honda y las paredes del cañón no se pisan, los vados sí', () => {
  const m = generarMapa(3), cuenta = [0, 0, 0, 0];
  for (const v of m.terreno.paso) cuenta[v]!++;
  expect(cuenta[Paso.NoSePasa]).toBeGreaterThan(0);
  expect(cuenta[Paso.Vado]).toBeGreaterThan(0);
  expect(cuenta[Paso.Suelo]! + cuenta[Paso.Bosque]! + cuenta[Paso.Vado]!).toBeGreaterThan(NN * NN * 0.5);
}, 30_000);
