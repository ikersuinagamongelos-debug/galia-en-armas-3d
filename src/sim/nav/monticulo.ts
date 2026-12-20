/** Cola de prioridad mínima de enteros con coste. Sirve para rutas y para trazar ríos. */
export class Monticulo {
  private ids: number[] = [];
  private costes: number[] = [];
  get vacio(): boolean { return this.ids.length === 0; }
  meter(id: number, coste: number): void {
    const a = this.ids, c = this.costes;
    let i = a.length;
    a.push(id); c.push(coste);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (c[p]! <= coste) break;
      a[i] = a[p]!; c[i] = c[p]!; i = p;
    }
    a[i] = id; c[i] = coste;
  }
  sacar(): number {
    const a = this.ids, c = this.costes, cima = a[0]!;
    const id = a.pop()!, coste = c.pop()!, n = a.length;
    if (n === 0) return cima;
    let i = 0;
    for (;;) {
      let h = 2 * i + 1;
      if (h >= n) break;
      if (h + 1 < n && c[h + 1]! < c[h]!) h++;
      if (c[h]! >= coste) break;
      a[i] = a[h]!; c[i] = c[h]!; i = h;
    }
    a[i] = id; c[i] = coste;
    return cima;
  }
}
