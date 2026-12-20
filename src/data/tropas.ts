/** Números de cada tipo de tropa. Velocidad en m/s, alcance en metros, recarga en segundos. */
export interface DatosTropa { vida: number; ataque: number; armadura: number; alcance: number; recarga: number; velocidad: number; vision: number; coste: number; comida: number }
export const TROPAS: Record<'infanteria' | 'arquero' | 'lancero' | 'elite' | 'caballeria' | 'sanador' | 'heroe' | 'campesino' | 'mula' | 'ariete', DatosTropa> = {
  infanteria: { vida: 100, ataque: 12, armadura: 4, alcance: 1.6, recarga: 1.2, velocidad: 3.4, vision: 24, coste: 60, comida: 20 },
  arquero: { vida: 70, ataque: 9, armadura: 1, alcance: 26, recarga: 2, velocidad: 3.4, vision: 30, coste: 70, comida: 20 },
  lancero: { vida: 120, ataque: 10, armadura: 6, alcance: 2.4, recarga: 1.4, velocidad: 3.1, vision: 24, coste: 80, comida: 20 },
  elite: { vida: 160, ataque: 20, armadura: 8, alcance: 1.8, recarga: 1.3, velocidad: 3.2, vision: 24, coste: 150, comida: 20 },
  caballeria: { vida: 150, ataque: 15, armadura: 5, alcance: 2, recarga: 1.4, velocidad: 6.5, vision: 30, coste: 160, comida: 20 },
  sanador: { vida: 60, ataque: 3, armadura: 1, alcance: 10, recarga: 2, velocidad: 3.2, vision: 26, coste: 120, comida: 20 },
  heroe: { vida: 400, ataque: 24, armadura: 10, alcance: 2, recarga: 1.1, velocidad: 4.2, vision: 34, coste: 400, comida: 20 },
  campesino: { vida: 40, ataque: 3, armadura: 0, alcance: 1.4, recarga: 1.5, velocidad: 3.3, vision: 20, coste: 0, comida: 20 },
  mula: { vida: 80, ataque: 0, armadura: 2, alcance: 0, recarga: 9, velocidad: 3.6, vision: 18, coste: 20, comida: 20 },
  ariete: { vida: 600, ataque: 80, armadura: 12, alcance: 3, recarga: 3, velocidad: 1.6, vision: 16, coste: 300, comida: 0 },
};
