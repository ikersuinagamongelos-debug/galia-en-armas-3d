import * as THREE from 'three';

export interface Clip { inicio: number; n: number; fps: number }
export interface Horneado { textura: THREE.DataTexture; huesos: number; clips: Record<string, Clip> }

/** Guarda las matrices de los huesos de todas las animaciones en una textura: 1 fila por fotograma, 4 texels por hueso. */
export function hornear(raiz: THREE.Object3D, malla: THREE.SkinnedMesh, animaciones: THREE.AnimationClip[], fps = 30): Horneado {
  const huesos = malla.skeleton.bones.length, mezcla = new THREE.AnimationMixer(raiz);
  const clips: Record<string, Clip> = {}, filas: Float32Array[] = [];
  for (const a of animaciones) {
    const n = Math.max(1, Math.round(a.duration * fps));
    clips[a.name] = { inicio: filas.length, n, fps };
    mezcla.stopAllAction();
    mezcla.clipAction(a).play();
    for (let i = 0; i < n; i++) {
      mezcla.setTime((i / n) * a.duration);
      raiz.updateMatrixWorld(true);
      malla.skeleton.update();
      filas.push(Float32Array.from(malla.skeleton.boneMatrices!.subarray(0, huesos * 16)));
    }
  }
  const datos = new Float32Array(filas.length * huesos * 16);
  filas.forEach((f, i) => datos.set(f, i * huesos * 16));
  const textura = new THREE.DataTexture(datos, huesos * 4, filas.length, THREE.RGBAFormat, THREE.FloatType);
  textura.needsUpdate = true;
  return { textura, huesos, clips };
}
