// Prueba R1/R5/R6 solo con toques: recluta, manda una mula, sube arqueros a la muralla y mejora un tramo.
// Uso: npm run toques   (necesita `npm run build` antes). Las posiciones se leen del juego; las acciones son toques de verdad.
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
mkdirSync('capturas', { recursive: true });
const W = 844, H = 390;
const srv = await preview({ preview: { port: 4174, strictPort: false } });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
const cdp = await pg.context().newCDPSession(pg);
let fallos = 0;
pg.on('pageerror', (e) => { fallos++; console.error('ERROR', e.message); });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const comprobar = (bien, texto) => { console.log(bien ? 'bien ' : 'MAL  ', texto); if (!bien) fallos++; };
const toque = async (x, y) => { await pg.touchscreen.tap(x, y); await espera(450); };
const tocarBoton = async (nombre) => { await pg.locator(`[data-nombre="${nombre}"]`).first().tap(); await espera(450); };
const dedos = async (tipo, puntos) => cdp.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: puntos.map(([x, y], id) => ({ x, y, id })) });
async function arrastrar(x0, y0, x1, y1) {
  await dedos('touchStart', [[x0, y0]]);
  for (let k = 1; k <= 8; k++) { await dedos('touchMove', [[x0 + ((x1 - x0) * k) / 8, y0 + ((y1 - y0) * k) / 8]]); await espera(16); }
  await dedos('touchEnd', []); await espera(300);
}
async function pellizco(cx, cy, d0, d1) {
  await dedos('touchStart', [[cx - d0 / 2, cy], [cx + d0 / 2, cy]]);
  for (let k = 1; k <= 10; k++) { const d = d0 + ((d1 - d0) * k) / 10; await dedos('touchMove', [[cx - d / 2, cy], [cx + d / 2, cy]]); await espera(16); }
  await dedos('touchEnd', []); await espera(300);
}
/** Arrastra el mapa hasta que el punto que da 'donde' quede cerca del centro. */
async function traer(donde) {
  for (let k = 0; k < 5; k++) {
    const p = await pg.evaluate(donde);
    if (!p) return;
    if (Math.abs(p[0] - W / 2) < 120 && Math.abs(p[1] - H / 2) < 60) return;
    const x0 = Math.min(W - 150, Math.max(150, p[0])), y0 = Math.min(H - 80, Math.max(80, p[1]));
    await arrastrar(x0, y0, x0 + (W / 2 - x0) * 0.9, y0 + (H / 2 - y0) * 0.9);
  }
}
// Busca en pantalla un punto que el juego reconozca como 'quiere' (edificio o pieza) y que no tape ninguna tropa propia ni la interfaz.
const buscarPunto = (quiere) => pg.evaluate((q) => {
  const g = window.__galia, m = g.partida.mundo, mias = [...m.tropas.values()].filter((t) => t.bando === 0).map((t) => g.pantalla(t.x, t.z, t.capa)).filter(Boolean);
  let mejor = null, dm = 0;
  for (let y = 70; y < innerHeight - 20; y += 6) for (let x = 140; x < innerWidth - 20; x += 6) {
    const e = document.elementFromPoint(x, y);
    if (!e || e.id !== 'escena') continue;
    const t = g.tocar(x, y);
    if (!t || t.tipo !== q.tipo || (q.id && t.id !== q.id) || (q.lugar && t.lugar !== q.lugar)) continue;
    if (q.clase && m.nav.piezas.get(t.id)?.p.clase !== q.clase) continue;
    const d = Math.min(99, ...mias.map((p) => Math.hypot(p[0] - x, p[1] - y)));
    if (d > dm) { dm = d; mejor = [x, y, t.id]; }
  }
  return dm > 30 ? mejor : null;
}, quiere);

await pg.goto(srv.resolvedUrls.local[0] + '?semilla=3&e2e=1');
await pg.waitForSelector('html[data-listo="1"]', { state: 'attached', timeout: 90000 });
const capital = await pg.evaluate(() => { const l = window.__galia.partida.mundo.lugares.find((x) => x.bando === 0 && x.tipo === 'ciudad'); return { id: l.id, cuartel: l.edificios.find((e) => e.tipo === 'cuartel'), foro: l.edificios.find((e) => e.tipo === 'foro') }; });
await pellizco(W / 2, H / 2, 60, 200); // acercar con dos dedos
await pellizco(W / 2, H / 2, 80, 200);

// 1. Reclutar: tocar el cuartel y el botón de infantería.
await traer(`window.__galia.pantalla(${capital.cuartel.x}, ${capital.cuartel.z}, 0, 3)`);
let p = await buscarPunto({ tipo: 'edificio', id: capital.cuartel.id });
comprobar(!!p, 'el cuartel se puede tocar');
if (p) await toque(p[0], p[1]);
comprobar(await pg.locator('.lateral:not([hidden])').count() === 1, 'se abre el panel del cuartel');
await tocarBoton('reclutar-infanteria');
comprobar(await pg.evaluate((id) => window.__galia.partida.mundo.lugares.find((l) => l.id === id).cola.length > 0, capital.id), 'hay un legionario en la cola');
await tocarBoton('cerrar');

// 2. Mula: tocar el foro y mandar una mula al primer destino.
await traer(`window.__galia.pantalla(${capital.foro.x}, ${capital.foro.z}, 0, 3)`);
p = await buscarPunto({ tipo: 'edificio', id: capital.foro.id });
comprobar(!!p, 'el foro se puede tocar');
if (p) await toque(p[0], p[1]);
await pg.locator('[data-nombre^="mula-a-"], [data-nombre="mula-sacar"]').first().tap(); await espera(450);
comprobar(await pg.evaluate(() => [...window.__galia.partida.mundo.tropas.values()].some((t) => t.tipo === 'mula' && t.bando === 0 && t.carga)), 'sale una mula con carga');
await tocarBoton('cerrar');

// 3. Arqueros a la muralla: tocar un arquero y luego un tramo propio.
const arquero = await pg.evaluate(() => {
  const g = window.__galia, m = g.partida.mundo, ts = [...m.tropas.values()].filter((t) => t.bando === 0 && !t.dentro);
  let mejor = null, dm = 0;
  for (const a of ts.filter((t) => t.tipo === 'arquero')) {
    const pa = g.pantalla(a.x, a.z, a.capa);
    if (!pa || pa[0] < 150 || pa[0] > innerWidth - 30 || pa[1] < 70 || pa[1] > innerHeight - 30) continue;
    const d = Math.min(99, ...ts.filter((t) => t !== a).map((t) => { const q = g.pantalla(t.x, t.z, t.capa); return q ? Math.hypot(q[0] - pa[0], q[1] - pa[1]) : 99; }));
    if (d > dm) { dm = d; mejor = { id: a.id, x: pa[0], y: pa[1], d }; }
  }
  return mejor;
});
comprobar(!!arquero && arquero.d > 14, 'hay un arquero que se puede tocar solo');
if (arquero) await toque(arquero.x, arquero.y);
comprobar(await pg.evaluate((id) => window.__galia.partida.control.ctx.seleccion.includes(id), arquero?.id), 'el arquero queda elegido');
const lugarCapital = capital.id;
p = await buscarPunto({ tipo: 'pieza', lugar: lugarCapital, clase: 'tramo' });
if (!p) { await traer(`(() => { const l = window.__galia.partida.mundo.lugares.find((x) => x.id === ${lugarCapital}), t = l.muralla.find((q) => q.clase === 'tramo'); return window.__galia.pantalla(t.ax, t.az, 0, 2); })()`); p = await buscarPunto({ tipo: 'pieza', lugar: lugarCapital, clase: 'tramo' }); }
comprobar(!!p, 'un tramo propio se puede tocar');
if (p) await toque(p[0], p[1]);
comprobar(await pg.evaluate((id) => window.__galia.partida.mundo.tropas.get(id)?.postura === 'guarnicion', arquero?.id), 'el arquero sube al adarve');

// 4. Mejorar un tramo: soltar la elección, tocar el tramo y "Mejorar tramo".
await tocarBoton('soltar-seleccion');
if (p) await toque(p[0], p[1]);
const antes = await pg.evaluate((id) => window.__galia.partida.mundo.nav.piezas.get(id)?.p.nivel, p?.[2]);
await tocarBoton('mejorar-pieza');
const despues = await pg.evaluate((id) => window.__galia.partida.mundo.nav.piezas.get(id)?.p.nivel, p?.[2]);
comprobar(despues === antes + 1, `el tramo sube de nivel (${antes} → ${despues})`);
await espera(600);
await pg.screenshot({ path: 'capturas/toques.png' });
console.log(fallos ? `toques: ${fallos} fallos` : 'toques: todo bien');
await b.close(); await srv.close(); process.exit(fallos ? 1 : 0);
