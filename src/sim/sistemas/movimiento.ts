import { TROPAS } from '../../data/tropas';
import type { Evento } from '../eventos';
import { PASO, type Mundo, type Tropa } from '../mundo';
import { campo, celdaPisable, siguiente } from '../nav/campo';
import { celdaDe, CELDA, NN, Paso } from '../nav/rejilla';
import { pasable } from '../nav/cambios';

const LLEGA = 0.6, CERCA = 24, LEJOS = 30, BLOQUE = 4;

/** ¿Se va en línea recta de un punto a otro sin pisar agua, muro ni edificio? */
function libre(m: Mundo, b: Tropa['bando'], ax: number, az: number, bx: number, bz: number): boolean {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d);
  for (let k = 1; k <= n; k++) if (!pasable(m, b, celdaDe(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n))) return false;
  return true;
}

/** Meta gruesa para ir lejos: el centro de un bloque de 8 m. Así todo un ejército comparte el mismo campo de rutas. */
function gruesa(m: Mundo, b: Tropa['bando'], x: number, z: number): number {
  const i = Math.floor(x / CELDA / BLOQUE) * BLOQUE + BLOQUE / 2, j = Math.floor(z / CELDA / BLOQUE) * BLOQUE + BLOQUE / 2;
  return celdaPisable(m, b, Math.min(NN - 1, j) * NN + Math.min(NN - 1, i));
}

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
      const fina = celdaPisable(m, t.bando, celdaDe(x, z)), dist = Math.hypot(x - t.x, z - t.z);
      if (fina !== celdaDe(x, z)) { t.ruta[0] = (fina % NN) * CELDA + 1; t.ruta[1] = ((fina / NN) | 0) * CELDA + 1; continue; } // la meta cae en muro o edificio: se va a su borde
      let meta = fina, d: Float32Array | null = null;
      if (dist > LEJOS) { meta = gruesa(m, t.bando, x, z); d = campo(m, t.bando, meta); if (d[celda] === Infinity) meta = fina; }
      if (meta === fina) d = dist < CERCA && libre(m, t.bando, t.x, t.z, x, z) ? null : campo(m, t.bando, meta);
      if (!d || celda === fina || dist < LLEGA) llego = recto(t, x, z, v) || Math.hypot(x - t.x, z - t.z) < LLEGA;
      else if (celda === meta) recto(t, x, z, v);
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
