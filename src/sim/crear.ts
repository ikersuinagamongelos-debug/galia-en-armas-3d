import { NN, type Terreno } from './nav/rejilla';
import type { Bando, Lugar, Mundo, TipoLugar, Tropa, TipoTropa } from './mundo';

/** Lugar vacío con sus valores de partida. Las ciudades se completan en `gen/ciudad` y en los datos. */
export function nuevoLugar(m: Mundo, tipo: TipoLugar, nombre: string, bando: Bando, x: number, z: number, radio: number): Lugar {
  const l: Lugar = { id: m.siguienteId++, tipo, nombre, bando, x, z, radio, oro: 0, comida: 0, poblacion: 0, poblacionMax: 0, lealtad: 100, edificios: [], muralla: [], cola: [], ruta: null };
  m.lugares.push(l);
  return l;
}

export function nuevaTropa(m: Mundo, tipo: TipoTropa, bando: Bando, x: number, z: number, vida = 100): Tropa {
  const t: Tropa = { id: m.siguienteId++, tipo, bando, x, z, capa: 0, rumbo: 0, vida, vidaMax: vida, nivel: 1, experiencia: 0, racion: 1, postura: 'quieto', destino: null, objetivo: 0, heroe: 0, recarga: 0 };
  m.tropas.set(t.id, t);
  return t;
}

/** Mundo vacío sobre un terreno ya generado. */
export function crearMundo(semilla: number, terreno: Terreno): Mundo {
  return {
    semilla, paso: 0, siguienteId: 1, azar: semilla, tropas: new Map(), lugares: [], mejoras: [{}, {}, {}],
    vision: [new Uint8Array(NN * NN), new Uint8Array(NN * NN), new Uint8Array(NN * NN)], ganador: null, terreno,
  };
}
