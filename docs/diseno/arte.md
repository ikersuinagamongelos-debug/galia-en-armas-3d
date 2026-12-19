# Arte

## 5.1 Tropas realistas (R8), el punto más difícil

**Fuentes, ya incluidas en `fuentes/`:**

- **Cuerpo:** malla, formas, esqueleto y pesos de MakeHuman. Licencia CC0. No copies código de MakeHuman, que es AGPL.
- **Animación:** captura de movimiento de CMU en BVH a 120 fotogramas por segundo. Uso libre, también comercial, con su línea de créditos.

| Archivo | Movimiento |
|---|---|
| `02_01` | Andar |
| `02_03` | Correr |
| `02_05` | Golpear |
| `02_07`, `02_08` | Espada |
| `13_33` | Subir por una escala |
| `79_86` | Tirar con arco |
| `90_16` | Caer, para la muerte |

Hay más en `https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/`.

**Proceso en `tools/blender/`:**

1. Hecho: `crear_cuerpo()` da el cuerpo. Los grupos `helper-tights` y `helper-skirt` de la malla sirven de base para calzas, cotas y túnicas ajustadas.
2. Hecho: `reducir()` deja 19 huesos y los triángulos que se pidan.
3. Modela el equipo por script sobre el cuerpo: casco, cota de malla, túnica, escudo, armas, capa y sandalias.
4. Hornea normales, oclusión y color en un atlas de 1024 por tropa.
5. Pasa las animaciones al esqueleto: quieto, andar, correr, atacar, disparar, recibir golpe y morir. Recorta cada una a un ciclo corto y quita el desplazamiento.
6. Tres niveles de detalle: unos 3.000, 900 y 250 triángulos.
7. Exporta a GLB y comprime.

**Equipo histórico, hacia el 52 a. C.:**

- Roma: cota de malla, casco de bronce o hierro con penacho, escudo alargado curvo, *gladius* y *pilum*. **Nada de armadura de placas**, que es posterior.
- Galos: pantalón a cuadros, torques, casco con carrilleras, escudo largo plano, espada larga y lanza.
- Germanos: capa de piel, torso con túnica, escudo ligero, lanza y pelo recogido en un nudo.
- Nada de cascos con cuernos como norma general.

**Dibujo de muchas tropas:** mallas instanciadas con las matrices de los huesos guardadas en una textura. Cada soldado lleva su fotograma, su facción y una variación de tono. No uses un `SkinnedMesh` por soldado.

**Control de calidad obligatorio:** lámina de capturas con cada tropa de frente, de lado, atacando y a distancia de juego. Rechaza el resultado si hay cabeza grande, brazos rígidos, pies que patinan, piezas flotando o colores planos de juguete.

## 5.2 Modelos de Iker

Iker es experto en Blender y puede sustituir cualquier modelo. Si existe `public/models/override/<nombre>.glb`, se carga ese en lugar del generado. Documenta en `MODELOS.md` los nombres, la escala, los huesos, las animaciones, el límite de triángulos y cómo exportarlo.

## 5.3 Terreno, edificios y luz

- Texturas PBR de 1K que se repiten sin costura, horneadas con nodos de Blender: hierba, tierra, roca, grava, madera, piedra, paja y teja. Color, normal y rugosidad.
- Terreno con mezcla de 4 a 6 capas por altura, pendiente y humedad, y proyección triplanar en los riscos. Que no se note la repetición.
- Edificios generados con `bpy`: volumen real, vigas, tejas y piedras con relieve, y bordes gastados. Nada de cubos con textura.
- Agua con profundidad, orilla, espuma y corriente.
- Árboles con tarjetas de hojas y 2 niveles de detalle, instanciados.
- Luz de tarde cálida, cielo con color, sombras suaves, niebla atmosférica ligera y tono de cine.
- Efectos: polvo, flechas, humo, fuego, astillas y estandartes al viento.

## 5.4 Licencias

Todo recurso externo se apunta en `CREDITOS.md` con su enlace y su licencia comprobada. Solo se admite CC0 o uso libre comercial. Si la licencia no está clara, no se usa. La línea de créditos que pide CMU ya está puesta: no la quites, y enséñala en el menú.
