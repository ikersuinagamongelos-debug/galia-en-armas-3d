import type { Evento } from '../eventos';
import type { Mundo } from '../mundo';
import { pasable } from '../nav/cambios';
import { celdaDe } from '../nav/rejilla';
import { cerca } from '../vecinos';

const DIST = 0.85;

/** Sistema: las tropas pegadas se apartan un poco, sin meterse en muros ni agua. */
export function separacion(m: Mundo, _ev: Evento[]): void {
  for (const t of m.tropas.values()) {
    if (t.dentro || t.capa === 1) continue;
    let px = 0, pz = 0;
    cerca(m, t.x, t.z, DIST, (o, d) => {
      if (o === t || o.capa !== t.capa) return;
      // Quien está parado se aparta; quien marcha apenas se desvía, así nadie se queda atascado entre los suyos.
      const k = ((DIST - d) / DIST) * 0.12 * (t.ruta.length ? (o.ruta.length ? 0.6 : 0.15) : o.ruta.length ? 1.6 : 1);
      if (d < 0.01) { px += ((t.id % 7) - 3) * 0.01; pz += ((t.id % 5) - 2) * 0.01; } else { px += ((t.x - o.x) / d) * k; pz += ((t.z - o.z) / d) * k; }
    });
    if (!px && !pz) continue;
    if (pasable(m, t.bando, celdaDe(t.x + px, t.z + pz))) { t.x += px; t.z += pz; }
  }
}
