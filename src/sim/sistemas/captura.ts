import { CAPTURA, NEUTRALES, PUESTOS } from '../../data/economia';
import type { Evento } from '../eventos';
import type { Bando, Lugar, Mundo } from '../mundo';
import { navCambio } from '../nav/cambios';
import { cerca } from '../vecinos';

/** Punto que hay que tomar: el foro en las ciudades, el centro en lo demás. */
export function puntoCaptura(l: Lugar): [number, number] {
  const f = l.edificios.find((e) => e.tipo === 'foro');
  return f && l.tipo === 'ciudad' ? [f.x + Math.sin(f.giro) * 9, f.z + Math.cos(f.giro) * 9] : [l.x, l.z];
}

/** Segundos que cuesta bajar la lealtad de 100 a 0 sin defensores. */
export function segundosCaptura(l: Lugar): number {
  if (l.tipo === 'ciudad') return CAPTURA.segundosForo;
  return l.bando === 2 ? CAPTURA.segundosNeutral : CAPTURA.segundosAldea;
}

/** A7: quien manda la orden de capturar baja la lealtad si no quedan defensores; a 0 el lugar cambia de dueño. Si nadie captura, la lealtad se recupera. */
export function captura(m: Mundo, ev: Evento[]): void {
  for (const l of m.lugares) {
    const [px, pz] = puntoCaptura(l), cuenta = [0, 0, 0];
    let defensores = 0;
    cerca(m, px, pz, Math.max(CAPTURA.radio, l.tipo === 'ciudad' ? 24 : l.radio), (t, d) => {
      if (t.tipo === 'mula' || t.capa === 1) return;
      if (t.bando === l.bando) defensores++;
      else if (t.postura === 'capturar' && t.toma === l.id && t.objetivo === 0 && d < CAPTURA.radio) cuenta[t.bando]++;
    });
    let quien = -1;
    for (let b = 0; b < 3; b++) if (cuenta[b]! > 0 && (quien < 0 || cuenta[b]! > cuenta[quien]!)) quien = b;
    if (quien < 0 || defensores > 0) {
      if (l.lealtad < 100) l.lealtad = Math.min(100, l.lealtad + CAPTURA.recupera * (defensores ? 3 : 1));
      continue;
    }
    l.lealtad -= 100 / (segundosCaptura(l) * 20) * Math.min(2, 0.8 + cuenta[quien]! * 0.1);
    if (l.lealtad > 0) continue;
    const antes = l.bando;
    l.bando = quien as Bando; l.lealtad = CAPTURA.trasCaptura; l.cola = []; l.ruta = null;
    if (!l.tomado) {
      l.tomado = true;
      if (l.tipo === 'puesto') l.oro += PUESTOS.premioPrimera;
      if (l.tipo === 'campamento') l.oro += NEUTRALES.premioCampamento;
    }
    for (const t of m.tropas.values()) if (t.postura === 'capturar' && t.toma === l.id) { t.postura = 'quieto'; t.toma = 0; }
    navCambio(m);
    ev.push({ tipo: 'capturado', lugar: l.id, por: quien });
    if (antes !== 2) ev.push({ tipo: 'atacado', lugar: l.id, por: quien });
  }
}
