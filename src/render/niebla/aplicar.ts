import * as THREE from 'three';

/** Textura de niebla común: 0 sin explorar, 0,5 explorado, 1 visible. La pone `textura.ts`. */
export const uNiebla: { value: THREE.Texture | null } = { value: null };

export interface OpcionesNiebla {
  aplanar?: boolean; // el terreno sin explorar se aplana: no deja ver la silueta de los montes
  esconder?: boolean; // cada instancia sin explorar desaparece entera (árboles, edificios)
}

const MUESTRA = 'float nieblaEn(vec2 xz){ return texture(uNiebla, xz / 512.0).r; }\n';

/**
 * Mete las dos nieblas DENTRO de un material de Three.js. Todo material del mapa pasa por aquí.
 * Lo no explorado sale negro puro (0, 0, 0); lo explorado, gris y oscuro.
 */
export function conNiebla<M extends THREE.Material>(mat: M, op: OpcionesNiebla = {}): M {
  const previo = mat.onBeforeCompile.bind(mat), clave = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (s, r) => {
    previo(s, r);
    s.uniforms.uNiebla = uNiebla;
    const vert = `#include <project_vertex>
      { vec4 np = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        np = instanceMatrix * np;
      #endif
      vNieblaXZ = (modelMatrix * np).xz;
      ${op.esconder ? `vec4 base = modelMatrix * ${'instanceMatrix'} * vec4(0.0, 0.0, 0.0, 1.0);
      if (nieblaEn(base.xz) < 0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);` : ''}
      ${op.aplanar ? `if (nieblaEn(vNieblaXZ) < 0.05) { np.y = min(np.y, -2.0); gl_Position = projectionMatrix * viewMatrix * modelMatrix * np; }` : ''} }`;
    s.vertexShader = 'uniform sampler2D uNiebla; varying vec2 vNieblaXZ;\n' + MUESTRA + s.vertexShader.replace('#include <project_vertex>', vert);
    s.fragmentShader = 'uniform sampler2D uNiebla; varying vec2 vNieblaXZ;\n' + MUESTRA + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { float f = nieblaEn(vNieblaXZ);
        float gris = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
        gl_FragColor.rgb = mix(vec3(gris) * 0.45, gl_FragColor.rgb, smoothstep(0.6, 0.95, f)) * smoothstep(0.08, 0.42, f); }`);
  };
  mat.customProgramCacheKey = () => clave() + '|niebla' + (op.aplanar ? 'a' : '') + (op.esconder ? 'e' : '');
  return mat;
}
