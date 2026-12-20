import { expect, test } from 'vitest';
import { generarMapa } from '../src/gen/mapa';
import { mirar } from '../src/sim/sistemas/vision';
import { celdaDe, NA, NN, type Terreno } from '../src/sim/nav/rejilla';

const llano = (): Terreno => ({ alturas: new Float32Array(NA * NA), agua: new Float32Array(NA * NA).fill(-1), bosque: new Uint8Array(NN * NN), paso: new Uint8Array(NN * NN).fill(1) });

test('en llano se ve en círculo y lo lejano sigue sin explorar', () => {
  const v = new Uint8Array(NN * NN);
  mirar(v, llano(), 256, 256, 26);
  expect(v[celdaDe(256, 256)]).toBe(2);
  expect(v[celdaDe(276, 256)]).toBe(2);
  expect(v[celdaDe(320, 256)]).toBe(0);
});

test('una loma tapa lo que hay detrás', () => {
  const t = llano();
  for (let j = 0; j < NA; j++) for (let i = 270; i < 274; i++) t.alturas[j * NA + i] = 12;
  const v = new Uint8Array(NN * NN);
  mirar(v, t, 256, 256, 30);
  expect(v[celdaDe(266, 256)]).toBe(2);
  expect(v[celdaDe(282, 256)]).toBe(0);
});

test('en un mapa real el ojo funciona', () => {
  const m = generarMapa(4), v = new Uint8Array(NN * NN);
  mirar(v, m.terreno, m.inicios[0]![0], m.inicios[0]![1], 26);
  expect(v.reduce((s, x) => s + (x === 2 ? 1 : 0), 0)).toBeGreaterThan(100);
});
