# Estado

- **Inicio de las 6 horas:** 2026-12-20 00:00 UTC (fin previsto 06:00 UTC)
- **Bloque actual:** 4
- **Funciona:** terreno procedural con ríos, vados, cañón y bosques (50 semillas válidas), cámara táctil, agua básica, las dos nieblas dentro de los materiales (`?prueba=niebla`, `?prueba=todo`), soldados animados (`?prueba=multitud`), ciudades de colina, meandro, cañón y llano con murallas en escalón, torres, puertas, escaleras y 9 tipos de edificio (`?prueba=ciudad0`..`ciudad3`), rutas por campos con puertas y adarve con escaleras, todas las mecánicas A1-A16 en `src/sim` con su prueba y una partida simulada de 10 minutos
- **Falta:** tropas reales en el juego (hay cápsulas), asedio (arietes, escalas, mejoras de muralla), interfaz, IA, caminos y puentes, foso
- **Siguiente paso:** `plan/bloque-4.md`

## Registro
| Hora | Bloque | Qué se ha hecho | Qué queda |
|---|---|---|---|
| 00:05 | 0 | Base comprobada: npm ci, pruebas, compilación, captura y Blender 5.3.1 | — |
| 00:10 | 1 | Terreno, ríos, cañón, bosques, validación, visión con lomas, nieblas, cámara y gestos | Pages sin activar (lo hace Iker) |
| 00:24 | 2 | Emplazamientos, trazado, muralla, puertas, escaleras, edificios, navegación de dos capas y pruebas | Caminos y puentes sin hacer; foso sin hacer |
| 00:41 | 3 | Economía, población, reclutas, ración, mulas, captura, héroes, formaciones, niveles, combate, curas, magia, neutrales, puestos, victoria y órdenes | Germanos de campamento simples; A11 sin disparos de puesto |
