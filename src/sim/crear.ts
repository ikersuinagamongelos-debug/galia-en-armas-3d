import { EDIFICIOS, type TipoEdificio } from '../data/edificios';
import { NIVELES_MURALLA } from '../data/muralla';
import { TROPAS } from '../data/tropas';
import { ECONOMIA, NEUTRALES, PUESTOS } from '../data/economia';
import { poblacionMaxima } from './sistemas/poblacion';
import { navVacia, pasable, rehacerNav } from './nav/cambios';
import { NN, celdaDe, type Terreno } from './nav/rejilla';
import type { Bando, Lugar, Mundo, TipoLugar, Tropa, TipoTropa } from './mundo';

/** Lo que llega de `gen` para cada lugar (misma forma que `CiudadGen`, sin importar `gen`). */
export interface LugarInicial {
  sitio: { x: number; z: number; radio: number; bando: number; clase: TipoLugar; tipo: string; subtipo?: string; capital?: boolean };
  nombre: string;
  trazado: { piezas: { clase: 'tramo' | 'torre' | 'puerta'; ax: number; az: number; bx: number; bz: number }[]; escaleras: [number, number, number, number][] } | null;
  edificios: { tipo: TipoEdificio; x: number; z: number; giro: number }[];
}

export function nuevoLugar(m: Mundo, tipo: TipoLugar, nombre: string, bando: Bando, x: number, z: number, radio: number): Lugar {
  const l: Lugar = { id: m.siguienteId++, tipo, nombre, bando, x, z, radio, oro: 0, comida: 0, poblacion: 0, poblacionMax: 0, lealtad: 100, edificios: [], muralla: [], cola: [], ruta: null, tomado: false, emplazamiento: 'llano', escaleras: [], escalas: [] };
  m.lugares.push(l);
  return l;
}

export function nuevaTropa(m: Mundo, tipo: TipoTropa, bando: Bando, x: number, z: number): Tropa {
  const vida = TROPAS[tipo].vida;
  const t: Tropa = { id: m.siguienteId++, tipo, bando, x, z, capa: 0, rumbo: 0, vida, vidaMax: vida, nivel: 1, experiencia: 0, racion: TROPAS[tipo].comida, postura: 'quieto', destino: null, objetivo: 0, heroe: 0, recarga: 0, ruta: [], impulso: 0, invisible: 0, casa: 0, dentro: 0, toma: 0 };
  m.tropas.set(t.id, t);
  return t;
}

/** Mundo sobre un terreno ya generado, con sus ciudades, murallas y edificios. */
export function crearMundo(semilla: number, terreno: Terreno, lugares: LugarInicial[] = []): Mundo {
  const m: Mundo = {
    semilla, paso: 0, siguienteId: 1, azar: semilla, tropas: new Map(), lugares: [], mejoras: [{}, {}, {}],
    vision: [new Uint8Array(NN * NN), new Uint8Array(NN * NN), new Uint8Array(NN * NN)], ganador: null, efectos: [], terreno, nav: navVacia(),
  };
  for (const c of lugares) {
    const s = c.sitio, l = nuevoLugar(m, s.clase, c.nombre, s.bando as Bando, s.x, s.z, s.radio);
    l.emplazamiento = s.subtipo ?? s.tipo;
    const clave = s.capital ? 'capital' : s.clase === 'ciudad' ? 'ciudad' : s.clase === 'aldea' ? 'aldea' : 'puesto';
    l.oro = ECONOMIA.oroInicial[clave]; l.comida = ECONOMIA.comidaInicial[clave];
    if (s.clase === 'puesto' && s.subtipo === 'piedra') l.oro = PUESTOS.oroGuardadoPiedra;
    for (const e of c.edificios) {
      const vida = EDIFICIOS[e.tipo].vida;
      l.edificios.push({ id: m.siguienteId++, tipo: e.tipo, x: e.x, z: e.z, giro: e.giro, vida, vidaMax: vida, dentro: [] });
    }
    if (!c.trazado) continue;
    const nivel = s.bando === 2 ? 1 : 2, n = NIVELES_MURALLA[nivel];
    for (const p of c.trazado.piezas) {
      const vida = p.clase === 'torre' ? n.vidaTorre : p.clase === 'puerta' ? n.vidaPuerta : n.vidaTramo;
      l.muralla.push({ id: m.siguienteId++, ...p, nivel, vida, vidaMax: vida, abierta: true });
    }
    l.escaleras = c.trazado.escaleras;
  }
  for (const l of m.lugares) {
    l.poblacionMax = poblacionMaxima(l);
    l.poblacion = Math.min(l.poblacionMax, l.tipo === 'ciudad' ? ECONOMIA.poblacionInicialCiudad : ECONOMIA.poblacionInicialAldea);
    // Guardias neutrales: los campamentos germanos y las ciudades sin dueño se defienden (A14).
    const guardias = l.bando !== 2 ? 0 : l.tipo === 'campamento' ? NEUTRALES.guardias : l.tipo === 'ciudad' ? 5 : 0;
    for (let k = 0; k < guardias; k++) { const t = nuevaTropa(m, k % 3 === 2 ? 'arquero' : 'infanteria', 2, l.x + (k % 3) * 2 - 2, l.z + Math.floor(k / 3) * 2 + 3); t.casa = l.id; t.postura = 'aguantar'; }
  }
  rehacerNav(m);
  return m;
}

/** Ejército de partida en cada capital: un héroe, infantería, arqueros, un sanador y un jinete. */
export function tropasIniciales(m: Mundo): void {
  for (const l of m.lugares) {
    if (l.tipo !== 'ciudad' || l.bando === 2 || m.lugares.find((x) => x.tipo === 'ciudad' && x.bando === l.bando) !== l) continue;
    const lista: TipoTropa[] = ['heroe', 'infanteria', 'infanteria', 'infanteria', 'infanteria', 'infanteria', 'infanteria', 'arquero', 'arquero', 'arquero', 'arquero', 'sanador', 'caballeria'];
    let h = 0, n = 0;
    lista.forEach((tipo) => {
      // En espiral desde el centro, solo en sitios libres: el foro y las casas no se pisan.
      let x = l.x, z = l.z;
      for (; n < 4000; n++) {
        const a = n * 2.399963, r = 1.8 * Math.sqrt(n);
        x = l.x + Math.cos(a) * r; z = l.z + Math.sin(a) * r;
        if (pasable(m, l.bando, celdaDe(x, z))) { n++; break; }
      }
      const t = nuevaTropa(m, tipo, l.bando, x, z);
      if (tipo === 'heroe') { h = t.id; t.formacion = 'linea'; } else t.heroe = h;
    });
  }
}
