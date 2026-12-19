import * as THREE from 'three';
import type { Horneado } from './hornear';

const CABECERA = /* glsl */ `
attribute vec4 aAnim; // fila inicial, fotogramas, fps, desfase
attribute vec4 skinIndex; attribute vec4 skinWeight;
uniform sampler2D uHuesos; uniform float uTiempo;
mat4 hueso(float i, int fila){ int x=int(i+.5)*4; return mat4(texelFetch(uHuesos,ivec2(x,fila),0),texelFetch(uHuesos,ivec2(x+1,fila),0),texelFetch(uHuesos,ivec2(x+2,fila),0),texelFetch(uHuesos,ivec2(x+3,fila),0)); }
mat4 pose(int f){ return hueso(skinIndex.x,f)*skinWeight.x+hueso(skinIndex.y,f)*skinWeight.y+hueso(skinIndex.z,f)*skinWeight.z+hueso(skinIndex.w,f)*skinWeight.w; }
`;

/** Un solo dibujo para todos los soldados de un mismo modelo. Cada uno lleva su animación, su desfase y su color. */
export class Multitud {
  readonly malla: THREE.InstancedMesh;
  private readonly anim: THREE.InstancedBufferAttribute;
  private readonly tiempo = { value: 0 };
  constructor(geo: THREE.BufferGeometry, mat: THREE.MeshStandardMaterial, private readonly h: Horneado, readonly maximo: number) {
    const g = geo.clone(), m = mat.clone();
    this.anim = new THREE.InstancedBufferAttribute(new Float32Array(maximo * 4), 4);
    g.setAttribute('aAnim', this.anim);
    m.onBeforeCompile = (s) => {
      s.uniforms.uHuesos = { value: h.textura };
      s.uniforms.uTiempo = this.tiempo;
      s.vertexShader = CABECERA + s.vertexShader
        .replace('#include <beginnormal_vertex>', `float fr=mod(uTiempo*aAnim.z+aAnim.w,aAnim.y); int f0=int(aAnim.x)+int(fr); int f1=int(aAnim.x)+int(mod(floor(fr)+1.,aAnim.y)); float k=fract(fr);
          mat4 P0=pose(f0), P1=pose(f1); mat4 P=P0*(1.-k)+P1*k; vec3 objectNormal=mat3(P)*normal;`)
        .replace('#include <begin_vertex>', 'vec3 transformed=(P*vec4(position,1.)).xyz;');
    };
    this.malla = new THREE.InstancedMesh(g, m, maximo);
    this.malla.frustumCulled = false;
    this.malla.count = 0;
  }
  poner(i: number, matriz: THREE.Matrix4, clip: string, desfase: number, color: THREE.Color): void {
    const c = this.h.clips[clip]!;
    this.malla.setMatrixAt(i, matriz);
    this.malla.setColorAt(i, color);
    this.anim.setXYZW(i, c.inicio, c.n, c.fps, desfase * c.n);
    this.malla.count = Math.max(this.malla.count, i + 1);
  }
  avanzar(t: number): void { this.tiempo.value = t; }
}
