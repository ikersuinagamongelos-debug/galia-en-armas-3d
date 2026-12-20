import { IA } from '../../data/ia';
import type { Lugar, Mundo, Tropa } from '../mundo';
import type { Orden, OrdenDada } from '../ordenes';
import { centro, distancia, ids, medio, mirarPartida, type Vista } from './conocer';
import { pensarEconomia } from './economia';
import { pensarEjercito, type Ejercito } from './ejercito';
import type { EstadoIA } from './estado';

const S = 20;
const SUELTAS = new Set(['mula', 'ariete', 'campesino']);

/** Arqueros sueltos a la muralla de su ciudad, en los tramos a los que llega cada escalera. */
function guarnecer(v: Vista, libres: Tropa[], o: Orden[]): void {
  for (const l of v.propios) {
    if (!l.muralla.length) continue;
    const arriba = v.mias.filter((t) => t.postura === 'guarnicion' && distancia(t, l) < l.radio + 10).length;
    const vivos = l.muralla.filter((p) => p.clase === 'tramo' && p.vida > 0);
    const tramos = l.escaleras.map(([, , tx, tz]) => vivos.sort((a, b) => distancia(medio(a), { x: tx, z: tz }) - distancia(medio(b), { x: tx, z: tz }))[0]).filter((p) => !!p);
    const sueltos = libres.filter((t) => t.tipo === 'arquero' && distancia(t, l) < l.radio + 10).slice(0, Math.max(0, IA.guarnicion - arriba));
    sueltos.forEach((t, k) => { const p = tramos[(arriba + k) % Math.max(1, tramos.length)]; if (p) o.push({ tipo: 'guarnecer', tropas: [t.id], pieza: p.id }); });
  }
}

/** Defensa: lo suelto que esté cerca acude contra el enemigo que se acerca a una ciudad propia. */
function defender(v: Vista, tropas: Tropa[], o: Orden[]): Lugar | null {
  for (const l of v.propios) {
    if (l.tipo !== 'ciudad' && l.tipo !== 'aldea') continue;
    const malos = v.enemigas.filter((t) => t.capa === 0 && distancia(t, l) < l.radio + IA.defensa);
    if (!malos.length) continue;
    const c = centro(malos), cerca = tropas.filter((t) => distancia(t, l) < l.radio + 100 && !t.objetivo && t.postura !== 'guarnicion');
    if (cerca.length) o.push({ tipo: 'avanzar', tropas: ids(cerca), x: c.x, z: c.z });
    return l;
  }
  return null;
}

/** Un jinete suelto explora de vez en cuando. */
function explorar(m: Mundo, ia: EstadoIA, v: Vista, libres: Tropa[], e: Ejercito | null, o: Orden[]): void {
  let x = v.mias.find((t) => t.id === ia.explorador);
  if (!x) {
    x = libres.find((t) => t.tipo === 'caballeria') ?? e?.tropas.find((t) => t.tipo === 'caballeria');
    if (!x) return;
    ia.explorador = x.id;
    if (x.heroe) o.push({ tipo: 'soltar', tropas: [x.id] });
  }
  if (!x.ruta.length && m.paso - ia.ultimaExploracion > IA.explorar * S) { o.push({ tipo: 'explorar', tropas: [x.id] }); ia.ultimaExploracion = m.paso; }
}

/** La IA de un bando mira la partida y devuelve sus órdenes: las mismas que podría dar el jugador. Se llama cada IA.cada pasos. */
export function pensarIA(m: Mundo, ia: EstadoIA): OrdenDada[] {
  if (m.ganador !== null) return [];
  ia.turno++;
  const v = mirarPartida(m, ia.bando), o: Orden[] = [];
  const ciudades = v.propios.filter((l) => l.tipo === 'ciudad');
  const h = v.mias.filter((t) => t.tipo === 'heroe').sort((a, b) => a.id - b.id)[0];
  const guardia = (t: Tropa): boolean => t.postura === 'guarnicion' || (t.capa === 1 && t.postura !== 'escalar' && !t.heroe);
  const tropas = v.mias.filter((t) => !SUELTAS.has(t.tipo) && t.id !== ia.explorador && !guardia(t));
  // Huérfanas: su héroe murió. Siguen en el ejército y se unen al héroe nuevo.
  const huerfana = (t: Tropa): boolean => !!t.heroe && !m.tropas.has(t.heroe);
  const enEjercito = h ? tropas.filter((t) => t === h || t.heroe === h.id || huerfana(t)) : tropas.filter((t) => t.tipo !== 'arquero' || ciudades.length === 0);
  const libres = tropas.filter((t) => !enEjercito.includes(t));
  const ariete = v.mias.find((t) => t.tipo === 'ariete');
  const c = enEjercito.length ? centro(enEjercito) : null;
  const cabeza = h ?? (c ? enEjercito.slice().sort((a, b) => distancia(a, c) - distancia(b, c))[0] : undefined); // sin héroe, la del medio
  const casa = cabeza ? ciudades.sort((a, b) => distancia(a, cabeza) - distancia(b, cabeza))[0] : undefined;
  const e: Ejercito | null = cabeza && casa ? { h: cabeza, tropas: enEjercito, ariete, casa } : null;
  explorar(m, ia, v, libres, e, o);
  guarnecer(v, libres, o);
  const enCasa = ia.fase === 'crecer' || ia.fase === 'reunir';
  // En casa, el ejército también defiende; fuera, defienden las tropas que se quedaron.
  const atacada = defender(v, enCasa ? tropas : libres, o);
  // Lo nuevo se une al héroe mientras está en casa.
  const unidas = h ? v.mias.filter((t) => t.heroe === h.id && t.tipo !== 'mula').length : 0;
  const huerfanas = h ? enEjercito.filter((t) => huerfana(t) && t.tipo !== 'heroe').slice(0, Math.max(0, 49 - unidas)) : [];
  if (h && huerfanas.length) o.push({ tipo: 'unir', tropas: ids(huerfanas), heroe: h.id });
  if (h && enCasa && !atacada && unidas + huerfanas.length < 49) {
    const nuevas = libres.filter((t) => t.tipo !== 'arquero' && t.tipo !== 'heroe').slice(0, 49 - unidas - huerfanas.length);
    if (nuevas.length) o.push({ tipo: 'unir', tropas: ids(nuevas), heroe: h.id });
  }
  const quiereAriete = e && !(atacada && enCasa) ? pensarEjercito(m, ia, v, e, o) : false;
  o.push(...pensarEconomia(m, ia, v, quiereAriete));
  return o.map((orden) => ({ bando: ia.bando, orden }));
}
