# Bloque 1. Terreno, cámara y nieblas

**Tiempo:** 0:10 a 0:55 · **Lee antes:** `docs/diseno/mapa.md`, `docs/diseno/niebla.md`

**Archivos:** `src/gen/` (relieve, erosión, ríos, cañones, bosques, validar, trabajador), `src/sim/nav/rejilla.ts`, `src/sim/sistemas/vision.ts`, `src/render/` (escena, cámara, luz, terreno, agua, niebla), `src/ui/entrada/gestos.ts`

## Qué hay que hacer

- Todo `docs/diseno/mapa.md` menos las ciudades, cámara táctil, agua básica y las dos nieblas en los materiales.
- Pruebas: 50 semillas validadas en Node y navegación correcta.
- **Pasa si:** las capturas de 4 semillas son claramente distintas y lo no explorado es negro puro (0, 0, 0).
- **Recorte:** erosión simple y un solo tipo de cañón.

## Al terminar

`npm run todo`, captura revisada si hay algo visual, `ESTADO.md` al día y push.
