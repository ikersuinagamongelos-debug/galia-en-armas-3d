import { DIFICULTADES, type Dificultad } from '../data/ia';
import { TEXTOS } from '../data/textos';
import { boton, el } from './dom';
import { ICONOS } from './iconos';

/** Pantalla completa y horizontal. Solo se puede tras un toque; si el móvil no deja, se sigue igual. */
function pantallaCompleta(): void {
  const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  document.documentElement.requestFullscreen?.().then(() => o.lock?.('landscape')).catch(() => { /* no lo permite: da igual */ });
}

/** Menú de inicio: dificultad, nueva partida con Roma o con los galos, o seguir la guardada. Devuelve la elección. */
export function menuInicio(raiz: HTMLElement, hayGuardada: boolean): Promise<{ jugador: 0 | 1; seguir: boolean; dificultad: Dificultad }> {
  return new Promise((listo) => {
    const caja = el('div', 'menu inicio'), dentro = el('div', 'tarjeta');
    dentro.append(el('h1', '', TEXTOS.titulo));
    let dificultad: Dificultad = 'normal';
    const elegir = (jugador: 0 | 1, seguir: boolean): void => { pantallaCompleta(); caja.remove(); listo({ jugador, seguir, dificultad }); };
    const fila = el('div', 'fila dificultad');
    const botones = DIFICULTADES.map((d) => boton(TEXTOS[d], () => { dificultad = d; botones.forEach((b, k) => b.classList.toggle('marcado', DIFICULTADES[k] === d)); }, { clase: d === 'normal' ? 'marcado' : '', nombre: `dificultad-${d}` }));
    fila.append(...botones);
    if (hayGuardada) dentro.append(boton(TEXTOS.continuar, () => elegir(0, true), { icono: ICONOS.seguir, clase: 'grande', nombre: 'continuar' }));
    dentro.append(fila);
    dentro.append(boton(TEXTOS.roma, () => elegir(0, false), { icono: ICONOS.escudo, clase: 'grande', nombre: 'nueva-roma' }));
    dentro.append(boton(TEXTOS.galos, () => elegir(1, false), { icono: ICONOS.casco, clase: 'grande', nombre: 'nueva-galos' }));
    caja.append(dentro);
    raiz.append(caja);
  });
}

/** Menú dentro de la partida (pausa) y cartel de fin. */
export class MenuJuego {
  readonly raiz = el('div', 'menu');
  private readonly tarjeta = el('div', 'tarjeta');
  constructor(private readonly op: { guardar(): boolean; salir(): void; pausar(si: boolean): void }) {
    this.raiz.append(this.tarjeta);
    this.raiz.hidden = true;
    this.raiz.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  abrir(): void {
    this.op.pausar(true);
    const estado = el('p', 'nota');
    this.tarjeta.replaceChildren(el('h1', '', TEXTOS.titulo), estado,
      boton(TEXTOS.volver, () => this.cerrar(), { icono: ICONOS.seguir, clase: 'grande', nombre: 'volver' }),
      boton(TEXTOS.guardar, () => { estado.textContent = this.op.guardar() ? TEXTOS.guardado : TEXTOS.sinGuardar; }, { icono: ICONOS.bandera, clase: 'grande', nombre: 'guardar' }),
      boton(TEXTOS.salir, () => this.op.salir(), { icono: ICONOS.salir, clase: 'grande', nombre: 'salir' }));
    this.raiz.hidden = false;
  }
  cerrar(): void { this.raiz.hidden = true; this.op.pausar(false); }
  /** Cartel de victoria o derrota (A15). */
  fin(ganas: boolean): void {
    this.op.pausar(true);
    this.tarjeta.replaceChildren(el('h1', '', ganas ? TEXTOS.ganas : TEXTOS.pierdes), boton(TEXTOS.otra, () => this.op.salir(), { icono: ICONOS.volver, clase: 'grande', nombre: 'otra' }));
    this.raiz.hidden = false;
  }
}
