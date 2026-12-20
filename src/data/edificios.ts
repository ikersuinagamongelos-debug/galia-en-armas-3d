export type TipoEdificio = 'foro' | 'cuartel' | 'establo' | 'herreria' | 'arena' | 'templo' | 'taberna' | 'taller' | 'casa';

/** Tamaño de cada edificio en planta (ancho × fondo, metros) y su vida. */
export const EDIFICIOS: Record<TipoEdificio, { nombre: [string, string]; ancho: number; fondo: number; vida: number }> = {
  foro: { nombre: ['Foro', 'Casa del caudillo'], ancho: 14, fondo: 11, vida: 3000 },
  cuartel: { nombre: ['Cuartel', 'Casa de guerreros'], ancho: 12, fondo: 8, vida: 1800 },
  establo: { nombre: ['Establo', 'Establo'], ancho: 11, fondo: 7, vida: 1200 },
  herreria: { nombre: ['Herrería', 'Fragua'], ancho: 8, fondo: 7, vida: 1200 },
  arena: { nombre: ['Arena', 'Campo de lucha'], ancho: 14, fondo: 14, vida: 1500 },
  templo: { nombre: ['Templo', 'Casa de druidas'], ancho: 8, fondo: 11, vida: 1500 },
  taberna: { nombre: ['Taberna', 'Taberna'], ancho: 9, fondo: 7, vida: 1000 },
  taller: { nombre: ['Taller', 'Taller'], ancho: 10, fondo: 8, vida: 1200 },
  casa: { nombre: ['Casa', 'Casa'], ancho: 6, fondo: 6, vida: 600 },
};
/** Orden en que se reparten las parcelas de una ciudad y de una aldea. */
export const REPARTO_CIUDAD: TipoEdificio[] = ['cuartel', 'herreria', 'taller', 'templo', 'arena', 'taberna', 'establo'];
export const REPARTO_ALDEA: TipoEdificio[] = ['taberna'];
