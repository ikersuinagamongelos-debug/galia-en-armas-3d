import type * as THREE from 'three';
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
  if (nombre === 'jinetes') {
    // Caballería al trote y un ariete, de cerca.
    const l = mundo.lugares.find((c) => c.bando === jugador && c.tipo === 'ciudad')!, r = Math.hypot(256 - l.x, 256 - l.z);
    // Un claro sin árboles ni agua cerca de la ciudad.
    const claro = (x: number, z: number): boolean => { for (let dz = -14; dz <= 14; dz += 2) for (let dx = -24; dx <= 24; dx += 2) { const c = Math.floor((z + dz) / 2) * 256 + Math.floor((x + dx) / 2); if (mundo.terreno.paso[c] !== 1 || mundo.terreno.bosque[c]! > 20) return false; } return true; };
    let h = { x: l.x + (256 - l.x) / r * (l.radio + 30), z: l.z + (256 - l.z) / r * (l.radio + 30) };
    busca: for (let d = l.radio + 20; d < 200; d += 6) for (let a = 0; a < 6.28; a += 0.3) { const x = l.x + Math.cos(a) * d, z = l.z + Math.sin(a) * d; if (x > 30 && z > 30 && x < 482 && z < 482 && claro(x, z)) { h = { x, z }; break busca; } }
    const jinetes = Array.from({ length: 5 }, (_, k) => nuevaTropa(mundo, 'caballeria', jugador, h.x - 6 + k * 3, h.z + 4).id);
    nuevaTropa(mundo, 'ariete', jugador, h.x + 6, h.z - 4);
    aplicar(mundo, { bando: jugador, orden: { tipo: 'mover', tropas: jinetes, x: h.x - 40, z: h.z + 4 } });
    const v = mundo.vision[jugador]!; v.fill(2); niebla.actualizar(v); p.ciudades.actualizar(v);
    camara.estado.distancia = 22; camara.ir(h.x, h.z);
    for (let i = 0; i < 10; i++) darPaso(mundo, [], aplicar);
    await new Promise((r) => setTimeout(r, 900));
    const j = jinetes.map((id) => mundo.tropas.get(id)!);
    console.info('jinetes', j.map((t) => `${t.x.toFixed(0)},${t.z.toFixed(0)} ${t.postura}`).join(' '), 'centro', h.x.toFixed(0), h.z.toFixed(0));
    camara.ir(j.reduce((s, t) => s + t.x, 0) / j.length + 4, j.reduce((s, t) => s + t.z, 0) / j.length - 2);
    await new Promise((r) => setTimeout(r, 300));
  }
  if (nombre === 'medir') {
    // Triángulos y dibujos en tres vistas: todo el mapa, la ciudad propia y el ejército de cerca.
    const v = mundo.vision[jugador]!; v.fill(2); niebla.actualizar(v); p.ciudades.actualizar(v);
    const h = [...mundo.tropas.values()].find((t) => t.bando === jugador && t.tipo === 'heroe')!, { render, escena } = p.dibujo;
    for (const [nom, d, cx, cz] of [['mapa', 300, 256, 290], ['ciudad', 110, x, z], ['ejercito', 30, h.x, h.z]] as const) {
      camara.estado.distancia = d; camara.ir(cx, cz);
      for (let k = 0; k < 4; k++) await new Promise((r) => requestAnimationFrame(r)); // lo dibuja el bucle del juego, con sombras y todo
      console.info('medida', nom, 'triangulos', render.info.render.triangles, 'dibujos', render.info.render.calls);
    }
    const partes: string[] = [];
    escena.traverse((o) => { const mm = o as THREE.InstancedMesh; if (!mm.isMesh || !mm.visible) return; const g = mm.geometry, t = (g.index ? g.index.count : g.getAttribute('position').count) / 3 * (mm.isInstancedMesh ? mm.count : 1); if (t > 5000) partes.push(`${mm.name || mm.type}:${Math.round(t / 1000)}k${mm.castShadow ? 's' : ''}`); });
    console.info('partes', partes.join(' '));
  }
  if (nombre === 'partida') await (await import('./partidaAuto')).partidaAuto(p);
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
