import { EDIFICIOS } from '../data/edificios';
import type { Mundo, Tropa } from './mundo';
import { murallaCerca, planear, puntoAdarve } from './nav/capas';
import { NN, CELDA } from './nav/rejilla';
import type { Orden, OrdenDada } from './ordenes';
import { puntoCaptura } from './sistemas/captura';
import { lanzar } from './sistemas/curar';
import { huecosFormacion, unir } from './sistemas/formacion';
import { puedeRomper, sitioContraPieza } from './sistemas/asedio';
import { escalaEn, puedeEscalar } from './sistemas/escalas';

/** Huecos alrededor del destino para que un grupo no se amontone: espiral de 1,6 m. */
export function hueco(k: number): [number, number] {
  if (k === 0) return [0, 0];
  const a = k * 2.399963, r = 1.6 * Math.sqrt(k);
  return [Math.cos(a) * r, Math.sin(a) * r];
}
export const mias = (m: Mundo, o: OrdenDada, ids: number[]): Tropa[] => ids.map((id) => m.tropas.get(id)).filter((t): t is Tropa => !!t && t.bando === o.bando && !t.dentro);

/** Manda a cada tropa a su sitio: en formación si va su héroe, si no en espiral. */
export function irA(m: Mundo, ts: Tropa[], x: number, z: number, capa: 0 | 1, postura: Tropa['postura']): number {
  const h = ts.find((t) => t.tipo === 'heroe' && t.formacion);
  const cx = ts.reduce((s, t) => s + t.x, 0) / ts.length, cz = ts.reduce((s, t) => s + t.z, 0) / ts.length;
  const huecos = h ? huecosFormacion(h.formacion!, ts.length - 1, x - cx, z - cz) : null;
  let fallos = 0, k = 0;
  for (const t of ts) {
    const [dx, dz] = capa ? [0, 0] : t === h ? [0, 0] : huecos ? huecos[k++]! : hueco(k++);
    const r = planear(m, t, x + dx, z + dz, capa);
    if (!r.length) { fallos++; continue; }
    if (postura === 'patrullar') r.push(t.x, t.z, 0);
    t.ruta = r; t.destino = [x + dx, z + dz, capa]; t.postura = postura; t.objetivo = 0; t.toma = 0;
  }
  return ts.length - fallos;
}

/** Celda sin explorar más cercana a la tropa: para la orden de explorar. */
export function sinExplorar(m: Mundo, t: { x: number; z: number; id: number; bando: number }): [number, number] | null {
  const v = m.vision[t.bando]!, ci = Math.floor(t.x / CELDA), cj = Math.floor(t.z / CELDA);
  for (let r = 4; r < NN; r += 3) for (let a = 0; a < 32; a++) {
    const i = Math.round(ci + Math.cos((a / 32) * 6.283 + t.id) * r), j = Math.round(cj + Math.sin((a / 32) * 6.283 + t.id) * r);
    if (i >= 0 && j >= 0 && i < NN && j < NN && v[j * NN + i] === 0 && m.terreno.paso[j * NN + i]) return [i * CELDA + 1, j * CELDA + 1];
  }
  return null;
}

/** Órdenes a las tropas (A16). '' si vale o el motivo. */
export function mandarTropas(m: Mundo, o: OrdenDada & { orden: Extract<Orden, { tropas: number[] }> }): string {
  const q = o.orden, ts = mias(m, o, q.tropas);
  if (!ts.length) return 'No hay tropas tuyas elegidas';
  switch (q.tipo) {
    case 'mover': case 'avanzar': case 'patrullar':
      return irA(m, ts, q.x, q.z, q.capa ?? 0, q.tipo) ? '' : 'No se puede llegar ahí';
    case 'atacar': {
      const pz = m.nav.piezas.get(q.objetivo);
      if (pz) {
        if (pz.l.bando === o.bando) return 'Esa muralla es tuya';
        const sirven = ts.filter(puedeRomper);
        if (!sirven.length || pz.p.vida <= 0) return pz.p.vida <= 0 ? 'Ya hay una brecha' : 'Esas tropas no pueden romper la muralla';
        for (const t of sirven) { const [x, z] = sitioContraPieza(pz.p, t); t.objetivo = pz.p.id; t.postura = 'atacar'; t.ruta = planear(m, t, x, z, 0); t.toma = 0; }
        return '';
      }
      const d = m.tropas.get(q.objetivo);
      if (!d || d.bando === o.bando) return 'Elige un enemigo';
      for (const t of ts) if (t.tipo !== 'ariete') { t.objetivo = d.id; t.postura = 'atacar'; t.ruta = [d.x, d.z, 0]; t.toma = 0; }
      return '';
    }
    case 'entrar': {
      const l = m.lugares.find((x) => x.id === q.objetivo || x.edificios.some((e) => e.id === q.objetivo));
      if (!l) return 'No hay dónde entrar';
      const e = l.edificios.find((x) => x.id === q.objetivo);
      if (e && l.bando !== o.bando) return 'Ese edificio no es tuyo';
      const [x, z] = e ? [e.x + Math.sin(e.giro) * (EDIFICIOS[e.tipo].fondo / 2 + 1.5), e.z + Math.cos(e.giro) * (EDIFICIOS[e.tipo].fondo / 2 + 1.5)] : [l.x, l.z];
      irA(m, ts, x, z, 0, 'entrar');
      for (const t of ts) t.toma = q.objetivo;
      return '';
    }
    case 'capturar': {
      const l = m.lugares.find((x) => x.id === q.lugar);
      if (!l) return 'Ese lugar no existe';
      if (l.bando === o.bando) return 'Ya es tuyo';
      const [x, z] = puntoCaptura(l);
      irA(m, ts, x, z, 0, 'capturar');
      for (const t of ts) t.toma = l.id;
      return '';
    }
    case 'guarnecer': {
      const x = m.nav.piezas.get(q.pieza);
      if (!x) return 'Eso no es muralla';
      if (x.l.bando !== o.bando) return 'Esa muralla no es tuya';
      const p = x.p, n = ts.length;
      let bien = 0;
      ts.forEach((t, k) => {
        const f = (k + 0.5) / n, px = p.ax + (p.bx - p.ax) * f, pz = p.az + (p.bz - p.az) * f;
        const r = planear(m, t, px, pz, 1);
        if (r.length) { t.ruta = r; t.destino = [px, pz, 1]; t.postura = 'guarnicion'; t.objetivo = 0; bien++; }
      });
      return bien ? '' : 'No hay escalera hasta ese tramo';
    }
    case 'escalar': {
      const x = m.nav.piezas.get(q.pieza);
      if (!x || x.p.clase !== 'tramo') return 'Las escalas se apoyan en un tramo de muralla';
      if (x.l.bando === o.bando) return 'Esa muralla es tuya';
      if (x.p.vida <= 0) return 'Ahí ya hay una brecha';
      const sirven = ts.filter(puedeEscalar);
      if (!sirven.length) return 'Solo la infantería lleva escalas';
      const e = escalaEn(x.l, x.p, sirven[0]!);
      for (const t of sirven) { t.postura = 'escalar'; t.toma = x.p.id; t.objetivo = 0; t.destino = null; t.ruta = e.falta > 0 ? [e.x, e.z, 0] : planear(m, t, e.tx, e.tz, 1); }
      return '';
    }
    case 'retirar': {
      const casa = m.lugares.filter((l) => l.bando === o.bando && l.tipo === 'ciudad').sort((a, b) => Math.hypot(a.x - ts[0]!.x, a.z - ts[0]!.z) - Math.hypot(b.x - ts[0]!.x, b.z - ts[0]!.z))[0];
      if (!casa) return 'No te queda ninguna ciudad';
      return irA(m, ts, casa.x, casa.z, 0, 'mover') ? '' : 'No se puede llegar';
    }
    case 'explorar': {
      for (const t of ts) { const p = sinExplorar(m, t); if (p) irA(m, [t], p[0], p[1], 0, 'mover'); }
      return '';
    }
    case 'unir': {
      const h = m.tropas.get(q.heroe);
      if (!h || h.tipo !== 'heroe' || h.bando !== o.bando) return 'Elige un héroe tuyo';
      return unir(m, h, ts) ? '' : 'El ejército está lleno (50)';
    }
    case 'aguantar': case 'soltar': {
      for (const t of ts) {
        if (q.tipo === 'soltar') {
          if (t.tipo === 'heroe') for (const u of m.tropas.values()) if (u.heroe === t.id) u.heroe = 0;
          t.heroe = 0;
        } else { t.ruta = []; t.destino = null; t.postura = 'aguantar'; }
      }
      return '';
    }
  }
}

/** Sacar de los edificios: la orden soltar sobre tropas que están dentro. */
export function sacar(m: Mundo, o: OrdenDada, ids: number[]): number {
  let n = 0;
  for (const id of ids) {
    const t = m.tropas.get(id);
    if (!t || t.bando !== o.bando || !t.dentro) continue;
    for (const l of m.lugares) for (const e of l.edificios) if (e.id === t.dentro) { e.dentro = e.dentro.filter((x) => x !== id); t.x = e.x + Math.sin(e.giro) * (EDIFICIOS[e.tipo].fondo / 2 + 2); t.z = e.z + Math.cos(e.giro) * (EDIFICIOS[e.tipo].fondo / 2 + 2); }
    t.dentro = 0; n++;
  }
  return n;
}
export { lanzar, murallaCerca, puntoAdarve };
