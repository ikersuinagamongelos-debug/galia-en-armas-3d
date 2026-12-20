import { aplicar } from '../src/sim/aplicar';
import { crearMundo, nuevoLugar } from '../src/sim/crear';
import type { Mundo } from '../src/sim/mundo';
import { NA, NN, type Terreno } from '../src/sim/nav/rejilla';
import { darPaso } from '../src/sim/paso';

/** Ayudas comunes de las pruebas: mundo llano pequeño hecho a mano. */
export const llano = (): Terreno => ({ alturas: new Float32Array(NA * NA), agua: new Float32Array(NA * NA).fill(-1), bosque: new Uint8Array(NN * NN), paso: new Uint8Array(NN * NN).fill(1) });
export const correr = (m: Mundo, s: number): void => { for (let i = 0; i < s * 20; i++) darPaso(m, [], aplicar); };
export function mundoPequeno(): Mundo {
  const m = crearMundo(1, llano());
  const c = nuevoLugar(m, 'ciudad', 'Uno', 0, 100, 100, 30), a = nuevoLugar(m, 'aldea', 'Dos', 0, 200, 100, 20);
  c.poblacion = 100; c.poblacionMax = 150; a.poblacion = 60; a.poblacionMax = 80;
  c.edificios.push({ id: m.siguienteId++, tipo: 'foro', x: 100, z: 100, giro: 0, vida: 3000, vidaMax: 3000, dentro: [] }, { id: m.siguienteId++, tipo: 'cuartel', x: 110, z: 100, giro: 0, vida: 1800, vidaMax: 1800, dentro: [] });
  for (let k = 0; k < 7; k++) c.edificios.push({ id: m.siguienteId++, tipo: 'casa', x: 90 + k * 7, z: 85, giro: 0, vida: 600, vidaMax: 600, dentro: [] });
  for (let k = 0; k < 4; k++) a.edificios.push({ id: m.siguienteId++, tipo: 'casa', x: 190 + k * 7, z: 90, giro: 0, vida: 600, vidaMax: 600, dentro: [] });
  return m;
}

