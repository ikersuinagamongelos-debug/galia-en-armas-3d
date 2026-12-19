// Reglas de arquitectura. Falla si un archivo es demasiado largo o si una capa importa lo que no debe.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, dirname, normalize } from 'node:path';
const MAX = { '.ts': 300, '.css': 300, '.py': 350, '.mjs': 200 }, AVISO = 0.85;
const PUEDE = { // capa -> capas que puede importar
  data: [], sim: ['data'], gen: ['data', 'sim/azar', 'sim/nav'],
  render: ['data', 'sim', 'gen'], ui: ['data', 'sim'], juego: ['data', 'sim', 'gen', 'render', 'ui'], pruebas: ['data', 'sim', 'gen', 'render', 'ui', 'juego'],
};
const fallos = [], avisos = [];
const ver = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? ver(p) : [p]; });
for (const f of [...ver('src'), ...ver('tests'), ...ver('tools')]) {
  const ext = f.slice(f.lastIndexOf('.')), max = MAX[ext]; if (!max) continue;
  const t = readFileSync(f, 'utf8'), n = t.split('\n').length;
  if (n > max) fallos.push(`${f}: ${n} líneas, el máximo es ${max}. Divídelo por responsabilidad.`);
  else if (n > max * AVISO) avisos.push(`${f}: ${n} líneas, cerca del máximo (${max}).`);
  const capa = relative('src', f).split('/')[0];
  if (ext !== '.ts' || !(capa in PUEDE)) continue;
  if (['sim', 'gen', 'data'].includes(capa)) {
    if (/from ['"]three/.test(t)) fallos.push(`${f}: ${capa} no puede importar Three.js.`);
    if (/Math\.random|Date\.now|performance\.now|\bdocument\b|\bwindow\b/.test(t.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''))) fallos.push(`${f}: ${capa} no puede usar azar sin semilla, reloj ni navegador.`);
  }
  for (const m of t.matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g)) {
    const r = relative('src', normalize(join(dirname(f), m[1]))), c = r.split('/')[0];
    if (c !== capa && c in PUEDE && !PUEDE[capa].some((x) => r === x || r.startsWith(x + '/'))) fallos.push(`${f}: ${capa} no puede importar ${r}.`);
  }
}
avisos.forEach((a) => console.warn('aviso  ', a)); fallos.forEach((a) => console.error('FALLO  ', a));
console.log(fallos.length ? `${fallos.length} fallos` : 'Arquitectura correcta'); process.exit(fallos.length ? 1 : 0);
