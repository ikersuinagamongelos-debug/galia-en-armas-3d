# Investigación previa (20 de diciembre de 2026)

Qué se ha contrastado y qué se ha decidido. "Medido" es una prueba hecha en la nube para este proyecto. "Fuente" lleva enlace.

## 1. Motor gráfico

Condiciones de este proyecto: se juega en el móvil con un enlace, lo construye un agente sin pantalla en la nube, y hay unas 250 tropas.

| Opción | A favor | En contra aquí | Decisión |
|---|---|---|---|
| **Three.js** | Ligero, texto puro, MIT. El agente lo compila, lo prueba y saca capturas sin pantalla | No es un motor: falta navegación, interfaz y reglas. Hay que escribirlas | **Elegido** |
| Babylon.js | Más completo: física, interfaz, inspector. El mejor en multitudes horneadas | Más pesado de descargar. Sus extras no cubren lo que falta aquí | Segunda opción web |
| PlayCanvas | Buen rendimiento y editor | Su gran ventaja es el editor visual, que el agente no usa | No |
| Godot 4 | Motor completo y gratuito. Se descarga en la nube | En web solo tiene el modo Compatibility (WebGL 2). Su documentación dice que nativo rinde bastante mejor | Segunda opción si un día se quiere app nativa |
| Unity 6 | Muy potente, y da app nativa | Licencia con navegador y servidores de Unity bloqueados en la nube (medido). Necesita el ordenador de Iker | No para este flujo |
| Unreal | El más realista | Pesado para móvil y sin exportación web. No se ha investigado más | No |

**Contra honesto:** una app nativa con Unity o Godot movería más detalle que el navegador. Si el móvil de Iker no llega con esto, esa es la salida. Por eso las reglas van separadas del dibujo.

Fuentes: [comparativa de motores web con mediciones](https://github.com/endel/webgpu-webgl-benchmarks) (solo ordenador Apple M1 Pro, **no móviles**), [tamaños](https://www.utsubo.com/blog/threejs-vs-babylonjs-vs-playcanvas-comparison), [Godot en web](https://trinovantes.github.io/godot-docs/tutorials/export/exporting_for_web.html), [Unity sin pantalla](https://dev.to/nydjustin/running-unity-6000x-headless-builds-in-a-linux-container-a-field-report-including-licensing-519b).

**WebGL o WebGPU:** WebGL 2. En esas mediciones, el dibujo clásico de Three.js mueve 9.100 objetos sueltos y el de WebGPU, 2.500.

## 2. Lenguajes

| Lenguaje | Para qué | Por qué |
|---|---|---|
| **TypeScript** | Todo el juego | Es el idioma del navegador y los tipos evitan errores en un proyecto grande |
| **GLSL** | Sombreadores: tropas, terreno, agua y niebla | Es lo que entiende la tarjeta gráfica |
| **Python** | Fabricar modelos, animaciones y texturas con Blender | No se ejecuta en el juego, solo antes |
| HTML y CSS | Interfaz | Más rápido y nítido que dibujarla en 3D |
| C++ | **No** | Ver medición |

**Medido, ¿hace falta C++?** Un paso de simulación con vecinos, separación y búsqueda de enemigo:

| Tropas | JavaScript | C optimizado |
|---|---|---|
| 250 | 0,14 ms | 0,03 ms |
| 500 | 0,51 ms | 0,13 ms |
| 1.000 | 1,77 ms | 0,44 ms |

C es unas 4 veces más rápido, pero hay 50 ms por paso. Aunque un móvil fuera 10 veces más lento, 250 tropas gastarían 1,4 ms. Es una prueba simplificada, en un servidor. C++ complicaría todo a cambio de nada. Lo que limita es la tarjeta gráfica.

**Medido, rutas:** un campo de rutas de 256 × 256 con dos capas tarda 4,4 ms. En un móvil será más: se calcula en un Worker, se guardan los últimos y nunca más de uno por fotograma.

## 3. Librerías

**En el juego:**

| Librería | Licencia | Uso |
|---|---|---|
| `three` 0.187.0 | MIT | Dibujo |
| `simplex-noise` 4.0.3 | MIT | Ruido del terreno, con nuestra semilla |

Nada más de partida. Cada librería nueva se justifica en `DECISIONES.md`.

| Descartada | Motivo |
|---|---|
| `recast-navigation` | Buena y con obstáculos temporales, pero aquí hay muralla pisable, escaleras, puertas y brechas que cambian. Un campo de rutas propio de dos capas es más simple, y sirve igual para 1 que para 50 tropas |
| `bitecs`, `koota` | Ordenan miles de entidades. Con 250, un `Map` y funciones bastan |
| Motores de física | Las flechas son un arco calculado. No hay física real |
| React y similares | La interfaz es pequeña |
| `three-vat` | Guarda vértices. Guardar huesos ocupa mucho menos y varios modelos comparten animación. Es buena referencia |

**En Python, solo para fabricar recursos:**

| Librería | Uso |
|---|---|
| `bpy` 5.3.1 | Blender sin ventana: modelar, hornear y exportar. Necesita Python 3.13 |
| `numpy` | Mallas y texturas con operaciones en bloque |
| `pillow` | Unir atlas y láminas de revisión |

No hacen falta `scipy` ni `opencv`.

**Herramientas:** Vite, Vitest, Playwright, `@gltf-transform/cli` (comprimir modelos) y `tools/revisar.mjs` (vigila la arquitectura).

**Texturas:** en memoria, un PNG o WebP se descomprime entero. Un juego web para Android [bajó de rendimiento por eso](https://forum.godotengine.org/t/godot-4-web-export-stutters-on-mobile-its-probably-your-art-pipeline-not-your-code-31fps-to-60fps-benchmarks-inside/143268). Hay que intentar KTX2, que se queda comprimido: KTX-Software se puede descargar de GitHub en la nube (medido). Si falla, WebP a 1K y pocos atlas.

## 4. Tropas: la técnica, probada

Medido con los scripts de este repositorio: 250 soldados de 3.000 triángulos, con 5 animaciones de captura de movimiento, se dibujan en **una sola llamada**. Las animaciones ocupan una textura de 76 × 175. La técnica viene de [GPU Gems 3](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch02.html).

Lo que esa prueba **no** demuestra:
- Que vaya fluido en un móvil. Son 750.000 triángulos: por eso hacen falta los niveles de detalle.
- Que los soldados queden realistas. El cuerpo y el movimiento sí; falta toda la ropa, las armas y los materiales.
- Las tomas de espada y arco están mal recortadas: hay que elegir mejor el tramo.

## 5. Mecánicas del original

Fuentes, de más a menos fiable:

1. [Manual de Celtic Kings](https://archive.org/stream/Celtic_Kings/Celtic_Kings_djvu.txt), el mismo juego en inglés. Base de `docs/MECANICAS.md`.
2. [Wikipedia en español](https://es.wikipedia.org/wiki/Imperivm:_La_Guerra_de_las_Galias): mapas, edificios y unidades.
3. [Guía de Steam](https://steamcommunity.com/sharedfiles/filedetails/?id=2946906666) de la **tercera entrega**: números de formaciones y niveles. Sirve de orientación, no es el primer juego.
4. [Mod Amenaza Teutón](https://josueca.github.io/amenaza-teuton/): tablas de unidades del primer juego **modificadas**. No son las originales.

**Corregido al contrastar:** el manual del primer juego no habla de murallas ni centinelas. En la tercera entrega sí hay [centinelas en las murallas](https://es.scribd.com/document/522137853/ES-Manual-Imperivm-GBR) que hay que vencer antes de capturar el foro. Lo que pide Iker se parece a esa.

**No encontrado:** tiempos exactos de captura, vida de puertas y murallas, y costes de las unidades originales. Esos números son nuestros y se ajustan jugando.

## 6. Cómo trabaja mejor Claude Code

Según su [guía para proyectos grandes](https://code.claude.com/docs/en/large-codebases):

- Un `CLAUDE.md` corto en la raíz y otro por carpeta, que se carga solo al entrar en ella.
- Leer solo lo que pide la tarea. Cada archivo de más gasta memoria y empeora el resultado.
- Lo que se pueda comprobar con un programa no se deja a la memoria: aquí, `npm run revisar`.

Por eso el plan está troceado: `PLAN.md` es el índice y cada bloque dice qué leer.
