import type { Lugar, Mundo, Tropa } from './mundo';
import { navCambio } from './nav/cambios';
import { planear } from './nav/capas';
import type { OrdenDada } from './ordenes';
import { MULAS } from '../data/economia';
import { pedirRecluta } from './sistemas/reclutar';
import { enviarMula } from './sistemas/mulas';

/** Huecos alrededor del destino para que un grupo no se amontone en un punto: espiral de 1,6 m. */
export function hueco(k: number): [number, number] {
  if (k === 0) return [0, 0];
  const a = k * 2.399963, r = 1.6 * Math.sqrt(k);
  return [Math.cos(a) * r, Math.sin(a) * r];
}

const lugarMio = (m: Mundo, o: OrdenDada, id: number): Lugar | string => {
  const l = m.lugares.find((x) => x.id === id);
  return !l ? 'Ese lugar no existe' : l.bando !== o.bando ? 'Ese lugar no es tuyo' : l;
};
const mias = (m: Mundo, o: OrdenDada, ids: number[]): Tropa[] => ids.map((id) => m.tropas.get(id)).filter((t): t is Tropa => !!t && t.bando === o.bando);

/** Comprueba y aplica una orden. Devuelve '' si vale o el motivo, en español. */
export function aplicar(m: Mundo, o: OrdenDada): string {
  const q = o.orden;
  switch (q.tipo) {
    case 'mover': case 'avanzar': case 'patrullar': {
      const ts = mias(m, o, q.tropas);
      if (!ts.length) return 'No hay tropas tuyas elegidas';
      let fallos = 0;
      ts.forEach((t, k) => {
        const [dx, dz] = q.capa ? [0, 0] : hueco(k);
        const r = planear(m, t, q.x + dx, q.z + dz, q.capa ?? 0);
        if (!r.length) { fallos++; return; }
        t.ruta = r; t.destino = [q.x, q.z, q.capa ?? 0]; t.postura = q.tipo === 'mover' ? 'mover' : q.tipo === 'avanzar' ? 'avanzar' : 'patrullar'; t.objetivo = 0;
      });
      return fallos === ts.length ? 'No se puede llegar ahí' : '';
    }
    case 'puerta': {
      const x = m.nav.piezas.get(q.pieza);
      if (!x || x.p.clase !== 'puerta') return 'Eso no es una puerta';
      if (x.l.bando !== o.bando) return 'La puerta no es tuya';
      x.p.abierta = q.abrir;
      navCambio(m);
      return '';
    }
    case 'aguantar': case 'retirar': case 'soltar': {
      const ts = mias(m, o, q.tropas);
      for (const t of ts) { t.ruta = []; t.destino = null; t.postura = q.tipo === 'aguantar' ? 'aguantar' : 'quieto'; }
      return ts.length ? '' : 'No hay tropas tuyas elegidas';
    }
    case 'reclutar': {
      const l = lugarMio(m, o, q.lugar);
      return typeof l === 'string' ? l : pedirRecluta(m, l, q.que);
    }
    case 'cancelar': {
      const l = lugarMio(m, o, q.lugar);
      if (typeof l === 'string') return l;
      const p = l.cola.pop();
      if (!p) return 'No hay nada en cola';
      l.oro += p.coste; l.poblacion++;
      return '';
    }
    case 'mula': {
      const l = lugarMio(m, o, q.lugar), hasta = m.lugares.find((x) => x.id === q.hasta) ?? null;
      if (typeof l === 'string') return l;
      if (!MULAS.cargas.includes(q.cantidad)) return 'Carga no válida';
      return enviarMula(m, l, hasta, q.recurso, q.cantidad);
    }
    case 'ruta': {
      const l = lugarMio(m, o, q.lugar);
      if (typeof l === 'string') return l;
      if (q.hasta === null) { l.ruta = null; return ''; }
      const hasta = m.lugares.find((x) => x.id === q.hasta);
      if (!hasta || hasta.bando !== o.bando) return 'El destino no es tuyo';
      l.ruta = { hasta: hasta.id, recurso: q.recurso };
      return '';
    }
    default:
      return 'Esa orden todavía no está disponible';
  }
}
