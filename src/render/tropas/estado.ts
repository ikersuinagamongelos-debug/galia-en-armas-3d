import { TROPAS } from '../../data/tropas';
import type { Tropa } from '../../sim/mundo';

/** Animación que toca a una tropa: nombre del clip, velocidad de reproducción y fase para que no vayan todos a la vez. */
export interface Pose { clip: string; velocidad: number; fase: number }

/** Golpe de cada tipo. Los galos de élite llevan hacha y golpean a dos manos. */
const ATAQUE: Record<string, string> = { arquero: 'arco', lancero: 'lanza', mula: 'andar' };
/** Metros por segundo que recorre cada clip de paso a velocidad 1 (medido a ojo en la lámina: los pies no patinan). */
const PASO_CLIP = { andar: 1.35, correr: 3.3 };

export function clipAtaque(tipo: Tropa['tipo'], galo: boolean): string {
  return ATAQUE[tipo] ?? (tipo === 'elite' && galo ? 'hacha' : 'espada');
}

/**
 * Elige la animación según lo que hace la tropa. 'velocidad' es la que se ha movido de verdad en el último fotograma (m/s),
 * 'duracion' da los segundos de un clip a velocidad 1.
 */
export function elegirPose(t: Tropa, velocidad: number, galo: boolean, duracion: (clip: string) => number): Pose {
  const fase = (t.id * 0.618034) % 1;
  if (velocidad > 0.4) {
    const clip = velocidad > 2.3 ? 'correr' : 'andar';
    return { clip, velocidad: Math.min(2.2, Math.max(0.5, velocidad / PASO_CLIP[clip])), fase };
  }
  if (t.objetivo !== 0 && t.tipo !== 'mula') {
    const clip = clipAtaque(t.tipo, galo), recarga = TROPAS[t.tipo].recarga;
    return { clip, velocidad: Math.min(2, Math.max(0.7, duracion(clip) / recarga)), fase };
  }
  return { clip: 'quieto', velocidad: 1, fase };
}

/** Nivel de detalle según la distancia a la cámara: 0 cerca, 1 a media distancia, 2 lejos. */
export function nivelDetalle(distancia: number): 0 | 1 | 2 {
  return distancia < 28 ? 0 : distancia < 65 ? 1 : 2;
}
