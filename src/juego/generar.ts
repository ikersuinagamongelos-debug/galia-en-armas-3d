import type { Mapa } from '../gen/mapa';

/** Pide el mapa al Web Worker para no congelar la pantalla mientras se genera. */
export function generarEnTrabajador(semilla: number): Promise<Mapa> {
  return new Promise((ok, mal) => {
    const w = new Worker(new URL('../gen/trabajador.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<Mapa>): void => { ok(e.data); w.terminate(); };
    w.onerror = (e): void => { mal(new Error(e.message)); w.terminate(); };
    w.postMessage(semilla);
  });
}
