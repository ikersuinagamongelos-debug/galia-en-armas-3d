import { CELDA, NN, regiones } from '../sim/nav/rejilla';

/** ¿Vale el mapa? Todos los puntos clave deben estar unidos a pie y la zona pisable principal debe ser amplia. */
export function validar(paso: Uint8Array, puntos: [number, number][]): string {
  const et = regiones(paso), cuenta = new Map<number, number>();
  for (const e of et) if (e) cuenta.set(e, (cuenta.get(e) ?? 0) + 1);
  let principal = 0, mayor = 0;
  for (const [e, n] of cuenta) if (n > mayor) { mayor = n; principal = e; }
  if (mayor < NN * NN * 0.5) return 'poca tierra pisable';
  for (const [x, z] of puntos) {
    const e = et[Math.floor(z / CELDA) * NN + Math.floor(x / CELDA)];
    if (e !== principal) return `punto ${Math.round(x)},${Math.round(z)} aislado`;
  }
  return '';
}

/** Lleva un punto a la celda pisable de la región principal más cercana. */
export function acercarATierra(paso: Uint8Array, x: number, z: number): [number, number] {
  const ci = Math.floor(x / CELDA), cj = Math.floor(z / CELDA);
  for (let r = 0; r < 60; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const i = ci + di, j = cj + dj;
    if (i >= 0 && j >= 0 && i < NN && j < NN && paso[j * NN + i]) return [i * CELDA + 1, j * CELDA + 1];
  }
  return [x, z];
}
