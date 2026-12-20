# Estado

- **Inicio de las 6 horas:** 2026-12-20 00:00 UTC (fin previsto 06:00 UTC)
- **Bloque actual:** terminado (bloques 0 a 9)
- **Funciona:** terreno procedural con ríos, vados, cañón y bosques (50 semillas válidas), cámara táctil, agua básica, las dos nieblas dentro de los materiales (`?prueba=niebla`, `?prueba=todo`), soldados romanos y galos animados en el juego, con 8 tipos, 3 niveles de detalle y animación según lo que hacen (`?prueba=multitud`, `?prueba=multitud&lamina=roma`, `?prueba=tropas`), ciudades de colina, meandro, cañón y llano con murallas en escalón, torres, puertas, escaleras y 9 tipos de edificio con modelo romano y galo de Blender (`?prueba=ciudad0`..`ciudad3`), rutas por campos con puertas y adarve con escaleras, todas las mecánicas A1-A16 en `src/sim` con su prueba y una partida simulada de 10 minutos, asedio con ariete, escalas, brechas, torres que disparan, mejora y reparación de muralla, y una ciudad conquistada de principio a fin en `tests/asedio.test.ts` (`?prueba=asedio` para verlo)
- **Funciona también:** interfaz táctil en horizontal (barra, retratos de héroes, minimapa, órdenes, panel de cada edificio, panel de muralla, mulas y rutas, menú de inicio y de pausa, consejos, guardado automático); `npm run toques` recluta, saca una mula, sube un arquero a la muralla y mejora un tramo solo con toques
- **Falta:** que los defensores tiren las escalas, caminos y puentes, foso, hierba; algunas partidas IA contra IA (semillas 1 y 7) llegan a 45 min sin ganador
- **Siguiente paso:** el plan de 6 horas está hecho. Lo siguiente, por orden, está al final de `INFORME.md` (probar en móviles reales primero)

## Registro
| Hora | Bloque | Qué se ha hecho | Qué queda |
|---|---|---|---|
| 00:05 | 0 | Base comprobada: npm ci, pruebas, compilación, captura y Blender 5.3.1 | — |
| 00:10 | 1 | Terreno, ríos, cañón, bosques, validación, visión con lomas, nieblas, cámara y gestos | Pages sin activar (lo hace Iker) |
| 00:24 | 2 | Emplazamientos, trazado, muralla, puertas, escaleras, edificios, navegación de dos capas y pruebas | Caminos y puentes sin hacer; foso sin hacer |
| 00:41 | 3 | Economía, población, reclutas, ración, mulas, captura, héroes, formaciones, niveles, combate, curas, magia, neutrales, puestos, victoria y órdenes | Germanos de campamento simples; A11 sin disparos de puesto |
| 01:08 | 4 | Legionario completo y luego el resto: 8 tipos por bando con equipo de hacia el 52 a. C., 8 animaciones de CMU, 3 niveles, color de bando, soldados instanciados en el juego, láminas | Muñeca rígida: la espada no se dobla en el golpe; sin caballo; los pies que patinan no se pueden ver en una captura fija |
| 01:20 | 5 | Ariete, brechas, torres y puestos que disparan, mejorar y reparar muralla, flechas dibujadas, 5 pruebas de asedio con la conquista completa | Escalas hechas después (01:26). El ariete se ve como una mula; los defensores no tiran escalas |
| 01:42 | 6 | Interfaz táctil completa, paneles, mulas, mejoras por pieza, herrería y taberna, guardado, menú, consejos, prueba con toques | Modelos de los 9 edificios |
| 01:55 | 6 | 18 modelos de edificios (9 romanos, 9 galos) con `tools/blender/edificios.py`, cargados en el juego | — |
| 02:50 | 7 | IA en `src/sim/ia` (economía, mulas, guarnición, explorador, asedio con ariete y escalas, retirada), dificultad en el menú, simulación 30 veces más rápida | Muchas partidas IA contra IA aún llegan a 40 min sin ganador |
| 03:58 | 7-8 | IA: puertas que dan al río, ciudades descartadas tras dos fallos, mulas que siguen al ejército, no se retira ganando. Fuego, humo y polvo; sonido con botón de silencio; caballos y arietes propios; portada con escena del juego; partida completa IA contra IA en el navegador (`?prueba=partida`) sin errores | Semillas 1 y 7 sin ganador a los 45 min |
| 04:05 | 9 | Tamaños 740×360 a 1280×720 revisados, presupuesto medido y cumplido (345.000 triángulos como mucho, 88 dibujos, 2,1 MB), partida completa en el navegador sin errores, `INFORME.md` y `MODELOS.md` | Probar en un móvil real |
