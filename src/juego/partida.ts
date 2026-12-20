import type { Mapa } from '../gen/mapa';
import { controlCamara, type ControlCamara } from '../render/camara';
import { crearEscena, type Dibujo } from '../render/escena';
import { crearLuz } from '../render/luz';
import { mallaAgua } from '../render/agua/rio';
import { TexturaNiebla } from '../render/niebla/textura';
import { mallaTerreno } from '../render/terreno/malla';
import { materialTerreno } from '../render/terreno/material';
import { crearArboles } from '../render/vegetacion/arboles';
import * as THREE from 'three';
import { crearMundo, tropasIniciales } from '../sim/crear';
import { aplicar } from '../sim/aplicar';
import { Ciudades } from '../render/ciudad/ciudades';
import { Soldados } from '../render/tropas/soldados';
import { Flechas } from '../render/efectos/flechas';
import type { Modelos } from '../render/tropas/modelos';
import type { Mundo } from '../sim/mundo';
import type { OrdenDada } from '../sim/ordenes';
import { darPaso } from '../sim/paso';
import { escucharGestos } from '../ui/entrada/gestos';
import { iniciarBucle, type Reloj } from './bucle';

export interface Partida { mapa: Mapa; mundo: Mundo; dibujo: Dibujo; camara: ControlCamara; niebla: TexturaNiebla; ciudades: Ciudades; soldados: Soldados; flechas: Flechas; reloj: Reloj; ordenes: OrdenDada[]; jugador: 0 | 1 }

/** Une el mundo, el dibujo y la entrada. */
export function iniciarPartida(mapa: Mapa, modelos: Modelos, lienzo: HTMLCanvasElement, jugador: 0 | 1 = 0): Partida {
  const mundo = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
  tropasIniciales(mundo);
  const dibujo = crearEscena(lienzo), { escena } = dibujo;
  crearLuz(escena);
  const suelo = new THREE.Mesh(mallaTerreno(mapa.terreno), materialTerreno());
  suelo.receiveShadow = true;
  escena.add(suelo, mallaAgua(mapa.terreno), crearArboles(mapa.terreno, mapa.arboles));
  const niebla = new TexturaNiebla(), ciudades = new Ciudades(mundo, jugador), soldados = new Soldados(modelos), flechas = new Flechas();
  escena.add(ciudades.grupo, soldados.grupo, flechas.malla);
  const [cx, cz] = mapa.inicios[jugador]!;
  const camara = controlCamara(dibujo.camara, mapa.terreno, { x: cx, z: cz + 10, distancia: 150, giro: 0 });
  escucharGestos(lienzo, {
    arrastrar: (dx, dy) => camara.mover(dx, dy, innerHeight),
    pellizcar: (f, g) => { camara.acercar(f); camara.girar(g); },
    tocar: () => {},
  });
  const reloj: Reloj = { velocidad: 1, pausa: false }, ordenes: OrdenDada[] = [];
  const p: Partida = { mapa, mundo, dibujo, camara, niebla, ciudades, soldados, flechas, reloj, ordenes, jugador };
  const refrescar = (): void => { niebla.actualizar(mundo.vision[jugador]!); ciudades.actualizar(mundo.vision[jugador]!); };
  darPaso(mundo, [], aplicar);
  refrescar();
  iniciarBucle(reloj, () => {
    flechas.anadir(mundo, darPaso(mundo, ordenes.splice(0), aplicar), performance.now() / 1000);
    if (mundo.paso % 5 === 0) refrescar();
  }, () => { const t = performance.now() / 1000; soldados.actualizar(mundo, jugador, dibujo.camara, t); flechas.actualizar(t); dibujo.render.render(escena, dibujo.camara); });
  return p;
}
