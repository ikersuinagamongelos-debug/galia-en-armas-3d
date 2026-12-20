import type { Partida } from '../juego/partida';
import { aplicar } from '../sim/aplicar';
import { nuevaTropa } from '../sim/crear';
import { darPaso } from '../sim/paso';
import { mirar } from '../sim/sistemas/vision';

/** Escenas fijas para capturas. No forman parte del juego. */
export async function ejecutar(nombre: string, p: Partida): Promise<void> {
  const { mundo, camara, niebla, jugador } = p, [x, z] = p.mapa.inicios[jugador]!;
  if (nombre === 'niebla') {
    // Un explorador pasó por el este y se fue: esa franja queda explorada en gris.
    const v = mundo.vision[jugador]!;
    for (let d = 0; d < 120; d += 8) mirar(v, mundo.terreno, x + 30 + d, z - d * 0.3, 26);
    for (let c = 0; c < v.length; c++) if (v[c] === 2) v[c] = 1;
    for (const l of mundo.lugares) if (l.bando === jugador) mirar(v, mundo.terreno, l.x, l.z, 70, 4);
    niebla.actualizar(v);
    camara.estado.distancia = 230; camara.ir(x + 40, z + 30);
  }
  const ciudad = /^ciudad(\d)$/.exec(nombre);
  if (ciudad) {
    // Mira de cerca una ciudad concreta, con todo descubierto.
    const l = mundo.lugares.filter((x) => x.muralla.length)[Number(ciudad[1])] ?? mundo.lugares[0]!;
    p.reloj.pausa = true; mundo.vision[jugador]!.fill(2); niebla.actualizar(mundo.vision[jugador]!); p.ciudades.actualizar(mundo.vision[jugador]!);
    const gen = p.mapa.ciudades.find((c) => c.nombre === l.nombre)!.sitio;
    camara.estado.distancia = 105; camara.estado.giro = gen.tipo === 'canon' ? Math.atan2(-Math.cos(gen.eje), -Math.sin(gen.eje)) : 0.6; camara.ir(l.x, l.z);
    console.info('ciudad', l.nombre, l.emplazamiento, 'piezas', l.muralla.length, 'edificios', l.edificios.length);
  }
  if (nombre === 'tropas') {
    // De cerca, el ejército inicial del jugador.
    const h = [...mundo.tropas.values()].find((t) => t.bando === jugador && t.tipo === 'heroe')!;
    camara.estado.distancia = 30; camara.ir(h.x, h.z + 4);
    await new Promise((r) => setTimeout(r, 1500));
    console.info('soldados', JSON.stringify(p.soldados.cuenta), 'tropas', mundo.tropas.size);
  }
  if (nombre === 'asedio') {
    // Asalto a la puerta de una ciudad enemiga: ariete, arqueros abajo y centinelas en el adarve.
    const l = mundo.lugares.find((c) => c.tipo === 'ciudad' && c.bando !== jugador && c.muralla.length)!, puerta = l.muralla.find((q) => q.clase === 'puerta')!;
    const mx = (puerta.ax + puerta.bx) / 2, mz = (puerta.az + puerta.bz) / 2, r = Math.hypot(mx - l.x, mz - l.z), ux = (mx - l.x) / r, uz = (mz - l.z) / r;
    for (const q of l.muralla.filter((q) => q.clase === 'tramo').sort((a, b) => Math.hypot(a.ax - mx, a.az - mz) - Math.hypot(b.ax - mx, b.az - mz)).slice(0, 2))
      for (let k = 0; k < 3; k++) { const t = nuevaTropa(mundo, 'arquero', l.bando, q.ax + (q.bx - q.ax) * (k + 0.5) / 3, q.az + (q.bz - q.az) * (k + 0.5) / 3); t.capa = 1; t.postura = 'guarnicion'; }
    const nuevo = (tipo: 'arquero' | 'infanteria' | 'ariete', n: number, d: number): number[] => Array.from({ length: n }, (_, k) => nuevaTropa(mundo, tipo, jugador, mx + ux * d - uz * ((k % 6) - 2.5) * 1.8, mz + uz * d + ux * ((k % 6) - 2.5) * 1.8 + Math.floor(k / 6) * ux * 1.8).id);
    const ariete = nuevo('ariete', 1, 14), arqueros = nuevo('arquero', 12, 24), infantes = nuevo('infanteria', 12, 30);
    const v = mundo.vision[jugador]!; v.fill(2); niebla.actualizar(v); p.ciudades.actualizar(v);
    aplicar(mundo, { bando: jugador, orden: { tipo: 'atacar', tropas: ariete, objetivo: puerta.id } });
    aplicar(mundo, { bando: jugador, orden: { tipo: 'avanzar', tropas: arqueros, x: mx + ux * 18, z: mz + uz * 18 } });
    const tramo = l.muralla.filter((q) => q.clase === 'tramo').sort((a, b) => Math.hypot(a.ax - mx, a.az - mz) - Math.hypot(b.ax - mx, b.az - mz)).slice(1, 6).sort((a, b) => Math.hypot(b.bx - b.ax, b.bz - b.az) - Math.hypot(a.bx - a.ax, a.bz - a.az))[0]!;
    aplicar(mundo, { bando: jugador, orden: { tipo: 'escalar', tropas: infantes.slice(0, 6), pieza: tramo.id } });
    aplicar(mundo, { bando: jugador, orden: { tipo: 'aguantar', tropas: infantes.slice(6) } });
    let fl = 0;
    for (let i = 0; i < 20 * 19; i++) fl += darPaso(mundo, [], aplicar).filter((e) => e.tipo === 'flecha').length;
    camara.estado.distancia = 32; camara.estado.giro = Math.atan2(ux, uz); const e = l.escalas[0]; camara.ir(((e?.x ?? mx) * 2 + mx) / 3 + ux * 6, ((e?.z ?? mz) * 2 + mz) / 3 + uz * 6);
    await new Promise((res) => setTimeout(res, 1200));
    console.info('asedio', l.nombre, 'puertaXZ', mx.toFixed(0), mz.toFixed(0), 'escalaXZ', e?.x.toFixed(0), e?.z.toFixed(0), 'mios', [...mundo.tropas.values()].filter((t) => t.capa === 1 && t.bando === jugador).map((t) => t.x.toFixed(0) + ',' + t.z.toFixed(0)).join(' '), 'flechas', fl, 'centinelas', [...mundo.tropas.values()].filter((t) => t.capa === 1).map((t) => Math.round(t.vida)).join(','), 'en vuelo', p.flechas.enVuelo, 'escalas', JSON.stringify(l.escalas.map((e) => e.falta)), 'arriba', [...mundo.tropas.values()].filter((t) => t.capa === 1 && t.bando === jugador).length, 'puerta', Math.round(puerta.vida), '/', puerta.vidaMax, JSON.stringify(p.soldados.cuenta));
  }
  if (nombre === 'fuego') {
    // Ciudad propia con casas ardiendo, casas heridas y un tramo de muralla roto.
    const l = mundo.lugares.find((c) => c.bando === jugador && c.tipo === 'ciudad')!;
    l.edificios.forEach((b, i) => { if (i % 3 === 0) b.vida = 0; else if (i % 3 === 1) b.vida = b.vidaMax * 0.3; });
    const q = l.muralla.find((q) => q.clase === 'tramo');
    if (q) q.vida = 0;
    p.ciudades.actualizar(mundo.vision[jugador]!);
    camara.estado.distancia = 80; camara.ir(l.x, l.z);
    await new Promise((res) => setTimeout(res, 2500));
  }
  if (nombre === 'interfaz') {
    // Ejército del héroe elegido y el panel del cuartel abierto: para ver que todo cabe.
    const h = [...mundo.tropas.values()].find((t) => t.bando === jugador && t.tipo === 'heroe')!, l = mundo.lugares.find((c) => c.bando === jugador && c.tipo === 'ciudad')!;
    p.control.ctx.elegir([h.id, ...[...mundo.tropas.values()].filter((t) => t.heroe === h.id).map((t) => t.id)]);
    p.control.interfaz.abrirEdificio(l.id, l.edificios.find((e) => e.tipo === 'cuartel')!.id);
    p.control.ctx.mandar({ tipo: 'reclutar', lugar: l.id, que: 'arquero' });
    camara.estado.distancia = 60; camara.ir(h.x, h.z);
    p.control.interfaz.actualizar();
  }
  if (nombre === 'todo') { p.reloj.pausa = true; mundo.vision[jugador]!.fill(2); niebla.actualizar(mundo.vision[jugador]!); p.ciudades.actualizar(mundo.vision[jugador]!); camara.estado.distancia = 300; camara.ir(256, 290); }
}
