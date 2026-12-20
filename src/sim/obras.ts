import { ASEDIO } from '../data/asedio';
import { NIVELES_MURALLA } from '../data/muralla';
import type { Lugar, Mundo, PiezaMuralla } from './mundo';
import { navCambio, rehacerNav } from './nav/cambios';

const vidaDe = (p: PiezaMuralla, n: 1 | 2 | 3): number => { const v = NIVELES_MURALLA[n]; return p.clase === 'torre' ? v.vidaTorre : p.clase === 'puerta' ? v.vidaPuerta : v.vidaTramo; };
const taller = (l: Lugar): string => { const t = l.edificios.find((e) => e.tipo === 'taller'); return !t ? 'Hace falta un taller' : t.vida <= 0 ? 'El taller está destruido' : ''; };

/** Oro que cuesta subir toda la muralla de la ciudad al nivel siguiente, o null si ya está al máximo. */
export function costeMejora(l: Lugar): number | null {
  const n = Math.min(...l.muralla.map((p) => p.nivel));
  return n >= 3 || !l.muralla.length ? null : Math.ceil((NIVELES_MURALLA[(n + 1) as 2 | 3].coste * l.muralla.length) / ASEDIO.piezasPorCoste);
}
/** Oro que cuesta dejar toda la muralla como nueva. */
export const costeReparar = (l: Lugar): number => Math.ceil(l.muralla.reduce((s, p) => s + p.vidaMax - p.vida, 0) * ASEDIO.oroPorVida);

/** R4: sube un nivel la muralla entera (empalizada, muro galo, sillería). Se ve en 3D porque el dibujo rehace la pieza al cambiar su nivel. */
export function mejorarMuralla(m: Mundo, l: Lugar): string {
  const falta = taller(l), coste = costeMejora(l);
  if (falta) return falta;
  if (coste === null) return 'La muralla ya está al máximo';
  if (l.oro < coste) return `Faltan ${coste - l.oro} de oro`;
  l.oro -= coste;
  for (const p of l.muralla) {
    if (p.nivel >= 3) continue;
    const n = (p.nivel + 1) as 2 | 3, antes = p.vidaMax;
    p.nivel = n; p.vidaMax = vidaDe(p, n); p.vida = Math.min(p.vidaMax, p.vida + p.vidaMax - antes);
  }
  rehacerNav(m);
  return '';
}

/** R4: repara tramos, torres y puertas, también las brechas. */
export function repararMuralla(m: Mundo, l: Lugar): string {
  const falta = taller(l), coste = costeReparar(l);
  if (falta) return falta;
  if (coste === 0) return 'La muralla está entera';
  if (l.oro < coste) return `Faltan ${coste - l.oro} de oro`;
  l.oro -= coste;
  for (const p of l.muralla) p.vida = p.vidaMax;
  navCambio(m);
  return '';
}
