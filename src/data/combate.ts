import { S } from './economia';

/** Combate, niveles, héroes, formaciones y magia. */
export const COMBATE = {
  armaduraFactor: 0.5, ventajaNivel: 0.04, salpicaArquero: 0.5, radioSalpica: 1.6,
  lanceroQuieto: 4, lanceroContraCaballo: 1.5, devuelvePretoriano: 0.2, golpeHacha: 1.6, hachaContraFlechas: 1.3,
  cargaPasos: 3 * S, cargaFactor: 2, buscarCada: S / 2, perseguirCada: S,
};
export const NIVELES = { experienciaNivel: 100, vidaTropa: 5, vidaHeroe: 20, xpMuerte: 12, xpPorNivelRival: 6, parteHeroe: 0.25 };
export const HEROE = { maxTropas: 50 };
export const FORMACIONES = {
  linea: { ataque: 2, armadura: 2, alcance: 1.2 }, bloque: { ataque: 0, armadura: 6, alcance: 1 }, alas: { ataque: 4, armadura: 0, alcance: 1.2 },
} as const;
export const CURAR = { cada: 2 * S, cantidad: 6, radio: 10, dentroPorSegundo: 2, comidaPorDiez: 1 };
export const MAGIA = {
  rayo: { radio: 6, dano: 60, recarga: 30 * S, espera: S },
  niebla: { radio: 10, pasos: 10 * S, recarga: 40 * S },
};
export const OBJETOS = { amuleto: { ataque: 1.2 } };
