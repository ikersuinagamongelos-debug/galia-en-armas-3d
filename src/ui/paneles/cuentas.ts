import { TEXTOS } from '../../data/textos';
import type { Lugar } from '../../sim/mundo';
import { el } from '../dom';
import { ICONOS } from '../iconos';

/** Fila con el oro, la comida y la gente de un lugar (A2: cada lugar tiene su almacén). */
export function cuentas(l: Lugar): HTMLElement {
  const f = el('div', 'cuentas');
  f.innerHTML = `<span title="${TEXTOS.oro}">${ICONOS.oro}${Math.floor(l.oro)}</span><span title="${TEXTOS.comida}">${ICONOS.comida}${Math.floor(l.comida)}</span><span title="${TEXTOS.poblacion}">${ICONOS.gente}${l.poblacion}/${l.poblacionMax}</span>`;
  return f;
}
export const firmaCuentas = (l: Lugar): string => `${Math.floor(l.oro)}|${Math.floor(l.comida)}|${l.poblacion}|${l.poblacionMax}|${l.bando}`;

/** Título de sección dentro de un panel. */
export const seccion = (texto: string): HTMLElement => el('h3', '', texto);
export const nota = (texto: string): HTMLElement => el('p', 'nota', texto);
