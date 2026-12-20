import * as THREE from 'three';
import type { Mundo } from '../../sim/mundo';
import { alturaPie } from '../ciudad/adarve';
import { conNiebla } from '../niebla/aplicar';

const MAX = 200;

/** Anillo en el suelo bajo cada tropa elegida. Solo dibuja. */
export class Anillos {
  readonly malla: THREE.InstancedMesh;
  private readonly m4 = new THREE.Matrix4();
  constructor() {
    const geo = new THREE.RingGeometry(0.75, 0.95, 20).rotateX(-Math.PI / 2);
    this.malla = new THREE.InstancedMesh(geo, conNiebla(new THREE.MeshBasicMaterial({ color: '#f2d36b', transparent: true, opacity: 0.85, depthWrite: false })), MAX);
    this.malla.count = 0; this.malla.frustumCulled = false; this.malla.renderOrder = 2;
  }
  actualizar(m: Mundo, ids: number[]): void {
    let n = 0;
    for (const id of ids) {
      const t = m.tropas.get(id);
      if (!t || t.dentro || n >= MAX) continue;
      const r = t.tipo === 'heroe' ? 1.6 : t.tipo === 'ariete' ? 2.6 : 1;
      this.malla.setMatrixAt(n++, this.m4.makeScale(r, 1, r).setPosition(t.x, alturaPie(m, t.x, t.z, t.capa) + 0.08, t.z));
    }
    this.malla.count = n;
    this.malla.instanceMatrix.needsUpdate = true;
  }
  liberar(): void { this.malla.geometry.dispose(); (this.malla.material as THREE.Material).dispose(); }
}
