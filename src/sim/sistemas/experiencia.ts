import { COMBATE, NIVELES } from '../../data/combate';
import type { Evento } from '../eventos';
import type { Mundo, Tropa } from '../mundo';

/** A9: suma experiencia y sube de nivel. Cada nivel da 5 de vida a la tropa y 20 al héroe. Su héroe se lleva una parte. */
export function ganarExperiencia(m: Mundo, t: Tropa, xp: number, ev: Evento[], compartir = true): void {
  t.experiencia += xp;
  while (t.experiencia >= NIVELES.experienciaNivel * t.nivel) {
    t.experiencia -= NIVELES.experienciaNivel * t.nivel;
    t.nivel++;
    const extra = t.tipo === 'heroe' ? NIVELES.vidaHeroe : NIVELES.vidaTropa;
    t.vidaMax += extra; t.vida += extra;
    ev.push({ tipo: 'nivel', tropa: t.id });
  }
  const h = compartir && t.heroe ? m.tropas.get(t.heroe) : undefined;
  if (h) ganarExperiencia(m, h, xp * NIVELES.parteHeroe, ev, false);
}

/** Ventaja del 4 % por cada nivel de diferencia. */
export const factorNivel = (atacante: Tropa, defensor: Tropa): number => Math.max(0.5, 1 + COMBATE.ventajaNivel * (atacante.nivel - defensor.nivel));
