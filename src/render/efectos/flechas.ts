import * as THREE from 'three';
import type { Evento } from '../../sim/eventos';
import type { Mundo } from '../../sim/mundo';
import { alturaPie } from '../ciudad/adarve';
import { conNiebla } from '../niebla/aplicar';

const MAX = 256, VELOCIDAD = 32, ALTO = 1.4;
interface Vuelo { a: THREE.Vector3; b: THREE.Vector3; t0: number; dur: number; arco: number }

/** Flechas en vuelo: una instancia por cada evento 'flecha', con arco de parábola. Solo dibuja: no toca la partida. */
export class Flechas {
  readonly malla: THREE.InstancedMesh;
  private vuelos: Vuelo[] = [];
  get enVuelo(): number { return this.vuelos.length; }
  private m4 = new THREE.Matrix4();
  private p = new THREE.Vector3();
  private q = new THREE.Vector3();
  private rot = new THREE.Quaternion();
  private eje = new THREE.Vector3(0, 1, 0);
  private uno = new THREE.Vector3(1, 1, 1);

  constructor() {
    const asta = new THREE.CylinderGeometry(0.04, 0.04, 1.3, 3);
    const punta = new THREE.ConeGeometry(0.09, 0.24, 4).translate(0, 0.77, 0);
    const geo = juntar([asta, punta]);
    this.malla = new THREE.InstancedMesh(geo, conNiebla(new THREE.MeshLambertMaterial({ color: '#e8dcb8', emissive: '#3a3020' })), MAX);
    this.malla.count = 0;
    this.malla.frustumCulled = false;
  }

  /** Recoge las flechas nuevas de los eventos de un paso. */
  anadir(m: Mundo, ev: Evento[], ahora: number): void {
    for (const e of ev) {
      if (e.tipo !== 'flecha' || this.vuelos.length >= MAX) continue;
      const [ax, ac, az] = e.desde, [bx, bc, bz] = e.hasta;
      const a = new THREE.Vector3(ax, alturaPie(m, ax, az, ac ? 1 : 0) + ALTO, az);
      const b = new THREE.Vector3(bx, alturaPie(m, bx, bz, bc ? 1 : 0) + 1, bz), d = a.distanceTo(b);
      this.vuelos.push({ a, b, t0: ahora, dur: Math.max(0.15, d / VELOCIDAD), arco: d * 0.12 });
    }
  }

  /** Coloca cada flecha en su punto del vuelo y quita las que han llegado. */
  actualizar(ahora: number): void {
    this.vuelos = this.vuelos.filter((v) => ahora - v.t0 < v.dur);
    let n = 0;
    for (const v of this.vuelos) {
      const s = (ahora - v.t0) / v.dur;
      this.punto(v, s, this.p); this.punto(v, Math.min(1, s + 0.02), this.q);
      this.q.sub(this.p).normalize();
      this.rot.setFromUnitVectors(this.eje, this.q);
      this.malla.setMatrixAt(n++, this.m4.compose(this.p, this.rot, this.uno));
    }
    this.malla.count = n;
    this.malla.instanceMatrix.needsUpdate = true;
  }

  private punto(v: Vuelo, s: number, out: THREE.Vector3): void {
    out.lerpVectors(v.a, v.b, s);
    out.y += 4 * v.arco * s * (1 - s);
  }

  liberar(): void { this.malla.geometry.dispose(); (this.malla.material as THREE.Material).dispose(); }
}

function juntar(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [];
  for (const g of gs) {
    const ng = g.toNonIndexed();
    pos.push(...(ng.getAttribute('position').array as Float32Array));
    nor.push(...(ng.getAttribute('normal').array as Float32Array));
    g.dispose(); ng.dispose();
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return r;
}
