import { MAPA } from '../data/mapa';
import { azar } from '../sim/azar';
import { calcularPaso, NA, NN, type Terreno } from '../sim/nav/rejilla';
import { hacerBosques } from './bosques';
import { hacerCanon, type Canon } from './canones';
import { erosionar } from './erosion';
import { relieve } from './relieve';
import { hacerRios, type Rio } from './rios';
import { hacerCiudades, type CiudadGen } from './ciudad/ciudad';
import { elegirSitios } from './emplazamientos';
import { acercarATierra, validar } from './validar';

export interface Mapa {
  semilla: number; // la que se ha usado de verdad (puede ser la siguiente si la pedida no valía)
  terreno: Terreno; rios: Rio[]; canon: Canon | null; arboles: Float32Array;
  inicios: [number, number][]; // una capital por bando jugable
  ciudades: CiudadGen[];
}

/** Genera un mapa candidato con todas las fases en orden. */
export function generarCandidato(semilla: number): { mapa: Mapa; fallo: string } {
  const r = azar(semilla * 7919 + 13);
  const alturas = relieve(semilla);
  erosionar(alturas, r);
  const agua = new Float32Array(NA * NA).fill(-1);
  const rios = hacerRios(alturas, agua, r);
  const canon = hacerCanon(alturas, r);
  const previo = calcularPaso(alturas, agua, new Uint8Array(NN * NN));
  const lado = r() < 0.5 ? 1 : -1, dz = (r() - 0.5) * 200;
  const sitios = elegirSitios({ h: alturas, paso: previo, rios, canon }, [acercarATierra(previo, 256 - 170 * lado, 256 + dz), acercarATierra(previo, 256 + 170 * lado, 256 - dz)], r);
  const ciudades = hacerCiudades({ h: alturas, agua, paso: previo }, sitios, r);
  const bosque = hacerBosques(alturas, agua, r, sitios.map((s) => [s.x, s.z, s.radio * 1.3 + 8]));
  const paso = calcularPaso(alturas, agua, bosque.densidad);
  const inicios = sitios.filter((s) => s.capital).map((s) => [s.x, s.z] as [number, number]);
  const mapa: Mapa = { semilla, terreno: { alturas, agua, bosque: bosque.densidad, paso }, rios, canon, arboles: bosque.arboles, inicios, ciudades };
  const lejos = Math.hypot(inicios[0]![0] - inicios[1]![0], inicios[0]![1] - inicios[1]![1]) > 220;
  return { mapa, fallo: lejos ? validar(paso, sitios.map((s) => [s.x, s.z])) : 'capitales demasiado cerca' };
}

/** Prueba la semilla pedida y, si el mapa no vale, las siguientes. */
export function generarMapa(semilla: number): Mapa {
  let ultimo: Mapa | null = null;
  for (let i = 0; i < MAPA.intentosSemilla; i++) {
    const { mapa, fallo } = generarCandidato(semilla + i);
    if (!fallo) return mapa;
    ultimo = mapa;
  }
  return ultimo!;
}
