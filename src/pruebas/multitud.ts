import * as THREE from 'three';
import { Multitud } from '../render/tropas/multitud';
import { materialSoldado } from '../render/tropas/material';
import type { Modelos } from '../render/tropas/modelos';
import { clipAtaque, nivelDetalle } from '../render/tropas/estado';
import { COLOR_BANDO } from '../render/tropas/soldados';
import { uNiebla } from '../render/niebla/aplicar';

const TIPOS = ['infanteria', 'lancero', 'elite', 'arquero', 'sanador', 'heroe', 'campesino', 'mula'] as const;

/**
 * ?prueba=multitud&lamina=roma (o galos): cada tropa de frente, de lado, atacando y andando, de cerca.
 * ?prueba=multitud: 200 soldados mezclados a distancia de juego, con niveles de detalle; escribe triángulos y dibujos.
 */
export async function pruebaMultitud(render: THREE.WebGLRenderer, escena: THREE.Scene, camara: THREE.PerspectiveCamera, modelos: Modelos): Promise<void> {
  const q = new URLSearchParams(location.search), lamina = q.get('lamina');
  const blanco = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blanco.needsUpdate = true;
  uNiebla.value = blanco; // sin mapa: todo visible
  escena.clear(); escena.fog = null; escena.background = new THREE.Color('#9aa4ad');
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6f7a3e', roughness: 1 }));
  suelo.receiveShadow = true;
  const sol = new THREE.DirectionalLight('#ffe2b8', 3); sol.position.set(-30, 50, 40); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 200 }); sol.shadow.mapSize.set(2048, 2048);
  escena.add(suelo, sol, sol.target, new THREE.HemisphereLight('#cfe0ff', '#5b4a2c', 1.1));
  const mts = new Map<string, Multitud>(), M = new THREE.Matrix4();
  const mt = (modelo: 'roma' | 'galos', malla: string): Multitud => {
    const k = modelo + malla;
    if (!mts.has(k)) { const md = modelos[modelo]; const m = new Multitud(md.mallas.get(malla)!, materialSoldado(), md.horneado, 250, malla.endsWith('_0')); mts.set(k, m); escena.add(m.malla); }
    return mts.get(k)!;
  };
  const dur = (c: string): number => { const k = modelos.roma.horneado.clips[c]!; return k.n / k.fps; };
  if (lamina) {
    const modelo = lamina === 'galos' ? 'galos' : 'roma', color = COLOR_BANDO[modelo === 'roma' ? 0 : 1]!;
    TIPOS.forEach((tipo, i) => {
      const x = (i - 3.5) * 1.7;
      const filas: [number, string, number][] = [[0, 'quieto', 0.3], [Math.PI / 2, 'quieto', 0.3], [0.5, clipAtaque(tipo, modelo === 'galos'), 0.45], [0.9, 'correr', 0.25]];
      filas.forEach(([giro, clip, fase], f) => mt(modelo, `${tipo}_0`).anadir(M.makeRotationY(giro).setPosition(x, (3 - f) * 2.35, 0), clip, fase, color));
    });
    suelo.position.y = -0.02; camara.fov = 30; camara.position.set(0, 4.3, 31); camara.lookAt(0, 4.3, 0);
  } else {
    // Dos cámaras: la de juego normal (150 m) y una cercana. Se queda en pantalla la cercana.
    for (const [y, z] of [[96, 112], [36, 42]] as const) {
      for (const m of mts.values()) m.vaciar();
      let n = 0;
      for (let fila = 0; fila < 10; fila++) for (let col = 0; col < 20; col++, n++) {
        const modelo = fila < 5 ? 'roma' : 'galos', tipo = TIPOS[(col + fila) % TIPOS.length]!, x = (col - 9.5) * 2.2, zz = (fila - 4.5) * 2.6 + (fila < 5 ? -3 : 3);
        const d = new THREE.Vector3(x, 1, zz).distanceTo(new THREE.Vector3(0, y, z));
        const clip = n % 4 === 0 ? clipAtaque(tipo, modelo === 'galos') : n % 4 === 1 ? 'correr' : n % 4 === 2 ? 'andar' : 'quieto';
        mt(modelo, `${tipo}_${nivelDetalle(d)}`).anadir(M.makeRotationY(fila < 5 ? 0 : Math.PI).setPosition(x, 0, zz), clip, (n * 0.37) % 1, COLOR_BANDO[fila < 5 ? 0 : 1]!);
      }
      camara.fov = 45; camara.position.set(0, y, z); camara.lookAt(0, 0, 0); camara.updateProjectionMatrix();
      for (const m of mts.values()) m.cerrar(0);
      render.render(escena, camara);
      console.info('cámara a', Math.round(Math.hypot(y, z)), 'm: dibujos', render.info.render.calls, 'triángulos', render.info.render.triangles);
    }
  }
  camara.updateProjectionMatrix();
  for (const m of mts.values()) m.cerrar(0);
  render.info.autoReset = true;
  render.render(escena, camara);
  console.info('dibujos', render.info.render.calls, 'triángulos', render.info.render.triangles, 'mallas', mts.size, 'quieto', dur('quieto').toFixed(2) + ' s',
    'color', modelos.roma.mallas.get('infanteria_0')!.getAttribute('color')?.itemSize);
}
