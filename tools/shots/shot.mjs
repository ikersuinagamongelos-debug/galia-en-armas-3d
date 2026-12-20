// Uso: npm run shot -- [nombre] [ancho] [alto] [consulta] [selector]   Ejemplo: npm run shot -- mapa 844 390 "?semilla=3"
// Con selector, espera a ese elemento (y 2 s más) en vez de a la partida lista: npm run shot -- portada 740 360 "" ".portada.visible"
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const [nombre = 'juego', ancho = '844', alto = '390', consulta = '', selector = ''] = process.argv.slice(2);
mkdirSync('capturas', { recursive: true });
const srv = await preview({ preview: { port: 4173, strictPort: false } });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await (await b.newContext({ viewport: { width: +ancho, height: +alto }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
let fallos = 0;
pg.on('pageerror', (e) => { fallos++; console.error('ERROR', e.message); });
pg.on('console', (m) => { if (m.type() === 'info') console.log(m.text()); if (m.type() === 'error') { fallos++; console.error('CONSOLA', m.text()); } });
await pg.goto(srv.resolvedUrls.local[0] + consulta);
if (selector) { await pg.waitForSelector(selector, { state: 'attached', timeout: 90000 }); await pg.waitForTimeout(2000); }
else await pg.waitForSelector('html[data-listo="1"]', { state: 'attached', timeout: 600000 });
await pg.screenshot({ path: `capturas/${nombre}.png` });
console.log(`capturas/${nombre}.png`, fallos ? `con ${fallos} errores` : 'sin errores');
await b.close(); await srv.close(); process.exit(fallos ? 1 : 0);
