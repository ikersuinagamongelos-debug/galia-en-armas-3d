import { TEXTOS } from '../../data/textos';
import { boton, el, siCambia } from '../dom';
import { ICONOS } from '../iconos';

/** Lo que enseña un panel: título y cuerpo, que se rehace solo si cambia su firma. 'vivo' false lo cierra. */
export interface Contenido { titulo(): string; firma(): string; dibujar(): Node[]; vivo(): boolean }

/** Panel que sale por la derecha y ocupa como mucho el 42 % del ancho: el mapa se sigue viendo. */
export class Lateral {
  readonly raiz = el('aside', 'lateral');
  private readonly cabeza = el('h2');
  private readonly cuerpo = el('div', 'cuerpo');
  private contenido: Contenido | null = null;
  constructor() {
    const cerrar = boton('', () => this.cerrar(), { icono: ICONOS.cerrar, clase: 'cerrar', nombre: 'cerrar' });
    cerrar.setAttribute('aria-label', TEXTOS.cerrar);
    const arriba = el('header');
    arriba.append(this.cabeza, cerrar);
    this.raiz.append(arriba, this.cuerpo);
    this.raiz.hidden = true;
    this.raiz.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  get abierto(): boolean { return !!this.contenido; }
  abrir(c: Contenido): void { this.contenido = c; this.cuerpo.dataset.firma = ''; this.raiz.hidden = false; this.actualizar(); }
  cerrar(): void { this.contenido = null; this.raiz.hidden = true; }
  /** Fuerza a redibujar en el siguiente refresco (tras una orden). */
  refrescar(): void { this.cuerpo.dataset.firma = ''; this.actualizar(); }
  actualizar(): void {
    const c = this.contenido;
    if (!c) return;
    if (!c.vivo()) { this.cerrar(); return; }
    this.cabeza.textContent = c.titulo();
    siCambia(this.cuerpo, c.firma(), () => c.dibujar());
  }
}
