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
import { crearMundo, nuevaTropa, nuevoLugar } from '../sim/crear';
import type { Mundo } from '../sim/mundo';
import type { OrdenDada } from '../sim/ordenes';
import { darPaso } from '../sim/paso';
import { escucharGestos } from '../ui/entrada/gestos';
import { iniciarBucle, type Reloj } from './bucle';

export interface Partida { mapa: Mapa; mundo: Mundo; dibujo: Dibujo; camara: ControlCamara; niebla: TexturaNiebla; reloj: Reloj; ordenes: OrdenDada[]; jugador: 0 | 1 }

/** Une el mundo, el dibujo y la entrada. */
export function iniciarPartida(mapa: Mapa, lienzo: HTMLCanvasElement, jugador: 0 | 1 = 0): Partida {
  const mundo = crearMundo(mapa.semilla, mapa.terreno);
  mapa.inicios.forEach(([x, z], b) => {
    nuevoLugar(mundo, 'ciudad', b ? 'Gergovia' : 'Castra', b as 0 | 1, x, z, 30);
    nuevaTropa(mundo, 'infanteria', b as 0 | 1, x + 12, z);
  });
  const dibujo = crearEscena(lienzo), { escena } = dibujo;
  crearLuz(escena);
  const suelo = new THREE.Mesh(mallaTerreno(mapa.terreno), materialTerreno());
  suelo.receiveShadow = true;
  escena.add(suelo, mallaAgua(mapa.terreno), crearArboles(mapa.terreno, mapa.arboles));
  const niebla = new TexturaNiebla();
  const [cx, cz] = mapa.inicios[jugador]!;
  const camara = controlCamara(dibujo.camara, mapa.terreno, { x: cx, z: cz + 10, distancia: 150, giro: 0 });
  escucharGestos(lienzo, {
    arrastrar: (dx, dy) => camara.mover(dx, dy, innerHeight),
    pellizcar: (f, g) => { camara.acercar(f); camara.girar(g); },
    tocar: () => {},
  });
  const reloj: Reloj = { velocidad: 1, pausa: false }, ordenes: OrdenDada[] = [];
  const p: Partida = { mapa, mundo, dibujo, camara, niebla, reloj, ordenes, jugador };
  darPaso(mundo, [], () => '');
  niebla.actualizar(mundo.vision[jugador]!);
  iniciarBucle(reloj, () => {
    darPaso(mundo, ordenes.splice(0), () => 'todavía no');
    if (mundo.paso % 5 === 0) niebla.actualizar(mundo.vision[jugador]!);
  }, () => dibujo.render.render(escena, dibujo.camara));
  return p;
}
