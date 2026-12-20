import type { Partida } from '../juego/partida';
import { IA } from '../data/ia';
import { aplicar } from '../sim/aplicar';
import { pensarIA } from '../sim/ia/cerebro';
import { crearIA, ponerDificultad } from '../sim/ia/estado';
import type { OrdenDada } from '../sim/ordenes';
import { darPaso } from '../sim/paso';

/**
 * Partida completa IA contra IA dentro del navegador, sin dibujar mientras juega (?prueba=partida).
 * Sirve para ver que todo el código del juego corre en el navegador de principio a fin sin errores.
 */
export async function partidaAuto(p: Partida, maxMinutos = 45): Promise<void> {
  const { mundo: m } = p, ias = [crearIA(0, 'normal'), crearIA(1, 'normal')], t0 = performance.now();
  for (const ia of ias) ponerDificultad(m, ia);
  p.reloj.pausa = true;
  let malas = 0;
  while (m.ganador === null && m.paso < maxMinutos * 60 * 20) {
    for (let k = 0; k < 600 && m.ganador === null; k++) {
      const ordenes: OrdenDada[] = [];
      for (const ia of ias) if ((m.paso + ia.bando * (IA.cada / 2)) % IA.cada === 0) ordenes.push(...pensarIA(m, ia));
      for (const o of ordenes) if (aplicar(m, o)) malas++;
      darPaso(m, [], aplicar);
    }
    await new Promise((r) => setTimeout(r, 0)); // deja respirar a la página
  }
  const v = m.vision[p.jugador]!; v.fill(2); p.niebla.actualizar(v); p.ciudades.actualizar(v);
  const capital = m.lugares.find((l) => l.tipo === 'ciudad' && l.bando === m.ganador) ?? m.lugares[0]!;
  p.camara.estado.distancia = 120; p.camara.ir(capital.x, capital.z);
  console.info('partida', 'ganador', m.ganador, 'minutos', (m.paso / 1200).toFixed(1), 'órdenes rechazadas', malas, 'segundos reales', ((performance.now() - t0) / 1000).toFixed(0));
}
