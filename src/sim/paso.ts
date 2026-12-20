import type { Evento } from './eventos';
import type { Mundo } from './mundo';
import type { OrdenDada } from './ordenes';
import { movimiento } from './sistemas/movimiento';
import { mulas } from './sistemas/mulas';
import { poblacion } from './sistemas/poblacion';
import { produccion } from './sistemas/produccion';
import { racion } from './sistemas/racion';
import { reclutar } from './sistemas/reclutar';
import { vecinos } from './vecinos';
import { captura } from './sistemas/captura';
import { combate } from './sistemas/combate';
import { asedio } from './sistemas/asedio';
import { escalas } from './sistemas/escalas';
import { defensas } from './sistemas/defensas';
import { curar } from './sistemas/curar';
import { ejercitos } from './sistemas/formacion';
import { neutrales } from './sistemas/neutrales';
import { objetivos } from './sistemas/objetivos';
import { separacion } from './sistemas/separacion';
import { victoria } from './sistemas/victoria';
import { vision } from './sistemas/vision';

/** Cada sistema hace una sola cosa, en su archivo de src/sim/sistemas, y recibe el mundo entero. */
export type Sistema = (m: Mundo, ev: Evento[]) => void;
/** Orden fijo de los sistemas. Añádelos aquí según se creen; el orden importa para que la partida se repita igual. */
export const SISTEMAS: Sistema[] = [
  vecinos, ejercitos, movimiento, separacion, objetivos, combate, asedio, escalas, defensas, curar, racion,
  produccion, poblacion, reclutar, mulas, captura, neutrales, vision, victoria,
];

/** Avanza un paso fijo. `aplicar` llega de src/sim/aplicar.ts cuando exista. */
export function darPaso(m: Mundo, ordenes: OrdenDada[], aplicar: (m: Mundo, o: OrdenDada) => string, sistemas = SISTEMAS): Evento[] {
  const ev: Evento[] = [];
  for (const o of ordenes) aplicar(m, o);
  for (const s of sistemas) s(m, ev);
  m.paso++;
  return ev;
}
