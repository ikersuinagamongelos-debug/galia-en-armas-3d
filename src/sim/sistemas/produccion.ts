import { ECONOMIA, PUESTOS } from '../../data/economia';
import type { Evento } from '../eventos';
import type { Mundo } from '../mundo';

/** A1 y A2: cada 2 s las aldeas dan comida y las ciudades oro, según su población, y se guarda en el propio lugar. Los puestos dan oro (piedra) o cambian comida por oro (madera). */
export function produccion(m: Mundo, _ev: Evento[]): void {
  if (m.paso % ECONOMIA.cadaProduccion !== 0) return;
  for (const l of m.lugares) {
    if (l.bando === 2) continue;
    const extra = 1 + (m.mejoras[l.bando]?.ingresos ?? 0); // dificultad de la IA
    const parte = Math.round(Math.floor(l.poblacion / 10) * ECONOMIA.porDiezHabitantes * extra);
    if (l.tipo === 'aldea') l.comida += parte;
    else if (l.tipo === 'ciudad') l.oro += parte;
    else if (l.tipo === 'puesto' && l.emplazamiento === 'piedra') l.oro += PUESTOS.oroPiedra;
    else if (l.tipo === 'puesto' && l.comida >= PUESTOS.cambioComida) { l.comida -= PUESTOS.cambioComida; l.oro += PUESTOS.cambioOro; }
  }
}
