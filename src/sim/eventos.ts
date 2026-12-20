/** Lo que la simulación cuenta hacia fuera en cada paso. render, ui y sonido lo leen; nunca al revés. */
export type Evento =
  | { tipo: 'golpe' | 'muerte' | 'nivel' | 'cura'; tropa: number }
  | { tipo: 'flecha'; desde: [number, number, number]; hasta: [number, number, number] } // x, capa, z
  | { tipo: 'brecha' | 'danada' | 'mejorada' | 'escala'; pieza: number }
  | { tipo: 'reclutada'; tropa: number; lugar: number }
  | { tipo: 'capturado' | 'atacado'; lugar: number; por: number }
  | { tipo: 'hambre'; tropas: number }
  | { tipo: 'mulaPerdida'; tropa: number }
  | { tipo: 'hechizo'; cual: 'rayo' | 'niebla'; x: number; z: number }
  | { tipo: 'fin'; ganador: number };
