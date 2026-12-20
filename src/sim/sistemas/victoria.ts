import type { Evento } from '../eventos';
import type { Mundo } from '../mundo';

/** A15: pierde quien se queda sin ciudades y sin héroes. Gana el otro. */
export function victoria(m: Mundo, ev: Evento[]): void {
  if (m.ganador !== null || m.paso % 20 !== 0) return;
  const vivo = [false, false];
  for (const l of m.lugares) if (l.tipo === 'ciudad' && l.bando < 2) vivo[l.bando] = true;
  for (const t of m.tropas.values()) if (t.tipo === 'heroe' && t.bando < 2) vivo[t.bando] = true;
  if (vivo[0] && vivo[1]) return;
  m.ganador = vivo[0] ? 0 : vivo[1] ? 1 : null;
  if (m.ganador !== null) ev.push({ tipo: 'fin', ganador: m.ganador });
}
