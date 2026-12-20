import { HERRERIA, TABERNA } from '../../data/economia';
import { IA } from '../../data/ia';
import { TROPAS } from '../../data/tropas';
import type { Lugar, Mundo, Tropa, TipoTropa } from '../mundo';
import type { Orden } from '../ordenes';
import { costeReparar } from '../obras';
import { distancia, type Vista } from './conocer';
import type { EstadoIA } from './estado';

/** Reparto de reclutas cuando no falta nada concreto: sobre todo infantería, algo de arqueros y lanceros. */
const MEZCLA: TipoTropa[] = ['infanteria', 'arquero', 'infanteria', 'lancero', 'infanteria', 'arquero', 'elite', 'infanteria', 'lancero', 'sanador', 'infanteria', 'caballeria'];

const tiene = (l: Lugar, tipo: string): boolean => l.edificios.some((e) => e.tipo === tipo && e.vida > 0);
const cerca = (ts: Tropa[], l: Lugar, r: number): Tropa[] => ts.filter((t) => distancia(t, l) < l.radio + r);

/** Qué reclutar en una ciudad. null si nada. */
function queReclutar(m: Mundo, ia: EstadoIA, v: Vista, l: Lugar, quiereAriete: boolean): string | null {
  if (!tiene(l, 'foro') || l.cola.length >= 2) return null;
  const libre = l.oro - IA.reserva;
  const heroes = v.mias.filter((t) => t.tipo === 'heroe').length;
  if (!heroes && tiene(l, 'arena') && libre >= TROPAS.heroe.coste) return 'heroe';
  const enCola = (q: string): boolean => v.propios.some((x) => x.cola.some((p) => p.que === q));
  if (quiereAriete && tiene(l, 'taller') && !enCola('ariete') && !v.mias.some((t) => t.tipo === 'ariete')) return libre >= TROPAS.ariete.coste ? 'ariete' : null;
  const arqueros = cerca(v.mias, l, 10).filter((t) => t.tipo === 'arquero' && !t.heroe).length;
  if (l.muralla.length && arqueros < IA.guarnicion && !enCola('arquero')) return libre >= TROPAS.arquero.coste ? 'arquero' : null;
  // Contra mucha caballería, lanceros.
  const jinetes = v.enemigas.filter((t) => t.tipo === 'caballeria').length;
  let tipo = jinetes > 3 && ia.turno % 2 ? 'lancero' : MEZCLA[ia.turno % MEZCLA.length]!;
  if (tipo === 'sanador' && !tiene(l, 'templo')) tipo = 'infanteria';
  if (tipo === 'caballeria' && !tiene(l, 'establo')) tipo = 'infanteria';
  return libre >= TROPAS[tipo as TipoTropa].coste ? tipo : null;
}

/** Economía de la IA: reclutas, mulas en ruta, comida en la taberna, herrería y reparación de murallas. */
export function pensarEconomia(m: Mundo, ia: EstadoIA, v: Vista, quiereAriete: boolean): Orden[] {
  const o: Orden[] = [];
  const ciudades = v.propios.filter((l) => l.tipo === 'ciudad' && tiene(l, 'foro')); // sin foro en pie, la ciudad no recluta ni manda mulas
  // Sin héroe no hay ejército: la ciudad con arena y más oro ahorra solo para él.
  const sinHeroe = !v.mias.some((t) => t.tipo === 'heroe') && !v.propios.some((x) => x.cola.some((p) => p.que === 'heroe'));
  const ahorra = sinHeroe ? ciudades.filter((l) => tiene(l, 'arena')).sort((a, b) => b.oro - a.oro)[0] : undefined;
  for (const l of ciudades) {
    if (l === ahorra) { if (l.oro >= TROPAS.heroe.coste) o.push({ tipo: 'reclutar', lugar: l.id, que: 'heroe' }); continue; }
    const q = queReclutar(m, ia, v, l, quiereAriete);
    if (q) o.push({ tipo: 'reclutar', lugar: l.id, que: q });
    // El oro que sobra se hace comida: el ejército fuera de casa come de las mulas.
    if (tiene(l, 'taberna')) for (let k = 0, oro = l.oro, comida = l.comida; k < 4 && comida < IA.comidaDeseada && oro > TABERNA.oro + IA.reservaComida; k++, oro -= TABERNA.oro, comida += TABERNA.comida) o.push({ tipo: 'comprar', lugar: l.id, que: 'comida' });
    const reparar = costeReparar(l);
    if (reparar > 0 && l.oro > reparar + 150 && tiene(l, 'taller')) o.push({ tipo: 'reparar', lugar: l.id, que: 'muralla' });
    const mejoras = m.mejoras[ia.bando]!;
    for (const que of ['armas', 'armaduras'] as const) {
      const coste = HERRERIA[que].costes[mejoras[que] ?? 0];
      if (coste !== undefined && l.oro > coste + 500 && tiene(l, 'herreria')) o.push({ tipo: 'mejorar', lugar: l.id, que });
    }
  }
  // Mulas: cada aldea y cada puesto manda lo suyo a la ciudad propia más cercana.
  for (const l of v.propios) {
    if (l.ruta || (l.tipo !== 'aldea' && l.tipo !== 'puesto')) continue;
    const destino = ciudades.slice().sort((a, b) => distancia(a, l) - distancia(b, l))[0];
    if (destino) o.push({ tipo: 'ruta', lugar: l.id, hasta: destino.id, recurso: l.tipo === 'aldea' ? 'comida' : 'oro' });
  }
  // Las ciudades sin aldea que les mande comida, se la mandan entre ellas: la más rica a la más pobre.
  if (ciudades.length > 1) {
    const [pobre, rica] = [...ciudades].sort((a, b) => a.comida - b.comida).filter((_, k, a) => k === 0 || k === a.length - 1);
    if (pobre && rica && pobre.comida < 30 && rica.comida > 300 && !rica.ruta) o.push({ tipo: 'mula', lugar: rica.id, hasta: pobre.id, recurso: 'comida', cantidad: 100 });
  }
  return o;
}
