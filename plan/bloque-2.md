# Bloque 2. Ciudades y murallas

**Tiempo:** 0:55 a 1:50 · **Lee antes:** `docs/diseno/ciudad.md`, y en `docs/diseno/mapa.md` la parte de ciudades

**Archivos:** `src/gen/emplazamientos.ts`, `src/gen/ciudad/`, `src/sim/nav/`, `src/render/ciudad/`, `tools/blender/murallas.py`

## Qué hay que hacer

- Emplazamientos, trazado, muralla sobre el relieve, puertas, escaleras y las dos capas de navegación. Muñecos provisionales.
- Pruebas: una tropa entra por la puerta, sube al adarve, recorre tres tramos y baja. Con la puerta cerrada, el enemigo no entra.
- **Pasa si:** hay capturas de 3 tipos de ciudad sin piezas flotando ni hundidas.
- **Recorte:** dejar el tipo "llano" con planta simple. **No se recorta** entrar en la ciudad ni subir a la muralla.

## Al terminar

`npm run todo`, captura revisada si hay algo visual, `ESTADO.md` al día y push.
