import * as THREE from 'three';
import { conNiebla } from '../niebla/aplicar';

const MAX_CABALLOS = 160, MAX_ARIETES = 24;

/** Une cajas, cilindros y conos ya colocados en una sola geometría con color por vértice. */
function juntar(piezas: [THREE.BufferGeometry, string][]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], c = new THREE.Color();
  for (const [g, color] of piezas) {
    const ng = g.index ? g.toNonIndexed() : g;
    c.set(color);
    pos.push(...(ng.getAttribute('position').array as Float32Array));
    nor.push(...(ng.getAttribute('normal').array as Float32Array));
    for (let i = 0; i < ng.getAttribute('position').count; i++) col.push(c.r, c.g, c.b);
    g.dispose(); if (ng !== g) ng.dispose();
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  r.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return r;
}

const caja = (w: number, h: number, l: number, x: number, y: number, z: number, rx = 0): THREE.BufferGeometry =>
  new THREE.BoxGeometry(w, h, l).rotateX(rx).translate(x, y, z);

/** Caballo de pocas caras mirando a +Z, sin patas (las patas van aparte para moverlas). Medidas reales en metros. */
function cuerpoCaballo(): THREE.BufferGeometry {
  const pelo = '#6b4a2e', crin = '#2a1d14';
  return juntar([
    [caja(0.5, 0.55, 1.45, 0, 1.15, 0), pelo],
    [caja(0.3, 0.7, 0.32, 0, 1.55, 0.72, -0.55), pelo],
    [caja(0.22, 0.24, 0.55, 0, 1.82, 1.02, 0.35), pelo],
    [caja(0.08, 0.55, 0.36, 0, 1.68, 0.66, -0.55), crin],
    [caja(0.1, 0.55, 0.12, 0, 1.05, -0.8, 0.35), crin],
    [caja(0.56, 0.12, 0.6, 0, 1.45, -0.05), '#b9a27a'],
  ]);
}

/** Ariete: cobertizo con ruedas. El tronco va aparte para que golpee. */
function cuerpoAriete(): THREE.BufferGeometry {
  const madera = '#6e5236', piel = '#4a3626', rueda = '#3d2c1e';
  const piezas: [THREE.BufferGeometry, string][] = [
    [caja(1.7, 0.18, 3.2, 0, 0.62, 0), madera],
    [new THREE.BoxGeometry(1.25, 0.08, 3.4).rotateZ(0.62).translate(-0.48, 1.85, 0), piel],
    [new THREE.BoxGeometry(1.25, 0.08, 3.4).rotateZ(-0.62).translate(0.48, 1.85, 0), piel],
  ];
  for (const x of [-0.8, 0.8]) for (const z of [-1.4, 1.4]) {
    piezas.push([caja(0.12, 1.5, 0.12, x, 1.35, z), madera]);
    piezas.push([new THREE.CylinderGeometry(0.42, 0.42, 0.14, 8).rotateZ(Math.PI / 2).translate(x * 1.08, 0.42, z * 0.85), rueda]);
  }
  return juntar(piezas);
}

function tronco(): THREE.BufferGeometry {
  return juntar([
    [new THREE.CylinderGeometry(0.17, 0.2, 3.6, 7).rotateX(Math.PI / 2).translate(0, 1.15, 0.2), '#7a5a38'],
    [new THREE.ConeGeometry(0.26, 0.5, 6).rotateX(Math.PI / 2).translate(0, 1.15, 2.2), '#5d5d5d'],
  ]);
}

function instanciada(geo: THREE.BufferGeometry, max: number): THREE.InstancedMesh {
  const mt = new THREE.InstancedMesh(geo, conNiebla(new THREE.MeshLambertMaterial({ vertexColors: true })), max);
  mt.count = 0; mt.frustumCulled = false; mt.castShadow = true;
  return mt;
}

/**
 * Caballos (con patas que se mueven al trote) y arietes (con el tronco que golpea).
 * Se llenan cada fotograma como las multitudes: vaciar, añadir, cerrar.
 */
export class Monturas {
  readonly grupo = new THREE.Group();
  private caballos = instanciada(cuerpoCaballo(), MAX_CABALLOS);
  private patas = instanciada(juntar([[new THREE.BoxGeometry(0.12, 0.9, 0.12).translate(0, -0.45, 0), '#4e3522']]), MAX_CABALLOS * 4);
  private arietes = instanciada(cuerpoAriete(), MAX_ARIETES);
  private troncos = instanciada(tronco(), MAX_ARIETES);
  private M = new THREE.Matrix4();
  private P = new THREE.Matrix4();
  private R = new THREE.Matrix4();

  constructor() { this.grupo.add(this.caballos, this.patas, this.arietes, this.troncos); }

  vaciar(): void { this.caballos.count = this.patas.count = this.arietes.count = this.troncos.count = 0; }

  /** base: giro, escala y posición del suelo. paso: fase del trote en vueltas (0 si está quieto). */
  caballo(base: THREE.Matrix4, paso: number): void {
    if (this.caballos.count >= MAX_CABALLOS) return;
    const brinco = paso ? Math.abs(Math.sin(paso * Math.PI * 2)) * 0.06 : 0;
    this.M.makeTranslation(0, brinco, 0).premultiply(base);
    this.caballos.setMatrixAt(this.caballos.count++, this.M);
    const caderas = [[-0.17, 0.6, 0], [0.17, 0.6, 0.5], [-0.17, -0.6, 0.5], [0.17, -0.6, 0]] as const;
    for (const [x, z, desfase] of caderas) {
      const giro = paso ? Math.sin((paso + desfase) * Math.PI * 2) * 0.55 : 0;
      this.P.makeRotationX(giro).premultiply(this.R.makeTranslation(x, 0.92 + brinco, z)).premultiply(base);
      this.patas.setMatrixAt(this.patas.count++, this.P);
    }
  }

  /** golpe: fase del golpe del tronco (0 si no golpea). */
  ariete(base: THREE.Matrix4, golpe: number): void {
    if (this.arietes.count >= MAX_ARIETES) return;
    this.arietes.setMatrixAt(this.arietes.count, base);
    const ida = golpe ? Math.max(0, Math.sin(golpe * Math.PI * 2)) * 0.7 - 0.2 : 0;
    this.M.makeTranslation(0, 0, ida).premultiply(base);
    this.troncos.setMatrixAt(this.arietes.count++, this.M);
    this.troncos.count = this.arietes.count;
  }

  cerrar(): void {
    for (const m of [this.caballos, this.patas, this.arietes, this.troncos]) m.instanceMatrix.needsUpdate = true;
  }

  /** Para las pruebas de presupuesto. */
  get triangulos(): number {
    return [this.caballos, this.patas, this.arietes, this.troncos].reduce((s, m) => s + m.count * m.geometry.getAttribute('position').count / 3, 0);
  }
  get dibujos(): number { return [this.caballos, this.patas, this.arietes, this.troncos].filter((m) => m.count).length; }

  liberar(): void { for (const m of [this.caballos, this.patas, this.arietes, this.troncos]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
