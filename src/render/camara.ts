import * as THREE from 'three';
import { alturaEn, type Terreno } from '../sim/nav/rejilla';

export interface EstadoCamara { x: number; z: number; distancia: number; giro: number }
export const CERCA = 14, LEJOS = 300;

/** Cámara de estrategia: mira a un punto del suelo. Cerca se inclina para ver calles y murallas; lejos mira más desde arriba. */
export function controlCamara(cam: THREE.PerspectiveCamera, t: Terreno, inicio: EstadoCamara) {
  const e = { ...inicio }, mira = new THREE.Vector3();
  const aplicar = (): void => {
    e.x = Math.min(500, Math.max(12, e.x)); e.z = Math.min(500, Math.max(12, e.z));
    e.distancia = Math.min(LEJOS, Math.max(CERCA, e.distancia));
    const k = (e.distancia - CERCA) / (LEJOS - CERCA), inclina = 0.42 + k * 0.62;
    mira.set(e.x, alturaEn(t, e.x, e.z), e.z);
    const h = Math.sin(inclina) * e.distancia, l = Math.cos(inclina) * e.distancia;
    let cx = e.x + Math.sin(e.giro) * l, cz = e.z + Math.cos(e.giro) * l, cy = mira.y + h;
    cy = Math.max(cy, alturaEn(t, cx, cz) + 3);
    cam.position.set(cx, cy, cz);
    cam.lookAt(mira);
  };
  aplicar();
  return {
    estado: e,
    aplicar,
    /** Arrastre en píxeles de pantalla: el suelo sigue al dedo. */
    mover(dx: number, dy: number, alto: number): void {
      const m = (e.distancia * 1.15) / alto, s = Math.sin(e.giro), c = Math.cos(e.giro);
      e.x -= (dx * c + dy * s) * m; e.z -= (-dx * s + dy * c) * m;
      aplicar();
    },
    acercar(factor: number): void { e.distancia /= factor; aplicar(); },
    girar(angulo: number): void { e.giro += angulo; aplicar(); },
    ir(x: number, z: number): void { e.x = x; e.z = z; aplicar(); },
  };
}
export type ControlCamara = ReturnType<typeof controlCamara>;
