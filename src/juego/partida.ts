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
import type { ModelosEdificios } from '../render/ciudad/modelosEdificios';
import type { Mundo } from '../sim/mundo';
import type { OrdenDada } from '../sim/ordenes';
import { darPaso } from '../sim/paso';
import { Anillos } from '../render/efectos/anillos';
import { montarControl, type Control } from './control';
import { guardarPartida } from './guardar';
import { iniciarBucle, type Reloj } from './bucle';

export interface Partida { mapa: Mapa; mundo: Mundo; dibujo: Dibujo; camara: ControlCamara; niebla: TexturaNiebla; ciudades: Ciudades; soldados: Soldados; flechas: Flechas; reloj: Reloj; ordenes: OrdenDada[]; jugador: 0 | 1; control: Control }

/** Une el mundo, el dibujo y la entrada. */
export function iniciarPartida(mapa: Mapa, modelos: Modelos, lienzo: HTMLCanvasElement, jugador: 0 | 1 = 0, guardado?: Mundo, edificios?: ModelosEdificios): Partida {
  const mundo = guardado ?? crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
  if (!guardado) tropasIniciales(mundo);
  const dibujo = crearEscena(lienzo), { escena } = dibujo;
  crearLuz(escena);
  const suelo = new THREE.Mesh(mallaTerreno(mapa.terreno), materialTerreno());
  suelo.receiveShadow = true;
  escena.add(suelo, mallaAgua(mapa.terreno), crearArboles(mapa.terreno, mapa.arboles));
  const niebla = new TexturaNiebla(), ciudades = new Ciudades(mundo, edificios), soldados = new Soldados(modelos), flechas = new Flechas(), anillos = new Anillos();
  escena.add(ciudades.grupo, soldados.grupo, flechas.malla, anillos.malla);
  const [cx, cz] = mapa.inicios[jugador]!;
  const camara = controlCamara(dibujo.camara, mapa.terreno, { x: cx, z: cz + 10, distancia: 150, giro: 0 });
  const reloj: Reloj = { velocidad: 1, pausa: false }, ordenes: OrdenDada[] = [];
  const control = montarControl({ mundo, jugador, reloj, camara, cam: dibujo.camara, lienzo, guardar: () => guardarPartida(mundo, jugador), salir: () => { location.search = ''; } });
  document.body.append(control.interfaz.raiz);
  const p: Partida = { mapa, mundo, dibujo, camara, niebla, ciudades, soldados, flechas, reloj, ordenes, jugador, control };
  let avisadoFin = false;
  const refrescar = (): void => {
    niebla.actualizar(mundo.vision[jugador]!); ciudades.actualizar(mundo.vision[jugador]!);
    if (mundo.ganador !== null && !avisadoFin) { avisadoFin = true; control.interfaz.menu.fin(mundo.ganador === jugador); }
  };
  darPaso(mundo, [], aplicar);
  refrescar();
  setInterval(() => control.interfaz.actualizar(), 250); // la interfaz, 4 veces por segundo, también en pausa
  control.interfaz.actualizar();
  iniciarBucle(reloj, () => {
    flechas.anadir(mundo, darPaso(mundo, ordenes.splice(0), aplicar), performance.now() / 1000);
    if (mundo.paso % 5 === 0) refrescar();
    if (mundo.paso % (30 * 20) === 0 && mundo.ganador === null) guardarPartida(mundo, jugador); // guardado automático cada 30 s de juego
  }, () => { const t = performance.now() / 1000; soldados.actualizar(mundo, jugador, dibujo.camara, t); flechas.actualizar(t); anillos.actualizar(mundo, control.ctx.seleccion); dibujo.render.render(escena, dibujo.camara); });
  return p;
}
