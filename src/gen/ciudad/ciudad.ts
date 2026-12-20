import { ALDEAS, CAPITALES, CIUDADES } from '../../data/nombres';
import type { Sitio } from '../emplazamientos';
import { nivelar } from './nivelar';
import { parcelar, type EdificioGen } from './parcelas';
import { trazar, type Trazado } from './trazado';

export interface CiudadGen { sitio: Sitio; nombre: string; trazado: Trazado | null; edificios: EdificioGen[] }

/** Fase 6: para cada sitio, muralla (si es ciudad), parcelas y suelo allanado. Cambia `h`. */
export function hacerCiudades(d: { h: Float32Array; agua: Float32Array; paso: Uint8Array }, sitios: Sitio[], r: () => number): CiudadGen[] {
  let nc = Math.floor(r() * CIUDADES.length), na = Math.floor(r() * ALDEAS.length);
  return sitios.map((s) => {
    const vecinos = sitios.filter((o) => o !== s).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)).map((o) => [o.x, o.z] as [number, number]);
    const trazado = s.clase === 'ciudad' ? trazar(d, s, vecinos, r) : null;
    const edificios = s.clase !== 'ciudad' && s.clase !== 'aldea' ? [] : parcelar(s, trazado?.contorno ?? [], trazado?.puertas ?? [Math.atan2(vecinos[0]![1] - s.z, vecinos[0]![0] - s.x)], d.paso, r);
    nivelar(d.h, edificios);
    const nombre = s.capital ? CAPITALES[s.bando]! : s.clase === 'ciudad' ? CIUDADES[nc++ % CIUDADES.length]! : s.clase === 'aldea' ? ALDEAS[na++ % ALDEAS.length]!
      : s.clase === 'puesto' ? `Puesto de ${s.subtipo}` : s.clase === 'campamento' ? 'Campamento germano' : 'Ruinas antiguas';
    return { sitio: s, nombre, trazado, edificios };
  });
}
