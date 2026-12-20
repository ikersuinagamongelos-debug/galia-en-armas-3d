import { crearMundo } from '../sim/crear';
import type { Mundo, Tropa } from '../sim/mundo';
import { rehacerNav } from '../sim/nav/cambios';
import type { Terreno } from '../sim/nav/rejilla';

const CLAVE = 'galia-en-armas:partida', VERSION = 1;
export interface Guardada { version: number; jugador: 0 | 1; semilla: number; datos: string }

/** Niebla comprimida por tramos iguales: [valor, cuántos, valor, cuántos...]. */
function comprimir(v: Uint8Array): number[] {
  const r: number[] = [];
  for (let i = 0; i < v.length;) { let j = i; while (j < v.length && v[j] === v[i]) j++; r.push(v[i]!, j - i); i = j; }
  return r;
}
function descomprimir(r: number[], n: number): Uint8Array {
  const v = new Uint8Array(n);
  for (let k = 0, i = 0; k < r.length; k += 2) { v.fill(r[k]!, i, i + r[k + 1]!); i += r[k + 1]!; }
  return v;
}

/** Todo el estado de la partida en texto. El terreno no va: sale otra vez de la semilla. */
export function aTexto(m: Mundo): string {
  return JSON.stringify({
    paso: m.paso, siguienteId: m.siguienteId, azar: m.azar, ganador: m.ganador, efectos: m.efectos, mejoras: m.mejoras,
    tropas: [...m.tropas.values()], lugares: m.lugares, vision: m.vision.map(comprimir),
  });
}

/** Rehace el mundo guardado sobre el terreno de su semilla. */
export function deTexto(texto: string, semilla: number, terreno: Terreno): Mundo {
  const d = JSON.parse(texto) as { paso: number; siguienteId: number; azar: number; ganador: Mundo['ganador']; efectos: Mundo['efectos']; mejoras: Mundo['mejoras']; tropas: Tropa[]; lugares: Mundo['lugares']; vision: number[][] };
  const m = crearMundo(semilla, terreno);
  Object.assign(m, { paso: d.paso, siguienteId: d.siguienteId, azar: d.azar, ganador: d.ganador, efectos: d.efectos, mejoras: d.mejoras, lugares: d.lugares });
  m.tropas = new Map(d.tropas.map((t) => [t.id, t]));
  m.vision = d.vision.map((r, b) => descomprimir(r, m.vision[b]!.length));
  rehacerNav(m);
  return m;
}

/** Guardado automático en el navegador. Si no cabe o no se puede, se avisa con false y la partida sigue. */
export function guardarPartida(m: Mundo, jugador: 0 | 1): boolean {
  try { localStorage.setItem(CLAVE, JSON.stringify({ version: VERSION, jugador, semilla: m.semilla, datos: aTexto(m) } satisfies Guardada)); return true; } catch { return false; }
}
export function leerGuardada(): Guardada | null {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Guardada | null;
    return g && g.version === VERSION ? g : null;
  } catch { return null; }
}
export function borrarGuardada(): void { try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } }
