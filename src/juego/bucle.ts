import { PASO } from '../sim/mundo';

export interface Reloj { velocidad: number; pausa: boolean }

/** Paso fijo de simulación a 20 por segundo y dibujo en cada fotograma con la fracción que falta para el siguiente. */
export function iniciarBucle(reloj: Reloj, paso: () => void, dibujar: (alfa: number, dt: number) => void): () => void {
  let acumulado = 0, antes = performance.now(), vivo = true;
  const fotograma = (t: number): void => {
    if (!vivo) return;
    const dt = Math.min(0.25, (t - antes) / 1000);
    antes = t;
    if (!reloj.pausa) acumulado += dt * reloj.velocidad;
    let pasos = 0;
    while (acumulado >= PASO && pasos++ < 12) { paso(); acumulado -= PASO; }
    if (pasos >= 12) acumulado = 0;
    dibujar(acumulado / PASO, dt);
    requestAnimationFrame(fotograma);
  };
  requestAnimationFrame(fotograma);
  return () => { vivo = false; };
}
