import { Aviso } from './aviso';
import { Barra } from './barra';
import { Consejos } from './consejos';
import type { Contexto } from './contexto';
import { el } from './dom';
import { MenuJuego } from './menu';
import { Minimapa } from './minimapa';
import { panelEdificio } from './paneles/edificio';
import { PanelHeroes } from './paneles/heroes';
import { Lateral } from './paneles/lateral';
import { panelMuralla } from './paneles/muralla';
import { PanelOrdenes } from './paneles/ordenes';

/** Toda la interfaz encima del lienzo. Se refresca 4 veces por segundo y solo cambia lo que cambia. */
export class Interfaz {
  readonly raiz = el('div', 'interfaz');
  readonly aviso = new Aviso();
  readonly menu: MenuJuego;
  private readonly barra: Barra;
  private readonly heroes: PanelHeroes;
  private readonly minimapa: Minimapa;
  private readonly ordenes: PanelOrdenes;
  private readonly lateral = new Lateral();
  private readonly consejos: Consejos;
  private readonly caja = el('div', 'recuadro');
  constructor(private readonly ctx: Contexto, vista: () => { x: number; z: number; giro: number }, menu: ConstructorParameters<typeof MenuJuego>[0]) {
    this.barra = new Barra(ctx); this.heroes = new PanelHeroes(ctx); this.minimapa = new Minimapa(ctx, vista);
    this.ordenes = new PanelOrdenes(ctx); this.consejos = new Consejos(ctx.mundo); this.menu = new MenuJuego(menu);
    this.caja.hidden = true;
    this.raiz.append(this.barra.raiz, this.heroes.raiz, this.minimapa.raiz, this.lateral.raiz, this.ordenes.raiz, this.consejos.raiz, this.aviso.raiz, this.caja, this.menu.raiz);
  }
  get panelAbierto(): boolean { return this.lateral.abierto; }
  abrirEdificio(lugar: number, id: number): void { this.ctx.lugarFoco = lugar; this.lateral.abrir(panelEdificio(this.ctx, lugar, id)); }
  abrirMuralla(pieza: number): void { const x = this.ctx.mundo.nav.piezas.get(pieza); if (x) this.ctx.lugarFoco = x.l.id; this.lateral.abrir(panelMuralla(this.ctx, pieza)); }
  cerrarPanel(): void { this.lateral.cerrar(); }
  /** Rectángulo de elección mientras se arrastra con el dedo mantenido. */
  recuadro(r: [number, number, number, number] | null): void {
    this.caja.hidden = !r;
    if (!r) return;
    const [x0, y0, x1, y1] = r;
    Object.assign(this.caja.style, { left: `${Math.min(x0, x1)}px`, top: `${Math.min(y0, y1)}px`, width: `${Math.abs(x1 - x0)}px`, height: `${Math.abs(y1 - y0)}px` });
  }
  /** Tras una orden se redibuja enseguida, sin esperar al refresco. */
  refrescar(): void { this.lateral.refrescar(); this.ordenes.actualizar(); this.heroes.actualizar(); this.barra.actualizar(); }
  actualizar(): void {
    this.barra.actualizar(); this.heroes.actualizar(); this.minimapa.actualizar(); this.ordenes.actualizar();
    this.lateral.actualizar(); this.consejos.actualizar(); this.aviso.actualizar();
  }
}
