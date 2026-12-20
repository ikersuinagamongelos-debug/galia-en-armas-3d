import * as THREE from 'three';
import { CELDA, NA, NN, type Terreno } from '../../sim/nav/rejilla';

const N = 257; // vértices por lado: uno cada 2 m, unos 131.000 triángulos
const ruido = (x: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const mancha = (x: number, z: number): number => (Math.sin(x * 0.05 + Math.sin(z * 0.031) * 2) + Math.sin(z * 0.043 + Math.sin(x * 0.027) * 2)) * 0.25 + 0.5;
const C = (h: string): THREE.Color => new THREE.Color(h);
const COL = { hierba: C('#4f6526'), seca: C('#7d7f3e'), bosque: C('#3f4a22'), roca: C('#7d766b'), rocaOscura: C('#5e5850'), barro: C('#7a6b4a'), lecho: C('#4f4734'), alto: C('#6f7357') };

/** Malla del terreno con colores por pendiente, altura, agua y bosque. */
export function mallaTerreno(t: Terreno): THREE.BufferGeometry {
  const pos = new Float32Array(N * N * 3), col = new Float32Array(N * N * 3), idx = new Uint32Array((N - 1) * (N - 1) * 6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, a = Math.min(NA - 1, j * 2) * NA + Math.min(NA - 1, i * 2);
    pos.set([i * 2, t.alturas[a]!, j * 2], k * 3);
  }
  let q = 0;
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const a = j * N + i;
    idx.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], q); q += 6;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const nor = g.attributes.normal as THREE.BufferAttribute, c = new THREE.Color();
  for (let k = 0; k < N * N; k++) {
    const x = pos[k * 3]!, h = pos[k * 3 + 1]!, z = pos[k * 3 + 2]!, ny = nor.getY(k);
    const a = Math.min(NA - 1, Math.round(z)) * NA + Math.min(NA - 1, Math.round(x));
    const b = t.bosque[Math.min(NN - 1, Math.floor(z / CELDA)) * NN + Math.min(NN - 1, Math.floor(x / CELDA))]! / 255;
    c.copy(COL.hierba).lerp(COL.seca, mancha(x, z) * 0.55);
    if (h > 40) c.lerp(COL.alto, Math.min(1, (h - 40) / 20));
    c.lerp(COL.bosque, Math.min(1, b * 1.5));
    const roca = Math.min(1, Math.max(0, (0.88 - ny) / 0.2));
    c.lerp(ny < 0.6 ? COL.rocaOscura : COL.roca, roca);
    const agua = t.agua[a]!;
    if (agua > -1) c.lerp(h < agua - 0.2 ? COL.lecho : COL.barro, h < agua + 0.6 ? 0.85 : 0.4);
    const v = 0.9 + ruido(x, z) * 0.2;
    col.set([c.r * v, c.g * v, c.b * v], k * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/**
 * Parte la malla del terreno en n×n trozos que comparten los vértices: la cámara descarta los que no ve.
 * Cada trozo lleva su propia esfera, porque la que calcula Three.js abarcaría todo el mapa.
 */
export function trozosTerreno(g: THREE.BufferGeometry, n = 4): THREE.BufferGeometry[] {
  const idx = g.index!.array, pos = g.attributes.position!.array, lado = (N - 1) / n, trozos: THREE.BufferGeometry[] = [];
  for (let tj = 0; tj < n; tj++) for (let ti = 0; ti < n; ti++) {
    const sub: number[] = [];
    let bajo = Infinity, alto = -Infinity;
    for (let j = tj * lado; j < (tj + 1) * lado; j++) for (let i = ti * lado; i < (ti + 1) * lado; i++) {
      const q = (j * (N - 1) + i) * 6;
      for (let k = 0; k < 6; k++) { const v = idx[q + k]!; sub.push(v); const y = pos[v * 3 + 1]!; if (y < bajo) bajo = y; if (y > alto) alto = y; }
    }
    const t = new THREE.BufferGeometry();
    for (const [nombre, a] of Object.entries(g.attributes)) t.setAttribute(nombre, a);
    t.setIndex(sub);
    const m = lado * 2, c = new THREE.Vector3((ti + 0.5) * m, (bajo + alto) / 2, (tj + 0.5) * m);
    t.boundingSphere = new THREE.Sphere(c, Math.hypot(m / 2, m / 2, (alto - bajo) / 2));
    trozos.push(t);
  }
  return trozos;
}
