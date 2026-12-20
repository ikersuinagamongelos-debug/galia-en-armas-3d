import { MAPA } from '../data/mapa';
import { NA } from '../sim/nav/rejilla';

/** Fase 2: erosión hidráulica ligera con gotas. Suaviza laderas y abre vaguadas. Cambia `h` en su sitio. */
export function erosionar(h: Float32Array, r: () => number, gotas = MAPA.gotasErosion): void {
  const inercia = 0.05, capacidad = 4, deposito = 0.3, erosion = 0.3, evaporacion = 0.02, gravedad = 4;
  const altura = (x: number, z: number): [number, number, number] => {
    const i = x | 0, j = z | 0, u = x - i, v = z - j, k = j * NA + i;
    const a = h[k]!, b = h[k + 1]!, c = h[k + NA]!, d = h[k + NA + 1]!;
    return [a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v, (b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u];
  };
  const tocar = (x: number, z: number, cant: number): void => {
    const i = x | 0, j = z | 0, u = x - i, v = z - j, k = j * NA + i;
    h[k] = h[k]! + cant * (1 - u) * (1 - v); h[k + 1] = h[k + 1]! + cant * u * (1 - v);
    h[k + NA] = h[k + NA]! + cant * (1 - u) * v; h[k + NA + 1] = h[k + NA + 1]! + cant * u * v;
  };
  for (let g = 0; g < gotas; g++) {
    let x = 1 + r() * (NA - 3), z = 1 + r() * (NA - 3), dx = 0, dz = 0, vel = 1, agua = 1, carga = 0;
    for (let paso = 0; paso < 50; paso++) {
      const [hv, gx, gz] = altura(x, z);
      dx = dx * inercia - gx * (1 - inercia); dz = dz * inercia - gz * (1 - inercia);
      const l = Math.hypot(dx, dz);
      if (l < 1e-6) break;
      dx /= l; dz /= l;
      const nx = x + dx, nz = z + dz;
      if (nx < 1 || nz < 1 || nx >= NA - 2 || nz >= NA - 2) break;
      const dh = altura(nx, nz)[0] - hv, cap = Math.max(-dh, 0.01) * vel * agua * capacidad;
      if (carga > cap || dh > 0) {
        const d = dh > 0 ? Math.min(dh, carga) : (carga - cap) * deposito;
        carga -= d; tocar(x, z, d);
      } else {
        const e = Math.min((cap - carga) * erosion, -dh);
        carga += e; tocar(x, z, -e);
      }
      vel = Math.sqrt(Math.max(0, vel * vel + dh * -gravedad)); agua *= 1 - evaporacion;
      x = nx; z = nz;
    }
  }
}
