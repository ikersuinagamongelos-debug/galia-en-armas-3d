# src/gen: mapas con semilla
- La misma semilla da siempre el mismo mapa. Solo `azar()`.
- Cada fase en su archivo y en este orden: relieve, erosión, ríos, cañones, emplazamientos, ciudad, caminos, bosques, validación.
- Se ejecuta en un Web Worker, en `trabajador.ts`, y devuelve arrays tipados. Nunca bloquea la pantalla.
- `validar.ts` decide si el mapa vale. Si no, prueba la semilla siguiente.
- Lee `docs/diseno/mapa.md` y, para murallas, `docs/diseno/ciudad.md`.
