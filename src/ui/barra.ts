import { TEXTOS } from '../data/textos';
import type { Contexto } from './contexto';
import { boton, el, siCambia } from './dom';
import { ICONOS } from './iconos';
import { cuentas, firmaCuentas } from './paneles/cuentas';

const VELOCIDADES = [1, 2, 3];

/** Barra fina de arriba: almacén del lugar en foco, velocidad, pausa y menú. */
export class Barra {
  readonly raiz = el('header', 'barra');
  private readonly lugar = el('div', 'lugar');
  private readonly mandos = el('div', 'mandos');
  constructor(private readonly ctx: Contexto) {
    this.raiz.append(this.lugar, this.mandos);
    this.raiz.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  actualizar(): void {
    const { mundo } = this.ctx, l = mundo.lugares.find((x) => x.id === this.ctx.lugarFoco);
    siCambia(this.lugar, l ? `${l.nombre}|${firmaCuentas(l)}` : '', () => (l ? [el('b', '', l.nombre), cuentas(l)] : []));
    siCambia(this.mandos, `${this.ctx.reloj.velocidad}|${this.ctx.reloj.pausa}`, () => this.botones());
  }
  private botones(): HTMLButtonElement[] {
    const reloj = this.ctx.reloj, b = [
      boton(`×${reloj.velocidad}`, () => { reloj.velocidad = VELOCIDADES[(VELOCIDADES.indexOf(reloj.velocidad) + 1) % VELOCIDADES.length]!; this.actualizar(); }, { icono: ICONOS.velocidad, clase: 'pequeno', nombre: 'velocidad' }),
      boton('', () => { reloj.pausa = !reloj.pausa; this.actualizar(); }, { icono: reloj.pausa ? ICONOS.seguir : ICONOS.pausa, clase: 'pequeno', nombre: 'pausa' }),
      boton('', () => this.ctx.abrirMenu(), { icono: ICONOS.menu, clase: 'pequeno', nombre: 'menu' }),
    ];
    [TEXTOS.velocidad, reloj.pausa ? TEXTOS.seguir : TEXTOS.pausa, TEXTOS.menu].forEach((t, k) => b[k]!.setAttribute('aria-label', t));
    return b;
  }
}
