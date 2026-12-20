import * as THREE from 'three';

/** Sol de tarde con sombras sobre el mapa entero y luz de cielo. */
export function crearLuz(escena: THREE.Scene, alta = false): THREE.DirectionalLight {
  const sol = new THREE.DirectionalLight('#ffe0b0', 3.0);
  sol.position.set(256 - 220, 260, 256 + 140);
  sol.target.position.set(256, 0, 256);
  sol.castShadow = true;
  sol.shadow.mapSize.set(alta ? 2048 : 1024, alta ? 2048 : 1024);
  const c = sol.shadow.camera;
  c.left = c.bottom = -300; c.right = c.top = 300; c.near = 10; c.far = 800;
  sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.6;
  escena.add(sol, sol.target, new THREE.HemisphereLight('#c8dcff', '#5a4a30', 1.1));
  return sol;
}
