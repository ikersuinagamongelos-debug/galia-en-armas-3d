import type { Evento } from '../sim/eventos';
import type { Mundo } from '../sim/mundo';
import { celdaDe } from '../sim/nav/rejilla';

/**
 * Sonido sintetizado con Web Audio: sin archivos, nada que licenciar. Choques de espada, flechas, golpes de ariete,
 * cuerno al capturar y fanfarria al final. Solo suena lo que el jugador ve y está cerca de la cámara.
 */
const CLAVE = 'galia-en-armas:silencio';
const ALCANCE = 160; // metros desde el centro de la cámara a los que aún se oye algo
const MAX_POR_PASO = 3; // sonidos nuevos como mucho cada vez que se oye: una batalla no satura

class Sonido {
  activo = (() => { try { return localStorage.getItem(CLAVE) !== '1'; } catch { return true; } })();
  private ctx: AudioContext | null = null;
  private ruido: AudioBuffer | null = null;
  private salida: GainNode | null = null;

  /** El navegador solo deja empezar el audio tras un toque: se llama desde el primer toque. */
  despertar(): void {
    if (this.ctx || !this.activo) return;
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return;
    this.ctx = new C();
    this.salida = this.ctx.createGain();
    this.salida.gain.value = 0.5;
    this.salida.connect(this.ctx.destination);
    // Un segundo de ruido blanco con semilla fija, que se reutiliza para choques, flechas y golpes.
    this.ruido = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.ruido.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
  }

  alternar(): boolean {
    this.activo = !this.activo;
    try { localStorage.setItem(CLAVE, this.activo ? '0' : '1'); } catch { /* sin almacenamiento */ }
    if (this.activo) this.despertar(); else void this.ctx?.suspend();
    if (this.activo) void this.ctx?.resume();
    return this.activo;
  }

  /** Ruido filtrado con caída rápida: choque metálico (agudo), flecha (silbido) o golpe sordo (grave). */
  private golpe(frecuencia: number, q: number, dur: number, vol: number, barrido = 1): void {
    const c = this.ctx!, t = c.currentTime, f = c.createBiquadFilter(), g = c.createGain(), r = c.createBufferSource();
    r.buffer = this.ruido; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(frecuencia, t); f.frequency.exponentialRampToValueAtTime(frecuencia * barrido, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    r.connect(f).connect(g).connect(this.salida!);
    r.start(t, Math.random() * 0.5, dur);
  }

  /** Notas con onda de sierra suavizada: cuerno y fanfarria. */
  private notas(frecuencias: number[], dur: number, vol: number, separacion = 0): void {
    const c = this.ctx!, t0 = c.currentTime;
    frecuencias.forEach((fr, k) => {
      const t = t0 + k * separacion, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.value = fr; f.type = 'lowpass'; f.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f).connect(g).connect(this.salida!);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }

  /** Escucha los eventos de un paso. foco: punto que mira la cámara. */
  oir(m: Mundo, ev: Evento[], jugador: 0 | 1, foco: { x: number; z: number }): void {
    if (!this.activo || !this.ctx || this.ctx.state !== 'running' || !ev.length) return;
    let n = 0;
    const cerca = (x: number, z: number): number => {
      if (m.vision[jugador]![celdaDe(x, z)] !== 2) return 0;
      const d = Math.hypot(x - foco.x, z - foco.z);
      return d > ALCANCE ? 0 : 1 - d / ALCANCE;
    };
    for (const e of ev) {
      if (n >= MAX_POR_PASO) break;
      if (e.tipo === 'golpe' || e.tipo === 'muerte') {
        const t = m.tropas.get(e.tropa), v = t ? cerca(t.x, t.z) : 0;
        if (v <= 0 || Math.random() > (e.tipo === 'muerte' ? 0.8 : 0.35)) continue;
        if (e.tipo === 'golpe') this.golpe(2600 + Math.random() * 1400, 9, 0.12, 0.25 * v); else this.golpe(180, 1.2, 0.35, 0.4 * v);
        n++;
      } else if (e.tipo === 'flecha') {
        const v = cerca(e.hasta[0], e.hasta[2]);
        if (v <= 0 || Math.random() > 0.3) continue;
        this.golpe(3200, 3, 0.28, 0.12 * v, 0.4); n++;
      } else if (e.tipo === 'danada' || e.tipo === 'brecha') {
        this.golpe(e.tipo === 'brecha' ? 90 : 140, 0.8, e.tipo === 'brecha' ? 1.1 : 0.4, 0.5); n++;
      } else if (e.tipo === 'capturado') {
        this.notas([196, 294], 1.2, 0.18); n++;
      } else if (e.tipo === 'fin') {
        this.notas(e.ganador === jugador ? [262, 330, 392, 523] : [392, 330, 262, 196], 0.7, 0.18, 0.28); n++;
      }
    }
  }
}

/** Uno solo para toda la partida: el botón de silencio y el bucle usan el mismo. */
export const sonido = new Sonido();
