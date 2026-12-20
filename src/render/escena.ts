import * as THREE from 'three';

export interface Dibujo { render: THREE.WebGLRenderer; escena: THREE.Scene; camara: THREE.PerspectiveCamera }

/** Lienzo, escena y cámara. El fondo es negro: fuera de lo explorado no hay nada. */
export function crearEscena(lienzo: HTMLCanvasElement): Dibujo {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(1.5, devicePixelRatio));
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.05;
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFSoftShadowMap;
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#000000');
  escena.fog = new THREE.Fog('#b9b196', 260, 700);
  const camara = new THREE.PerspectiveCamera(45, 1, 0.5, 1200);
  const ajustar = (): void => {
    render.setSize(innerWidth, innerHeight, false);
    camara.aspect = innerWidth / innerHeight;
    camara.updateProjectionMatrix();
  };
  addEventListener('resize', ajustar);
  ajustar();
  return { render, escena, camara };
}
