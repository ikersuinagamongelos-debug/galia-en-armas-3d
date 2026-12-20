import type { Mundo } from '../sim/mundo';
import { celdaDe, NA, NN } from '../sim/nav/rejilla';
import type { Contexto } from './contexto';
import { el } from './dom';

const LADO = 128, BANDO = ['#d8402f', '#4f7fd8', '#c8b88a'];

/** Minimapa abajo a la izquierda: terreno, las dos nieblas, lugares y tropas. Tocar lleva la cámara allí. */
export class Minimapa {
  readonly raiz = el('canvas', 'minimapa');
  private readonly base: ImageData;
  private readonly g: CanvasRenderingContext2D;
  private readonly niebla = new ImageData(LADO, LADO);
  private readonly capa = el('canvas');
  constructor(private readonly ctx: Contexto, private readonly vista: () => { x: number; z: number; giro: number }) {
    this.raiz.width = this.raiz.height = this.capa.width = this.capa.height = LADO;
    this.g = this.raiz.getContext('2d')!;
    this.base = pintarTerreno(ctx.mundo);
    this.raiz.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const r = this.raiz.getBoundingClientRect();
      ctx.centrar(((e.clientX - r.left) / r.width) * 512, ((e.clientY - r.top) / r.height) * 512);
    });
  }
  actualizar(): void {
    const { mundo, jugador } = this.ctx, v = mundo.vision[jugador]!, g = this.g, n = this.niebla.data;
    g.putImageData(this.base, 0, 0);
    for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
      const c = v[j * 2 * NN + i * 2]!, k = (j * LADO + i) * 4;
      n[k] = n[k + 1] = n[k + 2] = 0; n[k + 3] = c === 2 ? 0 : c === 1 ? 120 : 255;
    }
    this.capa.getContext('2d')!.putImageData(this.niebla, 0, 0);
    g.drawImage(this.capa, 0, 0); // la niebla se mezcla con transparencia
    const k = LADO / 512;
    for (const l of mundo.lugares) {
      if (!v[celdaDe(l.x, l.z)]) continue;
      const r = l.tipo === 'ciudad' ? 5 : 3;
      g.fillStyle = BANDO[l.bando]!; g.fillRect(l.x * k - r / 2, l.z * k - r / 2, r, r);
      g.strokeStyle = '#000'; g.lineWidth = 1; g.strokeRect(l.x * k - r / 2, l.z * k - r / 2, r, r);
    }
    for (const t of mundo.tropas.values()) {
      if (t.bando !== jugador && v[celdaDe(t.x, t.z)] !== 2) continue;
      g.fillStyle = BANDO[t.bando]!; g.fillRect(t.x * k - 1, t.z * k - 1, t.tipo === 'heroe' ? 3 : 2, t.tipo === 'heroe' ? 3 : 2);
    }
    const c = this.vista();
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath();
    g.arc(c.x * k, c.z * k, 8, 0, Math.PI * 2);
    g.moveTo(c.x * k, c.z * k); g.lineTo(c.x * k - Math.sin(c.giro) * 10, c.z * k - Math.cos(c.giro) * 10);
    g.stroke();
  }
}

/** Colores del terreno una sola vez: agua, bosque y altura. */
function pintarTerreno(m: Mundo): ImageData {
  const img = new ImageData(LADO, LADO), d = img.data, t = m.terreno;
  for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
    const a = j * 4 * NA + i * 4, h = t.alturas[a]!, agua = t.agua[a]! > h, b = t.bosque[j * 2 * NN + i * 2]!, k = (j * LADO + i) * 4;
    const luz = Math.min(1.25, 0.7 + h / 60);
    const [r, g, bl] = agua ? [52, 92, 120] : b > 120 ? [44, 70, 34] : [104, 122, 58];
    d[k] = r * (agua ? 1 : luz); d[k + 1] = g * (agua ? 1 : luz); d[k + 2] = bl * (agua ? 1 : luz); d[k + 3] = 255;
  }
  return img;
}
