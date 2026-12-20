import type { Lugar, Mundo } from './mundo';
import { navCambio } from './nav/cambios';
import { lanzar, mandarTropas, sacar } from './mandos';
import type { OrdenDada } from './ordenes';
import { MULAS } from '../data/economia';
import { pedirRecluta } from './sistemas/reclutar';
import { enviarMula } from './sistemas/mulas';
import { comprarComida, mejorarHerreria, mejorarMuralla, repararEdificio, repararMuralla } from './obras';

const lugarMio = (m: Mundo, o: OrdenDada, id: number): Lugar | string => {
  const l = m.lugares.find((x) => x.id === id);
  return !l ? 'Ese lugar no existe' : l.bando !== o.bando ? 'Ese lugar no es tuyo' : l;
};

/** Comprueba y aplica una orden. Devuelve '' si vale o el motivo, en español. */
export function aplicar(m: Mundo, o: OrdenDada): string {
  const q = o.orden;
  switch (q.tipo) {
    case 'mover': case 'avanzar': case 'patrullar': case 'atacar': case 'entrar': case 'capturar': case 'guarnecer': case 'escalar': case 'retirar': case 'explorar': case 'unir': case 'aguantar':
      return mandarTropas(m, { bando: o.bando, orden: q });
    case 'soltar':
      return sacar(m, o, q.tropas) ? '' : mandarTropas(m, { bando: o.bando, orden: q });
    case 'formar': {
      const h = m.tropas.get(q.heroe);
      if (!h || h.tipo !== 'heroe' || h.bando !== o.bando) return 'Elige un héroe tuyo';
      h.formacion = q.formacion;
      return '';
    }
    case 'hechizo': {
      const t = m.tropas.get(q.tropa);
      return !t || t.bando !== o.bando ? 'Elige un sacerdote o druida tuyo' : lanzar(m, t, q.x, q.z);
    }
    case 'puerta': {
      const x = m.nav.piezas.get(q.pieza);
      if (!x || x.p.clase !== 'puerta') return 'Eso no es una puerta';
      if (x.l.bando !== o.bando) return 'La puerta no es tuya';
      x.p.abierta = q.abrir;
      navCambio(m);
      return '';
    }
    case 'reclutar': {
      const l = lugarMio(m, o, q.lugar);
      return typeof l === 'string' ? l : pedirRecluta(m, l, q.que);
    }
    case 'mejorar': case 'reparar': {
      const l = lugarMio(m, o, q.lugar);
      if (typeof l === 'string') return l;
      if (q.que === 'muralla') return q.tipo === 'mejorar' ? mejorarMuralla(m, l) : repararMuralla(m, l);
      if (q.que.startsWith('pieza:')) {
        const p = l.muralla.find((x) => x.id === Number(q.que.slice(6)));
        return !p ? 'Esa pieza no es de esta ciudad' : q.tipo === 'mejorar' ? mejorarMuralla(m, l, p) : 'Se repara toda la muralla a la vez';
      }
      return q.tipo === 'mejorar' ? mejorarHerreria(m, l, q.que) : repararEdificio(l, Number(q.que));
    }
    case 'comprar': {
      const l = lugarMio(m, o, q.lugar);
      return typeof l === 'string' ? l : q.que === 'comida' ? comprarComida(l) : 'Eso no se vende';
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
