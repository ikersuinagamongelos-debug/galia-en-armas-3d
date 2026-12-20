import { COMBATE, NIVELES, OBJETOS } from '../../data/combate';
import { HERRERIA } from '../../data/economia';
import { MURALLA } from '../../data/muralla';
import { TROPAS } from '../../data/tropas';
import type { Evento } from '../eventos';
import type { Mundo, Tropa } from '../mundo';
import { planear } from '../nav/capas';
import { cerca } from '../vecinos';
import { factorNivel, ganarExperiencia } from './experiencia';
import { bonoFormacion } from './formacion';
import { alcanceDe, enemigos } from './objetivos';

/** Daño de un golpe con todas las ventajas (A9, A12, muralla). */
export function dano(m: Mundo, a: Tropa, d: Tropa): number {
  const da = TROPAS[a.tipo], dd = TROPAS[d.tipo], fa = bonoFormacion(m, a), fd = bonoFormacion(m, d);
  let at = (da.ataque + fa.ataque) * factorNivel(a, d) * (a.objeto ? OBJETOS.amuleto.ataque : 1) * (1 + (m.mejoras[a.bando]?.armas ?? 0) * HERRERIA.armas.porNivel);
  let ar = dd.armadura + fd.armadura + (m.mejoras[d.bando]?.armaduras ?? 0) * HERRERIA.armaduras.porNivel + (d.tipo === 'lancero' && !d.ruta.length ? COMBATE.lanceroQuieto : 0);
  if (a.tipo === 'lancero' && d.tipo === 'caballeria') at *= COMBATE.lanceroContraCaballo;
  if (a.tipo === 'elite' && a.bando !== 0) at *= COMBATE.golpeHacha;
  if (a.tipo === 'caballeria' && a.impulso >= COMBATE.cargaPasos) at *= COMBATE.cargaFactor;
  if (a.capa === 1) at *= MURALLA.arribaDano;
  const distancia = da.alcance > 5;
  if (distancia && d.capa === 1) at *= MURALLA.arribaFlechasRecibidas;
  if (distancia && d.tipo === 'elite' && d.bando !== 0) at *= COMBATE.hachaContraFlechas;
  if (d.capa === 1 && !distancia) ar += 2;
  return Math.max(1, at - ar * COMBATE.armaduraFactor);
}

/** Quita vida; si muere, la quita del mundo y reparte experiencia. */
export function herir(m: Mundo, a: Tropa | null, d: Tropa, v: number, ev: Evento[]): void {
  if (d.vida <= 0) return;
  d.vida -= v;
  ev.push({ tipo: 'golpe', tropa: d.id });
  if (d.vida > 0) return;
  m.tropas.delete(d.id);
  ev.push({ tipo: 'muerte', tropa: d.id });
  if (a) ganarExperiencia(m, a, NIVELES.xpMuerte + NIVELES.xpPorNivelRival * d.nivel, ev);
}

function golpear(m: Mundo, a: Tropa, d: Tropa, ev: Evento[]): void {
  const v = dano(m, a, d), distancia = TROPAS[a.tipo].alcance > 5;
  if (distancia) ev.push({ tipo: 'flecha', desde: [a.x, a.capa, a.z], hasta: [d.x, d.capa, d.z] });
  if (a.tipo === 'arquero') cerca(m, d.x, d.z, COMBATE.radioSalpica, (o) => { if (o !== d && enemigos(a, o)) herir(m, a, o, v * COMBATE.salpicaArquero, ev); });
  if (d.tipo === 'elite' && d.bando === 0 && !distancia) herir(m, d, a, v * COMBATE.devuelvePretoriano, ev);
  herir(m, a, d, v, ev);
  a.impulso = 0;
  ganarExperiencia(m, a, 1, ev);
}

/** Sistema: quien tiene objetivo se acerca hasta tenerlo a tiro y golpea cada vez que acaba su recarga. */
export function combate(m: Mundo, ev: Evento[]): void {
  for (const a of m.tropas.values()) {
    if (a.recarga > 0) a.recarga--;
    if (!a.objetivo || a.dentro || a.vida <= 0 || m.nav.piezas.has(a.objetivo)) continue; // contra la muralla: sistemas/asedio.ts
    const d = m.tropas.get(a.objetivo);
    if (!d || !enemigos(a, d) || d.dentro) {
      a.objetivo = 0;
      if (a.postura === 'avanzar' && a.destino) a.ruta = planear(m, a, a.destino[0], a.destino[1], a.destino[2]);
      continue;
    }
    const dist = Math.hypot(d.x - a.x, d.z - a.z), alcance = alcanceDe(a, bonoFormacion(m, a).alcance);
    if (dist <= alcance) {
      if (a.ruta.length && a.postura !== 'mover') a.ruta = [];
      a.rumbo = Math.atan2(d.x - a.x, d.z - a.z);
      if (a.recarga <= 0) { golpear(m, a, d, ev); a.recarga = Math.round(TROPAS[a.tipo].recarga * 20); }
    } else if (a.postura === 'aguantar' || a.postura === 'guarnicion' || (a.capa === 1 && (TROPAS[a.tipo].alcance > 5 || d.capa === 0)) || dist > TROPAS[a.tipo].vision * 1.5) {
      a.objetivo = 0;
    } else if ((m.paso + a.id) % COMBATE.perseguirCada === 0 || !a.ruta.length) {
      a.ruta = a.capa === 1 ? planear(m, a, d.x, d.z, 1) : [d.x, d.z, 0]; // en el adarve, por el adarve
      if (!a.ruta.length) a.objetivo = 0;
    }
  }
}
