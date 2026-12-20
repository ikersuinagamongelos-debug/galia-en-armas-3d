import type * as THREE from 'three';
import type { ControlCamara } from '../render/camara';
import { aplicar } from '../sim/aplicar';
import type { Mundo, Tropa } from '../sim/mundo';
import { celdaDe } from '../sim/nav/rejilla';
import type { Contexto, Modo } from '../ui/contexto';
import { escucharGestos } from '../ui/entrada/gestos';
import { Interfaz } from '../ui/interfaz';
import { tocarMundo, tropaEnPantalla, tropasEnRecuadro, type Toque } from './seleccion';

export interface Control { ctx: Contexto; interfaz: Interfaz; soltar(): void }

/** Une los dedos y la interfaz con la partida: cada toque se convierte en elegir, abrir un panel o una orden. */
export function montarControl(o: { mundo: Mundo; jugador: 0 | 1; reloj: { velocidad: number; pausa: boolean }; camara: ControlCamara; cam: THREE.Camera; lienzo: HTMLElement; guardar(): boolean; salir(): void }): Control {
  const { mundo, jugador, camara, cam } = o;
  const capital = mundo.lugares.filter((l) => l.bando === jugador && l.tipo === 'ciudad')[0];
  let interfaz: Interfaz;
  const ctx: Contexto = {
    mundo, jugador, reloj: o.reloj, seleccion: [], modo: null, lugarFoco: capital?.id ?? 0,
    mandar: (orden) => { const r = aplicar(mundo, { bando: jugador, orden }); if (r) interfaz.aviso.decir(r); interfaz.refrescar(); return r; },
    avisar: (t) => interfaz.aviso.decir(t),
    elegir: (ids) => { ctx.seleccion = ids.filter((id) => mundo.tropas.get(id)?.bando === jugador); if (!ctx.seleccion.length) ctx.modo = null; interfaz.refrescar(); },
    ponerModo: (m: Modo | null) => { ctx.modo = m; interfaz.refrescar(); },
    centrar: (x, z) => camara.ir(x, z),
    abrirMenu: () => interfaz.menu.abrir(),
  };
  interfaz = new Interfaz(ctx, () => camara.estado, { guardar: o.guardar, salir: o.salir, pausar: (si) => { o.reloj.pausa = si; } });
  const visible = (t: Tropa): boolean => mundo.vision[jugador]![celdaDe(t.x, t.z)] === 2;
  const elegidas = (): Tropa[] => ctx.seleccion.map((id) => mundo.tropas.get(id)).filter((t): t is Tropa => !!t);
  const ejercito = (h: Tropa): number[] => [h.id, ...[...mundo.tropas.values()].filter((t) => t.heroe === h.id && t.tipo !== 'mula').map((t) => t.id)];

  /** Completa la orden que esperaba un toque (capturar, escalas, romper, hechizo). */
  const resolverModo = (m: Modo, q: Toque): void => {
    ctx.modo = null;
    const ids = ctx.seleccion;
    if (m === 'capturar') {
      const x = q.tipo === 'suelo' ? q.x : 0, z = q.tipo === 'suelo' ? q.z : 0;
      const l = q.tipo === 'suelo' ? mundo.lugares.filter((p) => Math.hypot(p.x - x, p.z - z) < p.radio * 1.4).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] : q.tipo === 'tropa' ? undefined : mundo.lugares.find((p) => p.id === q.lugar);
      if (!l) { ctx.avisar('Toca un lugar: aldea, ciudad, puesto o campamento'); return; }
      ctx.mandar({ tipo: 'capturar', tropas: ids, lugar: l.id });
    } else if (m === 'escalar' || m === 'romper') {
      if (q.tipo !== 'pieza') { ctx.avisar('Toca la muralla enemiga'); return; }
      ctx.mandar(m === 'escalar' ? { tipo: 'escalar', tropas: ids, pieza: q.id } : { tipo: 'atacar', tropas: ids, objetivo: q.id });
    } else if (m === 'hechizo') {
      const s = elegidas().find((t) => t.tipo === 'sanador');
      if (!s || q.tipo !== 'suelo') { ctx.avisar('Toca el suelo'); return; }
      ctx.mandar({ tipo: 'hechizo', tropa: s.id, x: q.x, z: q.z });
    }
  };

  const tocar = (sx: number, sy: number, doble: boolean): void => {
    const hay = ctx.seleccion.length > 0;
    if (hay && !ctx.modo) {
      const enemigo = tropaEnPantalla(mundo, cam, sx, sy, (t) => t.bando !== jugador && visible(t));
      if (enemigo) { ctx.mandar({ tipo: 'atacar', tropas: ctx.seleccion, objetivo: enemigo.id }); return; }
    }
    const propia = ctx.modo ? null : tropaEnPantalla(mundo, cam, sx, sy, (t) => t.bando === jugador);
    if (propia) { ctx.elegir(propia.tipo === 'heroe' ? ejercito(propia) : propia.heroe && doble ? ejercito(mundo.tropas.get(propia.heroe) ?? propia) : [propia.id]); return; }
    const q = tocarMundo(mundo, cam, sx, sy);
    if (!q) return;
    if (ctx.modo) { resolverModo(ctx.modo, q); interfaz.refrescar(); return; }
    if (q.tipo === 'pieza') {
      const x = mundo.nav.piezas.get(q.id)!, arqueros = elegidas().filter((t) => t.tipo === 'arquero').map((t) => t.id);
      if (x.l.bando === jugador && arqueros.length) { if (!ctx.mandar({ tipo: 'guarnecer', tropas: arqueros, pieza: q.id })) interfaz.cerrarPanel(); return; }
      if (x.l.bando !== jugador && elegidas().some((t) => t.tipo === 'ariete')) { ctx.mandar({ tipo: 'atacar', tropas: ctx.seleccion, objetivo: q.id }); return; }
      interfaz.abrirMuralla(q.id); return;
    }
    if (q.tipo === 'edificio') { interfaz.abrirEdificio(q.lugar, q.id); return; }
    if (q.tipo === 'suelo') {
      if (hay) { ctx.mandar({ tipo: doble ? 'mover' : 'avanzar', tropas: ctx.seleccion, x: q.x, z: q.z }); return; }
      if (interfaz.panelAbierto) interfaz.cerrarPanel();
    }
  };

  const soltarGestos = escucharGestos(o.lienzo, {
    arrastrar: (dx, dy) => camara.mover(dx, dy, innerHeight),
    pellizcar: (f, g) => { camara.acercar(f); camara.girar(g); },
    tocar,
    recuadro: (x0, y0, x1, y1, fin) => {
      interfaz.recuadro(fin ? null : [x0, y0, x1, y1]);
      if (fin && Math.abs(x1 - x0) + Math.abs(y1 - y0) > 12) ctx.elegir(tropasEnRecuadro(mundo, cam, [x0, y0, x1, y1], (t) => t.bando === jugador && t.tipo !== 'mula'));
    },
  });
  return { ctx, interfaz, soltar: () => { soltarGestos(); interfaz.raiz.remove(); } };
}
