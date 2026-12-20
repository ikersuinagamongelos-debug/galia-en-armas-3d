import type { Mapa } from '../gen/mapa';
import { controlCamara, type ControlCamara } from '../render/camara';
import { crearEscena, type Dibujo } from '../render/escena';
import { crearLuz, seguirSol } from '../render/luz';
import { mallaAgua } from '../render/agua/rio';
import { TexturaNiebla } from '../render/niebla/textura';
import { mallaTerreno, trozosTerreno } from '../render/terreno/malla';
import { materialTerreno } from '../render/terreno/material';
import { crearArboles, detalleArboles } from '../render/vegetacion/arboles';
import * as THREE from 'three';
import { crearMundo, tropasIniciales } from '../sim/crear';
import { aplicar } from '../sim/aplicar';
import { Ciudades } from '../render/ciudad/ciudades';
import { Soldados } from '../render/tropas/soldados';
import { Flechas } from '../render/efectos/flechas';
import type { Modelos } from '../render/tropas/modelos';
import type { ModelosEdificios } from '../render/ciudad/modelosEdificios';
import { IA, type Dificultad } from '../data/ia';
import { pensarIA } from '../sim/ia/cerebro';
import { cambiarFase, crearIA, dificultadDe, ponerDificultad, type EstadoIA } from '../sim/ia/estado';
import type { Mundo } from '../sim/mundo';
import type { OrdenDada } from '../sim/ordenes';
import { darPaso } from '../sim/paso';
import { Anillos } from '../render/efectos/anillos';
import { Particulas } from '../render/efectos/particulas';
import { montarControl, type Control } from './control';
import { guardarPartida } from './guardar';
import { sonido } from '../ui/sonido';
import { iniciarBucle, type Reloj } from './bucle';

export interface Partida { mapa: Mapa; mundo: Mundo; dibujo: Dibujo; camara: ControlCamara; niebla: TexturaNiebla; ciudades: Ciudades; soldados: Soldados; flechas: Flechas; reloj: Reloj; ordenes: OrdenDada[]; jugador: 0 | 1; control: Control; ia: EstadoIA | null }

/** Une el mundo, el dibujo y la entrada. */
export function iniciarPartida(mapa: Mapa, modelos: Modelos, lienzo: HTMLCanvasElement, jugador: 0 | 1 = 0, guardado?: Mundo, edificios?: ModelosEdificios, dificultad: Dificultad | null = 'normal'): Partida {
  const mundo = guardado ?? crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
  if (!guardado) tropasIniciales(mundo);
  const dibujo = crearEscena(lienzo), { escena } = dibujo;
  const sol = crearLuz(escena), matSuelo = materialTerreno(), arboles = crearArboles(mapa.terreno, mapa.arboles);
  for (const g of trozosTerreno(mallaTerreno(mapa.terreno))) { const s = new THREE.Mesh(g, matSuelo); s.receiveShadow = true; escena.add(s); }
  escena.add(mallaAgua(mapa.terreno), arboles);
  const niebla = new TexturaNiebla(), ciudades = new Ciudades(mundo, edificios), soldados = new Soldados(modelos), flechas = new Flechas(), anillos = new Anillos(), particulas = new Particulas();
  escena.add(ciudades.grupo, soldados.grupo, flechas.malla, anillos.malla, particulas.grupo);
  const [cx, cz] = mapa.inicios[jugador]!;
  const camara = controlCamara(dibujo.camara, mapa.terreno, { x: cx, z: cz + 10, distancia: 150, giro: 0 });
  const reloj: Reloj = { velocidad: 1, pausa: false }, ordenes: OrdenDada[] = [];
  // La IA lleva el otro bando con las mismas órdenes que el jugador. En una partida guardada, la dificultad sale de los ingresos.
  const ia = dificultad ? crearIA(jugador === 0 ? 1 : 0, guardado ? dificultadDe(mundo, jugador === 0 ? 1 : 0) : dificultad) : null;
  if (ia && !guardado) ponerDificultad(mundo, ia);
  if (ia && guardado) cambiarFase(mundo, ia, 'reunir');
  const control = montarControl({ mundo, jugador, reloj, camara, cam: dibujo.camara, lienzo, guardar: () => guardarPartida(mundo, jugador), salir: () => { location.search = ''; } });
  document.body.append(control.interfaz.raiz);
  window.addEventListener('pointerdown', () => sonido.despertar(), { once: true }); // el audio solo arranca tras un toque
  const p: Partida = { mapa, mundo, dibujo, camara, niebla, ciudades, soldados, flechas, reloj, ordenes, jugador, control, ia };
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
    if (ia && mundo.paso % IA.cada === 0) {
      try { ordenes.push(...pensarIA(mundo, ia)); } catch (e) { console.warn('La IA falló al pensar:', e); } // un fallo de la IA no para la partida
    }
    const ev = darPaso(mundo, ordenes.splice(0), aplicar);
    flechas.anadir(mundo, ev, performance.now() / 1000);
    particulas.anadir(mundo, ev, jugador, camara.estado, performance.now() / 1000);
    sonido.oir(mundo, ev, jugador, camara.estado);
    if (mundo.paso % 5 === 0) refrescar();
    if (mundo.paso % (30 * 20) === 0 && mundo.ganador === null) guardarPartida(mundo, jugador); // guardado automático cada 30 s de juego
  }, () => {
    const t = performance.now() / 1000, c = camara.estado;
    seguirSol(sol, c.x, c.z, c.distancia);
    detalleArboles(arboles, c.distancia > 170); // de lejos: árboles simples y sin sombra, casi no se nota y cuesta mucho
    soldados.actualizar(mundo, jugador, dibujo.camara, t); flechas.actualizar(t); particulas.actualizar(mundo, jugador, c, t); anillos.actualizar(mundo, control.ctx.seleccion);
    dibujo.render.render(escena, dibujo.camara);
  });
  return p;
}
