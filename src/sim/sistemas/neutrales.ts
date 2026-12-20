import { EDIFICIOS } from '../../data/edificios';
import { NEUTRALES } from '../../data/economia';
import type { Evento } from '../eventos';
import type { Mundo } from '../mundo';

/** A14 y A16 (entrar): los guardias neutrales no se alejan de su campamento; quien llega a un edificio propio entra; un héroe con nivel explora la ruina y gana un objeto. */
export function neutrales(m: Mundo, _ev: Evento[]): void {
  if (m.paso % 10 !== 0) return;
  for (const t of m.tropas.values()) {
    if (t.bando === 2 && t.casa) {
      const c = m.lugares.find((l) => l.id === t.casa);
      if (c && Math.hypot(c.x - t.x, c.z - t.z) > NEUTRALES.alejarseMax) { t.objetivo = 0; t.ruta = [c.x + (t.id % 5) - 2, c.z + (t.id % 3) - 1, 0]; }
      continue;
    }
    if (t.postura !== 'entrar' || t.ruta.length || !t.toma) continue;
    for (const l of m.lugares) {
      if (l.id === t.toma && l.tipo === 'ruina') {
        if (t.tipo === 'heroe' && t.nivel >= NEUTRALES.nivelRuina && !l.tomado && Math.hypot(l.x - t.x, l.z - t.z) < 8) { t.objeto = 'amuleto'; l.tomado = true; }
        t.postura = 'quieto'; t.toma = 0;
      }
      const e = l.edificios.find((x) => x.id === t.toma);
      if (!e) continue;
      t.postura = 'quieto'; t.toma = 0;
      if (l.bando === t.bando && e.vida > 0 && Math.hypot(e.x - t.x, e.z - t.z) < Math.max(EDIFICIOS[e.tipo].ancho, EDIFICIOS[e.tipo].fondo) / 2 + 4) { t.dentro = e.id; e.dentro.push(t.id); }
    }
  }
}
