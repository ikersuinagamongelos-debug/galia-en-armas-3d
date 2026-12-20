import * as THREE from 'three';
import type { Lugar, Mundo } from '../../sim/mundo';
import { celdaDe } from '../../sim/nav/rejilla';
import { conNiebla } from '../niebla/aplicar';
import { mallaEdificios } from './edificios';
import type { ModelosEdificios } from './modelosEdificios';
import { mallaMuralla } from './muralla';
import { mallaLugar } from './lugares';
import { firmaEscalas, mallaEscalas } from './escalas';

interface Dibujado { l: Lugar; romano: boolean; muro: THREE.Mesh | null; casas: THREE.Mesh; firmaCasas: string; firma: string; escalas: THREE.Mesh | null; firmaEscalas: string }

/** Murallas y edificios de todos los lugares. Un lugar sin explorar no se dibuja. Se rehace al cambiar una pieza. */
export class Ciudades {
  readonly grupo = new THREE.Group();
  private readonly lista: Dibujado[] = [];
  private readonly mat = conNiebla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }));
  constructor(private readonly m: Mundo, private readonly modelos?: ModelosEdificios) {
    for (const l of m.lugares) {
      const propia = mallaLugar(m.terreno, l), romano = l.bando === 0; // el estilo sale del dueño del principio
      const casas = new THREE.Mesh(propia ?? mallaEdificios(m.terreno, l.edificios, romano, modelos), this.mat);
      casas.castShadow = casas.receiveShadow = true;
      this.grupo.add(casas);
      const d: Dibujado = { l, romano, muro: null, casas, firmaCasas: this.firmaCasas(l), firma: '', escalas: null, firmaEscalas: '' };
      this.rehacerMuro(d);
      this.lista.push(d);
    }
  }
  private firma(l: Lugar): string { return l.muralla.map((p) => `${p.nivel}${p.vida > 0 ? 1 : 0}${p.abierta ? 1 : 0}`).join(''); }
  private firmaCasas(l: Lugar): string { return l.edificios.map((e) => (e.vida > 0 ? 1 : 0)).join(''); }
  private rehacerCasas(d: Dibujado): void {
    d.firmaCasas = this.firmaCasas(d.l);
    d.casas.geometry.dispose();
    d.casas.geometry = mallaEdificios(this.m.terreno, d.l.edificios, d.romano, this.modelos);
  }
  private rehacerMuro(d: Dibujado): void {
    d.firma = this.firma(d.l);
    if (d.muro) { this.grupo.remove(d.muro); d.muro.geometry.dispose(); d.muro = null; }
    if (!d.l.muralla.length) return;
    d.muro = new THREE.Mesh(mallaMuralla(this.m.terreno, d.l, d.l.escaleras), this.mat);
    d.muro.castShadow = d.muro.receiveShadow = true;
    this.grupo.add(d.muro);
  }
  private rehacerEscalas(d: Dibujado): void {
    d.firmaEscalas = firmaEscalas(d.l);
    if (d.escalas) { this.grupo.remove(d.escalas); d.escalas.geometry.dispose(); d.escalas = null; }
    const g = mallaEscalas(this.m, d.l);
    if (!g) return;
    d.escalas = new THREE.Mesh(g, this.mat);
    d.escalas.castShadow = true;
    this.grupo.add(d.escalas);
  }
  /** Cuatro veces por segundo basta: visibilidad según la niebla del jugador y cambios en la muralla. */
  actualizar(vision: Uint8Array): void {
    for (const d of this.lista) {
      const visto = vision[celdaDe(d.l.x, d.l.z)]! > 0;
      d.casas.visible = visto;
      if (d.muro) d.muro.visible = visto;
      if (this.firma(d.l) !== d.firma) this.rehacerMuro(d);
      if (d.l.edificios.length && this.firmaCasas(d.l) !== d.firmaCasas) this.rehacerCasas(d);
      if (firmaEscalas(d.l) !== d.firmaEscalas) this.rehacerEscalas(d);
      if (d.escalas) d.escalas.visible = visto;
    }
  }
}
