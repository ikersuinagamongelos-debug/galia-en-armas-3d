import * as THREE from 'three';
import { ASEDIO } from '../../data/asedio';
import type { Lugar, Mundo } from '../../sim/mundo';
import { alturaEn } from '../../sim/nav/rejilla';
import { alturaPie } from './adarve';
import { Piezas } from './geometria';

const MADERA = '#a8814f', ANCHO = 0.8;

/** Firma para saber cuándo rehacer: qué escalas hay y cuánto se han levantado. */
export const firmaEscalas = (l: Lugar): string => l.escalas.map((e) => `${e.pieza}:${Math.ceil(e.falta / 20)}`).join(',');

/** Escalas de asalto de un lugar: dos largueros y peldaños. Mientras se apoyan van subiendo desde el suelo. */
export function mallaEscalas(m: Mundo, l: Lugar): THREE.BufferGeometry | null {
  if (!l.escalas.length) return null;
  const P = new Piezas(), total = ASEDIO.escala.segundos * 20;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), tumbada = new THREE.Vector3(), eje = new THREE.Vector3(), lado = new THREE.Vector3();
  const mat = new THREE.Matrix4(), arriba = new THREE.Vector3(0, 1, 0);
  for (const e of l.escalas) {
    a.set(e.x, alturaEn(m.terreno, e.x, e.z), e.z);
    b.set(e.tx, alturaPie(m, e.tx, e.tz, 1) + 0.9, e.tz);
    const largo = a.distanceTo(b), s = 1 - Math.max(0, e.falta) / total;
    tumbada.set(e.x - e.tx, 0, e.z - e.tz).normalize().multiplyScalar(largo).add(a).setY(a.y + 0.3); // en el suelo, apuntando hacia fuera
    b.lerpVectors(tumbada, b, s).sub(a).setLength(largo).add(a);
    eje.subVectors(b, a).normalize();
    lado.crossVectors(eje, arriba).normalize();
    const caja = (cx: THREE.Vector3, g: THREE.BufferGeometry): void => {
      const z = new THREE.Vector3().crossVectors(lado, eje);
      mat.makeBasis(lado, eje, z).setPosition(cx);
      P.meter(g.applyMatrix4(mat), 0, 0, 0, 0, MADERA);
    };
    const centro = new THREE.Vector3().lerpVectors(a, b, 0.5);
    for (const k of [-1, 1]) caja(centro.clone().addScaledVector(lado, (k * ANCHO) / 2), new THREE.BoxGeometry(0.14, largo, 0.14));
    for (let d = 0.4; d < largo - 0.2; d += 0.45) caja(a.clone().addScaledVector(eje, d), new THREE.BoxGeometry(ANCHO, 0.07, 0.08));
  }
  return P.geometria();
}
