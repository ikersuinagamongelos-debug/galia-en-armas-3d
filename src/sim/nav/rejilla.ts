import { MAPA } from '../../data/mapa';

/** Rejillas del terreno. Alturas a 1 m (513 × 513) y navegación a 2 m (256 × 256). El mundo va de 0 a 512 en x y z. */
export const NA = 513;
export const NN = 256;
export const CELDA = 2;
export const enum Paso { NoSePasa = 0, Suelo = 1, Vado = 2, Bosque = 3 }

export interface Terreno {
  alturas: Float32Array; // NA², metros
  agua: Float32Array; // NA², altura de la superficie del agua; -1 si no hay agua
  bosque: Uint8Array; // NN², densidad 0-255
  paso: Uint8Array; // NN², valores de Paso
}

/** Altura del suelo en un punto, interpolada. */
export function alturaEn(t: Terreno, x: number, z: number): number {
  const fx = Math.min(NA - 1.001, Math.max(0, x)), fz = Math.min(NA - 1.001, Math.max(0, z));
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, h = t.alturas, k = j * NA + i;
  return (h[k]! * (1 - u) + h[k + 1]! * u) * (1 - v) + (h[k + NA]! * (1 - u) + h[k + NA + 1]! * u) * v;
}

export function celdaDe(x: number, z: number): number {
  const i = Math.min(NN - 1, Math.max(0, Math.floor(x / CELDA))), j = Math.min(NN - 1, Math.max(0, Math.floor(z / CELDA)));
  return j * NN + i;
}

/** Decide qué celdas se pisan: pendiente de menos de 38°, agua poco honda; el bosque denso frena. */
export function calcularPaso(alturas: Float32Array, agua: Float32Array, bosque: Uint8Array): Uint8Array {
  const paso = new Uint8Array(NN * NN);
  for (let cj = 0; cj < NN; cj++) for (let ci = 0; ci < NN; ci++) {
    let bajo = Infinity, alto = -Infinity, hondo = 0;
    for (let dj = 0; dj <= 2; dj++) for (let di = 0; di <= 2; di++) {
      const k = (cj * 2 + dj) * NA + ci * 2 + di, h = alturas[k]!;
      if (h < bajo) bajo = h;
      if (h > alto) alto = h;
      if (agua[k]! > h) hondo = Math.max(hondo, agua[k]! - h);
    }
    const c = cj * NN + ci;
    if ((alto - bajo) / (CELDA * Math.SQRT2) > MAPA.pendienteMax || hondo > MAPA.aguaMaxPisable) paso[c] = Paso.NoSePasa;
    else if (hondo > 0.05) paso[c] = Paso.Vado;
    else paso[c] = bosque[c]! > 150 ? Paso.Bosque : Paso.Suelo;
  }
  return paso;
}

/** Marca con el mismo número las celdas unidas a pie. Devuelve la etiqueta de cada celda (0 = no se pasa). */
export function regiones(paso: Uint8Array): Int32Array {
  const et = new Int32Array(NN * NN), pila: number[] = [];
  let n = 0;
  for (let s = 0; s < et.length; s++) {
    if (et[s] || !paso[s]) continue;
    et[s] = ++n; pila.push(s);
    while (pila.length) {
      const c = pila.pop()!, i = c % NN, j = (c / NN) | 0;
      if (i > 0 && paso[c - 1] && !et[c - 1]) { et[c - 1] = n; pila.push(c - 1); }
      if (i < NN - 1 && paso[c + 1] && !et[c + 1]) { et[c + 1] = n; pila.push(c + 1); }
      if (j > 0 && paso[c - NN] && !et[c - NN]) { et[c - NN] = n; pila.push(c - NN); }
      if (j < NN - 1 && paso[c + NN] && !et[c + NN]) { et[c + NN] = n; pila.push(c + NN); }
    }
  }
  return et;
}
