import * as THREE from 'three';
import type { Horneado } from './hornear';

const CABECERA = /* glsl */ `
attribute vec4 aAnim; // fila inicial, fotogramas, fotogramas por segundo, desfase (o, si es negativo, -(inicio + 1) de un clip que no se repite)
uniform sampler2D uHuesos; uniform float uTiempo;
mat4 hueso(float i, int fila){ int x=int(i+.5)*4; return mat4(texelFetch(uHuesos,ivec2(x,fila),0),texelFetch(uHuesos,ivec2(x+1,fila),0),texelFetch(uHuesos,ivec2(x+2,fila),0),texelFetch(uHuesos,ivec2(x+3,fila),0)); }
mat4 pose(int f){ return hueso(skinIndex.x,f)*skinWeight.x+hueso(skinIndex.y,f)*skinWeight.y+hueso(skinIndex.z,f)*skinWeight.z+hueso(skinIndex.w,f)*skinWeight.w; }
mat4 poseAhora(){
  float fr; int f0; int f1;
  if (aAnim.w < 0.) { fr = clamp((uTiempo + aAnim.w + 1.) * aAnim.z, 0., aAnim.y - 1.); f0 = int(aAnim.x) + int(fr); f1 = int(aAnim.x) + min(int(fr) + 1, int(aAnim.y) - 1); }
  else { fr = mod(uTiempo * aAnim.z + aAnim.w, aAnim.y); f0 = int(aAnim.x) + int(fr); f1 = int(aAnim.x) + int(mod(floor(fr) + 1., aAnim.y)); }
  float k = fract(fr); return pose(f0) * (1. - k) + pose(f1) * k;
}
`;

/** Mete el esqueleto horneado en un material (color o sombra) sin perder lo que ya le hacía su onBeforeCompile. */
function animado<M extends THREE.Material>(m: M, h: Horneado, tiempo: { value: number }, normales: boolean): M {
  const previo = m.onBeforeCompile.bind(m), clave = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => {
    s.uniforms.uHuesos = { value: h.textura };
    s.uniforms.uTiempo = tiempo;
    s.vertexShader = 'attribute vec4 skinIndex; attribute vec4 skinWeight;\n' + CABECERA + s.vertexShader
      .replace('#include <begin_vertex>', `${normales ? '' : 'mat4 P = poseAhora();'} vec3 transformed = (P * vec4(position, 1.)).xyz;`);
    if (normales) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'mat4 P = poseAhora(); vec3 objectNormal = mat3(P) * normal;');
    previo(s, r);
  };
  m.customProgramCacheKey = () => clave() + '|animado';
  return m;
}

/**
 * Un solo dibujo para todos los soldados de un mismo modelo. Cada uno lleva su animación, su desfase, su velocidad y el color de su bando.
 * Cada fotograma: vaciar(), añadir() por soldado y cerrar().
 */
export class Multitud {
  readonly malla: THREE.InstancedMesh;
  private readonly anim: THREE.InstancedBufferAttribute;
  private readonly tiempo = { value: 0 };
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, private readonly h: Horneado, readonly maximo: number, sombra = true) {
    const g = geo.clone();
    this.anim = new THREE.InstancedBufferAttribute(new Float32Array(maximo * 4), 4);
    g.setAttribute('aAnim', this.anim);
    this.malla = new THREE.InstancedMesh(g, animado(mat, h, this.tiempo, true), maximo);
    this.malla.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(maximo * 3), 3);
    if (sombra) {
      this.malla.castShadow = true;
      this.malla.customDepthMaterial = animado(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), h, this.tiempo, false);
    }
    this.malla.frustumCulled = false;
    this.vaciar();
  }
  vaciar(): void { this.malla.count = 0; }
  /** fase: 0..1 dentro del bucle. velocidad: 1 = la de la captura. inicio: segundo en que empieza un clip que no se repite (caer). */
  anadir(matriz: THREE.Matrix4, clip: string, fase: number, color: THREE.Color, velocidad = 1, inicio = -1): void {
    const i = this.malla.count;
    if (i >= this.maximo) return;
    const c = this.h.clips[clip] ?? this.h.clips.quieto!;
    this.malla.setMatrixAt(i, matriz);
    this.malla.setColorAt(i, color);
    this.anim.setXYZW(i, c.inicio, c.n, c.fps * velocidad, inicio >= 0 ? -(inicio + 1) : fase * c.n);
    this.malla.count = i + 1;
  }
  cerrar(t: number): void {
    this.tiempo.value = t;
    this.malla.visible = this.malla.count > 0;
    this.malla.instanceMatrix.needsUpdate = true;
    this.anim.needsUpdate = true;
    if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
  }
  /** Segundos que dura un clip a velocidad 1. */
  duracion(clip: string): number { const c = this.h.clips[clip]; return c ? c.n / c.fps : 1; }
  liberar(): void { this.malla.geometry.dispose(); (this.malla.material as THREE.Material).dispose(); this.malla.customDepthMaterial?.dispose(); }
}
