# Galia en armas 3D: plan de 6 horas para Claude Code

Este archivo es el índice. **No leas todos los documentos a la vez:** cada bloque dice cuáles necesita.

**Qué es:** un juego de estrategia en tiempo real, en 3D y para móvil en horizontal, ambientado en la guerra de las Galias. Se juega en el navegador con un enlace.

**Objetivo de estas 6 horas:** dejar puestas las **bases del juego**. Que funcione por dentro como el modo estrategia de Imperivm, con sus mecánicas básicas, y con ciudades 3D que se fortifican. Es preferible una mecánica simple que funcione a una bonita a medias.

**Todo original:** ni nombres, ni gráficos, ni textos, ni sonidos, ni mapas de Imperivm o de otros juegos.

**Qué autoriza Iker en este repositorio:** hacer commit y push directamente a `main`, instalar paquetes de npm y pip, y publicar la web con GitHub Pages. Nada fuera de este repositorio.

## Documentos

| Documento | Qué tiene | Cuándo leerlo |
|---|---|---|
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Archivos, capas y límites | Al empezar |
| [docs/MECANICAS.md](docs/MECANICAS.md) | Las reglas del juego | Bloques 3 y 5 |
| [docs/diseno/](docs/diseno) | Mapa, ciudad, niebla, IA, interfaz y arte | Cuando lo pida el bloque |
| [docs/INVESTIGACION.md](docs/INVESTIGACION.md) | Por qué se ha elegido cada cosa | Solo si dudas de una decisión |

## Bloques

| Bloque | Tiempo | Resultado |
|---|---|---|
| [0. Arranque](plan/bloque-0.md) | 0:00 a 0:10 | Base comprobada y Blender instalado |
| [1. Terreno, cámara y nieblas](plan/bloque-1.md) | 0:10 a 0:55 | Mapa 3D procedural que se explora |
| [2. Ciudades y murallas](plan/bloque-2.md) | 0:55 a 1:50 | Entrar por la puerta y subir a la muralla |
| [3. Mecánicas de base](plan/bloque-3.md) | 1:50 a 2:40 | Las reglas de Imperivm funcionando |
| [4. Tropas](plan/bloque-4.md) | 2:40 a 3:25 | Soldados realistas animados en el juego |
| [5. Combate y asedio](plan/bloque-5.md) | 3:25 a 4:10 | Se puede asaltar y conquistar una ciudad |
| [6. Paneles e interfaz](plan/bloque-6.md) | 4:10 a 4:50 | Todo se maneja con el dedo |
| [7. IA](plan/bloque-7.md) | 4:50 a 5:20 | Rival que explora, abastece, defiende y asedia |
| [8. Acabado](plan/bloque-8.md) | 5:20 a 5:45 | Luz, agua, efectos y sonido |
| [9. Pruebas e informe](plan/bloque-9.md) | 5:45 a 6:00 | Versión final y lista de lo que falta |

## Lo que ha pedido Iker (no negociable)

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

## Límites reales

- "Hiperrealista" en un móvil significa **realista a distancia de juego**. No prometas más en los textos ni en el informe.
- No puedes medir los FPS de un móvil desde aquí. Mide triángulos y llamadas de dibujo, y di en el informe que falta la prueba en el móvil de Iker.

## Cómo trabajar estas 6 horas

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

## Lo que ya está hecho en este repositorio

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
| Soldados animados instanciados | `tools/blender/animar.py`, `src/render/tropas/`, página `?prueba=multitud` |
| Contratos del código | `src/sim/mundo.ts`, `ordenes.ts`, `eventos.ts`, `paso.ts`. Amplíalos si hace falta, no los sustituyas |
| Guardián de arquitectura | `npm run revisar`. Todo junto: `npm run todo` |
| Juego 2D anterior | `prototipo-2d/index.html`: números de tropas, IA y reglas probadas |

Avisos: la compresión Draco y Meshopt de `bpy` no funciona, así que comprime con `@gltf-transform/cli`. La captura usa WebGL por software.

## Si falta tiempo: orden de prioridad

1. Que abra, no falle y se pueda ganar o perder.
2. Mecánicas de nivel A.
3. Entrar en ciudades y arqueros en murallas.
4. Las dos nieblas.
5. Terreno y ciudades adaptadas.
6. Calidad de las tropas.
7. IA que asedia.
8. Efectos, sonido y mecánicas de nivel B.

## Qué no hacer

- No usar recursos de Imperivm ni de otros juegos.
- No pedir claves, ni usar servicios de pago, ni poner anuncios o rastreadores.
- No tocar otros repositorios.
- No reescribir desde cero algo que ya funciona.
- No dejar botones que no hacen nada.
- No decir que algo está probado en un móvil: solo Iker puede hacerlo.
