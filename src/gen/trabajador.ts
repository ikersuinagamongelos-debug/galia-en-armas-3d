import { generarMapa } from './mapa';

/** Web Worker: genera el mapa sin bloquear la pantalla y devuelve los arrays transferidos. */
self.onmessage = (e: MessageEvent<number>): void => {
  const m = generarMapa(e.data), t = m.terreno;
  (self as unknown as Worker).postMessage(m, [t.alturas.buffer, t.agua.buffer, t.bosque.buffer, t.paso.buffer, m.arboles.buffer]);
};
