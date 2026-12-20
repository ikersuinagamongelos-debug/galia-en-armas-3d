/** Niveles de muralla (docs/diseno/ciudad.md). Alturas y grosores en metros. */
export const NIVELES_MURALLA = {
  1: { nombre: 'Empalizada', altura: 4.2, grosor: 3, vidaTramo: 600, vidaTorre: 800, vidaPuerta: 700, coste: 0 },
  2: { nombre: 'Muro galo', altura: 5.6, grosor: 3.4, vidaTramo: 1200, vidaTorre: 1500, vidaPuerta: 1300, coste: 400 },
  3: { nombre: 'Sillería', altura: 7, grosor: 3.8, vidaTramo: 2000, vidaTorre: 2600, vidaPuerta: 2200, coste: 900 },
} as const;
export const MURALLA = {
  sobreTorre: 2.6, ladoTorre: 5.4, anchoPuerta: 5, bloque: 3, cimiento: 1.6,
  plazasTramo: 4, plazasTorre: 6, largoEscalera: 8,
  arribaAlcance: 1.3, arribaDano: 1.2, arribaFlechasRecibidas: 0.5,
};
export const CIUDAD = { radioCapital: 40, radioCiudad: 34, radioAldea: 26, ladosMin: 12, ladosMax: 18, margenMuro: 6 };
