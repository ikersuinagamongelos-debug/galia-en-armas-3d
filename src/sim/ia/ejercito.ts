import { DIFICULTAD, IA } from '../../data/ia';
import type { Lugar, Mundo, Tropa } from '../mundo';
import type { Orden } from '../ordenes';
import { sinExplorar } from '../mandos';
import { puntoCaptura } from '../sistemas/captura';
import { puedeEscalar } from '../sistemas/escalas';
import { abierta, centro, distancia, fuera, fuerza, ids, puertaDeAsalto, tramoDebil, type Vista } from './conocer';
import { cambiarFase, type EstadoIA } from './estado';

/** Lo que necesita el ejército para pensar: su héroe, sus tropas, el ariete y la ciudad desde la que sale. */
export interface Ejercito { h: Tropa; tropas: Tropa[]; ariete: Tropa | undefined; casa: Lugar }

const S = 20;
const toca = (m: Mundo, ia: EstadoIA): boolean => m.paso - ia.ultima >= IA.insistir * S;
const parado = (t: Tropa): boolean => !t.ruta.length && !t.objetivo;

/** Manda una orden al ejército y apunta cuándo, para no repetirla cada vez que piensa. */
function mandar(m: Mundo, ia: EstadoIA, o: Orden[], orden: Orden): void { o.push(orden); ia.ultima = m.paso; }

/** Avanza hacia un punto si hace falta: la primera vez, o si el héroe se ha quedado parado lejos. */
function ir(m: Mundo, ia: EstadoIA, o: Orden[], e: Ejercito, x: number, z: number, tipo: 'avanzar' | 'mover', margen = 15): void {
  if (Math.hypot(e.h.x - x, e.h.z - z) < margen) return;
  if (ia.ultima < ia.desde || (toca(m, ia) && !e.h.ruta.length)) mandar(m, ia, o, { tipo, tropas: ids(e.tropas), x, z });
}

/** Ciudad que atacar: la más cercana que no sea suya; las del rival primero si están a menos del doble de distancia. */
function elegirObjetivo(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, rival: number): Lugar | undefined {
  const peso = (l: Lugar): number => distancia(l, e.h) * (l.bando === rival ? 0.5 : 1);
  const ciudades = v.conocidos.filter((l) => l.tipo === 'ciudad').sort((a, b) => peso(a) - peso(b));
  return ciudades.find((l) => !((ia.descartes[l.id] ?? 0) > m.paso)) ?? ciudades[0]; // si todas están descartadas, la más cercana
}

/** Al principio toma aldeas, puestos y campamentos cercanos. */
function crecer(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, o: Orden[]): void {
  if (m.paso >= DIFICULTAD[ia.dificultad].primerAtaque * S) return cambiarFase(m, ia, 'reunir');
  const l = v.conocidos.filter((x) => (x.tipo === 'aldea' || x.tipo === 'puesto' || x.tipo === 'campamento') && distancia(x, e.casa) < IA.expandir).sort((a, b) => distancia(a, e.h) - distancia(b, e.h))[0];
  if (!l) return ir(m, ia, o, e, e.casa.x, e.casa.z, 'mover', 35);
  if (ia.objetivo !== l.id) { ia.objetivo = l.id; ia.ultima = -1e9; }
  if (toca(m, ia) && (parado(e.h) || ia.ultima < 0)) mandar(m, ia, o, { tipo: 'capturar', tropas: ids(e.tropas), lugar: l.id });
}

/** En casa: espera a tener tropas y vida, y elige ciudad que atacar. */
function reunir(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, o: Orden[]): boolean {
  const rival = 1 - ia.bando, sinCiudades = !v.conocidos.some((x) => x.tipo === 'ciudad' && x.bando === rival);
  const l = sinCiudades ? undefined : elegirObjetivo(m, ia, v, e, rival);
  const d = DIFICULTAD[ia.dificultad], vida = e.tropas.reduce((s, t) => s + t.vida / t.vidaMax, 0) / e.tropas.length;
  const espera = m.paso - ia.desde, bastantes = (sinCiudades && e.tropas.length >= 6) || e.tropas.length >= Math.min(45, d.ejercito + ia.fracasos * IA.porFracaso);
  const racion = e.tropas.reduce((s, t) => s + t.racion, 0) / e.tropas.length;
  const listo = bastantes && espera > 20 * S && ((vida > 0.7 && racion > 12) || espera > 150 * S); // con hambre no se cura: no espera siempre
  const quiereAriete = !!l && l.muralla.length > 0 && !abierta(m, l);
  if (!listo) { ir(m, ia, o, e, e.casa.x, e.casa.z, 'mover', 35); return quiereAriete; }
  if (!l) {
    // El rival ya no tiene ciudades: a por sus tropas, que se ven, o a explorar con todo el ejército.
    const enemigo = v.enemigas.filter((t) => t.bando === rival).sort((a, b) => distancia(a, e.h) - distancia(b, e.h))[0];
    const p = enemigo ? [enemigo.x, enemigo.z] : sinExplorar(m, e.h);
    if (p && toca(m, ia) && parado(e.h)) mandar(m, ia, o, { tipo: 'avanzar', tropas: ids(e.tropas), x: p[0]!, z: p[1]! });
    return false;
  }
  if (quiereAriete && !e.ariete && m.paso - ia.desde < 150 * S) return true; // espera al ariete, pero no siempre
  const puerta = l.muralla.length ? puertaDeAsalto(m, l, e.h) : null;
  if (l.muralla.length && !puerta) { ia.descartes[l.id] = m.paso + 300 * S; return quiereAriete; } // no se llega a ninguna puerta: otra vez será
  ia.objetivo = l.id; ia.puerta = puerta?.id ?? 0; ia.tramo = puerta ? (tramoDebil(l, puerta)?.id ?? 0) : 0;
  ia.fuerzaSalida = fuerza(e.tropas); ia.motivo = `sale con ${e.tropas.length}`;
  cambiarFase(m, ia, 'marchar', ia.motivo);
  abastecer(m, ia, v, e, o, true);
  return quiereAriete;
}

/** Comida para el ejército: una mula con lo que se pueda (1000, 500 o 100) al salir y otra si la ración baja. Las mulas sueltas cerca de casa se unen al héroe. */
function abastecer(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, o: Orden[], salida = false): void {
  if (e.h.tipo !== 'heroe') return;
  const mulas = v.mias.filter((t) => t.tipo === 'mula' && t.carga?.recurso === 'comida' && t.carga.cantidad > 0);
  const sueltas = mulas.filter((t) => !t.heroe && !t.toma && v.propios.some((l) => distancia(t, l) < l.radio + 15));
  if (sueltas.length) o.push({ tipo: 'unir', tropas: ids(sueltas), heroe: e.h.id });
  // Las mulas del ejército no reciben sus órdenes de marcha: si se quedan atrás, van solas hasta el héroe.
  const atras = mulas.filter((t) => t.heroe === e.h.id && !t.ruta.length && distancia(t, e.h) > 25);
  if (atras.length) o.push({ tipo: 'mover', tropas: ids(atras), x: e.h.x, z: e.h.z });
  const conElEjercito = mulas.filter((t) => t.heroe === e.h.id).reduce((s, t) => s + t.carga!.cantidad, 0);
  const racion = e.tropas.reduce((s, t) => s + t.racion, 0) / e.tropas.length;
  if (!salida && (conElEjercito > 200 || racion > 8 || m.paso - ia.ultimaMula < IA.cadaMula * S)) return;
  const sirve = (l: Lugar): boolean => l.tipo === 'aldea' || (l.tipo === 'ciudad' && l.edificios.some((x) => x.tipo === 'foro' && x.vida > 0));
  const desde = v.propios.filter(sirve).sort((a, b) => b.comida - a.comida)[0];
  const carga = [1000, 500, 100].find((c) => desde && desde.comida >= c + 50);
  if (desde && carga) { o.push({ tipo: 'mula', lugar: desde.id, hasta: 0, recurso: 'comida', cantidad: carga }); ia.ultimaMula = m.paso; }
}

/** Punto de reunión delante de la puerta, o el foro si la ciudad no tiene muralla. */
function sitioDeAsalto(l: Lugar, ia: EstadoIA): { x: number; z: number } {
  const p = l.muralla.find((x) => x.id === ia.puerta);
  if (p) return fuera(l, p, IA.distanciaAsalto);
  const [x, z] = puntoCaptura(l);
  return { x, z };
}

function marchar(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, l: Lugar, o: Orden[]): void {
  const s = sitioDeAsalto(l, ia);
  ir(m, ia, o, e, s.x, s.z, 'avanzar', 18);
  if (e.ariete && parado(e.ariete) && distancia(e.ariete, s) > 20) o.push({ tipo: 'mover', tropas: [e.ariete.id], x: s.x, z: s.z });
  const llego = distancia(e.h, s) < 20 && (!e.ariete || distancia(e.ariete, s) < 40);
  if (llego || (distancia(e.h, s) < 40 && m.paso - ia.desde > 240 * S)) cambiarFase(m, ia, abierta(m, l) || !ia.puerta ? 'tomar' : 'asedio');
  else if (m.paso - ia.desde > 400 * S) cambiarFase(m, ia, 'reunir', `no llega: héroe ${e.h.x.toFixed(0)},${e.h.z.toFixed(0)} ${e.h.postura} ruta ${e.h.ruta.length} sitio ${s.x.toFixed(0)},${s.z.toFixed(0)}`); // no llega: vuelve
}

/** Ariete a la puerta, escalas a un tramo bajo, arqueros contra el adarve y el resto detrás. */
function asediar(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, l: Lugar, o: Orden[]): void {
  if (abierta(m, l)) return cambiarFase(m, ia, 'tomar');
  const puerta = l.muralla.find((p) => p.id === ia.puerta);
  if (e.ariete && puerta && puerta.vida > 0 && !e.ariete.objetivo) o.push({ tipo: 'atacar', tropas: [e.ariete.id], objetivo: puerta.id });
  const arriba = v.enemigas.filter((t) => t.capa === 1 && distancia(t, l) < l.radio + 15);
  for (const a of e.tropas.filter((t) => t.tipo === 'arquero' && !t.objetivo)) {
    const blanco = arriba.sort((x, y) => distancia(x, a) - distancia(y, a))[0];
    if (blanco) o.push({ tipo: 'atacar', tropas: [a.id], objetivo: blanco.id });
  }
  const tramo = l.muralla.find((p) => p.id === ia.tramo);
  const escaladores = e.tropas.filter((t) => puedeEscalar(t) && t.tipo !== 'heroe' && t.postura !== 'escalar' && t.capa === 0 && parado(t));
  // Sin ariete todos los que pueden escalan; con ariete, la mitad.
  const cuantos = e.ariete ? Math.ceil(escaladores.length / 2) : escaladores.length;
  if (tramo && tramo.vida > 0 && cuantos && toca(m, ia)) mandar(m, ia, o, { tipo: 'escalar', tropas: ids(escaladores.slice(0, cuantos)), pieza: tramo.id });
  // Ya hay gente arriba y no quedan defensores en el adarve: a tomar la ciudad por dentro.
  if (e.tropas.some((t) => t.capa === 1) && !arriba.length) return cambiarFase(m, ia, 'tomar');
  if (!e.ariete && (!tramo || tramo.vida <= 0) && m.paso - ia.desde > 60 * S) cambiarFase(m, ia, 'reunir', 'sin ariete ni escalas');
  if (m.paso - ia.desde > 360 * S) cambiarFase(m, ia, 'reunir', 'asedio largo'); // asedio que no avanza
}

/** Dentro: limpia las calles y toma el foro. */
function tomar(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, l: Lugar, o: Orden[]): void {
  const [fx, fz] = puntoCaptura(l);
  const defensores = v.enemigas.filter((t) => t.capa === 0 && Math.hypot(t.x - fx, t.z - fz) < l.radio + 10);
  if (m.paso - ia.desde > 300 * S) return cambiarFase(m, ia, 'reunir', 'toma larga');
  if (!toca(m, ia) || !(parado(e.h) || e.tropas.every((t) => t.postura !== 'capturar'))) return;
  if (defensores.length) {
    const c = centro(defensores);
    mandar(m, ia, o, { tipo: 'avanzar', tropas: ids(e.tropas), x: c.x, z: c.z });
  } else mandar(m, ia, o, { tipo: 'capturar', tropas: ids(e.tropas), lugar: l.id });
}

/** Piensa el ejército principal. Devuelve si hace falta un ariete. */
export function pensarEjercito(m: Mundo, ia: EstadoIA, v: Vista, e: Ejercito, o: Orden[]): boolean {
  if (ia.fase === 'crecer') { crecer(m, ia, v, e, o); return false; }
  if (ia.fase === 'reunir') return reunir(m, ia, v, e, o);
  const l = m.lugares.find((x) => x.id === ia.objetivo);
  if (!l || l.bando === ia.bando) { if (l) ia.fracasos = 0; cambiarFase(m, ia, 'reunir', 'tomada'); return false; }
  // Prudencia: si pierde demasiada fuerza, se retira a curarse.
  // Dentro de la ciudad ya no se echa atrás tan pronto: retirarse por las calles sale más caro.
  // Pero si los que tiene delante son aún menos, sigue: retirarse ganando regala la ciudad.
  const delante = fuerza(v.enemigas.filter((t) => distancia(t, e.h) < 60 || distancia(t, l) < l.radio + 20));
  if (fuerza(e.tropas) < DIFICULTAD[ia.dificultad].prudencia * (ia.fase === 'tomar' ? 0.5 : 1) * ia.fuerzaSalida && fuerza(e.tropas) < delante * 1.3) {
    o.push({ tipo: 'retirar', tropas: ids(e.ariete ? [...e.tropas, e.ariete] : e.tropas) });
    ia.fracasos++;
    cambiarFase(m, ia, 'reunir', `retirada ${Math.round(fuerza(e.tropas))}/${Math.round(ia.fuerzaSalida)} tropas ${e.tropas.length} vida ${(e.tropas.reduce((s, t) => s + t.vida / t.vidaMax, 0) / e.tropas.length).toFixed(2)} racion ${(e.tropas.reduce((s, t) => s + t.racion, 0) / e.tropas.length).toFixed(1)}`);
    ia.ultima = m.paso;
    return false;
  }
  abastecer(m, ia, v, e, o);
  if (ia.fase === 'marchar') marchar(m, ia, v, e, l, o);
  else if (ia.fase === 'asedio') asediar(m, ia, v, e, l, o);
  else tomar(m, ia, v, e, l, o);
  return !!l.muralla.length && !abierta(m, l);
}
