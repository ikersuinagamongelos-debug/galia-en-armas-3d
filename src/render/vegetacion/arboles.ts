import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alturaEn, type Terreno } from '../../sim/nav/rejilla';
import { conNiebla } from '../niebla/aplicar';

const pintar = (g: THREE.BufferGeometry, color: string): THREE.BufferGeometry => {
  const c = new THREE.Color(color), n = g.attributes.position!.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = 0.85 + ((i * 7919) % 13) / 60; a.set([c.r * v, c.g * v, c.b * v], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g.toNonIndexed();
};
const quitarUV = (g: THREE.BufferGeometry): THREE.BufferGeometry => { g.deleteAttribute('uv'); return g; };

function pino(): THREE.BufferGeometry {
  return mergeGeometries([
    pintar(quitarUV(new THREE.CylinderGeometry(0.18, 0.28, 3, 5).translate(0, 1.5, 0)), '#4b3a28'),
    pintar(quitarUV(new THREE.ConeGeometry(2.1, 4.6, 7).translate(0, 3.9, 0)), '#2d4a26'),
    pintar(quitarUV(new THREE.ConeGeometry(1.5, 3.6, 7).translate(0, 6.3, 0)), '#345429'),
  ].map((g) => g.toNonIndexed()));
}
function roble(): THREE.BufferGeometry {
  return mergeGeometries([
    pintar(quitarUV(new THREE.CylinderGeometry(0.22, 0.35, 3, 5).translate(0, 1.5, 0)), '#54412c'),
    pintar(quitarUV(new THREE.IcosahedronGeometry(2.6, 0).scale(1, 0.8, 1).translate(0, 4.4, 0)), '#4a5d2a'),
    pintar(quitarUV(new THREE.IcosahedronGeometry(1.7, 0).translate(1.1, 5.4, 0.6)), '#56692f'),
  ].map((g) => g.toNonIndexed()));
}

/** Dos dibujos instanciados para todos los árboles del mapa: pinos y robles. */
export function crearArboles(t: Terreno, lista: Float32Array): THREE.Group {
  const grupo = new THREE.Group(), geos = [pino(), roble()];
  const mat = conNiebla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), { esconder: true });
  const cuenta = [0, 0];
  for (let i = 0; i < lista.length; i += 4) cuenta[lista[i + 3]!]!++;
  const mallas = geos.map((g, k) => new THREE.InstancedMesh(g, mat, Math.max(1, cuenta[k]!)));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Vector3(), P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const usados = [0, 0];
  for (let i = 0; i < lista.length; i += 4) {
    const x = lista[i]!, z = lista[i + 1]!, s = lista[i + 2]!, tipo = lista[i + 3]!;
    Q.setFromAxisAngle(Y, (x * 13.7 + z * 7.3) % 6.28);
    M.compose(P.set(x, alturaEn(t, x, z) - 0.2, z), Q, E.set(s, s * (0.9 + ((x * 3.1) % 0.3)), s));
    mallas[tipo]!.setMatrixAt(usados[tipo]!++, M);
  }
  for (const m of mallas) { m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); grupo.add(m); }
  return grupo;
}
