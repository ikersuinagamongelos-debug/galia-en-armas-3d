/** Ayudas pequeñas para construir la interfaz con el DOM normal. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, clase = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (html) e.innerHTML = html;
  return e;
}

/** Botón táctil de 44 px o más. Si 'motivo' no está vacío sale apagado y al tocarlo explica por qué. */
export function boton(texto: string, accion: () => void, op: { icono?: string; detalle?: string; motivo?: string; clase?: string; nombre?: string } = {}): HTMLButtonElement {
  const b = el('button', `boton ${op.clase ?? ''}${op.motivo ? ' apagado' : ''}`);
  b.type = 'button';
  b.innerHTML = `${op.icono ?? ''}<span>${texto}</span>${op.detalle ? `<small>${op.detalle}</small>` : ''}`;
  if (op.nombre) b.dataset.nombre = op.nombre; // para las pruebas con toques
  b.addEventListener('click', (e) => { e.stopPropagation(); accion(); });
  return b;
}

/** Barra de vida o de progreso, de 0 a 1. */
export function barra(fraccion: number, clase = ''): HTMLElement {
  const b = el('div', `barrita ${clase}`), r = el('i');
  r.style.width = `${Math.round(Math.max(0, Math.min(1, fraccion)) * 100)}%`;
  b.append(r);
  return b;
}

/** Vuelve a dibujar un trozo de interfaz solo si su firma ha cambiado. */
export function siCambia(caja: HTMLElement, firma: string, dibujar: () => Node[]): void {
  if (caja.dataset.firma === firma) return;
  caja.dataset.firma = firma;
  caja.replaceChildren(...dibujar());
}
