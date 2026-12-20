import { EDIFICIOS } from '../../data/edificios';
import { ECONOMIA, RECLUTA } from '../../data/economia';
import { TROPAS } from '../../data/tropas';
import { nuevaTropa } from '../crear';
import type { Evento } from '../eventos';
import type { Lugar, Mundo, TipoTropa } from '../mundo';

/** Comprueba un pedido de recluta y cobra. Gasta oro y un habitante por soldado (A4). '' si vale. */
export function pedirRecluta(m: Mundo, l: Lugar, que: string): string {
  if (que === 'campesinos') {
    if (l.tipo !== 'aldea') return 'Los campesinos se llaman desde una aldea';
    if (l.poblacion < ECONOMIA.campesinosLlamada + 5) return 'La aldea no tiene gente suficiente';
    l.poblacion -= ECONOMIA.campesinosLlamada;
    const destino = m.lugares.filter((x) => x.bando === l.bando && x.tipo === 'ciudad').sort((a, b) => Math.hypot(a.x - l.x, a.z - l.z) - Math.hypot(b.x - l.x, b.z - l.z))[0];
    for (let k = 0; k < ECONOMIA.campesinosLlamada; k++) {
      const t = nuevaTropa(m, 'campesino', l.bando, l.x + k, l.z + 2);
      if (destino) { t.casa = destino.id; t.ruta = [destino.x + k, destino.z, 0]; t.postura = 'mover'; }
    }
    return '';
  }
  const r = RECLUTA[que];
  if (!r) return 'No se puede reclutar eso';
  const e = l.edificios.find((x) => x.tipo === r.edificio);
  if (!e) return `Hace falta ${EDIFICIOS[r.edificio].nombre[0].toLowerCase()}`;
  if (e.vida <= 0) return 'El edificio está destruido: hay que repararlo';
  if (l.cola.length >= ECONOMIA.colaMax) return 'La cola está llena';
  const coste = TROPAS[que as TipoTropa].coste;
  if (l.oro < coste) return 'Falta oro';
  if (l.poblacion < 1) return 'No queda gente para reclutar';
  l.oro -= coste; l.poblacion -= 1;
  l.cola.push({ que, resta: r.segundos * 20, coste });
  return '';
}

/** Sistema: avanza el primer pedido de cada cola; al acabar, la tropa sale delante de su edificio. */
export function reclutar(m: Mundo, ev: Evento[]): void {
  for (const l of m.lugares) {
    const p = l.cola[0];
    if (!p || --p.resta > 0) continue;
    l.cola.shift();
    const e = l.edificios.find((x) => x.tipo === RECLUTA[p.que]!.edificio);
    const x = e ? e.x + Math.sin(e.giro) * (EDIFICIOS[e.tipo].fondo / 2 + 2) : l.x, z = e ? e.z + Math.cos(e.giro) * (EDIFICIOS[e.tipo].fondo / 2 + 2) : l.z;
    const t = nuevaTropa(m, p.que as TipoTropa, l.bando, x, z);
    ev.push({ tipo: 'reclutada', tropa: t.id, lugar: l.id });
  }
}
