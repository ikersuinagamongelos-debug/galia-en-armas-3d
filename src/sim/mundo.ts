import type { Nav } from './nav/cambios';
import type { Terreno } from './nav/rejilla';

/** Estado completo de la partida. Solo datos: `juego/guardar.ts` lo convierte a JSON y vuelve. Ningún sistema guarda estado fuera de aquí. */
export type Bando = 0 | 1 | 2; // 0 Roma, 1 galos, 2 neutrales
export type Capa = 0 | 1; // 0 suelo, 1 adarve
export type TipoTropa = 'infanteria' | 'arquero' | 'lancero' | 'elite' | 'caballeria' | 'sanador' | 'heroe' | 'campesino' | 'mula' | 'ariete';
import type { TipoEdificio } from '../data/edificios';
export type { TipoEdificio };
export type TipoLugar = 'ciudad' | 'aldea' | 'puesto' | 'campamento' | 'ruina';
export type Postura = 'quieto' | 'mover' | 'avanzar' | 'atacar' | 'capturar' | 'aguantar' | 'patrullar' | 'guarnicion' | 'entrar' | 'escalar';

export interface Tropa {
  id: number; tipo: TipoTropa; bando: Bando;
  x: number; z: number; capa: Capa; rumbo: number;
  vida: number; vidaMax: number; nivel: number; experiencia: number; racion: number;
  postura: Postura; destino: [number, number, Capa] | null; objetivo: number; // id de tropa, pieza o edificio; 0 = ninguno
  heroe: number; recarga: number; carga?: { recurso: Recurso; cantidad: number };
  ruta: number[]; // puntos de paso pendientes: x, z, capa, x, z, capa...
  impulso: number; // pasos seguidos corriendo (carga de caballería)
  invisible: number; // pasos que le quedan sin poder ser visto
  casa: number; // lugar del que sale (mulas, guardias neutrales); 0 = ninguno
  dentro: number; // edificio en el que está metida; 0 = fuera
  toma: number; // lugar que captura, o edificio o ruina en el que va a entrar; 0 = ninguno
  formacion?: 'linea' | 'bloque' | 'alas'; // solo héroes
  objeto?: string; // solo héroes
}
export type Recurso = 'oro' | 'comida';
export interface Edificio { id: number; tipo: TipoEdificio; x: number; z: number; giro: number; vida: number; vidaMax: number; dentro: number[] }
export interface PiezaMuralla { id: number; clase: 'tramo' | 'torre' | 'puerta'; ax: number; az: number; bx: number; bz: number; nivel: 1 | 2 | 3; vida: number; vidaMax: number; abierta: boolean }
/** Escala de asalto: pie fuera de la muralla, llegada al adarve y pasos que faltan para que quede apoyada. */
export interface Escala { bando: Bando; pieza: number; x: number; z: number; tx: number; tz: number; falta: number }
export interface Pedido { que: string; resta: number; coste: number }
export interface Lugar {
  id: number; tipo: TipoLugar; nombre: string; bando: Bando; x: number; z: number; radio: number;
  oro: number; comida: number; poblacion: number; poblacionMax: number; lealtad: number;
  edificios: Edificio[]; muralla: PiezaMuralla[]; cola: Pedido[]; ruta: { hasta: number; recurso: Recurso } | null;
  tomado: boolean; // ya capturado alguna vez (premio de la primera captura)
  emplazamiento: string; escaleras: [number, number, number, number][]; // escalera: base en el suelo de dentro y llegada al adarve
  escalas: Escala[]; // escalas de asalto que el enemigo apoya por fuera
}
export interface Mundo {
  semilla: number; paso: number; siguienteId: number; azar: number; // azar: estado del generador, para que la partida se repita igual
  tropas: Map<number, Tropa>; lugares: Lugar[]; mejoras: Record<string, number>[];
  vision: Uint8Array[]; // por bando, 256 x 256: 0 sin explorar, 1 explorado, 2 visible
  ganador: Bando | null;
  efectos: { cual: 'rayo'; x: number; z: number; bando: Bando; resta: number }[]; // hechizos que caen dentro de poco
  terreno: Terreno; // no se guarda: sale otra vez de la semilla
  nav: Nav; // no se guarda: se calcula a partir de lo demás
}
export const PASO = 1 / 20; // segundos por paso de simulación
export const LADO = 512; // metros
