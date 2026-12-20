import * as THREE from 'three';
import { controlCamara } from '../render/camara';
import { crearEscena } from '../render/escena';
import { crearLuz } from '../render/luz';
import { mallaAgua } from '../render/agua/rio';
import { TexturaNiebla } from '../render/niebla/textura';
import { mallaTerreno } from '../render/terreno/malla';
import { materialTerreno } from '../render/terreno/material';
import { crearArboles } from '../render/vegetacion/arboles';
import { Ciudades } from '../render/ciudad/ciudades';
import { Soldados } from '../render/tropas/soldados';
import type { Modelos } from '../render/tropas/modelos';
import type { ModelosEdificios } from '../render/ciudad/modelosEdificios';
import { crearMundo, tropasIniciales } from '../sim/crear';
import { generarEnTrabajador } from './generar';

/** Mapa fijo de la portada: una ciudad romana de colina con río y bosque. */
const SEMILLA = 3, VAIVEN = 0.06; // la cámara va y viene despacio

/**
 * Detrás del menú de inicio, una escena del propio juego: la cámara da vueltas despacio alrededor de una ciudad.
 * Va en su propio lienzo y se borra entera al empezar la partida. Devuelve la función que la para.
 */
export function portada(edificios: Promise<ModelosEdificios>, modelos: Promise<Modelos>): () => void {
  let parada = false, fotograma = 0, liberar = (): void => {};
  const lienzo = document.createElement('canvas');
  lienzo.className = 'portada';
  document.body.prepend(lienzo);
  void (async () => {
    const [mapa, ed, md] = await Promise.all([generarEnTrabajador(SEMILLA), edificios, modelos.catch(() => null)]);
    if (parada) return;
    const mundo = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
    tropasIniciales(mundo);
    const d = crearEscena(lienzo);
    crearLuz(d.escena);
    const suelo = new THREE.Mesh(mallaTerreno(mapa.terreno), materialTerreno());
    suelo.receiveShadow = true;
    const niebla = new TexturaNiebla(), ciudades = new Ciudades(mundo, ed), soldados = md ? new Soldados(md) : null;
    d.escena.add(suelo, mallaAgua(mapa.terreno), crearArboles(mapa.terreno, mapa.arboles), ciudades.grupo);
    if (soldados) d.escena.add(soldados.grupo);
    const vista = new Uint8Array(mundo.vision[0]!.length).fill(2);
    niebla.actualizar(vista); ciudades.actualizar(vista);
    // La ciudad romana de salida, mirada desde fuera del mapa hacia el centro: detrás de ella hay campo, no el vacío.
    const [cx, cz] = mapa.inicios[0]!, base = Math.atan2(cx - 256, cz - 256);
    const camara = controlCamara(d.camara, mapa.terreno, { x: cx, z: cz, distancia: 105, giro: base });
    let ancho = 0;
    const t0 = performance.now();
    const dibujar = (): void => {
      if (parada) return;
      const t = (performance.now() - t0) / 1000;
      camara.estado.giro = base + Math.sin(t * VAIVEN) * 0.7; camara.aplicar();
      // El menú va a la izquierda: la ciudad se dibuja corrida a la derecha.
      if (ancho !== innerWidth) { ancho = innerWidth; d.camara.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.2, 0, innerWidth, innerHeight); }
      soldados?.actualizar(mundo, 0, d.camara, t);
      d.render.render(d.escena, d.camara);
      fotograma = requestAnimationFrame(dibujar);
    };
    lienzo.classList.add('visible');
    dibujar();
    liberar = () => {
      d.escena.traverse((o) => { const x = o as THREE.Mesh; x.geometry?.dispose(); (Array.isArray(x.material) ? x.material : x.material ? [x.material] : []).forEach((mt) => mt.dispose()); });
      soldados?.liberar(); niebla.liberar(); d.render.dispose(); d.render.forceContextLoss();
    };
  })().catch((e: unknown) => console.warn('La portada no se ha podido dibujar:', e));
  return () => { parada = true; cancelAnimationFrame(fotograma); liberar(); lienzo.remove(); };
}
