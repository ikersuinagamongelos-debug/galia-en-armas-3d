import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { hornear, type Horneado } from './hornear';

/** Un GLB de tools/blender: mallas tipo_0, tipo_1, tipo_2 (niveles de detalle) con un esqueleto y unas animaciones comunes. */
export interface Modelo { horneado: Horneado; mallas: Map<string, THREE.BufferGeometry> }
export type Modelos = Record<'roma' | 'galos', Modelo>;

async function cargar(cargador: GLTFLoader, nombre: string): Promise<Modelo> {
  const base = import.meta.env.BASE_URL;
  // Si Iker deja un modelo propio en public/models/override, se usa ese (ver MODELOS.md).
  const propio = await fetch(`${base}models/override/${nombre}.glb`, { method: 'HEAD' }).then((r) => r.ok && r.headers.get('content-type') !== 'text/html').catch(() => false);
  const gltf = await cargador.loadAsync(`${base}models/${propio ? 'override/' : ''}${nombre}.glb`);
  const mallas = new Map<string, THREE.BufferGeometry>();
  let primera: THREE.SkinnedMesh | null = null;
  gltf.scene.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    primera ??= s;
    mallas.set(s.name, s.geometry);
  });
  if (!primera) throw new Error(`${nombre}.glb no tiene mallas con esqueleto`);
  return { horneado: hornear(gltf.scene, primera, gltf.animations), mallas };
}

/** Carga los modelos de los dos bandos. Los neutrales usan el galo con otro color. */
export async function cargarModelos(): Promise<Modelos> {
  const cargador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [roma, galos] = await Promise.all([cargar(cargador, 'roma'), cargar(cargador, 'galos')]);
  return { roma, galos };
}
