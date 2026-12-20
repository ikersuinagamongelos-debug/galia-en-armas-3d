import { expect, test } from 'vitest';
import { DIFICULTADES, type Dificultad } from '../src/data/ia';
import { partidaIA, semillasDistintas, type ResultadoIA } from './partidaIA';

/**
 * IA contra IA sin pantalla (plan/bloque-7.md). Con `npm test` se juega una partida corta; la prueba completa,
 * 10 partidas por dificultad, va con `npm run ia` porque tarda varios minutos.
 */
const entorno = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const completa = entorno.IA_COMPLETA as Dificultad | undefined;

/** Lo que tiene que cumplir cada partida: no se bloquea y la IA usa arietes, mulas y guarnición. */
function revisar(r: ResultadoIA): void {
  expect(r.ordenesMalas / Math.max(1, r.ordenes), `semilla ${r.semilla}: demasiadas órdenes rechazadas`).toBeLessThan(0.25);
  expect(r.arietes[0]! + r.arietes[1]!, `semilla ${r.semilla}: sin arietes`).toBeGreaterThan(0);
  expect(r.mulas[0]! + r.mulas[1]!, `semilla ${r.semilla}: sin mulas`).toBeGreaterThan(0);
  expect(r.guarnicion[0]! + r.guarnicion[1]!, `semilla ${r.semilla}: sin guarnición`).toBeGreaterThan(0);
}

test.skipIf(!!completa)('IA contra IA: una partida normal acaba con ganador entre 10 y 40 minutos', () => {
  const r = partidaIA(2, 'normal', 40);
  revisar(r);
  expect(r.ganador).not.toBe(null);
  expect(r.minutos).toBeGreaterThanOrEqual(10);
  expect(r.minutos).toBeLessThanOrEqual(40);
}, 300_000);

test.skipIf(!completa || !DIFICULTADES.includes(completa))(`IA contra IA: 10 partidas en ${completa}`, () => {
  const rs = semillasDistintas(10).map((s) => partidaIA(s, completa!, 40));
  for (const r of rs) console.info(`${completa} semilla ${r.semilla}: gana ${r.ganador ?? 'nadie'} en ${r.minutos.toFixed(1)} min · arietes ${r.arietes} · mulas ${r.mulas} · guarnición ${r.guarnicion}`);
  for (const r of rs) revisar(r);
  const acabadas = rs.filter((r) => r.ganador !== null);
  expect(acabadas.length, 'todas acaban antes de 40 minutos').toBe(rs.length);
  for (const r of rs) expect(r.minutos, `semilla ${r.semilla} dura poco`).toBeGreaterThanOrEqual(10);
  const romanas = rs.filter((r) => r.ganador === 0).length;
  expect(romanas).toBeGreaterThanOrEqual(3);
  expect(romanas).toBeLessThanOrEqual(7);
}, 3_600_000);
