import * as THREE from 'three';

/** Junta cajas, prismas y tejados con color por vértice en una sola geometría: un dibujo por ciudad. */
export class Piezas {
  private pos: number[] = [];
  private col: number[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly c = new THREE.Color();
  private readonly v = new THREE.Vector3();

  /** Añade una geometría de Three ya hecha, girada en Y y movida, con un color. */
  meter(g: THREE.BufferGeometry, x: number, y: number, z: number, giro: number, color: string, tono = 1): void {
    const src = g.index ? g.toNonIndexed() : g, p = src.attributes.position as THREE.BufferAttribute;
    this.m.makeRotationY(-giro).setPosition(x, y, z);
    this.c.set(color).multiplyScalar(tono);
    for (let i = 0; i < p.count; i++) {
      this.v.fromBufferAttribute(p, i).applyMatrix4(this.m);
      this.pos.push(this.v.x, this.v.y, this.v.z);
      this.col.push(this.c.r, this.c.g, this.c.b);
    }
    if (src !== g) src.dispose();
    g.dispose();
  }
  /** Añade un modelo con sus colores de vértice (de tools/blender), girado, movido y aplastado en alto con 'alto'. No libera g: se reutiliza. */
  meterModelo(g: THREE.BufferGeometry, x: number, y: number, z: number, giro: number, tono = 1, alto = 1): void {
    const p = g.attributes.position as THREE.BufferAttribute, c = g.attributes.color as THREE.BufferAttribute, idx = g.index;
    this.m.makeRotationY(-giro).multiply(new THREE.Matrix4().makeScale(1, alto, 1)).setPosition(x, y, z);
    const n = idx ? idx.count : p.count;
    for (let k = 0; k < n; k++) {
      const i = idx ? idx.getX(k) : k;
      this.v.fromBufferAttribute(p, i).applyMatrix4(this.m);
      this.pos.push(this.v.x, this.v.y, this.v.z);
      this.col.push(c.getX(i) * tono, c.getY(i) * tono, c.getZ(i) * tono);
    }
  }
  /** Caja con su base en y. Largo en el eje del giro, ancho en el perpendicular. */
  caja(x: number, y: number, z: number, largo: number, alto: number, ancho: number, giro: number, color: string, tono = 1): void {
    if (alto <= 0.01) return;
    this.meter(new THREE.BoxGeometry(largo, alto, ancho).translate(0, alto / 2, 0), x, y, z, giro, color, tono);
  }
  cilindro(x: number, y: number, z: number, r: number, alto: number, lados: number, color: string, arriba = r): void {
    this.meter(new THREE.CylinderGeometry(arriba, r, alto, lados).translate(0, alto / 2, 0), x, y, z, 0, color);
  }
  /** Tejado a cuatro aguas (lados = 4) o cónico. */
  tejado(x: number, y: number, z: number, r: number, alto: number, lados: number, giro: number, color: string): void {
    this.meter(new THREE.ConeGeometry(r, alto, lados, 1).rotateY(Math.PI / lados).translate(0, alto / 2, 0), x, y, z, giro, color);
  }
  /** Tejado a dos aguas sobre una planta largo × ancho. */
  dosAguas(x: number, y: number, z: number, largo: number, ancho: number, alto: number, giro: number, color: string): void {
    const s = new THREE.Shape([new THREE.Vector2(-ancho / 2, 0), new THREE.Vector2(ancho / 2, 0), new THREE.Vector2(0, alto)]);
    this.meter(new THREE.ExtrudeGeometry(s, { depth: largo, bevelEnabled: false }).translate(0, 0, -largo / 2).rotateY(Math.PI / 2), x, y, z, giro, color);
  }
  geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}
