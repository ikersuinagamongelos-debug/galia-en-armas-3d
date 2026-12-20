import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/** Modelos de edificios de tools/blender/edificios.py: roma_<tipo> y galo_<tipo>, con colores y sombra de vértice. */
export type ModelosEdificios = Map<string, THREE.BufferGeometry>;

/** Copia en Float32 sin normalizar: los datos cuantizados no aguantan una escala. */
function aFloat(a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, n: number): THREE.BufferAttribute {
  const out = new Float32Array(a.count * n);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = a.getComponent(i, k);
  return new THREE.BufferAttribute(out, n);
}

/** Carga public/models/edificios.glb. Si falla, devuelve un mapa vacío y se dibujan los edificios hechos con cajas. */
export async function cargarEdificios(): Promise<ModelosEdificios> {
  const mapa: ModelosEdificios = new Map();
  try {
    const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${import.meta.env.BASE_URL}models/edificios.glb`);
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.geometry.attributes.color) return;
      const g = new THREE.BufferGeometry(), a = m.geometry.attributes;
      g.setAttribute('position', aFloat(a.position!, 3));
      g.setAttribute('color', aFloat(a.color!, 3));
      if (m.geometry.index) g.setIndex(m.geometry.index.clone());
      mapa.set(m.name, g.applyMatrix4(m.matrixWorld)); // la cuantización deja escala y traslado en el nodo
      m.geometry.dispose();
    });
  } catch (e) {
    console.warn('Sin modelos de edificios:', e);
  }
  return mapa;
}
