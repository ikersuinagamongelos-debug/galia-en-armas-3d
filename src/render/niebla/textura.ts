import * as THREE from 'three';
import { NN } from '../../sim/nav/rejilla';
import { uNiebla } from './aplicar';

/** Pasa la visión de un bando a la textura de niebla, con un borde suave de una celda. */
export class TexturaNiebla {
  readonly textura: THREE.DataTexture;
  private readonly datos = new Uint8Array(NN * NN);
  private readonly crudo = new Uint8Array(NN * NN);
  constructor() {
    this.textura = new THREE.DataTexture(this.datos, NN, NN, THREE.RedFormat, THREE.UnsignedByteType);
    this.textura.magFilter = this.textura.minFilter = THREE.LinearFilter;
    this.textura.wrapS = this.textura.wrapT = THREE.ClampToEdgeWrapping;
    this.textura.needsUpdate = true;
    uNiebla.value = this.textura;
  }
  actualizar(vision: Uint8Array): void {
    const c = this.crudo, d = this.datos;
    for (let k = 0; k < c.length; k++) c[k] = vision[k] === 2 ? 255 : vision[k] === 1 ? 128 : 0;
    for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) {
      let s = 0, n = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const x = i + di, y = j + dj;
        if (x < 0 || y < 0 || x >= NN || y >= NN) continue;
        s += c[y * NN + x]!; n++;
      }
      // Sin explorar sigue en 0 exacto si la celda lo está: el negro nunca se aclara.
      d[j * NN + i] = c[j * NN + i] === 0 ? 0 : Math.round(s / n);
    }
    this.textura.needsUpdate = true;
  }
  liberar(): void { this.textura.dispose(); }
}
