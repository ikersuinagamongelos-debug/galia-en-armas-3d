import { CURAR, MAGIA } from '../../data/combate';
import type { Evento } from '../eventos';
import type { Mundo, Tropa } from '../mundo';
import { cerca } from '../vecinos';
import { herir } from './combate';

/** A13: sacerdotes y druidas curan al más herido de cerca; quien está dentro de un edificio propio se cura comiendo del almacén. Hechizos y su espera. */
export function curar(m: Mundo, ev: Evento[]): void {
  for (const t of m.tropas.values()) {
    if (t.invisible > 0) t.invisible--;
    if (t.tipo === 'sanador' && (m.paso + t.id) % CURAR.cada === 0) {
      let peor: Tropa | null = null, falta = 1;
      cerca(m, t.x, t.z, CURAR.radio, (o) => { if (o.bando === t.bando && o.tipo !== 'mula' && o.vidaMax - o.vida > falta) { falta = o.vidaMax - o.vida; peor = o; } });
      if (peor) { const p = peor as Tropa; p.vida = Math.min(p.vidaMax, p.vida + CURAR.cantidad); ev.push({ tipo: 'cura', tropa: p.id }); }
    }
    if (t.dentro && m.paso % 20 === 0) {
      const l = m.lugares.find((x) => x.edificios.some((e) => e.id === t.dentro));
      if (!l || l.bando !== t.bando) { t.dentro = 0; continue; }
      if (t.vida < t.vidaMax && l.comida >= CURAR.comidaPorDiez / 5) {
        t.vida = Math.min(t.vidaMax, t.vida + CURAR.dentroPorSegundo); l.comida -= CURAR.comidaPorDiez / 5;
        t.racion = Math.max(t.racion, 20);
      }
    }
  }
  // La ira de Júpiter cae un segundo después de invocarla.
  for (let i = m.efectos.length - 1; i >= 0; i--) {
    const e = m.efectos[i]!;
    if (--e.resta > 0) continue;
    m.efectos.splice(i, 1);
    cerca(m, e.x, e.z, MAGIA.rayo.radio, (o) => { if (o.bando !== e.bando) herir(m, null, o, MAGIA.rayo.dano, ev); });
  }
}

/** Lanza el hechizo de su bando. '' si vale. */
export function lanzar(m: Mundo, t: Tropa, x: number, z: number, ev: Evento[] = []): string {
  if (t.tipo !== 'sanador') return 'Solo sacerdotes y druidas';
  if (t.recarga > 0) return 'Aún no puede';
  if (t.bando === 0) {
    m.efectos.push({ cual: 'rayo', x, z, bando: t.bando, resta: MAGIA.rayo.espera });
    t.recarga = MAGIA.rayo.recarga;
    ev.push({ tipo: 'hechizo', cual: 'rayo', x, z });
  } else {
    cerca(m, t.x, t.z, MAGIA.niebla.radio, (o) => { if (o.bando === t.bando) o.invisible = MAGIA.niebla.pasos; });
    t.recarga = MAGIA.niebla.recarga;
    ev.push({ tipo: 'hechizo', cual: 'niebla', x: t.x, z: t.z });
  }
  return '';
}
