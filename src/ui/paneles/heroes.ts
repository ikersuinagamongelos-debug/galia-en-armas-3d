import type { Tropa } from '../../sim/mundo';
import type { Contexto } from '../contexto';
import { barra, el, siCambia } from '../dom';
import { ICONOS } from '../iconos';

/** Retratos de los héroes a la izquierda. Tocar uno elige a todo su ejército y lleva la cámara hasta él. */
export class PanelHeroes {
  readonly raiz = el('div', 'heroes');
  constructor(private readonly ctx: Contexto) { this.raiz.addEventListener('pointerdown', (e) => e.stopPropagation()); }
  actualizar(): void {
    const { mundo, jugador } = this.ctx, hs: Tropa[] = [];
    for (const t of mundo.tropas.values()) if (t.tipo === 'heroe' && t.bando === jugador) hs.push(t);
    hs.sort((a, b) => a.id - b.id);
    const elegido = new Set(this.ctx.seleccion);
    siCambia(this.raiz, hs.map((h) => `${h.id}:${h.nivel}:${Math.ceil((h.vida / h.vidaMax) * 10)}:${elegido.has(h.id)}`).join(','), () => hs.slice(0, 4).map((h) => {
      const b = el('button', `retrato bando${jugador}${elegido.has(h.id) ? ' marcado' : ''}`, `${ICONOS.casco}<b>${h.nivel}</b>`);
      b.type = 'button'; b.dataset.nombre = `heroe-${h.id}`;
      b.append(barra(h.vida / h.vidaMax));
      b.addEventListener('click', () => {
        const ejercito = [h.id, ...[...mundo.tropas.values()].filter((t) => t.heroe === h.id && t.tipo !== 'mula').map((t) => t.id)];
        this.ctx.elegir(ejercito); this.ctx.centrar(h.x, h.z);
      });
      return b;
    }));
  }
}
