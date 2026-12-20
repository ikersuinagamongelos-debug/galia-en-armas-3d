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
| 2026-12-20 | Murallas y edificios se modelan por código en Three.js (`render/ciudad/`), no en Blender | Se adaptan al relieve de cada semilla y se rehacen al mejorar o romperse. Un dibujo por lugar |
| 2026-12-20 | El adarve es una cadena de piezas; se anda en línea recta por él y se sube por escaleras fijas | Más simple que una rejilla de segunda capa y cumple R3 |
| 2026-12-20 | Donde el terreno cierra (río o roca), no se construye muro | Así el río del meandro y las paredes del cañón hacen de defensa (R7) |
| 2026-12-20 | Las puertas solo dejan pasar al dueño (si están abiertas). Las ciudades neutrales tienen muralla de nivel 1; las capitales, de nivel 2 | Lo pide `ciudad.md`: cerrada para el enemigo |
| 2026-12-20 | `Mundo.nav` guarda la rejilla de muros y los campos de rutas, sin serializar | Se calcula del resto del mundo |
| 2026-12-20 | Combate básico ya en el bloque 3 (objetivos, golpes, especialidades, muralla) | Lo necesitan A7, A9, A12 y A14 para poder probarse |
| 2026-12-20 | Las ciudades neutrales tienen 5 guardias y las puertas cerradas para todos | Hay que asediarlas; las aldeas y puestos se toman al llegar |
| 2026-12-20 | En la separación, quien está parado se aparta y quien marcha apenas se desvía | Si no, las mulas se atascaban entre las tropas que capturaban |
| 2026-12-20 | `Tropa.toma` guarda el lugar o edificio objetivo, separado de `objetivo` (tropa enemiga) | El combate borraba el destino de las mulas |
