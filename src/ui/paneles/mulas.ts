import { MULAS } from '../../data/economia';
import { TEXTOS } from '../../data/textos';
import type { Lugar, Recurso } from '../../sim/mundo';
import type { Contexto } from '../contexto';
import { boton, el } from '../dom';
import { ICONOS } from '../iconos';
import { seccion } from './cuentas';

/** Lo que el jugador ha escogido para la próxima mula; se recuerda entre paneles. */
const eleccion: { recurso: Recurso; cantidad: number } = { recurso: 'oro', cantidad: MULAS.cargas[0]! };

/** Mulas (A3): recurso, carga y destino. Cada destino tiene "Mula" (una vez) y "Ruta" (fija, cada 30 s). */
export function seccionMulas(ctx: Contexto, l: Lugar): Node[] {
  const nodos: Node[] = [seccion(TEXTOS.mula)];
  const tipo = el('div', 'grupo');
  for (const r of ['oro', 'comida'] as const) {
    tipo.append(boton(TEXTOS[r], () => { eleccion.recurso = r; marcar(); }, { icono: ICONOS[r], clase: eleccion.recurso === r ? 'marcado' : '', nombre: `mula-${r}` }));
  }
  const carga = el('div', 'grupo');
  for (const c of MULAS.cargas) carga.append(boton(String(c), () => { eleccion.cantidad = c; marcar(); }, { clase: eleccion.cantidad === c ? 'marcado' : '', nombre: `carga-${c}` }));
  const marcar = (): void => {
    tipo.querySelectorAll('button').forEach((b, k) => b.classList.toggle('marcado', ['oro', 'comida'][k] === eleccion.recurso));
    carga.querySelectorAll('button').forEach((b, k) => b.classList.toggle('marcado', MULAS.cargas[k] === eleccion.cantidad));
  };
  nodos.push(tipo, carga);
  // Sin destino: la mula sale y espera junto al lugar; sirve para dar de comer a las tropas que pasan (A5).
  nodos.push(boton(TEXTOS.mulaSacar, () => { ctx.mandar({ tipo: 'mula', lugar: l.id, hasta: 0, recurso: eleccion.recurso, cantidad: eleccion.cantidad }); }, { icono: ICONOS.mula, nombre: 'mula-sacar' }));
  const destinos = ctx.mundo.lugares.filter((x) => x !== l && x.bando === l.bando && x.tipo !== 'ruina')
    .sort((a, b) => Math.hypot(a.x - l.x, a.z - l.z) - Math.hypot(b.x - l.x, b.z - l.z)).slice(0, 5);
  for (const d of destinos) {
    const f = el('div', 'destino');
    f.append(el('span', '', `${d.nombre} <small>${Math.round(Math.hypot(d.x - l.x, d.z - l.z))} m</small>`));
    f.append(boton(TEXTOS.mula, () => { ctx.mandar({ tipo: 'mula', lugar: l.id, hasta: d.id, recurso: eleccion.recurso, cantidad: eleccion.cantidad }); }, { icono: ICONOS.mula, clase: 'pequeno', nombre: `mula-a-${d.id}` }));
    const fija = l.ruta?.hasta === d.id;
    f.append(boton(fija ? TEXTOS.sinRuta : TEXTOS.ruta, () => { ctx.mandar({ tipo: 'ruta', lugar: l.id, hasta: fija ? null : d.id, recurso: eleccion.recurso }); }, { clase: `pequeno${fija ? ' marcado' : ''}`, nombre: `ruta-a-${d.id}` }));
    nodos.push(f);
  }
  return nodos;
}
