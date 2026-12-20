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
| 2026-12-20 | Solo el ariete rompe de verdad la muralla; la infantería le hace entre un 6 y un 20 % de su daño (`data/asedio.ts`) y la dureza sube con el nivel | Si cualquiera la tira, la muralla no sirve; si nadie más la toca, un ejército sin ariete queda bloqueado del todo |
| 2026-12-20 | El ariete no busca tropas: solo va contra tramos, torres y puertas | Es una máquina de asedio; así no se mete solo en las peleas |
| 2026-12-20 | Las torres en pie disparan solas (28 m, cada 2,5 s) y los puestos, una flecha por cada tropa suya cerca, hasta 4 | `ciudad.md` y A11 |
| 2026-12-20 | Mejorar la muralla sube toda la ciudad un nivel a la vez y pide un taller; reparar lo deja todo como nuevo, brechas incluidas, a 0,4 de oro por punto de vida | Una sola orden clara por ciudad, sin elegir pieza a pieza en una pantalla de móvil |
| 2026-12-20 | Las flechas se dibujan un 50 % más largas y claras de lo real | A la distancia de juego una flecha real no se ve |
| 2026-12-20 | Escalas sí (no se recortan): la infantería las apoya en medio de un tramo en 8 s mientras alguien la sujete al pie; luego suben al adarve y luchan arriba. Se pierden si cae el tramo o se toma la ciudad. Los defensores no las tiran todavía | Había tiempo. En medio del tramo para que no queden dentro de las torres |
| 2026-12-20 | La infantería que ha subido al adarve persigue por el adarve a los enemigos de arriba; los arqueros de guarnición siguen sin moverse | Si no, quien escalaba se quedaba quieto junto a la escala |
| 2026-12-20 | Los 9 edificios comparten un solo panel (`paneles/edificio.ts`) que cambia según el tipo | Recorte permitido del bloque 6: el panel se comparte, el modelo no |
| 2026-12-20 | Las órdenes de la interfaz se aplican al momento con `aplicar`, no en la cola del siguiente paso | Así el panel enseña enseguida el motivo si no se puede. Todo corre en el mismo hilo, entre pasos |
| 2026-12-20 | Mejorar la muralla: por pieza (desde su panel, coste del nivel entre 8) o toda a la vez (desde el taller o el panel) | `bloque-6.md` pide mejorar un tramo con toques; la ciudad entera de golpe cuesta miles de oro |
| 2026-12-20 | Herrería: armas (+12 % de ataque por nivel) y armaduras (+1 por nivel), dos niveles, para todo el bando. Taberna: 60 de oro por 100 de comida. Reparar edificios: 0,25 de oro por punto de vida | Para que cada panel tenga algo que hacer (sin botones vacíos) |
| 2026-12-20 | Con `?semilla` o `?prueba` se entra directo en la partida; sin nada, sale el menú de inicio con semilla al azar | Las capturas y pruebas siguen igual; el jugador ve el menú |
| 2026-12-20 | `?e2e=1` deja en `window.__galia` dónde cae en pantalla un punto del mundo y qué hay bajo un punto | La prueba con toques necesita saber dónde tocar; las acciones siguen siendo toques reales |
| 2026-12-20 | Guardado automático cada 30 s de juego en `localStorage`, con versión; la niebla se guarda comprimida por tramos | Una partida guardada ocupa unos cientos de KB |
| 2026-12-20 | Las piezas de interfaz son clases pequeñas | Guardan sus elementos del DOM, como los recursos de la tarjeta gráfica en `render` |
| 2026-12-20 | Mula sin destino ("Sacar una mula aquí") además de mula a otro lugar y ruta fija | Al empezar no hay otro lugar propio adonde mandarla |
| 2026-12-20 | Edificios: un modelo por tipo y estilo (romano/galo) en `edificios.glb`, juntados en una malla por lugar; si el GLB no carga, cajas por código | Un dibujo por ciudad como antes; el juego no se rompe sin el archivo |
| 2026-12-20 | El estilo de los edificios sale del dueño del lugar al abrir la partida | Al cargar una partida guardada, una ciudad conquistada cambia de estilo; se acepta |
| 2026-12-20 | Edificio destruido: el mismo modelo bajo (30 %) y oscuro | Se ve de lejos sin otro modelo |
| 2026-12-20 | La visión desde cada punto se guarda (por terreno y casilla de 4 m) en una memoria fuera del mundo | El terreno no cambia; la simulación va 30 veces más rápida. Es memoria, no estado: la partida se repite igual |
| 2026-12-20 | Movimiento: recto si el camino está libre a menos de 24 m; de lejos, el campo de rutas va a un bloque de 8 m | Un ejército comparte un solo campo de rutas; antes cada soldado pedía el suyo y la simulación se ahogaba |
| 2026-12-20 | La IA conoce dónde están los lugares (el mapa), pero solo ve las tropas a su vista | Como el jugador con el mapa; sin eso no encontraba ciudades y no atacaba |
| 2026-12-20 | Un bando sin ciudades se ve entero (A15) | Las partidas acaban: un héroe solo no se esconde para siempre. Vale igual para el jugador |
| 2026-12-20 | La IA vive fuera del mundo (`EstadoIA`) y da órdenes como el jugador; la dificultad cambia los ingresos y se guarda en `mejoras[bando].ingresos` | Al cargar una partida, la dificultad sale de ahí y la IA vuelve a empezar desde 'reunir' |
| 2026-12-20 | `npm test` juega una sola partida IA contra IA; las 10 por dificultad van con `npm run ia` | Cada partida tarda 30-60 s: 30 partidas no caben en cada revisión |
| 2026-12-20 | Sin IA en las escenas `?prueba`, ni con `?ia=0` | Las escenas de prueba controlan las tropas a mano |
| 2026-12-20 | La mula da de comer a 24 m (antes 12) | Un ejército en línea ocupa unos 20 m: con 12 m la mitad pasaba hambre junto a su mula |
| 2026-12-20 | La IA compra comida con el oro que le sobra y lleva mulas grandes con el ejército | En los asedios largos el ejército moría de hambre |
| 2026-12-20 | La IA elige la puerta a la que se llega andando (campo de rutas) y descarta 5 min la ciudad sin puerta alcanzable | Antes se quedaba quieta ante ciudades a las que no había camino |
| 2026-12-20 | Torres más flojas: alcance 26, daño 4, recarga 3 s (antes 28, 7, 2,5) | Con las torres de antes casi ninguna capital caía y las partidas no acababan |
| 2026-12-20 | La IA ataca antes: primer ataque a los 6, 4 y 3 min según la dificultad | Las partidas llegaban a 45 min sin ganador |
| 2026-12-20 | Sonido sintetizado con Web Audio, sin archivos, y botón de silencio en la barra | Nada que licenciar y casi nada que descargar. El audio arranca tras el primer toque, como piden los navegadores |
| 2026-12-20 | Fuego, humo y polvo con motas instanciadas (dos dibujos en total), solo donde el jugador ve y cerca de la cámara | No revela nada de la niebla y cabe en el presupuesto |
| 2026-12-20 | Caballos y arietes hechos con piezas de Three.js en `monturas.ts`, no en Blender | Se mueven por piezas (patas, tronco) sin esqueleto, cuestan 4 dibujos en total y no hay que tocar el horneado de animaciones. El jinete es el modelo de élite quieto encima |
| 2026-12-20 | Portada: el mapa 3 con la ciudad romana detrás del menú, en un lienzo aparte que se borra al empezar | Enseña el juego desde el primer segundo sin mezclar su estado con el de la partida |
| 2026-12-20 | La IA solo cuenta una puerta si delante hay tierra a la que se llega; tras dos ataques fallidos a una ciudad la deja 10 min | Había puertas que daban al río: la IA las rompía y se quedaba esperando dentro de la muralla |
| 2026-12-20 | La IA no se retira si lo que tiene delante es aún más flojo | Se retiraba ganando y la ciudad se recuperaba |
| 2026-12-20 | Terreno y árboles en 4×4 trozos, sombra que sigue a la cámara y árboles simples sin sombra de lejos (más de 170 m) | Medido: de 660.000 a 345.000 triángulos con el mapa entero, 352.000 en la ciudad y 265.000 con el ejército de cerca; de 50 a 88 dibujos. Cabe en el presupuesto de 400.000 y 150 |
| 2026-12-20 | Edificios con un kit modular: cada pieza (tramo, torre, puerta…) es una sola malla; lo que se mueve (rastrillo, hojas) va aparte. Scripts `tools/blender/kit.py`, `murallas.py` y `kit_abrir.py` | Lo pide Iker. Las piezas se ven y se guardan en su Blender (`kit_abrir.py` se ejecuta allí); el `.blend` maestro va en su carpeta, no en el repositorio |
