import { NIVELES_MURALLA } from '../../data/muralla';
import { TEXTOS } from '../../data/textos';
import type { Lugar, PiezaMuralla } from '../../sim/mundo';
import { costeMejora, costePieza, costeReparar } from '../../sim/obras';
import type { Contexto } from '../contexto';
import { barra, boton, el } from '../dom';
import { ICONOS } from '../iconos';
import { cuentas, firmaCuentas, nota } from './cuentas';
import type { Contenido } from './lateral';

const CLASE = { tramo: 'Tramo', torre: 'Torre', puerta: 'Puerta' };

/** Panel de una pieza de muralla: nivel, vida, mejorar y reparar (toda la muralla de la ciudad) y abrir o cerrar la puerta. */
export function panelMuralla(ctx: Contexto, pieza: number): Contenido {
  const buscar = (): { l: Lugar; p: PiezaMuralla } | null => { const x = ctx.mundo.nav.piezas.get(pieza); return x ? { l: x.l, p: x.p } : null; };
  return {
    vivo: () => !!buscar(),
    titulo: () => { const { l, p } = buscar()!; return `${CLASE[p.clase]} · ${l.nombre}`; },
    firma: () => { const { l, p } = buscar()!; return [firmaCuentas(l), p.nivel, Math.ceil(p.vida), p.abierta, costeReparar(l)].join('|'); },
    dibujar: () => {
      const { l, p } = buscar()!, nodos: Node[] = [];
      const vida = el('div', 'fila');
      vida.append(el('span', '', `${NIVELES_MURALLA[p.nivel].nombre} · ${TEXTOS.nivel} ${p.nivel}`), barra(p.vida / p.vidaMax));
      nodos.push(vida, el('p', 'nota', `${TEXTOS.vida} ${Math.ceil(p.vida)}/${p.vidaMax}`));
      if (l.bando !== ctx.jugador) return nodos;
      nodos.push(cuentas(l));
      const cm = costeMejora(l), cr = costeReparar(l), cp = costePieza(p);
      nodos.push(boton(cp === null ? TEXTOS.alMaximo : `${TEXTOS.mejorar} ${CLASE[p.clase].toLowerCase()}`, () => { ctx.mandar({ tipo: 'mejorar', lugar: l.id, que: `pieza:${p.id}` }); }, { icono: ICONOS.escudo, detalle: cp === null ? '' : `${cp} ${TEXTOS.oro.toLowerCase()}`, motivo: cp === null ? 'max' : '', nombre: 'mejorar-pieza' }));
      nodos.push(boton(cm === null ? TEXTOS.alMaximo : TEXTOS.murallaMejorar, () => { ctx.mandar({ tipo: 'mejorar', lugar: l.id, que: 'muralla' }); }, { icono: ICONOS.escudo, detalle: cm === null ? '' : `${cm}`, motivo: cm === null ? 'max' : '', nombre: 'mejorar-muralla' }));
      if (cr) nodos.push(boton(TEXTOS.murallaReparar, () => { ctx.mandar({ tipo: 'reparar', lugar: l.id, que: 'muralla' }); }, { icono: ICONOS.martillo, detalle: `${cr}`, nombre: 'reparar-muralla' }));
      if (p.clase === 'puerta') nodos.push(boton(p.abierta ? TEXTOS.puertaCerrar : TEXTOS.puertaAbrir, () => { ctx.mandar({ tipo: 'puerta', pieza: p.id, abrir: !p.abierta }); }, { icono: ICONOS.bandera, nombre: 'puerta' }));
      nodos.push(nota(TEXTOS.ayudaMuralla));
      return nodos;
    },
  };
}
