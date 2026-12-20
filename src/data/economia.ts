/** Economía, población, ración, mulas y captura (docs/MECANICAS.md, nivel A). Tiempos en pasos de 1/20 s. */
export const S = 20; // pasos por segundo
export const ECONOMIA = {
  cadaProduccion: 2 * S, porDiezHabitantes: 1,
  poblacionInicialCiudad: 100, poblacionInicialAldea: 60, baseCiudad: 40, baseAldea: 30, porCasa: 10,
  crecerCada: 10 * S, comidaPorCrecer: 2,
  oroInicial: { capital: 400, ciudad: 150, aldea: 0, puesto: 0 }, comidaInicial: { capital: 300, ciudad: 100, aldea: 120, puesto: 0 },
  colaMax: 6, campesinosLlamada: 5,
};
export const RACION = { cada: 12 * S, hambreCada: 2 * S, hambreDano: 1, hambreMinimo: 0.15, repostarCada: S, distanciaLugar: 8, distanciaMula: 12 };
export const MULAS = { cargas: [100, 500, 1000], rutaCada: 30 * S, rutaMinimo: 100, rutaCarga: 500, robarDistancia: 4, escoltaDistancia: 10 };
export const CAPTURA = {
  radio: 16, segundosNeutral: 3, segundosAldea: 15, segundosForo: 40, recupera: 0.05, trasCaptura: 30,
};
export const PUESTOS = { oroPiedra: 8, oroGuardadoPiedra: 2000, premioPrimera: 500, cambioComida: 4, cambioOro: 2 };
export const RECLUTA: Record<string, { edificio: 'cuartel' | 'establo' | 'templo' | 'arena' | 'taller'; segundos: number }> = {
  infanteria: { edificio: 'cuartel', segundos: 8 }, arquero: { edificio: 'cuartel', segundos: 9 }, lancero: { edificio: 'cuartel', segundos: 10 },
  elite: { edificio: 'cuartel', segundos: 16 }, caballeria: { edificio: 'establo', segundos: 14 }, sanador: { edificio: 'templo', segundos: 14 },
  heroe: { edificio: 'arena', segundos: 25 }, ariete: { edificio: 'taller', segundos: 40 },
};
export const NEUTRALES = { guardias: 6, alejarseMax: 35, premioCampamento: 300, nivelRuina: 3 };
/** Herrería: cada nivel cuesta lo indicado; las armas suben el ataque y las armaduras, la armadura. */
export const HERRERIA = { armas: { costes: [250, 500], porNivel: 0.12 }, armaduras: { costes: [250, 500], porNivel: 1 } };
/** Taberna: comprar comida con oro. Reparar edificios: oro por punto de vida. */
export const TABERNA = { oro: 60, comida: 100 };
export const REPARAR = { oroPorVidaEdificio: 0.25 };
