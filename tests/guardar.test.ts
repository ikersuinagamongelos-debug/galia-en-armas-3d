import { expect, test } from 'vitest';
import { aTexto, deTexto } from '../src/juego/guardar';
import { aplicar } from '../src/sim/aplicar';
import { crearMundo, tropasIniciales } from '../src/sim/crear';
import { darPaso } from '../src/sim/paso';
import { generarMapa } from '../src/gen/mapa';
import { mundoPequeno } from './ayuda';
import { HERRERIA, TABERNA } from '../src/data/economia';

test('R6 guardar y cargar deja la partida igual y sigue igual que sin guardar', () => {
  const mapa = generarMapa(5), a = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
  tropasIniciales(a);
  for (let i = 0; i < 400; i++) darPaso(a, [], aplicar);
  const texto = aTexto(a), b = deTexto(texto, mapa.semilla, mapa.terreno);
  expect(aTexto(b)).toBe(texto);
  for (let i = 0; i < 400; i++) { darPaso(a, [], aplicar); darPaso(b, [], aplicar); }
  expect(aTexto(b)).toBe(aTexto(a));
  expect(texto.length).toBeLessThan(2_000_000);
});

test('R5 herrería, taberna y reparar edificios', () => {
  const m = mundoPequeno(), c = m.lugares[0]!;
  c.oro = 2000;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mejorar', lugar: c.id, que: 'armas' } })).toBe('Hace falta herrería');
  c.edificios.push({ id: m.siguienteId++, tipo: 'herreria', x: 120, z: 110, giro: 0, vida: 1200, vidaMax: 1200, dentro: [] });
  c.edificios.push({ id: m.siguienteId++, tipo: 'taberna', x: 80, z: 110, giro: 0, vida: 500, vidaMax: 1000, dentro: [] });
  expect(aplicar(m, { bando: 0, orden: { tipo: 'mejorar', lugar: c.id, que: 'armas' } })).toBe('');
  expect(m.mejoras[0]!.armas).toBe(1);
  expect(c.oro).toBe(2000 - HERRERIA.armas.costes[0]!);
  const comida = c.comida;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'comprar', lugar: c.id, que: 'comida' } })).toBe('');
  expect(c.comida).toBe(comida + TABERNA.comida);
  const taberna = c.edificios.find((e) => e.tipo === 'taberna')!;
  expect(aplicar(m, { bando: 0, orden: { tipo: 'reparar', lugar: c.id, que: String(taberna.id) } })).toBe('');
  expect(taberna.vida).toBe(taberna.vidaMax);
});
