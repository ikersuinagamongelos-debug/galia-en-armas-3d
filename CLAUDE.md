# Galia en armas 3D

Juego de estrategia en tiempo real para móvil **en horizontal**, en español. La orden de trabajo es `PLAN.md`. Cada bloque está en `plan/` y dice qué leer. No leas todo a la vez.

## Al empezar cualquier sesión
1. Lee `ESTADO.md`. Si hay trabajo a medias, sigue desde su "Siguiente paso".
2. Si no, empieza `PLAN.md` por el primer bloque sin terminar.
3. Ejecuta `date` y apunta la hora en `ESTADO.md`.

## Reglas
- No preguntes a Iker mientras trabajas: decide, apúntalo en `DECISIONES.md` y sigue.
- `main` siempre se puede jugar. Commit y push a `main` cada 25 minutos como mucho: Iker lo autoriza en este repositorio.
- **Ningún archivo de más de 300 líneas** y una sola responsabilidad por archivo. El mapa de archivos está en `docs/ARQUITECTURA.md`.
- `src/sim` y `src/gen` no importan Three.js ni usan `Math.random`. El jugador y la IA solo actúan con órdenes.
- Antes de cada push: `npm run todo`.
- Antes de añadir una librería, justifícala en `DECISIONES.md`. Por defecto, no.
- Después de cada cambio visual: `npm run shot` y **abre la captura**.
- Cada recurso externo va a `CREDITOS.md` con su licencia. Solo CC0 o uso libre comercial.
- Nada de Imperivm ni de otros juegos: ni textos, ni gráficos, ni sonidos, ni mapas.
- Di siempre lo que no funciona. No afirmes que algo está probado en un móvil real.
- Escribe a Iker en español, corto y sencillo.

## Comandos
`npm run todo` (revisar, probar y compilar) · `npm run dev` · `npm run shot -- nombre 844 390 "?semilla=3"` · `bash tools/blender/preparar.sh` · `.venv/bin/python tools/blender/cuerpo.py`
