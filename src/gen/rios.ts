import { MAPA } from '../data/mapa';
import { Monticulo } from '../sim/nav/monticulo';
import { NA } from '../sim/nav/rejilla';

export interface Rio { puntos: Float32Array; ancho: number; vados: number[] } // puntos: x, z, superficie cada metro; vados: índices de punto
const G = 129, PASO = (NA - 1) / (G - 1); // rejilla gruesa de 4 m para trazar

/** Camino de menor coste desde el nacimiento hasta un borde lejano, prefiriendo bajar. */
function trazar(h: Float32Array, ini: number): number[] {
  const coste = new Float32Array(G * G).fill(Infinity), de = new Int32Array(G * G).fill(-1), cola = new Monticulo();
  const alt = (c: number): number => h[Math.round((c / G | 0) * PASO) * NA + Math.round((c % G) * PASO)]!;
  const x0 = ini % G, z0 = (ini / G) | 0;
  coste[ini] = 0; cola.meter(ini, 0);
  while (!cola.vacio) {
    const c = cola.sacar(), i = c % G, j = (c / G) | 0;
    if ((i === 0 || j === 0 || i === G - 1 || j === G - 1) && Math.hypot(i - x0, j - z0) * PASO > 230) {
      const camino = [c];
      for (let k = c; de[k]! >= 0; k = de[k]!) camino.push(de[k]!);
      return camino.reverse();
    }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ni = i + di, nj = j + dj;
      if ((!di && !dj) || ni < 0 || nj < 0 || ni >= G || nj >= G) continue;
      const n = nj * G + ni, sube = alt(n) - alt(c);
      const k = coste[c]! + Math.hypot(di, dj) * (1 + Math.max(0, sube) * 6 + alt(n) * 0.04);
      if (k < coste[n]!) { coste[n] = k; de[n] = c; cola.meter(n, k); }
    }
  }
  return [];
}

/** Suaviza la línea y la reparte en puntos cada metro. */
function remuestrear(celdas: number[]): number[][] {
  let p = celdas.map((c) => [(c % G) * PASO, ((c / G) | 0) * PASO] as number[]);
  for (let v = 0; v < 3; v++) {
    const q: number[][] = [p[0]!];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i]!, b = p[i + 1]!;
      q.push([a[0]! * 0.75 + b[0]! * 0.25, a[1]! * 0.75 + b[1]! * 0.25], [a[0]! * 0.25 + b[0]! * 0.75, a[1]! * 0.25 + b[1]! * 0.75]);
    }
    q.push(p[p.length - 1]!); p = q;
  }
  const r: number[][] = [p[0]!];
  let resto = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i]!, b = p[i + 1]!, l = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!);
    for (let d = 1 - resto; d <= l; d += 1) r.push([a[0]! + ((b[0]! - a[0]!) * d) / l, a[1]! + ((b[1]! - a[1]!) * d) / l]);
    resto = (resto + l) % 1;
  }
  return r;
}

/** Fase 3: de 1 a 3 ríos que nacen en lo alto, bajan hasta un borde y excavan su cauce, con vados poco hondos. */
export function hacerRios(h: Float32Array, agua: Float32Array, r: () => number): Rio[] {
  const [min, max] = MAPA.rios, cuantos = min + Math.floor(r() * (max - min + 1)), rios: Rio[] = [];
  for (let n = 0; n < cuantos; n++) {
    let mejor = 0, alto = -Infinity;
    for (let k = 0; k < 40; k++) {
      const i = 20 + Math.floor(r() * (G - 40)), j = 20 + Math.floor(r() * (G - 40));
      const v = h[Math.round(j * PASO) * NA + Math.round(i * PASO)]!;
      const lejos = rios.every((o) => Math.hypot(o.puntos[0]! - i * PASO, o.puntos[1]! - j * PASO) > 160);
      if (v > alto && lejos) { alto = v; mejor = j * G + i; }
    }
    const celdas = trazar(h, mejor);
    if (celdas.length < 10) continue;
    const pts = remuestrear(celdas), ancho = MAPA.anchoRio[0] + r() * (MAPA.anchoRio[1] - MAPA.anchoRio[0]);
    const puntos = new Float32Array(pts.length * 3), vados: number[] = [];
    let sup = Infinity;
    pts.forEach(([x, z], i) => {
      sup = Math.min(sup, h[Math.round(z!) * NA + Math.round(x!)]! - 0.4);
      puntos.set([x!, z!, sup], i * 3);
    });
    for (let i = 40 + Math.floor(r() * 30); i < pts.length - 30; i += MAPA.separacionVados + Math.floor(r() * 40)) vados.push(i);
    excavar(h, agua, puntos, ancho, vados);
    rios.push({ puntos, ancho, vados });
  }
  return rios;
}

function excavar(h: Float32Array, agua: Float32Array, p: Float32Array, ancho: number, vados: number[]): void {
  const R = ancho / 2, B = R + 5;
  for (let k = 0, pasada = 0; pasada < 2; k++) { // primero el cauce y después los vados encima
    if (k >= p.length / 3) { k = -1; pasada++; continue; }
    const x = p[k * 3]!, z = p[k * 3 + 1]!, s = p[k * 3 + 2]!;
    const vado = vados.some((v) => Math.abs(v - k) < 5), hondo = vado ? MAPA.hondoVado : MAPA.hondoRio;
    if (vado !== (pasada === 1)) continue;
    for (let j = Math.max(0, Math.floor(z - B)); j <= Math.min(NA - 1, Math.ceil(z + B)); j++)
      for (let i = Math.max(0, Math.floor(x - B)); i <= Math.min(NA - 1, Math.ceil(x + B)); i++) {
        const d = Math.hypot(i - x, j - z), c = j * NA + i;
        if (d > B) continue;
        const fondo = d < R ? s - hondo * (1 - (d / R) ** 2 * 0.6) : s + (d - R) * 0.55 - hondo * 0.4;
        if (vado) h[c] = d < R ? fondo : Math.min(h[c]!, fondo);
        else h[c] = Math.min(h[c]!, fondo);
        if (d < R + 1.5) agua[c] = Math.max(agua[c]!, s);
      }
  }
}
