/** Números del terreno y de la visión. Ver docs/diseno/mapa.md y niebla.md. */
export const MAPA = {
  alturaColinas: 16, alturaMontes: 62, escalaColinas: 170, escalaMontes: 260,
  gotasErosion: 24000,
  rios: [1, 3] as const, anchoRio: [4, 7] as const, hondoRio: 2.4, hondoVado: 0.45, separacionVados: 70,
  anchoCanon: 6, paredCanon: 9, largoCanon: 110,
  pendienteMax: Math.tan((38 * Math.PI) / 180), aguaMaxPisable: 0.6,
  arbolesMax: 3200, intentosSemilla: 20,
};
export const VISION = { tropa: 26, lugar: 40, ojo: 2, rayos: 96, pasoPorSegundo: 4, plusAltura: 0.5, bosque: 9 };
