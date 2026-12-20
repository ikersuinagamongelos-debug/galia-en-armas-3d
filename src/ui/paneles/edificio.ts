import { RECLUTA, TABERNA } from '../../data/economia';
import { EDIFICIOS, type TipoEdificio } from '../../data/edificios';
import { TROPA_NOMBRE, TEXTOS } from '../../data/textos';
import { TROPAS } from '../../data/tropas';
import type { Edificio, Lugar } from '../../sim/mundo';
import { costeEdificio, costeHerreria, costeMejora, costeReparar } from '../../sim/obras';
import type { Contexto } from '../contexto';
import { barra, boton, el } from '../dom';
import { ICONOS } from '../iconos';
import { cuentas, firmaCuentas, nota, seccion } from './cuentas';
import type { Contenido } from './lateral';
import { seccionMulas } from './mulas';

const RECLUTAN: Partial<Record<TipoEdificio, string[]>> = {
  cuartel: ['infanteria', 'arquero', 'lancero', 'elite'], establo: ['caballeria'], templo: ['sanador'], arena: ['heroe'], taller: ['ariete'],
};
const ICONO_TROPA: Record<string, string> = { arquero: ICONOS.arco, heroe: ICONOS.casco, ariete: ICONOS.ariete, sanador: ICONOS.rayo };
const nombreTropa = (que: string, l: Lugar): string => TROPA_NOMBRE[que]?.[l.bando === 0 ? 0 : 1] ?? que;

/** Panel de un edificio: vida, almacén del lugar y lo que se hace en él. */
export function panelEdificio(ctx: Contexto, lugar: number, id: number): Contenido {
  const buscar = (): { l: Lugar; e: Edificio } | null => {
    const l = ctx.mundo.lugares.find((x) => x.id === lugar), e = l?.edificios.find((x) => x.id === id);
    return l && e ? { l, e } : null;
  };
  const orden = (o: Parameters<Contexto['mandar']>[0]): void => { ctx.mandar(o); };
  return {
    vivo: () => !!buscar(),
    titulo: () => { const x = buscar()!; return `${EDIFICIOS[x.e.tipo].nombre[x.l.bando === 0 ? 0 : 1]} · ${x.l.nombre}`; },
    firma: () => {
      const { l, e } = buscar()!;
      return [firmaCuentas(l), e.vida, l.cola.map((p) => `${p.que}${Math.ceil(p.resta / 20)}`).join(), l.ruta?.hasta, l.lealtad | 0, ctx.seleccion.length, JSON.stringify(ctx.mundo.mejoras[l.bando]), l.muralla.map((p) => p.nivel + p.vida).join()].join('|');
    },
    dibujar: () => {
      const { l, e } = buscar()!, mio = l.bando === ctx.jugador, nodos: Node[] = [];
      const vida = el('div', 'fila');
      vida.append(el('span', '', `${TEXTOS.vida} ${Math.ceil(e.vida)}/${e.vidaMax}`), barra(e.vida / e.vidaMax));
      nodos.push(vida, cuentas(l));
      if (!mio) { nodos.push(nota(`${TEXTOS.lealtad} ${Math.round(l.lealtad)}`)); return nodos; }
      if (e.vida <= 0) nodos.push(nota(TEXTOS.destruido));
      if (e.vida < e.vidaMax) nodos.push(boton(TEXTOS.reparar, () => orden({ tipo: 'reparar', lugar: l.id, que: String(e.id) }), { icono: ICONOS.martillo, detalle: `${costeEdificio(e)} ${TEXTOS.oro.toLowerCase()}`, nombre: 'reparar-edificio' }));
      const lista = RECLUTAN[e.tipo];
      if (lista) {
        nodos.push(seccion(TEXTOS.reclutar));
        const g = el('div', 'rejilla');
        for (const que of lista) {
          if (!RECLUTA[que]) continue;
          g.append(boton(nombreTropa(que, l), () => orden({ tipo: 'reclutar', lugar: l.id, que }), { icono: ICONO_TROPA[que] ?? ICONOS.espada, detalle: `${TROPAS[que as keyof typeof TROPAS].coste}`, nombre: `reclutar-${que}`, motivo: l.oro < TROPAS[que as keyof typeof TROPAS].coste ? 'oro' : '' }));
        }
        nodos.push(g, colaDe(ctx, l));
      }
      if (e.tipo === 'foro') { nodos.push(nota(`${TEXTOS.lealtad} ${Math.round(l.lealtad)}`), ...seccionMulas(ctx, l)); }
      if (e.tipo === 'taller' && l.muralla.length) {
        const cm = costeMejora(l), cr = costeReparar(l);
        nodos.push(seccion(TEXTOS.muralla));
        nodos.push(boton(cm === null ? TEXTOS.alMaximo : TEXTOS.murallaMejorar, () => orden({ tipo: 'mejorar', lugar: l.id, que: 'muralla' }), { icono: ICONOS.escudo, detalle: cm === null ? '' : `${cm}`, motivo: cm === null ? 'max' : '', nombre: 'mejorar-muralla' }));
        if (cr) nodos.push(boton(TEXTOS.murallaReparar, () => orden({ tipo: 'reparar', lugar: l.id, que: 'muralla' }), { icono: ICONOS.martillo, detalle: `${cr}`, nombre: 'reparar-muralla' }));
      }
      if (e.tipo === 'herreria') {
        for (const que of ['armas', 'armaduras'] as const) {
          const c = costeHerreria(ctx.mundo, l.bando, que), n = ctx.mundo.mejoras[l.bando]![que] ?? 0;
          nodos.push(boton(`${TEXTOS[que]} ${n + 1}`, () => orden({ tipo: 'mejorar', lugar: l.id, que }), { icono: que === 'armas' ? ICONOS.espada : ICONOS.escudo, detalle: c === null ? TEXTOS.alMaximo : `${c}`, motivo: c === null ? 'max' : '', nombre: `herreria-${que}` }));
        }
      }
      if (e.tipo === 'taberna') {
        nodos.push(boton(TEXTOS.comprarComida, () => orden({ tipo: 'comprar', lugar: l.id, que: 'comida' }), { icono: ICONOS.comida, detalle: `${TABERNA.oro} → ${TABERNA.comida}`, nombre: 'comprar-comida' }));
        if (l.tipo === 'aldea') nodos.push(boton(TEXTOS.campesinos, () => orden({ tipo: 'reclutar', lugar: l.id, que: 'campesinos' }), { icono: ICONOS.gente, nombre: 'campesinos' }), ...seccionMulas(ctx, l));
      }
      if (e.tipo === 'casa') nodos.push(nota(TEXTOS.casa));
      if (ctx.seleccion.length && e.tipo !== 'casa') nodos.push(boton(TEXTOS.meter, () => orden({ tipo: 'entrar', tropas: ctx.seleccion, objetivo: e.id }), { icono: ICONOS.volver, nombre: 'meter' }));
      return nodos;
    },
  };
}

/** Cola de reclutas con lo que le falta a la primera. */
function colaDe(ctx: Contexto, l: Lugar): HTMLElement {
  const c = el('div', 'cola');
  if (!l.cola.length) { c.append(el('span', 'nota', TEXTOS.vacia)); return c; }
  for (const p of l.cola) c.append(el('span', 'pedido', `${nombreTropa(p.que, l)} ${Math.ceil(p.resta / 20)} s`));
  c.append(boton(TEXTOS.cancelar, () => { ctx.mandar({ tipo: 'cancelar', lugar: l.id, que: '' }); }, { icono: ICONOS.cerrar, clase: 'pequeno', nombre: 'cancelar' }));
  return c;
}
