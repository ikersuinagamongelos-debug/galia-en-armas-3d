import { IA, type Dificultad } from '../src/data/ia';
import { generarMapa } from '../src/gen/mapa';
import { aplicar } from '../src/sim/aplicar';
import { crearMundo, tropasIniciales } from '../src/sim/crear';
import type { Evento } from '../src/sim/eventos';
import { pensarIA } from '../src/sim/ia/cerebro';
import { crearIA, ponerDificultad } from '../src/sim/ia/estado';
import type { Mundo } from '../src/sim/mundo';
import { darPaso, SISTEMAS } from '../src/sim/paso';
const MEDIDOS = SISTEMAS.map((s) => (m: Mundo, ev: Evento[]) => { const t = performance.now(); s(m, ev); TIEMPOS[s.name] = (TIEMPOS[s.name] ?? 0) + performance.now() - t; });

export interface ResultadoIA { semilla: number; ganador: Mundo['ganador']; minutos: number; arietes: number[]; mulas: number[]; guarnicion: number[]; capturas: number; ordenesMalas: number; ordenes: number; m: Mundo }

/** Una partida de IA contra IA sin pantalla, con la misma dificultad en los dos bandos. */
export const TIEMPOS: Record<string, number> = {};
export function partidaIA(semilla: number, dificultad: Dificultad, maxMinutos = 45, diario?: (m: Mundo, linea: string) => void): ResultadoIA {
  const mapa = generarMapa(semilla), m = crearMundo(mapa.semilla, mapa.terreno, mapa.ciudades);
  tropasIniciales(m);
  const ias = [crearIA(0, dificultad), crearIA(1, dificultad)];
  for (const ia of ias) ponerDificultad(m, ia);
  const r: ResultadoIA = { semilla, ganador: null, minutos: 0, arietes: [0, 0], mulas: [0, 0], guarnicion: [0, 0], capturas: 0, ordenesMalas: 0, ordenes: 0, m };
  const fases = ['', ''];
  for (let paso = 0; paso < maxMinutos * 60 * 20 && m.ganador === null; paso++) {
    for (const ia of ias) {
      if ((m.paso + ia.bando * (IA.cada / 2)) % IA.cada !== 0) continue;
      const t0 = performance.now(), dadas = pensarIA(m, ia);
      TIEMPOS.ia = (TIEMPOS.ia ?? 0) + performance.now() - t0;
      const t1 = performance.now();
      for (const o of dadas) {
        r.ordenes++;
        const motivo = aplicar(m, o);
        if (motivo) r.ordenesMalas++;
        if (!motivo && o.orden.tipo === 'reclutar' && o.orden.que === 'ariete') r.arietes[ia.bando]++;
        if (!motivo && (o.orden.tipo === 'ruta' || o.orden.tipo === 'mula')) r.mulas[ia.bando]++;
        if (!motivo && o.orden.tipo === 'mula' && diario) diario(m, `b${ia.bando} mula ${o.orden.cantidad} desde ${m.lugares.find((l) => l.id === (o.orden as { lugar: number }).lugar)?.nombre}`);
        if (!motivo && o.orden.tipo === 'guarnecer') r.guarnicion[ia.bando]++;
        if (motivo && diario && (o.orden.tipo !== 'reclutar' || o.orden.que === 'ariete')) diario(m, `b${ia.bando} ${o.orden.tipo} -> ${motivo}`);
      }
      TIEMPOS.aplicar = (TIEMPOS.aplicar ?? 0) + performance.now() - t1;
      if (diario && ia.fase + ia.objetivo !== fases[ia.bando]) { fases[ia.bando] = ia.fase + ia.objetivo; diario(m, `b${ia.bando} fase ${ia.fase} (${ia.motivo}) objetivo ${m.lugares.find((l) => l.id === ia.objetivo)?.nombre ?? '-'}`); }
    }
    if (diario && m.paso % 1200 === 0) for (const ia of ias) {
      const ts = [...m.tropas.values()].filter((t) => t.bando === ia.bando), h = ts.find((t) => t.tipo === 'heroe');
      const ex = m.tropas.get(ia.explorador);
      const mu = ts.filter((t) => t.tipo === 'mula'), mh = mu.filter((t) => h && t.heroe === h.id);
      diario(m, `b${ia.bando} ${ia.fase} mulas ${mu.length} con héroe ${mh.length} carga ${mh.reduce((s, t) => s + (t.carga?.cantidad ?? 0), 0)} dist ${mh.map((t) => Math.hypot(t.x - h!.x, t.z - h!.z).toFixed(0)).join('/')} conoce ${m.lugares.filter((l) => l.bando !== ia.bando && m.vision[ia.bando]![Math.floor(l.z / 2) * 256 + Math.floor(l.x / 2)]! > 0).map((l) => l.nombre).join(',')} héroe ${h ? `${h.x.toFixed(0)},${h.z.toFixed(0)} ${h.postura}` : 'muerto'} expl ${ex ? `${ex.x.toFixed(0)},${ex.z.toFixed(0)}` : 'no'} oro ${m.lugares.filter((l) => l.bando === ia.bando).map((l) => l.oro.toFixed(0))}`);
    }
    const ev: Evento[] = darPaso(m, [], aplicar, diario ? MEDIDOS : SISTEMAS);
    for (const e of ev) if (e.tipo === 'capturado') { r.capturas++; diario?.(m, `capturado ${JSON.stringify(e)}`); }
  }
  r.ganador = m.ganador; r.minutos = m.paso / 1200;
  return r;
}


/** Las n primeras semillas que dan mapas distintos (una semilla que no vale pasa a la siguiente y repetiría mapa). */
export function semillasDistintas(n: number): number[] {
  const vistas = new Set<number>(), r: number[] = [];
  for (let s = 1; r.length < n; s++) { const m = generarMapa(s).semilla; if (!vistas.has(m)) { vistas.add(m); r.push(s); } }
  return r;
}
