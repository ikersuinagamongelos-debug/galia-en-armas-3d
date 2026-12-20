import { generarEnTrabajador } from './juego/generar';
import { iniciarPartida } from './juego/partida';

const consulta = new URLSearchParams(location.search);
const estado = document.getElementById('estado')!;
const semilla = Number(consulta.get('semilla') ?? 7);
const lienzo = document.getElementById('escena') as HTMLCanvasElement;

if (consulta.get('prueba') === 'multitud') {
  const { crearEscena } = await import('./render/escena');
  const d = crearEscena(lienzo);
  await (await import('./pruebas/multitud')).pruebaMultitud(d.render, d.escena, d.camara);
} else {
  estado.textContent = 'Generando el mapa…';
  const mapa = await generarEnTrabajador(semilla);
  const partida = iniciarPartida(mapa, lienzo);
  const prueba = consulta.get('prueba');
  if (prueba) await (await import('./pruebas/escenas')).ejecutar(prueba, partida);
  estado.hidden = true;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}
document.documentElement.dataset.listo = '1'; // lo espera tools/shots/shot.mjs
