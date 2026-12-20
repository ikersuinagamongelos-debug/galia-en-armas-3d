# Modelos de tropas

Los genera `tools/blender/equipo_roma.py` y `equipo_galos.py` (`.venv/bin/python tools/blender/equipo_roma.py`). Salen en `public/models/roma.glb` y `galos.glb`, y una lámina en `capturas/roma.png` y `galos.png`.

## Poner un modelo propio
Si existe `public/models/override/roma.glb` (o `galos.glb`), el juego carga ese en lugar del generado. Tiene que cumplir esto:

- **Escala:** 1 unidad = 1 metro. Un hombre mide unos 1,75 m; el juego lo dibuja un 30 % mayor.
- **Orientación:** en Blender, de frente hacia -Y, pies en Z = 0 (en glTF queda de frente hacia +Z).
- **Mallas:** una por tipo y nivel de detalle, con el nombre del objeto `tipo_nivel`: `infanteria`, `lancero`, `elite`, `arquero`, `sanador`, `heroe`, `campesino`, `mula`, y niveles `_0` (unos 3.000 triángulos), `_1` (900) y `_2` (250). Si falta un tipo se usa `infanteria`.
- **Esqueleto:** uno solo para todas las mallas, con 21 huesos: `pelvis`, `vientre`, `pecho`, `cuello`, `cabeza`, y por lado (`.L`, `.R`) `clavicula`, `brazo`, `antebrazo`, `mano`, `muslo`, `pierna`, `pie`, más `arma.L` y `arma.R` (siguen a la mano pero giran con el pecho: ahí van lanzas, arcos y escudos). Máximo 4 huesos por vértice.
- **Animaciones** (acciones en pistas NLA, a 30 fotogramas por segundo): `quieto`, `andar`, `correr`, `espada`, `hacha`, `lanza`, `arco`, `caer`. Las de paso y golpe deben repetirse sin salto.
- **Color:** atributo de color por vértice RGBA. La A dice el material: 0 tela o piel, 0,5 tela que se tiñe del color del bando (pon ahí un gris claro), 1 metal. No hace falta textura.
- **Exportar:** glTF binario con vertex colors activos y animación en modo NLA; después `npx @gltf-transform/cli@4 meshopt entrada.glb salida.glb --quantization-volume scene`.

# Modelos de edificios

Los genera `tools/blender/edificios.py` (`.venv/bin/python tools/blender/edificios.py`). Salen en `public/models/edificios.glb` y una lámina en `capturas/edificios.png`.

- **Mallas:** `roma_<tipo>` y `galo_<tipo>`, con `tipo` uno de `foro`, `cuartel`, `establo`, `herreria`, `arena`, `templo`, `taberna`, `taller`, `casa`. Si falta una, el juego dibuja ese edificio con cajas.
- **Escala y orientación:** 1 unidad = 1 metro, centro en el origen, puerta hacia -Y en Blender (+Z en glTF). La planta debe caber en el ancho y fondo de `src/data/edificios.ts`, que es lo que bloquea el paso.
- **Color:** atributo de color por vértice (con la oclusión ya horneada). Sin texturas. Nada de esqueleto.
- **Exportar:** glTF binario con vertex colors, y después `npx @gltf-transform/cli@4 meshopt`.
- Un edificio roto se dibuja con el mismo modelo, más bajo y oscuro.

# Caballos y arietes

No salen de Blender: se hacen con piezas de Three.js en `src/render/tropas/monturas.ts` (cuerpo, cuatro patas que se mueven al trote; cobertizo con ruedas y tronco que golpea). El jinete es el modelo `elite` de cada bando, quieto, sentado encima. Para cambiarlos, se cambian las medidas y colores de ese archivo.
