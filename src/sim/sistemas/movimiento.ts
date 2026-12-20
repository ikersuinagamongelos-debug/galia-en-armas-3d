import { TROPAS } from '../../data/tropas';
import type { Evento } from '../eventos';
import { PASO, type Mundo, type Tropa } from '../mundo';
import { campo, celdaPisable, siguiente } from '../nav/campo';
import { celdaDe, CELDA, NN, Paso } from '../nav/rejilla';

const LLEGA = 0.6;

/** Avanza en línea recta hacia (x, z). Devuelve true al llegar. */
function recto(t: Tropa, x: number, z: number, v: number): boolean {
  const dx = x - t.x, dz = z - t.z, d = Math.hypot(dx, dz);
  if (d <= v) { t.x = x; t.z = z; return true; }
  t.x += (dx / d) * v; t.z += (dz / d) * v; t.rumbo = Math.atan2(dx, dz);
  return false;
}

/** Sistema: cada tropa sigue su ruta. En el suelo usa el campo de rutas (puertas, brechas y muros incluidos); en el adarve y en las escaleras va recta. */
export function movimiento(m: Mundo, _ev: Evento[]): void {
  for (const t of m.tropas.values()) {
    if (!t.ruta.length || t.dentro) { t.impulso = 0; continue; }
    const [x, z, capa] = t.ruta as [number, number, number];
    const datos = TROPAS[t.tipo], celda = celdaDe(t.x, t.z), ejercito = m.nav.ejercitos.get(t.tipo === 'heroe' ? t.id : t.heroe);
    if (t.tipo === 'caballeria') t.impulso++;
    let v = Math.min(datos.velocidad, ejercito ?? Infinity) * PASO * (0.6 + 0.4 * Math.min(1, t.vida / t.vidaMax * 2));
    if (t.capa === 0 && m.terreno.paso[celda] === Paso.Vado) v *= 0.6;
    if (t.capa === 0 && m.terreno.paso[celda] === Paso.Bosque && t.tipo === 'caballeria') v *= 0.55;
    let llego = false;
    if (t.capa === 0 && capa === 0) {
      const meta = celdaPisable(m, t.bando, celdaDe(x, z)), d = campo(m, t.bando, meta);
      if (meta !== celdaDe(x, z)) { t.ruta[0] = (meta % NN) * CELDA + 1; t.ruta[1] = ((meta / NN) | 0) * CELDA + 1; continue; } // la meta cae en muro o edificio: se va a su borde
      if (celda === meta || Math.hypot(x - t.x, z - t.z) < LLEGA) llego = recto(t, x, z, v) || Math.hypot(x - t.x, z - t.z) < LLEGA;
      else if (d[celda] === Infinity) {
        const fuera = celdaPisable(m, t.bando, celda); // pisa una celda cerrada (escalera, puerta que se cierra): sale a la más cercana
        if (fuera !== celda && d[fuera] !== Infinity) recto(t, (fuera % NN) * CELDA + 1, ((fuera / NN) | 0) * CELDA + 1, v);
        else { t.ruta = []; t.postura = 'quieto'; continue; } // no hay camino: se queda
      }
      else {
        const s = siguiente(m, t.bando, d, celda);
        if (s < 0) llego = recto(t, x, z, v);
        else recto(t, (s % NN) * CELDA + 1, ((s / NN) | 0) * CELDA + 1, v);
      }
    } else llego = recto(t, x, z, capa !== t.capa ? v * 0.55 : v); // subir o bajar la escalera es más lento
    if (llego) {
      t.capa = capa as 0 | 1;
      const hecho = t.ruta.splice(0, 3);
      if (t.postura === 'patrullar' && capa === 0) t.ruta.push(...hecho); // la patrulla va y vuelve sin parar
      if (!t.ruta.length) { t.destino = null; if (t.postura === 'mover') t.postura = 'quieto'; }
    }
  }
}
