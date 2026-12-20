import type { Partida } from '../juego/partida';
import { mirar } from '../sim/sistemas/vision';

/** Escenas fijas para capturas. No forman parte del juego. */
export async function ejecutar(nombre: string, p: Partida): Promise<void> {
  const { mundo, camara, niebla, jugador } = p, [x, z] = p.mapa.inicios[jugador]!;
  if (nombre === 'niebla') {
    // Un explorador pasó por el este y se fue: esa franja queda explorada en gris.
    const v = mundo.vision[jugador]!;
    for (let d = 0; d < 120; d += 8) mirar(v, mundo.terreno, x + 30 + d, z - d * 0.3, 26);
    for (let c = 0; c < v.length; c++) if (v[c] === 2) v[c] = 1;
    for (const l of mundo.lugares) if (l.bando === jugador) mirar(v, mundo.terreno, l.x, l.z, 70, 4);
    niebla.actualizar(v);
    camara.estado.distancia = 230; camara.ir(x + 40, z + 30);
  }
  if (nombre === 'todo') { p.reloj.pausa = true; mundo.vision[jugador]!.fill(2); niebla.actualizar(mundo.vision[jugador]!); camara.estado.distancia = 300; camara.ir(256, 290); }
}
