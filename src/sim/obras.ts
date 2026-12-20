import { ASEDIO } from '../data/asedio';
import { HERRERIA, REPARAR, TABERNA } from '../data/economia';
import { EDIFICIOS, type TipoEdificio } from '../data/edificios';
import { NIVELES_MURALLA } from '../data/muralla';
import type { Edificio, Lugar, Mundo, PiezaMuralla } from './mundo';
import { navCambio, rehacerNav } from './nav/cambios';

const vidaDe = (p: PiezaMuralla, n: 1 | 2 | 3): number => { const v = NIVELES_MURALLA[n]; return p.clase === 'torre' ? v.vidaTorre : p.clase === 'puerta' ? v.vidaPuerta : v.vidaTramo; };
const falta = (l: Lugar, tipo: TipoEdificio): string => { const t = l.edificios.find((e) => e.tipo === tipo); return !t ? `Hace falta ${EDIFICIOS[tipo].nombre[0].toLowerCase()}` : t.vida <= 0 ? 'Está destruido: hay que repararlo' : ''; };
const taller = (l: Lugar): string => falta(l, 'taller');

/** Oro que cuesta subir una pieza al nivel siguiente, o null si ya está al máximo. */
export const costePieza = (p: PiezaMuralla): number | null => (p.nivel >= 3 ? null : Math.ceil(NIVELES_MURALLA[(p.nivel + 1) as 2 | 3].coste / ASEDIO.piezasPorCoste));
/** Oro que cuesta subir un nivel todas las piezas que no están al máximo, o null si no queda ninguna. */
export function costeMejora(l: Lugar): number | null {
  const cs = l.muralla.map(costePieza).filter((c): c is number => c !== null);
  return cs.length ? cs.reduce((x, y) => x + y, 0) : null;
}
/** Oro que cuesta dejar toda la muralla como nueva. */
export const costeReparar = (l: Lugar): number => Math.ceil(l.muralla.reduce((s, p) => s + p.vidaMax - p.vida, 0) * ASEDIO.oroPorVida);

/** R4: sube un nivel una pieza, o toda la muralla si no se dice cuál (empalizada, muro galo, sillería). El dibujo rehace la pieza al cambiar su nivel. */
export function mejorarMuralla(m: Mundo, l: Lugar, sola?: PiezaMuralla): string {
  const falta = taller(l), coste = sola ? costePieza(sola) : costeMejora(l);
  if (falta) return falta;
  if (coste === null) return sola ? 'Esta pieza ya está al máximo' : 'La muralla ya está al máximo';
  if (sola && sola.vida <= 0) return 'Primero hay que reparar la brecha';
  if (l.oro < coste) return `Faltan ${coste - l.oro} de oro`;
  l.oro -= coste;
  for (const p of sola ? [sola] : l.muralla) {
    if (p.nivel >= 3) continue;
    const n = (p.nivel + 1) as 2 | 3, antes = p.vidaMax;
    p.nivel = n; p.vidaMax = vidaDe(p, n); p.vida = p.vida > 0 ? Math.min(p.vidaMax, p.vida + p.vidaMax - antes) : 0;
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

/** Nivel siguiente de armas o armaduras del bando, y su coste; null si ya está al máximo. */
export function costeHerreria(m: Mundo, bando: number, que: 'armas' | 'armaduras'): number | null {
  return HERRERIA[que].costes[m.mejoras[bando]![que] ?? 0] ?? null;
}
/** Herrería: mejora para todo el bando, pagada con el oro de esta ciudad. */
export function mejorarHerreria(m: Mundo, l: Lugar, que: string): string {
  if (que !== 'armas' && que !== 'armaduras') return 'Esa mejora no existe';
  const f = falta(l, 'herreria'), coste = costeHerreria(m, l.bando, que);
  if (f) return f;
  if (coste === null) return 'Ya está al máximo';
  if (l.oro < coste) return `Faltan ${coste - l.oro} de oro`;
  l.oro -= coste; m.mejoras[l.bando]![que] = (m.mejoras[l.bando]![que] ?? 0) + 1;
  return '';
}
/** Taberna: compra comida con oro. */
export function comprarComida(l: Lugar): string {
  const f = falta(l, 'taberna');
  if (f) return f;
  if (l.oro < TABERNA.oro) return 'Falta oro';
  l.oro -= TABERNA.oro; l.comida += TABERNA.comida;
  return '';
}
/** Coste de dejar como nuevo un edificio. */
export const costeEdificio = (e: Edificio): number => Math.ceil((e.vidaMax - e.vida) * REPARAR.oroPorVidaEdificio);
/** Repara un edificio de la ciudad (por su id) con oro. */
export function repararEdificio(l: Lugar, id: number): string {
  const e = l.edificios.find((x) => x.id === id);
  if (!e) return 'Ese edificio no es de esta ciudad';
  const coste = costeEdificio(e);
  if (!coste) return 'Está entero';
  if (l.oro < coste) return `Faltan ${coste - l.oro} de oro`;
  l.oro -= coste; e.vida = e.vidaMax;
  return '';
}
