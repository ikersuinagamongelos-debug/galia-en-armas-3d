/** Lo que hacen los dedos, sin saber qué hay en pantalla. `juego` decide qué significa cada gesto. */
export interface Gestos {
  arrastrar(dx: number, dy: number): void;
  pellizcar(factor: number, giro: number): void;
  tocar(x: number, y: number, doble: boolean): void;
}

/** Un dedo arrastra, dos dedos acercan y giran, un toque corto toca. Con ratón: rueda acerca y botón derecho gira. */
export function escucharGestos(el: HTMLElement, g: Gestos): () => void {
  const dedos = new Map<number, { x: number; y: number }>();
  let inicio = { x: 0, y: 0, t: 0 }, movido = false, ultimoToque = 0, previo: { d: number; a: number } | null = null;
  const par = (): { d: number; a: number } => {
    const [a, b] = [...dedos.values()] as [{ x: number; y: number }, { x: number; y: number }];
    return { d: Math.hypot(b.x - a.x, b.y - a.y), a: Math.atan2(b.y - a.y, b.x - a.x) };
  };
  const abajo = (e: PointerEvent): void => {
    el.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 1) { inicio = { x: e.clientX, y: e.clientY, t: e.timeStamp }; movido = false; }
    if (dedos.size === 2) { previo = par(); movido = true; }
  };
  const mover = (e: PointerEvent): void => {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 8) movido = true;
    if (dedos.size === 1 && movido) {
      if (e.buttons === 2) g.pellizcar(1, dx * 0.008); else g.arrastrar(dx, dy);
    } else if (dedos.size === 2 && previo) {
      const p = par();
      g.pellizcar(p.d / Math.max(1, previo.d), p.a - previo.a);
      previo = p;
    }
  };
  const arriba = (e: PointerEvent): void => {
    if (!dedos.delete(e.pointerId)) return;
    if (dedos.size < 2) previo = null;
    if (dedos.size === 0 && !movido && e.timeStamp - inicio.t < 350) {
      const doble = e.timeStamp - ultimoToque < 320;
      ultimoToque = doble ? 0 : e.timeStamp;
      g.tocar(e.clientX, e.clientY, doble);
    }
  };
  const rueda = (e: WheelEvent): void => { e.preventDefault(); g.pellizcar(Math.exp(-e.deltaY * 0.0015), 0); };
  const menu = (e: Event): void => e.preventDefault();
  el.addEventListener('pointerdown', abajo);
  el.addEventListener('pointermove', mover);
  el.addEventListener('pointerup', arriba);
  el.addEventListener('pointercancel', arriba);
  el.addEventListener('wheel', rueda, { passive: false });
  el.addEventListener('contextmenu', menu);
  return () => {
    el.removeEventListener('pointerdown', abajo); el.removeEventListener('pointermove', mover);
    el.removeEventListener('pointerup', arriba); el.removeEventListener('pointercancel', arriba);
    el.removeEventListener('wheel', rueda); el.removeEventListener('contextmenu', menu);
  };
}
