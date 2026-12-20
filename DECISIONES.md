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
| 2026-12-20 | Tropas sin atlas de textura: color por vértice con oclusión horneada en Cycles, y la A del color dice el material (0 tela, 0,5 color del bando, 1 metal) | Sin UV que mantener, un solo material por malla y el color del bando sale de la instancia. A distancia de juego una textura no se nota |
| 2026-12-20 | Dos huesos sin piel, `arma.L` y `arma.R`: siguen a la mano pero giran con el pecho | La captura no tiene muñeca: una lanza, un arco o un escudo pegados a la mano daban vueltas con el antebrazo |
| 2026-12-20 | Tramos de CMU: quieto 79_86 (0-27, ida y vuelta), espada 02_05 (21-67), lanza 02_05 (237-283), hacha 02_07 (24-85), arco 79_86 (27-101 + 126-151) | Elegidos mirando la velocidad de las manos: cada tramo empieza y acaba en la misma pose. El cuello de CMU se corrige 22° hacia delante |
| 2026-12-20 | Un GLB por bando (`roma.glb`, `galos.glb`) con 8 tipos y 3 niveles (unos 3.300, 900 y 250 triángulos); los neutrales usan el galo con otro color | Recorte del bloque 4: cuerpo y esqueleto comunes, el equipo cambia por bando |
| 2026-12-20 | `npx @gltf-transform/cli@4 meshopt --quantization-volume scene` al exportar; Three lo lee con su MeshoptDecoder | No es dependencia del proyecto (se usa con npx, como pedía tools/blender). Con volumen de escena todas las mallas comparten la matriz de enlace y vale un solo horneado |
| 2026-12-20 | La caballería va a pie con el modelo de élite y el ariete con el de mula hasta tener sus modelos | La caballería puede esperar al bloque 8; el ariete es del bloque 5 |
| 2026-12-20 | Los soldados se dibujan un 30 % más grandes | A la distancia de la cámara de estrategia, a tamaño real no se leían junto a los edificios |
| 2026-12-20 | Niveles de detalle: menos de 28 m el 0, menos de 65 m el 1, más lejos el 2; solo el nivel 0 da sombra | 200 soldados: 48.000 triángulos y 17 dibujos con la cámara a 148 m, 156.000 y 25 a 55 m |
| 2026-12-20 | El ejército inicial aparece en espiral en sitios libres alrededor del centro de la capital | Antes salía dentro del foro y no se veía |
