import type { Mundo } from '../sim/mundo';
import type { Orden } from '../sim/ordenes';

/** Modos que esperan un toque en el mapa para completar una orden. */
export type Modo = 'capturar' | 'escalar' | 'romper' | 'hechizo';

/** Lo que la interfaz puede leer y hacer. La monta `juego`; la interfaz solo manda órdenes. */
export interface Contexto {
  readonly mundo: Mundo;
  readonly jugador: 0 | 1;
  readonly reloj: { velocidad: number; pausa: boolean };
  /** Manda una orden del jugador. Devuelve '' o el motivo; si hay motivo ya se ha avisado. */
  mandar(o: Orden): string;
  avisar(texto: string): void;
  seleccion: number[];
  elegir(ids: number[]): void;
  modo: Modo | null;
  ponerModo(m: Modo | null): void;
  centrar(x: number, z: number): void;
  /** Lugar cuyas cuentas enseña la barra de arriba. */
  lugarFoco: number;
  abrirMenu(): void;
}
