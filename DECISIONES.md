# Decisiones

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-20 | Se juega en horizontal | Lo pide Iker |
| 2026-12-20 | Three.js en el navegador | Se juega en el móvil con un enlace, sin instalar nada |
| 2026-12-20 | Roma y galos jugables; germanos neutrales | Así es el original, y reduce trabajo en la primera versión |
| 2026-12-20 | Soldados hechos con cuerpo CC0 y captura de movimiento | Iker no eligió; puede sustituirlos con sus modelos de Blender |
| 2026-12-20 | Texturas horneadas con Blender | Los bancos de texturas no son accesibles desde la nube |
| 2026-12-20 | TypeScript para el juego y Python solo para fabricar modelos. Sin C++ | Medido: 250 tropas gastan 0,14 ms de 50 disponibles. Ver `docs/INVESTIGACION.md` |
| 2026-12-20 | WebGL 2, no WebGPU | Mejor resultado medido en Three.js |
| 2026-12-20 | Rutas propias de dos capas, sin librería de navegación | Murallas pisables, puertas y brechas que cambian |
| 2026-12-20 | Archivos de 300 líneas como máximo, vigilado por `npm run revisar` | Lo pide Iker y facilita el trabajo del agente |
| 2026-12-20 | GitHub Pages no está activado: la acción falla en `configure-pages` | El token de la acción no puede activarlo. Iker debe ir a Settings → Pages → Source: GitHub Actions |
| 2026-12-20 | El tipo `Terreno` vive en `src/sim/nav/rejilla.ts` y `Mundo.terreno` lo guarda sin serializar | `gen` solo puede importar `sim/nav`; el terreno sale otra vez de la semilla al cargar |
| 2026-12-20 | Malla del terreno a 2 m (257 × 257, 131.000 triángulos) aunque las alturas van a 1 m | Presupuesto de 400.000 triángulos |
| 2026-12-20 | El terreno sin explorar se aplana en el sombreador y los árboles sin explorar no se dibujan | R9: lo no explorado no deja ver siluetas |
| 2026-12-20 | Ríos trazados con camino de menor coste en rejilla de 4 m, superficie siempre bajando | Así nunca se quedan atascados en un hoyo |
