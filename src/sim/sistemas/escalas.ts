import { ASEDIO } from '../../data/asedio';
import type { Evento } from '../eventos';
import type { Escala, Lugar, Mundo, PiezaMuralla, Tropa } from '../mundo';
import { planear } from '../nav/capas';
import { NIVELES_MURALLA } from '../../data/muralla';

export const puedeEscalar = (t: Tropa): boolean => ASEDIO.escala.puedenLlevar.includes(t.tipo);

/** Escala de 'bando' en la pieza; la crea (sin apoyar) desde el lado de la tropa si no existe. */
export function escalaEn(l: Lugar, p: PiezaMuralla, t: Tropa): Escala {
  let e = l.escalas.find((x) => x.pieza === p.id && x.bando === t.bando);
  if (!e) {
    // En medio del tramo (lejos de las torres), por el lado de la tropa.
    const tx = (p.ax + p.bx) / 2, tz = (p.az + p.bz) / 2, largo = Math.hypot(p.bx - p.ax, p.bz - p.az) || 1;
    let nx = -(p.bz - p.az) / largo, nz = (p.bx - p.ax) / largo;
    if (nx * (t.x - tx) + nz * (t.z - tz) < 0) { nx = -nx; nz = -nz; }
    const sep = NIVELES_MURALLA[p.nivel].grosor / 2 + 1.4, x = tx + nx * sep, z = tz + nz * sep;
    e = { bando: t.bando, pieza: p.id, x, z, tx, tz, falta: Math.round(ASEDIO.escala.segundos * 20) };
    l.escalas.push(e);
  }
  return e;
}

/**
 * Sistema: quien lleva la orden de escalar va al pie del tramo; mientras haya alguno allí la escala se va apoyando.
 * Cuando queda apoyada, todos suben al adarve. Se pierde si el tramo cae o la ciudad pasa a ser de quien la puso.
 */
export function escalas(m: Mundo, ev: Evento[]): void {
  for (const l of m.lugares) {
    if (!l.escalas.length) continue;
    l.escalas = l.escalas.filter((e) => e.bando !== l.bando && (l.muralla.find((p) => p.id === e.pieza)?.vida ?? 0) > 0);
  }
  for (const t of m.tropas.values()) {
    if (t.postura !== 'escalar' || t.dentro) continue;
    const x = m.nav.piezas.get(t.toma), e = x?.l.escalas.find((q) => q.pieza === t.toma && q.bando === t.bando);
    if (!x || !e) { t.postura = 'quieto'; t.toma = 0; continue; }
    if (t.capa === 1) { t.postura = 'quieto'; t.toma = 0; continue; } // ya arriba: a pelear
    const cerca = Math.hypot(t.x - e.x, t.z - e.z) < 2.5;
    if (e.falta > 0) {
      if (cerca) { t.ruta = []; t.rumbo = Math.atan2(e.tx - t.x, e.tz - t.z); }
      else if (!t.ruta.length) t.ruta = [e.x, e.z, 0];
      continue;
    }
    if (t.ruta.length && !(t.ruta[2] === 0 && t.ruta.length === 3)) continue;
    const p = x.p, largo = Math.hypot(p.bx - p.ax, p.bz - p.az) || 1, sitio = ((t.id % 5) - 2) * 1.3; // arriba se reparten por el tramo
    t.ruta = planear(m, t, e.tx + ((p.bx - p.ax) / largo) * sitio, e.tz + ((p.bz - p.az) / largo) * sitio, 1);
    if (!t.ruta.length) t.ruta = planear(m, t, e.tx, e.tz, 1);
  }
  // Cada escala avanza una vez por paso si alguien la sujeta al pie.
  for (const l of m.lugares) for (const e of l.escalas) {
    if (e.falta <= 0) continue;
    let alguien = false;
    for (const t of m.tropas.values()) if (t.postura === 'escalar' && t.toma === e.pieza && t.bando === e.bando && Math.hypot(t.x - e.x, t.z - e.z) < 2.5) { alguien = true; break; }
    if (alguien && --e.falta === 0) ev.push({ tipo: 'escala', pieza: e.pieza });
  }
}
