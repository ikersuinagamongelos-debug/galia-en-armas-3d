import * as THREE from 'three';
import { NA, type Terreno } from '../../sim/nav/rejilla';
import { conNiebla } from '../niebla/aplicar';

/** Lámina de agua de los ríos: un cuadro de 2 m allí donde el agua cubre el suelo. */
export function mallaAgua(t: Terreno): THREE.Mesh {
  const p: number[] = [], h = t.alturas, w = t.agua;
  for (let j = 0; j < NA - 2; j += 2) for (let i = 0; i < NA - 2; i += 2) {
    const esq = [j * NA + i, j * NA + i + 2, (j + 2) * NA + i, (j + 2) * NA + i + 2];
    if (!esq.some((k) => w[k]! > h[k]!)) continue;
    const nivel = Math.max(...esq.map((k) => w[k]!)), y = (k: number): number => (w[k]! > -1 ? w[k]! : nivel);
    const [a, b, c, d] = esq as [number, number, number, number];
    p.push(i, y(a), j, i, y(c), j + 2, i + 2, y(b), j, i + 2, y(b), j, i, y(c), j + 2, i + 2, y(d), j + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  const m = conNiebla(new THREE.MeshStandardMaterial({ color: '#3b5a5c', roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.82 }));
  const malla = new THREE.Mesh(g, m);
  malla.renderOrder = 1;
  return malla;
}
