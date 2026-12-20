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
  const ciudad = /^ciudad(\d)$/.exec(nombre);
  if (ciudad) {
    // Mira de cerca una ciudad concreta, con todo descubierto.
    const l = mundo.lugares.filter((x) => x.muralla.length)[Number(ciudad[1])] ?? mundo.lugares[0]!;
    p.reloj.pausa = true; mundo.vision[jugador]!.fill(2); niebla.actualizar(mundo.vision[jugador]!); p.ciudades.actualizar(mundo.vision[jugador]!);
    const gen = p.mapa.ciudades.find((c) => c.nombre === l.nombre)!.sitio;
    camara.estado.distancia = 105; camara.estado.giro = gen.tipo === 'canon' ? Math.atan2(-Math.cos(gen.eje), -Math.sin(gen.eje)) : 0.6; camara.ir(l.x, l.z);
    console.info('ciudad', l.nombre, l.emplazamiento, 'piezas', l.muralla.length, 'edificios', l.edificios.length);
  }
  if (nombre === 'tropas') {
    // De cerca, el ejército inicial del jugador.
    const h = [...mundo.tropas.values()].find((t) => t.bando === jugador && t.tipo === 'heroe')!;
    camara.estado.distancia = 30; camara.ir(h.x, h.z + 4);
    await new Promise((r) => setTimeout(r, 1500));
    console.info('soldados', JSON.stringify(p.soldados.cuenta), 'tropas', mundo.tropas.size);
  }
  if (nombre === 'todo') { p.reloj.pausa = true; mundo.vision[jugador]!.fill(2); niebla.actualizar(mundo.vision[jugador]!); p.ciudades.actualizar(mundo.vision[jugador]!); camara.estado.distancia = 300; camara.ir(256, 290); }
}
