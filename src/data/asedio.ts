/** Números del asedio (docs/diseno/ciudad.md 4.8). Tiempos en segundos, distancias en metros. */
export const ASEDIO = {
  /** Parte del ataque que hace cada tipo contra tramos, torres y puertas. Los arqueros no hacen nada a la piedra. */
  contraPieza: { ariete: 1, infanteria: 0.12, lancero: 0.1, elite: 0.2, heroe: 0.15, caballeria: 0.06 } as Record<string, number>,
  /** La piedra aguanta más: el daño a la pieza se divide por esto según su nivel. */
  dureza: { 1: 1, 2: 1.4, 3: 1.9 } as Record<number, number>,
  /** Las torres disparan solas a lo que esté a tiro. */
  torre: { alcance: 28, dano: 7, recarga: 2.5 },
  /** Los puestos disparan una flecha por cada tropa suya cerca, hasta 'max'. */
  puesto: { alcance: 24, dano: 5, recarga: 2.5, max: 4 },
  /** Escala de asalto: segundos que tardan en apoyarla al pie del tramo y quién puede llevarla. */
  escala: { segundos: 8, puedenLlevar: ['infanteria', 'lancero', 'elite', 'heroe'] as string[] },
  /** Oro por punto de vida al reparar; mejorar cuesta el 'coste' del nivel por cada pieza, dividido por esto. */
  oroPorVida: 0.4, piezasPorCoste: 8,
};
