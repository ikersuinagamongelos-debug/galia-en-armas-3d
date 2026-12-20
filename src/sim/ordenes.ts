import type { Capa, Mundo, Recurso } from './mundo';

/** Única forma de cambiar la partida desde fuera. La usan igual el jugador y la IA, así la IA no hace trampas. */
export type Orden =
  | { tipo: 'mover' | 'avanzar' | 'patrullar'; tropas: number[]; x: number; z: number; capa?: Capa }
  | { tipo: 'atacar' | 'entrar'; tropas: number[]; objetivo: number }
  | { tipo: 'capturar'; tropas: number[]; lugar: number }
  | { tipo: 'guarnecer' | 'escalar'; tropas: number[]; pieza: number }
  | { tipo: 'aguantar' | 'retirar' | 'soltar'; tropas: number[] }
  | { tipo: 'unir'; tropas: number[]; heroe: number }
  | { tipo: 'formar'; heroe: number; formacion: 'linea' | 'bloque' | 'alas' }
  | { tipo: 'reclutar' | 'mejorar' | 'reparar' | 'cancelar' | 'comprar'; lugar: number; que: string }
  | { tipo: 'mula'; lugar: number; hasta: number; recurso: Recurso; cantidad: number; seguir?: boolean }
  | { tipo: 'ruta'; lugar: number; hasta: number | null; recurso: Recurso }
  | { tipo: 'puerta'; pieza: number; abrir: boolean }
  | { tipo: 'explorar'; tropas: number[] }
  | { tipo: 'hechizo'; tropa: number; x: number; z: number };

export interface OrdenDada { bando: 0 | 1; orden: Orden }
/** Comprueba y aplica una orden. Devuelve '' si vale o el motivo, en español, para enseñarlo al jugador. */
export type Aplicar = (m: Mundo, o: OrdenDada) => string;
