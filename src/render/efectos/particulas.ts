import * as THREE from 'three';
import type { Evento } from '../../sim/eventos';
import type { Mundo } from '../../sim/mundo';
import { celdaDe } from '../../sim/nav/rejilla';
import { alturaPie } from '../ciudad/adarve';
import { conNiebla } from '../niebla/aplicar';

const MAX = 480, ALCANCE = 230;
const FUEGO = [new THREE.Color('#ffd27a'), new THREE.Color('#ff7a1a'), new THREE.Color('#b8300a')];
const HUMO = new THREE.Color('#4a4540'), POLVO = new THREE.Color('#b8a07a'), RAYO = new THREE.Color('#fff6c0');

/** Un grupo de motas que nacen, suben o caen y se apagan. Todo en arrays fijos: sin objetos por mota. */
class Nube {
  readonly malla: THREE.InstancedMesh;
  private n = 0;
  private dato = new Float32Array(MAX * 10); // x y z vx vy vz t0 dur s0 s1
  private col: THREE.Color[] = [];
  private m4 = new THREE.Matrix4();
  private c = new THREE.Color();

  constructor(material: THREE.Material, private apagar: boolean) {
    this.malla = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), material, MAX);
    this.malla.count = 0;
    this.malla.frustumCulled = false;
    for (let i = 0; i < MAX; i++) { this.col.push(new THREE.Color()); this.malla.setColorAt(i, this.c); }
  }

  /** Una mota nueva. Si no cabe, se pierde. */
  echar(x: number, y: number, z: number, v: [number, number, number], ahora: number, dur: number, s0: number, s1: number, color: THREE.Color): void {
    if (this.n >= MAX) return;
    const k = this.n * 10, d = this.dato;
    d[k] = x; d[k + 1] = y; d[k + 2] = z; d[k + 3] = v[0]; d[k + 4] = v[1]; d[k + 5] = v[2];
    d[k + 6] = ahora; d[k + 7] = dur; d[k + 8] = s0; d[k + 9] = s1;
    this.col[this.n]!.copy(color);
    this.n++;
  }

  actualizar(ahora: number): void {
    const d = this.dato;
    let j = 0;
    for (let i = 0; i < this.n; i++) {
      const k = i * 10, s = (ahora - d[k + 6]!) / d[k + 7]!;
      if (s >= 1) continue;
      if (j !== i) { d.copyWithin(j * 10, k, k + 10); this.col[j]!.copy(this.col[i]!); }
      const q = j * 10, t = ahora - d[q + 6]!, e = d[q + 8]! + (d[q + 9]! - d[q + 8]!) * s;
      this.m4.makeScale(e, e, e).setPosition(d[q]! + d[q + 3]! * t, d[q + 1]! + d[q + 4]! * t, d[q + 2]! + d[q + 5]! * t);
      this.malla.setMatrixAt(j, this.m4);
      // El fuego suma luz: se apaga yendo a negro. El humo y el polvo se apagan encogiendo.
      this.malla.setColorAt(j, this.apagar ? this.c.copy(this.col[j]!).multiplyScalar(1 - s) : this.col[j]!);
      j++;
    }
    this.n = j;
    this.malla.count = j;
    this.malla.instanceMatrix.needsUpdate = true;
    if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
  }

  liberar(): void { this.malla.geometry.dispose(); (this.malla.material as THREE.Material).dispose(); }
}

/**
 * Fuego y humo en edificios y murallas rotos, polvo en golpes, brechas y marchas, destello del rayo.
 * Solo se ve lo que el jugador ve ahora y cerca de la cámara. Solo dibuja: no toca la partida.
 */
export class Particulas {
  readonly grupo = new THREE.Group();
  private fuego = new Nube(conNiebla(new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), true);
  private humo = new Nube(conNiebla(new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.4, depthWrite: false })), false);
  private ultimoFuego = 0;

  constructor() { this.grupo.add(this.fuego.malla, this.humo.malla); }

  get motas(): number { return this.fuego.malla.count + this.humo.malla.count; }

  /** Recoge los eventos de un paso. */
  anadir(m: Mundo, ev: Evento[], jugador: 0 | 1, foco: { x: number; z: number }, ahora: number): void {
    const vis = m.vision[jugador]!;
    const ve = (x: number, z: number): boolean => vis[celdaDe(x, z)] === 2 && Math.hypot(x - foco.x, z - foco.z) < ALCANCE;
    for (const e of ev) {
      if (e.tipo === 'golpe' || e.tipo === 'muerte') {
        const t = m.tropas.get(e.tropa);
        if (!t || !ve(t.x, t.z) || (e.tipo === 'golpe' && Math.random() > 0.3)) continue;
        this.polvo(t.x, alturaPie(m, t.x, t.z, t.capa ? 1 : 0), t.z, e.tipo === 'muerte' ? 4 : 1, 0.6, ahora);
      } else if (e.tipo === 'brecha' || e.tipo === 'danada') {
        const p = pieza(m, e.pieza);
        if (!p) continue;
        const x = (p.ax + p.bx) / 2, z = (p.az + p.bz) / 2;
        if (ve(x, z)) this.polvo(x, alturaPie(m, x, z, 0) + 2, z, e.tipo === 'brecha' ? 18 : 5, e.tipo === 'brecha' ? 2.2 : 1.2, ahora);
      } else if (e.tipo === 'hechizo' && e.cual === 'rayo' && ve(e.x, e.z)) {
        const y = alturaPie(m, e.x, e.z, 0);
        for (let i = 0; i < 8; i++) this.fuego.echar(e.x, y + i * 3, e.z, [0, 0, 0], ahora, 0.35, 2.2, 0.4, RAYO);
        this.polvo(e.x, y, e.z, 6, 1.4, ahora);
      }
    }
    this.marchas(m, ve, ahora);
  }

  /** Cada poco, llamas y humo en lo que está roto. */
  private incendios(m: Mundo, jugador: 0 | 1, foco: { x: number; z: number }, ahora: number): void {
    const vis = m.vision[jugador]!;
    const ve = (x: number, z: number): boolean => vis[celdaDe(x, z)] === 2 && Math.hypot(x - foco.x, z - foco.z) < ALCANCE;
    for (const l of m.lugares) {
      if (Math.hypot(l.x - foco.x, l.z - foco.z) > ALCANCE + 80) continue;
      for (const b of l.edificios) {
        const roto = b.vida <= 0, herido = b.vida < b.vidaMax * 0.5;
        if (!herido || !ve(b.x, b.z)) continue;
        const y = alturaPie(m, b.x, b.z, 0);
        if (roto) { this.llama(b.x, y + 1, b.z, 2.5, ahora); this.llama(b.x, y + 1, b.z, 2.5, ahora); } else if (Math.random() < 0.3) this.llama(b.x, y + 4, b.z, 1.4, ahora);
        if (Math.random() < (roto ? 0.35 : 0.15)) this.columna(b.x, y + 4, b.z, ahora);
      }
      for (const p of l.muralla) {
        if (p.vida > 0 || Math.random() < 0.5) continue;
        const x = (p.ax + p.bx) / 2, z = (p.az + p.bz) / 2;
        if (ve(x, z)) this.columna(x, alturaPie(m, x, z, 0) + 1, z, ahora);
      }
    }
  }

  private llama(x: number, y: number, z: number, ancho: number, ahora: number): void {
    const c = FUEGO[Math.floor(Math.random() * FUEGO.length)]!;
    this.fuego.echar(x + (Math.random() - 0.5) * ancho * 2, y, z + (Math.random() - 0.5) * ancho * 2, [0, 3 + Math.random() * 2, 0], ahora, 0.7 + Math.random() * 0.4, 1.6, 0.2, c);
  }

  private columna(x: number, y: number, z: number, ahora: number): void {
    this.humo.echar(x + (Math.random() - 0.5) * 3, y, z + (Math.random() - 0.5) * 3, [0.8, 2.2, 0.4], ahora, 3.5, 1, 3.4, HUMO);
  }

  private polvo(x: number, y: number, z: number, cuantos: number, tam: number, ahora: number): void {
    for (let i = 0; i < cuantos; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.6 + Math.random() * 1.6;
      this.humo.echar(x, y + 0.3, z, [Math.cos(a) * r, 0.6 + Math.random(), Math.sin(a) * r], ahora, 0.9 + Math.random() * 0.6, tam * 0.5, tam * 1.6, POLVO);
    }
  }

  /** Polvo bajo algunas tropas que corren, sin recorrerlas todas cada vez. */
  private marchas(m: Mundo, ve: (x: number, z: number) => boolean, ahora: number): void {
    let n = 0;
    for (const t of m.tropas.values()) {
      if (n >= 3) break;
      if (!t.ruta.length || t.capa || t.dentro || Math.random() > 0.02 || !ve(t.x, t.z)) continue;
      this.humo.echar(t.x, alturaPie(m, t.x, t.z, 0) + 0.2, t.z, [0, 0.5, 0], ahora, 1.2, 0.4, 1.3, POLVO);
      n++;
    }
  }

  /** Cada fotograma. */
  actualizar(m: Mundo, jugador: 0 | 1, foco: { x: number; z: number }, ahora: number): void {
    if (ahora - this.ultimoFuego > 0.12) { this.ultimoFuego = ahora; this.incendios(m, jugador, foco, ahora); }
    this.fuego.actualizar(ahora);
    this.humo.actualizar(ahora);
  }

  liberar(): void { this.fuego.liberar(); this.humo.liberar(); }
}

function pieza(m: Mundo, id: number): { ax: number; az: number; bx: number; bz: number } | undefined {
  for (const l of m.lugares) for (const p of l.muralla) if (p.id === id) return p;
  return undefined;
}
