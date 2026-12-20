import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alturaEn, type Terreno } from '../../sim/nav/rejilla';
import { conNiebla } from '../niebla/aplicar';

const pintar = (g: THREE.BufferGeometry, color: string): THREE.BufferGeometry => {
  const c = new THREE.Color(color), n = g.attributes.position!.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = 0.85 + ((i * 7919) % 13) / 60; a.set([c.r * v, c.g * v, c.b * v], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g.index ? g.toNonIndexed() : g;
};
const quitarUV = (g: THREE.BufferGeometry): THREE.BufferGeometry => { g.deleteAttribute('uv'); return g; };

function pino(): THREE.BufferGeometry {
  return mergeGeometries([
    pintar(quitarUV(new THREE.CylinderGeometry(0.18, 0.28, 3, 5).translate(0, 1.5, 0)), '#4b3a28'),
    pintar(quitarUV(new THREE.ConeGeometry(2.1, 4.6, 7).translate(0, 3.9, 0)), '#2d4a26'),
    pintar(quitarUV(new THREE.ConeGeometry(1.5, 3.6, 7).translate(0, 6.3, 0)), '#345429'),
  ]);
}
function roble(): THREE.BufferGeometry {
  return mergeGeometries([
    pintar(quitarUV(new THREE.CylinderGeometry(0.22, 0.35, 3, 5).translate(0, 1.5, 0)), '#54412c'),
    pintar(quitarUV(new THREE.IcosahedronGeometry(2.6, 0).scale(1, 0.8, 1).translate(0, 4.4, 0)), '#4a5d2a'),
    pintar(quitarUV(new THREE.IcosahedronGeometry(1.7, 0).translate(1.1, 5.4, 0.6)), '#56692f'),
  ]);
}

/** De muy lejos, un árbol es un cono o una bola con el tronco escondido: cuatro veces menos caras. */
function pinoLejos(): THREE.BufferGeometry { return pintar(quitarUV(new THREE.ConeGeometry(2, 7.5, 5).translate(0, 4.4, 0)), '#30502a'); }
function robleLejos(): THREE.BufferGeometry { return pintar(quitarUV(new THREE.IcosahedronGeometry(2.8, 0).scale(1, 0.9, 1).translate(0, 4.6, 0)), '#4f622c'); }

const TROZOS = 4; // el mapa en 4×4 trozos: los que no salen en pantalla no se dibujan

/** Pinos y robles instanciados, por trozos del mapa para que la cámara descarte los que no ve. */
export function crearArboles(t: Terreno, lista: Float32Array): THREE.Group {
  const grupo = new THREE.Group(), geos = [pino(), roble()], lado = 512 / TROZOS;
  grupo.userData = { cerca: geos, lejos: [pinoLejos(), robleLejos()] };
  const mat = conNiebla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), { esconder: true });
  const trozo = (i: number): number => (Math.min(TROZOS - 1, Math.floor(lista[i + 1]! / lado)) * TROZOS + Math.min(TROZOS - 1, Math.floor(lista[i]! / lado))) * 2 + lista[i + 3]!;
  const cuenta = new Array<number>(TROZOS * TROZOS * 2).fill(0);
  for (let i = 0; i < lista.length; i += 4) cuenta[trozo(i)]!++;
  const mallas = cuenta.map((n, k) => { if (!n) return null; const m = new THREE.InstancedMesh(geos[k % 2]!, mat, n); m.userData.tipo = k % 2; return m; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Vector3(), P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const usados = cuenta.map(() => 0);
  for (let i = 0; i < lista.length; i += 4) {
    const x = lista[i]!, z = lista[i + 1]!, s = lista[i + 2]!, k = trozo(i);
    Q.setFromAxisAngle(Y, (x * 13.7 + z * 7.3) % 6.28);
    M.compose(P.set(x, alturaEn(t, x, z) - 0.2, z), Q, E.set(s, s * (0.9 + ((x * 3.1) % 0.3)), s));
    mallas[k]!.setMatrixAt(usados[k]!++, M);
  }
  for (const m of mallas) { if (!m) continue; m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); grupo.add(m); }
  return grupo;
}

/** Cambia el detalle de todos los árboles: de lejos, sin sombra y con la forma simple. */
export function detalleArboles(grupo: THREE.Group, lejos: boolean): void {
  if (grupo.userData.lejosAhora === lejos) return;
  grupo.userData.lejosAhora = lejos;
  const geos = (lejos ? grupo.userData.lejos : grupo.userData.cerca) as THREE.BufferGeometry[];
  for (const m of grupo.children as THREE.InstancedMesh[]) { m.geometry = geos[m.userData.tipo as number]!; m.castShadow = !lejos; }
}
