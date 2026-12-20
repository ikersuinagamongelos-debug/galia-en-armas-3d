import * as THREE from 'three';
import { conNiebla } from '../niebla/aplicar';

/** Material del suelo: color por vértice, mate y con las dos nieblas. */
export function materialTerreno(): THREE.MeshStandardMaterial {
  return conNiebla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }), { aplanar: true });
}
