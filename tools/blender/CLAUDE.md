# tools/blender: modelos por script
- `bash tools/blender/preparar.sh` una vez; luego `.venv/bin/python tools/blender/<script>.py`.
- Ya hechos y probados: `cuerpo.py` (cuerpo con esqueleto) y `animar.py` (captura de movimiento, 19 huesos + `arma.L`/`arma.R`).
- Tropas: `equipo_roma.py` y `equipo_galos.py` usan `comun.py` (cuerpo, pintura, faldas, capas, oclusión, niveles, exportar, lámina), `piezas.py` (constructor bmesh), `armas.py` y `clips.py` (tramos de CMU). Ver `MODELOS.md`.
- Un script por familia: `equipo_roma.py`, `equipo_galos.py`, `murallas.py`, `edificios.py`, `arboles.py`, `texturas.py`. Lo común, en `comun.py`.
- Repetibles: mismo script, mismo resultado. Semilla fija.
- 1 unidad = 1 metro, frente hacia -Y en Blender, pies en el suelo.
- Cada script saca también una imagen en `capturas/`. Ábrela antes de dar el modelo por bueno.
- `bpy` no comprime con Draco ni Meshopt: usa `npx @gltf-transform/cli` después.
