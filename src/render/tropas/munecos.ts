import * as THREE from 'three';
import type { Mundo } from '../../sim/mundo';
import { celdaDe } from '../../sim/nav/rejilla';
import { alturaPie } from '../ciudad/adarve';
import { conNiebla } from '../niebla/aplicar';

const COLORES = [new THREE.Color('#b3261e'), new THREE.Color('#2b5fa8'), new THREE.Color('#6d6d4a')];

/** Muñecos provisionales: una cápsula por tropa, del color de su bando. Los enemigos solo se ven en lo visible. */
export class Munecos {
  readonly malla: THREE.InstancedMesh;
  private readonly M = new THREE.Matrix4();
  constructor(max = 400) {
    const g = new THREE.CapsuleGeometry(0.32, 1.1, 2, 8).translate(0, 0.87, 0).scale(1.35, 1.35, 1.35);
    this.malla = new THREE.InstancedMesh(g, conNiebla(new THREE.MeshStandardMaterial({ roughness: 0.7 })), max);
    this.malla.castShadow = true;
    this.malla.frustumCulled = false;
    this.malla.count = 0;
  }
  actualizar(m: Mundo, jugador: 0 | 1): void {
    let i = 0;
    const v = m.vision[jugador]!;
    for (const t of m.tropas.values()) {
      if (t.bando !== jugador && v[celdaDe(t.x, t.z)] !== 2) continue;
      this.M.makeRotationY(t.rumbo).setPosition(t.x, alturaPie(m, t.x, t.z, t.capa), t.z);
      this.malla.setMatrixAt(i, this.M);
      this.malla.setColorAt(i, COLORES[t.bando]!);
      if (++i >= this.malla.instanceMatrix.count) break;
    }
    this.malla.count = i;
    this.malla.instanceMatrix.needsUpdate = true;
    if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
  }
}
