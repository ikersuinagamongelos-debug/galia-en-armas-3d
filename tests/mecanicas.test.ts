import { expect, test } from 'vitest';
import { aplicar } from '../src/sim/aplicar';
import { nuevaTropa } from '../src/sim/crear';
import { dano } from '../src/sim/sistemas/combate';
import { correr, mundoPequeno } from './ayuda';

test('A6 no hay orden para construir edificios nuevos; las defensas sí existen', () => {
  const m = mundoPequeno();
  expect(aplicar(m, { bando: 0, orden: { tipo: 'reclutar', lugar: m.lugares[0]!.id, que: 'cuartel' } })).not.toBe('');
});

test('A7 una aldea neutral cae en unos 3 s; un foro sin defensores en unos 40 s; con defensores no baja', () => {
  const m = mundoPequeno(), [c, a] = m.lugares;
  a!.bando = 2;
  const t = nuevaTropa(m, 'infanteria', 1, a!.x + 10, a!.z);
  expect(aplicar(m, { bando: 1, orden: { tipo: 'capturar', tropas: [t.id], lugar: a!.id } })).toBe('');
  correr(m, 8);
  expect(a!.bando).toBe(1);
  const ts = [0, 1, 2].map((k) => nuevaTropa(m, 'infanteria', 1, c!.x + 30 + k, c!.z + 9));
  const defensor = nuevaTropa(m, 'campesino', 0, c!.x, c!.z + 14);
  aplicar(m, { bando: 1, orden: { tipo: 'capturar', tropas: ts.map((x) => x.id), lugar: c!.id } });
  correr(m, 12);
  expect(c!.lealtad).toBeGreaterThan(95);
  m.tropas.delete(defensor.id);
  correr(m, 20);
  expect(c!.lealtad).toBeLessThan(70);
  expect(c!.bando).toBe(0);
  correr(m, 30);
  expect(c!.bando).toBe(1);
});

test('A8 el héroe une hasta 50 tropas, el ejército marcha al paso del más lento y la formación da armadura parada', () => {
  const m = mundoPequeno(), h = nuevaTropa(m, 'heroe', 0, 300, 300);
  const ts = Array.from({ length: 55 }, (_, k) => nuevaTropa(m, k ? 'infanteria' : 'caballeria', 0, 300 + (k % 10), 305 + Math.floor(k / 10)));
  expect(aplicar(m, { bando: 0, orden: { tipo: 'unir', tropas: ts.map((t) => t.id), heroe: h.id } })).toBe('');
  expect(ts.filter((t) => t.heroe === h.id)).toHaveLength(50);
  aplicar(m, { bando: 0, orden: { tipo: 'mover', tropas: [h.id, ts[0]!.id], x: 400, z: 300 } });
  correr(m, 5);
  expect(ts[0]!.x - 300).toBeLessThan(3.4 * 5 + 1); // el jinete va al paso de la infantería
  aplicar(m, { bando: 0, orden: { tipo: 'aguantar', tropas: [h.id] } });
  const enemigo = nuevaTropa(m, 'infanteria', 1, 0, 0), sin = dano(m, enemigo, ts[5]!);
  aplicar(m, { bando: 0, orden: { tipo: 'formar', heroe: h.id, formacion: 'bloque' } });
  expect(dano(m, enemigo, ts[5]!)).toBeLessThan(sin);
});

test('A9 al luchar se sube de nivel: +5 de vida la tropa, +20 el héroe, y se pega más fuerte a los de menos nivel', () => {
  const m = mundoPequeno(), h = nuevaTropa(m, 'heroe', 0, 380, 380), t = nuevaTropa(m, 'elite', 0, 302, 300);
  aplicar(m, { bando: 0, orden: { tipo: 'unir', tropas: [t.id], heroe: h.id } });
  for (let k = 0; k < 12; k++) nuevaTropa(m, 'campesino', 1, 304 + (k % 3), 300 + Math.floor(k / 3));
  correr(m, 40);
  expect(t.nivel).toBeGreaterThan(1);
  expect(t.vidaMax).toBe(160 + 5 * (t.nivel - 1));
  const r = nuevaTropa(m, 'infanteria', 1, 0, 0), novato = nuevaTropa(m, 'elite', 0, 1, 0);
  expect(dano(m, t, r)).toBeGreaterThan(dano(m, novato, r));
  expect(h.experiencia + (h.nivel - 1) * 100).toBeGreaterThan(0);
});

test('A12 cada tipo tiene su especialidad: lancero contra jinete, hacha fuerte, arquero salpica', () => {
  const m = mundoPequeno();
  const lancero = nuevaTropa(m, 'lancero', 0, 0, 0), infante = nuevaTropa(m, 'infanteria', 0, 0, 0), jinete = nuevaTropa(m, 'caballeria', 1, 0, 0);
  expect(dano(m, lancero, jinete)).toBeGreaterThan(dano(m, infante, jinete));
  const hacha = nuevaTropa(m, 'elite', 1, 0, 0), pretoriano = nuevaTropa(m, 'elite', 0, 0, 0), arquero = nuevaTropa(m, 'arquero', 0, 0, 0);
  expect(dano(m, hacha, infante)).toBeGreaterThan(dano(m, pretoriano, infante));
  expect(dano(m, arquero, hacha)).toBeGreaterThan(dano(m, arquero, pretoriano) * 1.1);
  const a = nuevaTropa(m, 'arquero', 0, 200, 200);
  const b1 = nuevaTropa(m, 'infanteria', 1, 215, 200), b2 = nuevaTropa(m, 'infanteria', 1, 215.8, 200.5);
  b1.postura = b2.postura = 'aguantar'; a.postura = 'aguantar';
  a.objetivo = b1.id;
  correr(m, 1);
  expect(b2.vida).toBeLessThan(b2.vidaMax);
});

test('A13 el sacerdote cura; la ira de Júpiter daña; el druida vuelve invisibles a los suyos', () => {
  const m = mundoPequeno(), s = nuevaTropa(m, 'sanador', 0, 300, 300), herido = nuevaTropa(m, 'infanteria', 0, 303, 300);
  herido.vida = 50;
  correr(m, 4);
  expect(herido.vida).toBeGreaterThan(50);
  const e = nuevaTropa(m, 'infanteria', 1, 350, 300);
  e.postura = 'aguantar';
  expect(aplicar(m, { bando: 0, orden: { tipo: 'hechizo', tropa: s.id, x: 350, z: 300 } })).toBe('');
  correr(m, 2);
  expect(e.vida).toBeLessThan(e.vidaMax - 50);
  const d = nuevaTropa(m, 'sanador', 1, 100, 300), g = nuevaTropa(m, 'infanteria', 1, 104, 300);
  correr(m, 0.1);
  expect(aplicar(m, { bando: 1, orden: { tipo: 'hechizo', tropa: d.id, x: 0, z: 0 } })).toBe('');
  expect(g.invisible).toBeGreaterThan(0);
});
