import { generarEnTrabajador } from './juego/generar';
import { iniciarPartida } from './juego/partida';
import { cargarModelos } from './render/tropas/modelos';
import { cargarEdificios } from './render/ciudad/modelosEdificios';
import { deTexto, leerGuardada } from './juego/guardar';
import { aPantalla, tocarMundo } from './juego/seleccion';
import { alturaPie } from './render/ciudad/adarve';
import { menuInicio } from './ui/menu';
import { portada } from './juego/portada';
import { DIFICULTADES, type Dificultad } from './data/ia';

const consulta = new URLSearchParams(location.search);
const estado = document.getElementById('estado')!;
const lienzo = document.getElementById('escena') as HTMLCanvasElement;

if (consulta.get('prueba') === 'multitud') {
  const { crearEscena } = await import('./render/escena');
  const d = crearEscena(lienzo);
  await (await import('./pruebas/multitud')).pruebaMultitud(d.render, d.escena, d.camara, await cargarModelos());
  estado.hidden = true;
} else {
  // Con ?semilla o ?prueba se entra directo (capturas y pruebas); si no, menú de inicio.
  const directo = consulta.has('semilla') || consulta.has('prueba');
  const modelosCargando = cargarModelos(), edificiosCargando = cargarEdificios();
  // Sin IA en las escenas de prueba (?prueba) o con ?ia=0. ?dificultad=facil|normal|dificil.
  let dificultad: Dificultad | null = consulta.has('prueba') || consulta.get('ia') === '0' ? null : ((DIFICULTADES as string[]).includes(consulta.get('dificultad') ?? '') ? (consulta.get('dificultad') as Dificultad) : 'normal');
  let jugador: 0 | 1 = consulta.get('bando') === '1' ? 1 : 0, semilla = Number(consulta.get('semilla') ?? 7), guardada = null as ReturnType<typeof leerGuardada>;
  if (!directo) {
    estado.hidden = true;
    const pararPortada = portada(edificiosCargando, modelosCargando);
    const g = leerGuardada(), eleccion = await menuInicio(document.body, !!g);
    pararPortada();
    estado.hidden = false;
    if (eleccion.seguir && g) { guardada = g; jugador = g.jugador; semilla = g.semilla; } else { jugador = eleccion.jugador; semilla = Math.floor(Math.random() * 1e6); }
    dificultad = eleccion.dificultad;
  }
  estado.textContent = 'Generando el mapa…';
  const [mapa, modelos, edificios] = await Promise.all([generarEnTrabajador(semilla), modelosCargando, edificiosCargando]);
  const partida = iniciarPartida(mapa, modelos, lienzo, jugador, guardada ? deTexto(guardada.datos, semilla, mapa.terreno) : undefined, edificios, dificultad);
  const prueba = consulta.get('prueba');
  // Para las pruebas con toques: dónde cae en pantalla un punto del mundo.
  if (consulta.has('e2e')) Object.assign(window, { __galia: { partida, pantalla: (x: number, z: number, capa: 0 | 1 = 0, alto = 1) => aPantalla(partida.dibujo.camara, x, alturaPie(partida.mundo, x, z, capa) + alto, z), tocar: (x: number, y: number) => tocarMundo(partida.mundo, partida.dibujo.camara, x, y) } });
  if (prueba) await (await import('./pruebas/escenas')).ejecutar(prueba, partida);
  estado.hidden = true;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}
document.documentElement.dataset.listo = '1'; // lo espera tools/shots/shot.mjs
