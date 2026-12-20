import { createNoise2D } from 'simplex-noise';
import { MAPA } from '../data/mapa';
import { azar } from '../sim/azar';
import { NA } from '../sim/nav/rejilla';

type Ruido = (x: number, y: number) => number;
const fractal = (r: Ruido, x: number, y: number, oct: number): number => {
  let s = 0, a = 1, f = 1, t = 0;
  for (let o = 0; o < oct; o++) { s += r(x * f, y * f) * a; t += a; a *= 0.5; f *= 2.03; }
  return s / t;
};
const crestas = (r: Ruido, x: number, y: number): number => {
  let s = 0, a = 1, f = 1, t = 0, peso = 1;
  for (let o = 0; o < 5; o++) {
    const v = (1 - Math.abs(r(x * f, y * f))) ** 2 * peso;
    peso = Math.min(1, v * 1.6); s += v * a; t += a; a *= 0.5; f *= 2.1;
  }
  return s / t;
};
const suave = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Fase 1: colinas con ruido fractal y montañas con ruido de crestas donde la máscara lo permite. Alturas en metros. */
export function relieve(semilla: number, n = NA): Float32Array {
  const r = azar(semilla), colinas = createNoise2D(r), montes = createNoise2D(r), mascara = createNoise2D(r);
  const h = new Float32Array(n * n), escala = (NA - 1) / (n - 1);
  const ec = MAPA.escalaColinas, em = MAPA.escalaMontes;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * escala, z = j * escala;
    const base = (fractal(colinas, x / ec, z / ec, 5) * 0.5 + 0.5) * MAPA.alturaColinas;
    const m = suave(0.1, 0.55, fractal(mascara, x / 400 + 3.1, z / 400 - 7.7, 3));
    const monte = crestas(montes, x / em, z / em) * MAPA.alturaMontes * m;
    // Los bordes bajan un poco: el mapa se cierra sin muros raros.
    const borde = Math.min(x, z, NA - 1 - x, NA - 1 - z);
    h[j * n + i] = (base + monte) * (0.55 + 0.45 * suave(0, 50, borde));
  }
  return h;
}
