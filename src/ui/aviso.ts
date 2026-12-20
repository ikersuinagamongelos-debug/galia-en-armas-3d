import { el } from './dom';

/** Mensaje corto abajo en el centro: por qué no se puede hacer algo, o qué ha pasado. */
export class Aviso {
  readonly raiz = el('div', 'aviso');
  private hasta = 0;
  constructor() { this.raiz.hidden = true; this.raiz.setAttribute('role', 'status'); }
  decir(texto: string, segundos = 2.5): void {
    this.raiz.textContent = texto; this.raiz.hidden = false;
    this.hasta = performance.now() + segundos * 1000;
  }
  actualizar(): void { if (!this.raiz.hidden && performance.now() > this.hasta) this.raiz.hidden = true; }
}
