# Galia en armas 3D: plan de trabajo de 6 horas para Claude Code

Este archivo es la orden de trabajo completa. Léelo entero, junto con `docs/MECANICAS.md`, antes de escribir código.

**Objetivo de estas 6 horas:** dejar puestas las **bases del juego**. Que funcione por dentro como el modo estrategia de Imperivm, con todas sus mecánicas básicas, y además con ciudades 3D que se fortifican. Es preferible una mecánica simple que funcione a una bonita a medias.

**Qué autoriza Iker en este repositorio:** hacer commit y push directamente a `main`, instalar paquetes de npm y pip, y publicar la web con GitHub Pages. Nada fuera de este repositorio.

## 1. Qué hay que construir

Un juego de estrategia en tiempo real, en 3D y para móvil **en horizontal**, ambientado en la guerra de las Galias. Se juega en el navegador con un enlace.

Inspirado en el modo estrategia de los clásicos del género. **Todo original**: no se usan nombres, gráficos, textos, sonidos ni mapas de Imperivm ni de ningún otro juego.

**La partida en una frase:** exploras un mapa negro, tomas aldeas, fortificas tu ciudad, pones arqueros en las murallas y asaltas las ciudades enemigas hasta conquistarlas todas.

### Lo que ha pedido Iker (no negociable)

| # | Requisito | Se da por cumplido cuando |
|---|---|---|
| R1 | Horizontal | En vertical sale un aviso de girar el móvil. En horizontal, todo cabe a 740×360 |
| R2 | Ciudades amuralladas en las que se entra | Las tropas cruzan la puerta andando y se mueven por las calles. La cámara puede acercarse dentro |
| R3 | Arqueros en las murallas | Se ordena subir, suben por una escalera, se reparten por el adarve y disparan con ventaja |
| R4 | Fortificar | Murallas, torres y puertas se mejoran y se reparan, y el cambio se ve en 3D |
| R5 | Un edificio para cada función | Cada edificio es un modelo distinto y se toca para usar sus acciones |
| R6 | Terreno procedural | Cada semilla da un mapa distinto con ríos, montañas, cañones y bosques |
| R7 | Ciudad adaptada al terreno | La muralla sigue el relieve. Hay al menos 3 tipos de emplazamiento reconocibles |
| R8 | Tropas realistas, no monigotes | Proporciones humanas reales, equipo histórico, materiales PBR y animación con captura de movimiento |
| R9 | Dos nieblas | Lo no explorado es **negro total**. Lo explorado que ya no se ve queda gris y sin enemigos |
| R10 | Funciona como Imperivm | Se cumplen todas las mecánicas de nivel A de `docs/MECANICAS.md`, cada una con su prueba |

### Límites reales

- "Hiperrealista" en un móvil significa **realista a distancia de juego**. No prometas más en los textos ni en el informe.
- No puedes medir los FPS de un móvil desde aquí. Mide triángulos y llamadas de dibujo, y di en el informe que falta la prueba en el móvil de Iker.

## 2. Cómo trabajar estas 6 horas

1. **Reloj.** Ejecuta `date` al empezar y apunta la hora en `ESTADO.md`. Vuelve a mirarla al empezar y acabar cada bloque.
2. **No preguntes.** Iker no estará delante y una sesión parada se pausa. Si hay una duda, elige lo más sencillo que cumpla el requisito y apúntalo en `DECISIONES.md`.
3. **Siempre jugable.** `main` debe poder abrirse y jugarse al final de cada bloque. Si se acaba el límite de uso a mitad, lo publicado tiene que funcionar.
4. **Guarda mucho.** Commit y push a `main` al menos cada 25 minutos. Iker autoriza a subir directamente a `main` en este repositorio.
5. **Si un bloque se pasa un 25 % de su tiempo,** aplica su recorte y sigue. No te quedes puliendo.
6. **`ESTADO.md` siempre al día:** hora, bloque, qué funciona, qué falta y el siguiente paso exacto. Quien retome la sesión debe poder seguir solo con ese archivo.
7. **Subagentes:** como mucho uno a la vez, y solo para trabajo independiente (por ejemplo, los modelos de tropas). Gastan el mismo límite de uso.
8. **Mira lo que haces.** Después de cada cambio visual, haz captura y ábrela. No des por bueno nada que no hayas visto.
9. **No falsees resultados.** Si algo no funciona, se dice en `ESTADO.md` y en el informe.

### Limitaciones del entorno

- Los comandos en primer plano tienen 2 minutos por defecto y 10 como máximo. Lo largo va en segundo plano.
- El proxy de GitHub no deja subir etiquetas ni borrar ramas, y `gh pr` y `gh issue` fallan. Trabaja con ramas normales.
- Hay unas 4 CPU y 16 GB de RAM, sin tarjeta gráfica. El WebGL de las capturas va por software y es lento: renderiza solo los fotogramas que vayas a mirar.
- La red está limitada a GitHub y a los gestores de paquetes. Poly Haven y ambientCG dan error 403: no insistas. Hornea las texturas con Blender.

## 3. Tecnología

| Pieza | Elección | Motivo |
|---|---|---|
| Lenguaje | TypeScript estricto | Menos errores en un proyecto grande |
| Empaquetado | Vite | Rápido y sencillo |
| 3D | Three.js con WebGL 2, versión fijada | Compatible con más móviles que WebGPU |
| Pruebas | Vitest, y Playwright con Chrome | Lógica sin 3D y capturas reales |
| Modelos | Blender por Python (`bpy`) | Genera los `.glb` con scripts repetibles |
| Publicación | GitHub Actions y GitHub Pages | Enlace que se actualiza con cada push a `main` |

### Lo que ya está hecho en este repositorio

La base está montada y probada. No la rehagas:

| Pieza | Uso |
|---|---|
| Vite, TypeScript, Three.js, Vitest | `npm ci`, `npm run dev`, `npm test`, `npm run build` |
| Capturas en horizontal con táctil | `npm run shot -- nombre 844 390 "?semilla=3"` guarda en `capturas/`. La página debe poner `data-listo="1"` en `<html>` |
| Publicación | `.github/workflows/publicar.yml`, en cada push a `main` |
| Aviso de girar el móvil y manifiesto | `index.html`, `public/manifest.webmanifest` |
| Blender por Python | `bash tools/blender/preparar.sh` deja `bpy` 5.3.1 en `.venv` |
| Cuerpo humano con esqueleto y pesos | `tools/blender/cuerpo.py`, función `crear_cuerpo()` |
| Fuentes libres | `fuentes/cuerpo` (CC0) y `fuentes/animacion` (captura de movimiento de CMU) |
| Juego 2D anterior | `prototipo-2d/index.html`: números de tropas, IA y reglas probadas |

Avisos: la compresión Draco y Meshopt de `bpy` no funciona, así que comprime con `@gltf-transform/cli`. La captura usa WebGL por software.

### Regla de arquitectura

La **simulación no importa Three.js**. Corre a 20 pasos fijos por segundo, con semilla, y se prueba en Node sin pantalla. El dibujo lee el estado e interpola.

```
src/
  sim/      mundo, órdenes, combate, economía, ia, navegación, visión
  gen/      terreno, ríos, emplazamientos, trazado de ciudad
  render/   escena, terreno, agua, vegetación, ciudad, tropas, niebla, efectos
  ui/       hud, paneles, entrada táctil, menús
  data/     unidades, edificios, facciones, dificultad (solo números y textos)
tools/
  blender/  scripts bpy que generan public/models
  shots/    capturas con Playwright
public/models  public/textures  public/models/override
```

### Presupuesto para móvil

| Medida | Máximo |
|---|---|
| Triángulos en pantalla | 400.000 |
| Llamadas de dibujo | 150 |
| Tropas en el mapa | 250 |
| Resolución | `devicePixelRatio` limitado a 1,5 |
| Sombras | Un mapa de 1024, o 2048 en calidad alta |
| Descarga inicial | 25 MB |

Tres calidades: baja, media y alta. Empieza en media y baja sola si la media de FPS cae de 25 durante 5 segundos.

## 4. Diseño del juego

### 4.1 Escala

- 1 unidad = 1 metro. Mapa de 512 × 512 m.
- Altura: rejilla de 513 × 513. Navegación: rejilla de 256 × 256 (2 m).
- Las tropas se dibujan a 1,35 de su tamaño real para que se lean bien.

### 4.2 Terreno procedural (R6)

1. Ruido fractal para colinas y ruido de crestas para montañas.
2. Erosión hidráulica ligera.
3. Ríos: nacen en lo alto, siguen la bajada y **excavan** su cauce. Entre 1 y 3 por mapa, con vados y puentes.
4. Cañones: corte profundo con paredes casi verticales y paso estrecho por el fondo.
5. Bosques según humedad, altura y pendiente. El bosque denso frena a la caballería y oculta a las tropas.
6. Pendiente de más de 38° y agua profunda: no se pasa.

**Validación de cada semilla:** hay camino entre todas las ciudades y aldeas; la ventaja de recursos entre bandos no pasa del 15 %; las capitales están a más de 220 m. Si falla, prueba la semilla siguiente, hasta 20 veces.

### 4.3 Ciudades que se adaptan al terreno (R7)

Puntúa emplazamientos por defensa natural, agua cercana, suelo llano para construir y control de caminos. Tipos:

| Tipo | Dónde | Cómo cambia la ciudad |
|---|---|---|
| Oppidum de colina | Cima con laderas | La muralla sigue la curva de nivel. Una o dos puertas |
| Meandro | Curva de río | El río cierra parte del perímetro y hace de foso |
| Puerta del cañón | Boca de un paso | Muralla corta y alta de pared a pared. Dos puertas |
| Llano | Cruce de caminos | Planta regular, foso excavado y más torres |

Trazado: polígono de muralla de 12 a 20 tramos, puertas mirando a los caminos, calle principal de la puerta a la plaza, parcelas para edificios a los lados. Nivela el suelo de calles y parcelas con suavidad. **Los cimientos nunca flotan ni se hunden:** la muralla baja en escalones con la pendiente.

### 4.4 Murallas y puertas (R2, R3, R4)

- La muralla es un grafo de **tramos, torres y puertas**. Cada pieza tiene vida, nivel y propietario.
- **Dos capas de navegación:** suelo y adarve. Se unen por escaleras interiores, y por escalas de asalto cuando el enemigo las coloca.
- La puerta se abre sola para los tuyos, se puede cerrar con un botón y está cerrada para el enemigo.
- **Guarnición:** con arqueros elegidos, tocar un tramo los manda al adarve y se reparten entre almenas. Caben 4 por tramo y 6 por torre.
- Arriba tienen +30 % de alcance, +20 % de daño y la mitad de daño recibido por flechas.
- Al destruir un tramo o una puerta aparece una brecha real por la que se puede pasar.

| Nivel | Muralla | Se ve |
|---|---|---|
| 1 | Empalizada | Troncos y terraplén |
| 2 | Muro galo | Piedra con entramado de vigas |
| 3 | Sillería | Piedra labrada, almenas y torres altas |

Otras mejoras: foso, puerta reforzada y torre adicional. La reparación la hacen los constructores de la ciudad y cuesta oro.

### 4.5 Edificios (R5)

Cada uno es un modelo 3D distinto, con sitio en la ciudad, y al tocarlo abre su panel. **No se construyen edificios nuevos:** se capturan, se dañan, se reparan y se mejoran, como en el original. Lo que sí se construye son las defensas.

| Edificio | Función |
|---|---|
| Foro o casa del caudillo | Guarda el oro y la comida de la ciudad. Crea mulas. Lealtad. **Quien tiene el foro tiene la ciudad** |
| Cuartel | Recluta la infantería, los arqueros y la élite. Entrena |
| Establo | Caballería |
| Herrería | Mejoras de armas y armaduras, que desbloquean niveles de tropa |
| Arena | Contrata héroes y entrena su nivel |
| Templo o casa de druidas | Sacerdotes o druidas y sus hechizos |
| Taberna | Llama a campesinos, compra comida con oro, mejoras de moral |
| Taller | Arietes, escalas y mejoras de muralla, torres y puertas |
| Casas | Cada una sube 10 el máximo de población |

Un edificio destruido no funciona hasta que se repara. El herido que entra en un edificio de los suyos se cura si hay comida.

### 4.6 Mecánicas de base

Están en **`docs/MECANICAS.md`**, con números y en dos niveles. **El nivel A es obligatorio.** El nivel B se hace solo si sobra tiempo. Resumen de lo que más cambia respecto al prototipo 2D:

- El oro y la comida se guardan **en cada lugar** y solo se gastan allí. Se mueven en mulas.
- Cada soldado lleva su comida encima. Al acabarse, pierde vida.
- Reclutar gasta un campesino, además de oro.
- La captura es una orden y va por lealtad.
- Los héroes mandan hasta 50 tropas, en formación, y comparten experiencia.

**Bandos:** Roma y galos, jugables y completos. Los germanos son neutrales y hostiles, en campamentos, como en el original. Hacerlos jugables es de nivel B.

### 4.7 Usa los números del prototipo

Vida, ataque, alcance, costes y lógica de la IA salen de `prototipo-2d/index.html`. Cambia lo que haga falta por las reglas de `docs/MECANICAS.md` y por la ventaja de la muralla.

### 4.8 Asedio

- **Ariete:** rompe puertas. Lento y vulnerable.
- **Escalas:** la infantería las apoya en un tramo y sube al adarve.
- **Torres y guarnición** disparan solas a lo que esté a tiro.
- **Catapulta:** solo si sobra tiempo.

### 4.9 Las dos nieblas (R9)

- Tres estados por celda: no explorado, explorado y visible.
- **No explorado: negro total, opaco.** No se ve nada, tampoco en el minimapa. No salen nombres, carteles, árboles ni siluetas.
- **Explorado:** terreno y edificios tal como se vieron la última vez, en gris y sin tropas enemigas.
- La altura da más visión y las montañas tapan. El bosque oculta tropas hasta que están cerca.
- Se guarda en una textura de 256 × 256 que leen todos los materiales, con borde suave. La niebla se aplica **dentro de los materiales**, no como un plano encima.
- La IA respeta la misma niebla. No hace trampas.

### 4.10 IA enemiga

- Explora, toma aldeas, recluta según lo que ve y defiende sus murallas con arqueros.
- Asedia con plan: ariete a la puerta, escalas a un tramo débil e infantería detrás.
- Se retira a curarse si va perdiendo.
- Abastece sus ciudades y ejércitos con mulas, y ataca las tuyas.
- Fácil, normal y difícil cambian ingresos, tiempo hasta el primer ataque y prudencia.

### 4.11 Controles e interfaz en horizontal (R1)

| Gesto | Acción |
|---|---|
| Un dedo, arrastrar | Mover el mapa |
| Dos dedos | Acercar y girar la cámara |
| Tocar tropa o héroe | Elegir. El héroe elige a todo su ejército |
| Mantener y arrastrar | Elegir varias tropas con un recuadro |
| Tocar suelo | Avanzar luchando |
| Doble toque en el suelo | Marchar sin pararse |
| Tocar un tramo de muralla propio | Subir los arqueros elegidos |
| Tocar un edificio | Abrir su panel |

- Arriba, una barra fina: oro, comida, población, velocidad y pausa.
- Abajo a la izquierda, el minimapa. A la izquierda, los retratos de los héroes.
- Abajo a la derecha, las órdenes, al alcance del pulgar.
- Los paneles de edificio salen por la derecha y ocupan como mucho el 42 % del ancho. El mapa se sigue viendo.
- Botones de 44 px o más, texto de 14 px o más y respeto a las zonas seguras del móvil.
- `manifest.webmanifest` con `orientation: landscape` y `display: fullscreen`. Bloquea la orientación con la API solo tras entrar en pantalla completa, y captura el error si el móvil no lo permite.
- Todo en español. Nada de emojis como iconos.

## 5. Arte

### 5.1 Tropas realistas (R8), el punto más difícil

**Fuentes, ya incluidas en `fuentes/`:**

- **Cuerpo:** malla, formas, esqueleto y pesos de MakeHuman. Licencia CC0. No copies código de MakeHuman, que es AGPL.
- **Animación:** captura de movimiento de CMU en BVH a 120 fotogramas por segundo. Uso libre, también comercial, con su línea de créditos.

| Archivo | Movimiento |
|---|---|
| `02_01` | Andar |
| `02_03` | Correr |
| `02_05` | Golpear |
| `02_07`, `02_08` | Espada |
| `13_33` | Subir por una escala |
| `79_86` | Tirar con arco |
| `90_16` | Caer, para la muerte |

Hay más en `https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/`.

**Proceso en `tools/blender/`:**

1. Parte de `crear_cuerpo()`. Los grupos `helper-tights` y `helper-skirt` de la malla sirven de base para calzas, cotas y túnicas ajustadas al cuerpo.
2. Reduce de 163 huesos a unos 22 y suma los pesos a su hueso padre.
3. Modela el equipo por script sobre el cuerpo: casco, cota de malla, túnica, escudo, armas, capa y sandalias.
4. Hornea normales, oclusión y color en un atlas de 1024 por tropa.
5. Pasa las animaciones al esqueleto: quieto, andar, correr, atacar, disparar, recibir golpe y morir. Recorta cada una a un ciclo corto y quita el desplazamiento.
6. Tres niveles de detalle: unos 3.000, 900 y 250 triángulos.
7. Exporta a GLB y comprime.

**Equipo histórico, hacia el 52 a. C.:**

- Roma: cota de malla, casco de bronce o hierro con penacho, escudo alargado curvo, *gladius* y *pilum*. **Nada de armadura de placas**, que es posterior.
- Galos: pantalón a cuadros, torques, casco con carrilleras, escudo largo plano, espada larga y lanza.
- Germanos: capa de piel, torso con túnica, escudo ligero, lanza y pelo recogido en un nudo.
- Nada de cascos con cuernos como norma general.

**Dibujo de muchas tropas:** mallas instanciadas con las matrices de los huesos guardadas en una textura. Cada soldado lleva su fotograma, su facción y una variación de tono. No uses un `SkinnedMesh` por soldado.

**Control de calidad obligatorio:** lámina de capturas con cada tropa de frente, de lado, atacando y a distancia de juego. Rechaza el resultado si hay cabeza grande, brazos rígidos, pies que patinan, piezas flotando o colores planos de juguete.

### 5.2 Modelos de Iker

Iker es experto en Blender y puede sustituir cualquier modelo. Si existe `public/models/override/<nombre>.glb`, se carga ese en lugar del generado. Documenta en `MODELOS.md` los nombres, la escala, los huesos, las animaciones, el límite de triángulos y cómo exportarlo.

### 5.3 Terreno, edificios y luz

- Texturas PBR de 1K que se repiten sin costura, horneadas con nodos de Blender: hierba, tierra, roca, grava, madera, piedra, paja y teja. Color, normal y rugosidad.
- Terreno con mezcla de 4 a 6 capas por altura, pendiente y humedad, y proyección triplanar en los riscos. Que no se note la repetición.
- Edificios generados con `bpy`: volumen real, vigas, tejas y piedras con relieve, y bordes gastados. Nada de cubos con textura.
- Agua con profundidad, orilla, espuma y corriente.
- Árboles con tarjetas de hojas y 2 niveles de detalle, instanciados.
- Luz de tarde cálida, cielo con color, sombras suaves, niebla atmosférica ligera y tono de cine.
- Efectos: polvo, flechas, humo, fuego, astillas y estandartes al viento.

### 5.4 Licencias

Todo recurso externo se apunta en `CREDITOS.md` con su enlace y su licencia comprobada. Solo se admite CC0 o uso libre comercial. Si la licencia no está clara, no se usa. La línea de créditos que pide CMU ya está puesta: no la quites, y enséñala en el menú.

## 6. Bloques de trabajo

| Bloque | Tiempo | Resultado |
|---|---|---|
| 0. Arranque | 0:00 a 0:10 | Base comprobada y Blender instalado |
| 1. Terreno, cámara y nieblas | 0:10 a 0:55 | Mapa 3D procedural que se explora |
| 2. Ciudades y murallas | 0:55 a 1:50 | Entrar por la puerta y subir a la muralla |
| 3. Mecánicas de base | 1:50 a 2:40 | Las reglas de Imperivm funcionando |
| 4. Tropas | 2:40 a 3:25 | Soldados realistas animados en el juego |
| 5. Combate y asedio | 3:25 a 4:10 | Se puede asaltar y conquistar una ciudad |
| 6. Paneles e interfaz | 4:10 a 4:50 | Todo se maneja con el dedo |
| 7. IA | 4:50 a 5:20 | Rival que explora, abastece, defiende y asedia |
| 8. Acabado | 5:20 a 5:45 | Luz, agua, efectos y sonido |
| 9. Pruebas e informe | 5:45 a 6:00 | Versión final y lista de lo que falta |

### Bloque 0. Arranque
- `npm ci && npm test && npm run build && npm run shot`. Lanza `tools/blender/preparar.sh` en segundo plano.
- Haz un push pequeño y comprueba la acción de publicar. Si falla porque Pages no está activado, apúntalo y sigue.

### Bloque 1. Terreno, cámara y nieblas
- Sección 4.2 completa, cámara táctil, agua básica y las dos nieblas en los materiales.
- Pruebas: 50 semillas validadas en Node y navegación correcta.
- **Pasa si:** las capturas de 4 semillas son claramente distintas y lo no explorado es negro puro (0, 0, 0).
- **Recorte:** erosión simple y un solo tipo de cañón.

### Bloque 2. Ciudades y murallas
- Emplazamientos, trazado, muralla sobre el relieve, puertas, escaleras y las dos capas de navegación. Muñecos provisionales.
- Pruebas: una tropa entra por la puerta, sube al adarve, recorre tres tramos y baja. Con la puerta cerrada, el enemigo no entra.
- **Pasa si:** hay capturas de 3 tipos de ciudad sin piezas flotando ni hundidas.
- **Recorte:** dejar el tipo "llano" con planta simple. **No se recorta** entrar en la ciudad ni subir a la muralla.

### Bloque 3. Mecánicas de base
- Todo el nivel A de `docs/MECANICAS.md` en `src/sim/`, sin Three.js.
- Pruebas: **una por mecánica**, con su código (A1, A2…) en el nombre.
- **Pasa si:** una partida simulada de 10 minutos en Node produce, transporta, recluta, pasa hambre y captura sin errores ni valores imposibles.
- **Recorte:** ninguno en A1 a A10. A11 a A14 pueden quedar en su versión más simple.

### Bloque 4. Tropas
- Sección 5.1. Empieza por el legionario completo, de principio a fin, y luego reutiliza el proceso.
- **Pasa si:** la lámina supera el control de calidad y 200 soldados caben en el presupuesto.
- **Recorte:** un cuerpo y un esqueleto comunes, y el equipo cambia por bando. La caballería puede esperar al bloque 8.

### Bloque 5. Combate y asedio
- Órdenes, formaciones, cuerpo a cuerpo, flechas con arco, guarnición, ariete, escalas y brechas.
- Pruebas: 8 arqueros en la muralla ganan a 12 iguales abajo; un ariete rompe una puerta de nivel 1; la ciudad cambia de dueño al caer el foro.
- **Pasa si:** se conquista una ciudad de principio a fin en una prueba automática.
- **Recorte:** quitar las escalas y dejar ariete y brechas.

### Bloque 6. Paneles e interfaz
- Los 9 edificios con su modelo y su panel, rutas de mulas, reclutamiento, mejoras, interfaz horizontal, menú, guardado automático y consejos de los primeros 3 minutos.
- **Pasa si:** Playwright recluta, manda una mula, sube arqueros a la muralla y mejora un tramo **solo con toques**.
- **Recorte:** dos edificios pueden compartir diseño de panel, pero no modelo.

### Bloque 7. IA
- Sección 4.10. Partidas de IA contra IA sin pantalla, 10 por dificultad.
- **Pasa si:** ninguna partida se bloquea, duran entre 10 y 40 minutos, cada bando gana entre el 30 % y el 70 %, y la IA usa arietes, mulas y guarnición.
- **Recorte:** un solo plan de asedio.

### Bloque 8. Acabado
- Luz, agua, vegetación, polvo, fuego, sonido sintetizado con botón de silencio, caballería si falta y pantalla de inicio con una escena del propio juego.
- **Recorte:** lo que no esté a las 5:45 se queda fuera.

### Bloque 9. Pruebas e informe
- Partida completa automática en navegador, sin errores en consola.
- Comprueba tamaños 740×360, 844×390, 932×430 y 1280×720.
- Mide triángulos, llamadas de dibujo y megas.
- Escribe `INFORME.md` en una página: el enlace, qué cumple de R1 a R10 con una captura de cada uno, la lista de mecánicas A y B con sí o no, los fallos conocidos y las 5 cosas siguientes por importancia.

## 7. Si falta tiempo: orden de prioridad

1. Que abra, no falle y se pueda ganar o perder.
2. Mecánicas de nivel A.
3. Entrar en ciudades y arqueros en murallas.
4. Las dos nieblas.
5. Terreno y ciudades adaptadas.
6. Calidad de las tropas.
7. IA que asedia.
8. Efectos, sonido y mecánicas de nivel B.

## 8. Qué no hacer

- No usar recursos de Imperivm ni de otros juegos.
- No pedir claves, ni usar servicios de pago, ni poner anuncios o rastreadores.
- No tocar otros repositorios.
- No reescribir desde cero algo que ya funciona.
- No dejar botones que no hacen nada.
- No decir que algo está probado en un móvil: solo Iker puede hacerlo.
