import * as THREE from 'three';
import { relieve } from './gen/relieve';

const lienzo = document.getElementById('escena') as HTMLCanvasElement;
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
render.setPixelRatio(Math.min(1.5, devicePixelRatio));
render.toneMapping = THREE.ACESFilmicToneMapping;
const escena = new THREE.Scene();
escena.background = new THREE.Color('#c9b48f');
escena.fog = new THREE.Fog('#c9b48f', 180, 520);
const camara = new THREE.PerspectiveCamera(42, 1, 1, 900);
camara.position.set(0, 120, 170);
camara.lookAt(0, 0, 0);

const semilla = Number(new URLSearchParams(location.search).get('semilla') ?? 7);
const n = 129, h = relieve(semilla, n);
const malla = new THREE.PlaneGeometry(512, 512, n - 1, n - 1).rotateX(-Math.PI / 2);
const pos = malla.attributes.position as THREE.BufferAttribute;
for (let i = 0; i < pos.count; i++) pos.setY(i, h[i]!);
malla.computeVertexNormals();
escena.add(new THREE.Mesh(malla, new THREE.MeshStandardMaterial({ color: '#7d8443', roughness: 1 })));
const sol = new THREE.DirectionalLight('#ffd9a0', 3.2);
sol.position.set(-120, 90, 60);
escena.add(sol, new THREE.HemisphereLight('#cfe0ff', '#5b4a2c', 0.9));

function ajustar(): void {
  render.setSize(innerWidth, innerHeight, false);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  render.render(escena, camara);
}
addEventListener('resize', ajustar);
ajustar();
if (new URLSearchParams(location.search).get('prueba') === 'multitud') await (await import('./pruebas/multitud')).pruebaMultitud(render, escena, camara);
document.documentElement.dataset.listo = '1'; // lo espera tools/shots/shot.mjs
