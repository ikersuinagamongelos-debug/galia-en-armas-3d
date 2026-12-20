import { DIFICULTAD, DIFICULTADES, type Dificultad } from '../../data/ia';
import type { Mundo } from '../mundo';

export type Fase = 'crecer' | 'reunir' | 'marchar' | 'asedio' | 'tomar';
/** Memoria de la IA de un bando. Vive fuera del mundo, como la cabeza del jugador: si se pierde, la IA vuelve a empezar desde 'reunir'. */
export interface EstadoIA {
  bando: 0 | 1; dificultad: Dificultad;
  fase: Fase; desde: number; // paso en que empezó la fase
  objetivo: number; // lugar que ataca o toma
  puerta: number; tramo: number; // piezas del asedio
  fuerzaSalida: number; // fuerza del ejército al salir, para saber cuándo retirarse
  ultima: number; // paso de la última orden al ejército
  explorador: number; ultimaExploracion: number; ultimaMula: number;
  turno: number; // cuántas veces ha pensado: reparte las reclutas
  descartes: Record<number, number>; // lugar → paso hasta el que no se intenta (no se llega a sus puertas)
  fracasos: number; // ataques seguidos que acabaron en retirada: cada uno pide un ejército mayor
  motivo: string; // por qué cambió de fase la última vez (para depurar)
}

export function crearIA(bando: 0 | 1, dificultad: Dificultad): EstadoIA {
  return { bando, dificultad, fase: 'crecer', desde: 0, objetivo: 0, puerta: 0, tramo: 0, fuerzaSalida: 0, ultima: -1e9, explorador: 0, ultimaExploracion: -1e9, ultimaMula: -1e9, turno: 0, descartes: {}, fracasos: 0, motivo: '' };
}

/** La dificultad cambia los ingresos del bando de la IA. Se pone al crear la partida y se guarda con ella. */
export function ponerDificultad(m: Mundo, ia: EstadoIA): void {
  m.mejoras[ia.bando]!.ingresos = DIFICULTAD[ia.dificultad].ingresos;
}

/** Dificultad de una partida guardada: sale de los ingresos que tiene el bando de la IA. */
export function dificultadDe(m: Mundo, bando: 0 | 1): Dificultad {
  const i = m.mejoras[bando]?.ingresos ?? 0;
  return DIFICULTADES.find((d) => DIFICULTAD[d].ingresos === i) ?? 'normal';
}

export function cambiarFase(m: Mundo, ia: EstadoIA, fase: Fase, motivo = ''): void {
  ia.fase = fase; ia.motivo = motivo; ia.desde = m.paso; ia.ultima = -1e9;
}
