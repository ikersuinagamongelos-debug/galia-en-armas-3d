import { MULAS } from '../../data/economia';
import { nuevaTropa } from '../crear';
import type { Evento } from '../eventos';
import type { Lugar, Mundo, Recurso } from '../mundo';
import { cerca } from '../vecinos';

/** Saca una mula de un lugar con una carga. '' si vale. */
export function enviarMula(m: Mundo, l: Lugar, hasta: Lugar | null, recurso: Recurso, cantidad: number, heroe = 0): string {
  if (l.tipo === 'ciudad' && !l.edificios.some((e) => e.tipo === 'foro' && e.vida > 0)) return 'Hace falta el foro en pie';
  if (l[recurso] < cantidad) return recurso === 'oro' ? 'Falta oro' : 'Falta comida';
  l[recurso] -= cantidad;
  const t = nuevaTropa(m, 'mula', l.bando, l.x + 3, l.z + 3);
  t.carga = { recurso, cantidad }; t.casa = l.id; t.heroe = heroe;
  if (hasta) { t.objetivo = hasta.id; t.ruta = [hasta.x, hasta.z, 0]; t.postura = 'mover'; }
  return '';
}

/** A3: las mulas llevan su carga, la descargan al llegar y vuelven; siguen al héroe si se les pide; el enemigo las roba si van sin escolta; ruta automática de aldea a ciudad. */
export function mulas(m: Mundo, ev: Evento[]): void {
  if (m.paso % MULAS.rutaCada === 0) {
    for (const l of m.lugares) {
      if (!l.ruta || l.bando === 2) continue;
      const hasta = m.lugares.find((x) => x.id === l.ruta!.hasta);
      if (!hasta || hasta.bando !== l.bando) { l.ruta = null; continue; }
      if (l[l.ruta.recurso] >= MULAS.rutaMinimo) enviarMula(m, l, hasta, l.ruta.recurso, Math.min(MULAS.rutaCarga, Math.floor(l[l.ruta.recurso])));
    }
  }
  if (m.paso % 10 !== 0) return;
  for (const t of m.tropas.values()) {
    if (t.tipo !== 'mula') continue;
    // Robo: un enemigo pegado y ningún soldado propio cerca.
    let enemigo = -1, escolta = false;
    cerca(m, t.x, t.z, MULAS.escoltaDistancia, (o, d) => {
      if (o === t || o.tipo === 'mula') return false;
      if (o.bando === t.bando) escolta = true;
      else if (d < MULAS.robarDistancia) enemigo = o.bando;
      return false;
    });
    if (enemigo >= 0 && !escolta) {
      ev.push({ tipo: 'mulaPerdida', tropa: t.id });
      t.bando = enemigo as 0 | 1 | 2; t.ruta = []; t.objetivo = 0; t.heroe = 0; t.casa = 0; t.postura = 'quieto';
      continue;
    }
    if (t.heroe) {
      const h = m.tropas.get(t.heroe);
      if (!h || h.bando !== t.bando) { t.heroe = 0; continue; }
      if (Math.hypot(h.x - t.x, h.z - t.z) > 6 && !t.ruta.length) t.ruta = [h.x - Math.sin(h.rumbo) * 4, h.z - Math.cos(h.rumbo) * 4, 0];
      continue;
    }
    if (t.ruta.length) continue;
    const destino = m.lugares.find((x) => x.id === t.objetivo);
    if (destino && t.carga && t.carga.cantidad > 0 && Math.hypot(destino.x - t.x, destino.z - t.z) < destino.radio + 4) {
      if (destino.bando === t.bando) destino[t.carga.recurso] += t.carga.cantidad;
      t.carga.cantidad = 0;
      const casa = m.lugares.find((x) => x.id === t.casa);
      if (casa && casa.bando === t.bando) { t.objetivo = casa.id; t.ruta = [casa.x, casa.z, 0]; } else m.tropas.delete(t.id);
    } else if (destino && t.carga?.cantidad === 0 && destino.id === t.casa && Math.hypot(destino.x - t.x, destino.z - t.z) < destino.radio + 4) {
      m.tropas.delete(t.id); // vuelve a su establo
    }
  }
}
