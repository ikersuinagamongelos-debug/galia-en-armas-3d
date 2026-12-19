import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { hornear } from '../render/tropas/hornear';
import { Multitud } from '../render/tropas/multitud';

/** ?prueba=multitud: 250 soldados en un dibujo. ?prueba=multitud&lamina: tira de fotogramas de cada animación. */
export async function pruebaMultitud(render: THREE.WebGLRenderer, escena: THREE.Scene, camara: THREE.PerspectiveCamera): Promise<void> {
  const gltf = await new GLTFLoader().loadAsync('./models/soldado_prueba.glb');
  let piel!: THREE.SkinnedMesh;
  gltf.scene.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) piel = o as THREE.SkinnedMesh; });
  const h = hornear(gltf.scene, piel, gltf.animations), lamina = new URLSearchParams(location.search).has('lamina');
  const mt = new Multitud(piel.geometry, new THREE.MeshStandardMaterial({ roughness: 0.75, vertexColors: true }), h, 250);
  const M = new THREE.Matrix4(), nombres = Object.keys(h.clips), colores = ['#ffffff', '#d8d2cc', '#f2e6da'].map((c) => new THREE.Color(c));
  escena.clear(); escena.fog = null;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7d8443' }));
  const sol = new THREE.DirectionalLight('#ffe2b8', 3); sol.position.set(-4, 7, 6);
  escena.add(suelo, sol, new THREE.HemisphereLight('#cfe0ff', '#5b4a2c', 1), mt.malla);
  if (lamina) {
    nombres.forEach((n, j) => { for (let i = 0; i < 8; i++) mt.poner(j * 8 + i, M.makeRotationY(-1).setPosition((i - 3.5) * 1.6, 0, j * 2.6 - 5), n, i / 8, colores[0]!); });
    camara.position.set(0, 8.5, 15); camara.fov = 36; camara.lookAt(0, 0.4, 0.2);
  } else {
    for (let i = 0; i < 250; i++) mt.poner(i, M.makeRotationY(Math.PI * 0.8).setPosition((i % 25 - 12) * 1.3, 0, Math.floor(i / 25) * 1.6 - 8), nombres[[0, 0, 1, 2, 3][i % 5]!]!, (i * 0.37) % 1, colores[i % 3]!);
    camara.position.set(0, 16, 24); camara.lookAt(0, 0, -1);
  }
  camara.updateProjectionMatrix();
  mt.avanzar(0);
  render.render(escena, camara);
  console.info('dibujos', render.info.render.calls, 'triángulos', render.info.render.triangles, 'clips', JSON.stringify(h.clips), 'textura', h.textura.image.width + 'x' + h.textura.image.height);
}
