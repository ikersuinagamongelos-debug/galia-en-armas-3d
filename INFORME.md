# Informe: Galia en armas 3D

**Enlace:** https://ikersuinagamongelos-debug.github.io/galia-en-armas-3d/ — GitHub Actions lo publica en cada push a `main` (el último despliegue terminó bien). No he podido abrirlo desde aquí y **no se ha probado en un móvil de verdad**: solo en Chrome con pantalla de móvil simulada.

## Requisitos
| | Cumple | Captura |
|---|---|---|
| R1 Horizontal | Sí. En vertical sale "Gira el móvil". Probado a 740×360, 844×390, 932×430 y 1280×720: todo cabe; a 740×360 el panel de edificio se desplaza para ver el último botón | `capturas/vertical.png`, `tam-740.png`, `tam-1280.png` |
| R2 Se entra en las ciudades | Sí. Puertas, calles y brechas en la navegación; la cámara entra | `capturas/tam-1280.png` |
| R3 Arqueros en la muralla | Sí. Suben por escalera, se reparten y disparan con ventaja | `capturas/asedio5.png`, `asedio9.png` |
| R4 Fortificar | Sí. 3 niveles por pieza, mejorar y reparar, se ve en 3D. Falta el foso (solo el río hace de foso) | `capturas/toques.png` |
| R5 Un edificio por función | Sí. 9 tipos con modelo romano y galo, cada uno con su panel | `capturas/edificios6.png`, `edificios6b.png` |
| R6 Terreno procedural | Sí. Ríos, vados, montes, cañones y bosques; 50 semillas comprobadas | `capturas/todo9.png` |
| R7 Ciudad adaptada | Sí. Colina, meandro, cañón y llano; la muralla sigue el relieve | `capturas/ciudad4_0.png`..`ciudad4_2.png` |
| R8 Tropas realistas | En parte. Proporciones reales, equipo de hacia el 52 a. C., material PBR y animación de captura de movimiento (CMU). Pero la muñeca es rígida y el jinete va de pie sobre el caballo | `capturas/lamina_roma.png`, `jinetes8.png` |
| R9 Dos nieblas | Sí. Sin explorar, negro total; explorado, gris y sin enemigos | `capturas/niebla3.png` |
| R10 Mecánicas A | Sí: A1 a A16, cada una con su prueba en `tests/` | `npm test` |

## Mecánicas
- **Nivel A:** A1 sí · A2 sí · A3 sí · A4 sí · A5 sí · A6 sí · A7 sí · A8 sí · A9 sí · A10 sí · A11 sí · A12 sí · A13 sí · A14 sí · A15 sí · A16 sí.
- **Nivel B:** B1 a B10 no.
- **Fortificación:** murallas, torres y puertas con 3 niveles, brechas, ariete, escalas, arqueros en el adarve y torres que disparan: sí. Foso: no.

## Medidas (Chrome con SwiftShader, 844×390)
- Triángulos por fotograma, sombras incluidas: 345.000 con el mapa entero, 352.000 en la ciudad, 265.000 con el ejército de cerca (límite 400.000).
- Dibujos: 88, 72 y 55 (límite 150).
- Descarga: 2,1 MB en total (1,2 MB de modelos, 0,9 MB de código).
- Una partida IA contra IA completa corre en el navegador sin errores (`?prueba=partida`: gana Roma en el minuto 21).

## Fallos conocidos
- IA contra IA: en algunos mapas (semillas 1 y 7) nadie gana en 45 minutos; en otros acaba entre 10 y 25 min con victorias repartidas. La prueba larga `npm run ia` no pasa entera.
- Los defensores no tiran las escalas.
- El jinete usa el modelo de a pie quieto, con las piernas rectas; el caballo y el ariete son de piezas simples.
- No hay caminos, puentes, foso ni hierba.
- El sonido es sintetizado y sencillo.
- FPS en un móvil real: sin medir.

## Las 5 cosas siguientes
1. Probarlo en dos móviles reales (uno flojo) y medir los FPS.
2. Que la IA cierre las partidas: atacar la capital rival cuando va ganando y abastecer mejor los asedios largos.
3. Jinete sentado de verdad (pose propia en Blender) y caballo con esqueleto.
4. Defensores que tiran escalas y foso con su puente.
5. Caminos y puentes entre ciudades.
