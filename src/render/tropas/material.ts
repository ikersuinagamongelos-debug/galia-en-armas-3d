import * as THREE from 'three';
import { conNiebla } from '../niebla/aplicar';

/**
 * Material de los soldados. Lee el color de vértice que sale de Blender (tools/blender/piezas.py):
 * la A dice el material: 0 tela o piel, 0,5 tela del color del bando (el color de la instancia), 1 metal.
 */
export function materialSoldado(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vEquipo;\n' + s.vertexShader.replace('#include <color_vertex>', `
      vColor = color;
      #ifdef USE_INSTANCING_COLOR
        vEquipo = instanceColor;
      #else
        vEquipo = vec3(1.0);
      #endif`);
    s.fragmentShader = 'varying vec3 vEquipo;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `
        float soldadoEquipo = step(0.25, vColor.a) * step(vColor.a, 0.75), soldadoMetal = step(0.75, vColor.a);
        diffuseColor.rgb *= mix(vColor.rgb, vColor.rgb * vEquipo * 1.25, soldadoEquipo);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = soldadoMetal * 0.55;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.4, soldadoMetal);');
  };
  m.customProgramCacheKey = () => 'soldado';
  return conNiebla(m);
}
