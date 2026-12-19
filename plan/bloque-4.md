# Bloque 4. Tropas

**Tiempo:** 2:40 a 3:25 · **Lee antes:** `docs/diseno/arte.md`, solo la parte de tropas

**Archivos:** `tools/blender/equipo_roma.py`, `tools/blender/equipo_galos.py`, `tools/blender/comun.py`, `src/render/tropas/`

## Qué hay que hacer

- Empieza por el legionario completo, de principio a fin, y luego reutiliza el proceso.
- **Pasa si:** la lámina supera el control de calidad y 200 soldados caben en el presupuesto.
- **Recorte:** un cuerpo y un esqueleto comunes, y el equipo cambia por bando. La caballería puede esperar al bloque 8.

## Ya probado, no lo repitas

`tools/blender/cuerpo.py` y `animar.py` dan un cuerpo de 3.000 triángulos con 19 huesos y 5 animaciones. `src/render/tropas/` lo dibuja instanciado. Míralo con `npm run shot -- lamina 1000 800 "?prueba=multitud&lamina"`.

## Lo que falta

1. Elegir bien el tramo de espada (`02_07`, `02_08`) y de arco (`79_86`): ahora están mal recortados.
2. Animación de quieto. No hay toma: sácala de los primeros fotogramas de `79_86`, o búscala en el índice de CMU.
3. Ropa, armadura y armas, que van pegadas a los huesos.
4. Atlas de textura, niveles de detalle y elección según la distancia.
5. Quitar la túnica provisional de color plano.

## Al terminar

`npm run todo`, captura revisada si hay algo visual, `ESTADO.md` al día y push.
