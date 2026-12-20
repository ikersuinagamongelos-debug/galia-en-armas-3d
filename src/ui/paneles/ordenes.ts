import { TEXTOS } from '../../data/textos';
import type { Tropa } from '../../sim/mundo';
import type { Contexto, Modo } from '../contexto';
import { boton, el, siCambia } from '../dom';
import { ICONOS } from '../iconos';

const FORMAS = ['linea', 'bloque', 'alas'] as const;

/** Órdenes de las tropas elegidas, abajo a la derecha, al alcance del pulgar (A16). */
export class PanelOrdenes {
  readonly raiz = el('nav', 'ordenes');
  private readonly cabeza = el('div', 'cuantas');
  private readonly botones = el('div', 'botones');
  constructor(private readonly ctx: Contexto) {
    this.raiz.append(this.cabeza, this.botones);
    this.raiz.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  private elegidas(): Tropa[] { return this.ctx.seleccion.map((id) => this.ctx.mundo.tropas.get(id)).filter((t): t is Tropa => !!t); }
  actualizar(): void {
    const ts = this.elegidas(), ctx = this.ctx;
    this.raiz.hidden = !ts.length;
    if (!ts.length) return;
    const tipos = new Set(ts.map((t) => t.tipo)), heroe = ts.find((t) => t.tipo === 'heroe'), dentro = ts.some((t) => t.dentro);
    this.cabeza.textContent = ctx.modo ? TEXTOS.modo[ctx.modo]! : TEXTOS.tropas(ts.length);
    siCambia(this.botones, [ts.length, [...tipos].join(), heroe?.formacion, dentro, ctx.modo].join('|'), () => {
      const ids = (): number[] => this.elegidas().map((t) => t.id);
      const modo = (m: Modo, texto: string, icono: string): HTMLButtonElement =>
        boton(texto, () => ctx.ponerModo(ctx.modo === m ? null : m), { icono, clase: ctx.modo === m ? 'marcado' : '', nombre: `modo-${m}` });
      const b: HTMLButtonElement[] = [
        boton(TEXTOS.aguantar, () => { ctx.mandar({ tipo: 'aguantar', tropas: ids() }); }, { icono: ICONOS.escudo, nombre: 'aguantar' }),
        modo('capturar', TEXTOS.capturar, ICONOS.bandera),
      ];
      if (tipos.has('infanteria') || tipos.has('lancero') || tipos.has('elite')) b.push(modo('escalar', TEXTOS.escalar, ICONOS.escala));
      if (tipos.has('ariete') || tipos.has('infanteria')) b.push(modo('romper', TEXTOS.romper, ICONOS.ariete));
      if (tipos.has('sanador')) b.push(modo('hechizo', TEXTOS.hechizo, ICONOS.rayo));
      if (heroe) {
        const k = FORMAS.indexOf(heroe.formacion ?? 'bloque'), sig = FORMAS[(k + 1) % 3]!;
        b.push(boton(`${TEXTOS.formacion}: ${TEXTOS.formaciones[heroe.formacion ?? 'bloque']}`, () => { ctx.mandar({ tipo: 'formar', heroe: heroe.id, formacion: sig }); }, { icono: ICONOS.fila, nombre: 'formar' }));
      }
      if (dentro) b.push(boton(TEXTOS.soltar, () => { ctx.mandar({ tipo: 'soltar', tropas: ids() }); }, { icono: ICONOS.salir, nombre: 'soltar' }));
      b.push(boton(TEXTOS.explorar, () => { ctx.mandar({ tipo: 'explorar', tropas: ids() }); }, { icono: ICONOS.ojo, nombre: 'explorar' }));
      b.push(boton(TEXTOS.retirar, () => { ctx.mandar({ tipo: 'retirar', tropas: ids() }); }, { icono: ICONOS.volver, nombre: 'retirar' }));
      b.push(boton(TEXTOS.soltarSeleccion, () => { ctx.ponerModo(null); ctx.elegir([]); }, { icono: ICONOS.cerrar, nombre: 'soltar-seleccion' }));
      return b;
    });
  }
}
