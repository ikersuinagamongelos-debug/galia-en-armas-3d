import { CONSEJOS, TEXTOS } from '../data/textos';
import type { Mundo } from '../sim/mundo';
import { boton, el } from './dom';
import { ICONOS } from './iconos';

const CLAVE = 'galia-en-armas:consejos';

/** Consejos de los primeros 3 minutos de partida. Cada uno sale una vez; se pueden quitar con un toque. */
export class Consejos {
  readonly raiz = el('div', 'consejo');
  private readonly texto = el('p');
  private vistos: number;
  private hasta = 0;
  constructor(private readonly mundo: Mundo) {
    let v = 0;
    try { v = Number(localStorage.getItem(CLAVE) ?? 0); } catch { /* sin almacenamiento */ }
    this.vistos = v;
    const cerrar = boton('', () => { this.raiz.hidden = true; }, { icono: ICONOS.cerrar, clase: 'pequeno', nombre: 'cerrar-consejo' });
    cerrar.setAttribute('aria-label', TEXTOS.cerrar);
    this.raiz.append(this.texto, cerrar);
    this.raiz.hidden = true;
    this.raiz.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  actualizar(): void {
    const s = this.mundo.paso / 20, sig = CONSEJOS[this.vistos];
    if (!this.raiz.hidden && s > this.hasta) this.raiz.hidden = true;
    if (!sig || s < sig[0]) return;
    this.texto.textContent = sig[1]; this.raiz.hidden = false; this.hasta = s + 14;
    this.vistos++;
    try { localStorage.setItem(CLAVE, String(this.vistos)); } catch { /* sin almacenamiento */ }
  }
}
