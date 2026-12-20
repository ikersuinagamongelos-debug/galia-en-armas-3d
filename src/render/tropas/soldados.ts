import * as THREE from 'three';
import type { Mundo, Tropa } from '../../sim/mundo';
import { celdaDe } from '../../sim/nav/rejilla';
import { alturaPie } from '../ciudad/adarve';
import { materialSoldado } from './material';
import type { Modelo, Modelos } from './modelos';
import { Multitud } from './multitud';
import { elegirPose, nivelDetalle } from './estado';
import { Monturas } from './monturas';

/** Color de la tela de cada bando: Roma, galos, neutrales (germanos, con el modelo galo). */
export const COLOR_BANDO = [new THREE.Color('#8f1d16'), new THREE.Color('#2a4f8f'), new THREE.Color('#5e5636')];
/** El jinete usa el modelo de élite encima de un caballo; el ariete no lleva soldado (ver monturas.ts). */
const MALLA: Partial<Record<Tropa['tipo'], string>> = { caballeria: 'elite' };
const SILLA = new THREE.Matrix4().makeTranslation(0, 0.62, 0);
const SEGUNDOS_CAIDO = 6, MAX = 220;
/** Los soldados se dibujan un 30 % más grandes que su tamaño real para que se lean desde la cámara de estrategia (DECISIONES.md). */
const ESCALA = new THREE.Vector3(1.3, 1.3, 1.3);

interface Visto { x: number; y: number; z: number; rumbo: number; tipo: Tropa['tipo']; bando: number; paso: number }
interface Caido extends Visto { t0: number }

/** Dibuja todas las tropas con sus modelos animados. Los enemigos solo se ven donde hay visión. Las que mueren caen y se quedan un rato. */
export class Soldados {
  readonly grupo = new THREE.Group();
  private readonly monturas = new Monturas();
  private readonly multitudes = new Map<string, Multitud>();
  private readonly vistos = new Map<number, Visto>();
  private caidos: Caido[] = [];
  private readonly M = new THREE.Matrix4();
  private readonly frustum = new THREE.Frustum();
  private readonly esfera = new THREE.Sphere(new THREE.Vector3(), 2.5);
  private ultimo = -1;
  /** Datos de la última llamada, para las pruebas de presupuesto. */
  readonly cuenta = { dibujadas: 0, triangulos: 0, dibujos: 0 };

  constructor(private readonly modelos: Modelos) { this.grupo.add(this.monturas.grupo); }

  private readonly duracion = (clip: string): number => { const c = this.modelos.roma.horneado.clips[clip]; return c ? c.n / c.fps : 1; };

  private multitud(modelo: 'roma' | 'galos', nombre: string): Multitud | null {
    const clave = modelo + ':' + nombre;
    let mt = this.multitudes.get(clave);
    if (!mt) {
      const md: Modelo = this.modelos[modelo], geo = md.mallas.get(nombre);
      if (!geo) return null;
      mt = new Multitud(geo, materialSoldado(), md.horneado, MAX, nombre.endsWith('_0')); // solo los cercanos dan sombra
      this.multitudes.set(clave, mt);
      this.grupo.add(mt.malla);
    }
    return mt;
  }

  private poner(v: Visto, clip: string, fase: number, velocidad: number, inicio: number, camara: THREE.Camera, t = 0): void {
    this.M.makeRotationY(v.rumbo).scale(ESCALA).setPosition(v.x, v.y, v.z);
    if (v.tipo === 'ariete') { if (clip !== 'caer') this.monturas.ariete(this.M, clip === 'quieto' || clip === 'andar' || clip === 'correr' ? 0 : t * velocidad * 0.7 + fase); return; }
    if (v.tipo === 'caballeria') {
      const trota = clip === 'andar' || clip === 'correr';
      if (clip !== 'caer') this.monturas.caballo(this.M, trota ? t * velocidad * (clip === 'correr' ? 2.2 : 1.4) + fase : 0);
      if (trota) clip = 'quieto';
      if (clip !== 'caer') this.M.multiply(SILLA);
    }
    const modelo = v.bando === 0 ? 'roma' : 'galos';
    const lod = nivelDetalle(camara.position.distanceTo(this.esfera.center.set(v.x, v.y + 1, v.z)));
    const mt = this.multitud(modelo, `${MALLA[v.tipo] ?? v.tipo}_${lod}`) ?? this.multitud(modelo, `infanteria_${lod}`);
    if (!mt) return;
    mt.anadir(this.M, clip, fase, COLOR_BANDO[v.bando] ?? COLOR_BANDO[2]!, velocidad, inicio);
  }

  actualizar(m: Mundo, jugador: number, camara: THREE.Camera, t: number): void {
    const dt = this.ultimo < 0 ? 0 : Math.min(0.25, t - this.ultimo);
    this.ultimo = t;
    camara.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
    for (const mt of this.multitudes.values()) mt.vaciar();
    this.monturas.vaciar();
    const vision = m.vision[jugador]!, ahora = new Set<number>(), suave = 1 - Math.exp(-dt * 14);
    for (const tr of m.tropas.values()) {
      if (tr.dentro || (tr.bando !== jugador && vision[celdaDe(tr.x, tr.z)] !== 2)) continue;
      ahora.add(tr.id);
      const y = alturaPie(m, tr.x, tr.z, tr.capa);
      let v = this.vistos.get(tr.id);
      if (!v || Math.hypot(v.x - tr.x, v.z - tr.z) > 12) v = { x: tr.x, y, z: tr.z, rumbo: tr.rumbo, tipo: tr.tipo, bando: tr.bando, paso: m.paso };
      const px = v.x, pz = v.z;
      v.x += (tr.x - v.x) * suave; v.z += (tr.z - v.z) * suave; v.y += (y - v.y) * suave;
      let dr = tr.rumbo - v.rumbo; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.rumbo += dr * suave;
      v.tipo = tr.tipo; v.paso = m.paso;
      this.vistos.set(tr.id, v);
      const vel = dt > 0 ? Math.hypot(v.x - px, v.z - pz) / dt : 0;
      if (!this.frustum.intersectsSphere(this.esfera.set(this.esfera.center.set(v.x, v.y + 1, v.z), 2.5))) continue;
      const pose = elegirPose(tr, vel, tr.bando !== 0, this.duracion);
      this.poner(v, pose.clip, pose.fase, pose.velocidad, -1, camara, t);
    }
    // Las que estaban a la vista y ya no existen han muerto: caen donde estaban.
    for (const [id, v] of this.vistos) {
      if (ahora.has(id)) continue;
      this.vistos.delete(id);
      if (!m.tropas.has(id) && m.paso - v.paso < 10) this.caidos.push({ ...v, t0: t });
    }
    this.caidos = this.caidos.filter((c) => t - c.t0 < SEGUNDOS_CAIDO);
    for (const c of this.caidos) this.poner(c, 'caer', 0, 1, c.t0, camara);
    this.monturas.cerrar();
    let dibujadas = 0, triangulos = this.monturas.triangulos, dibujos = this.monturas.dibujos;
    for (const mt of this.multitudes.values()) {
      mt.cerrar(t);
      if (!mt.malla.count) continue;
      dibujadas += mt.malla.count; dibujos++;
      triangulos += mt.malla.count * (mt.malla.geometry.index ? mt.malla.geometry.index.count / 3 : 0);
    }
    Object.assign(this.cuenta, { dibujadas, triangulos, dibujos });
  }

  liberar(): void { for (const mt of this.multitudes.values()) mt.liberar(); this.multitudes.clear(); this.monturas.liberar(); }
}
