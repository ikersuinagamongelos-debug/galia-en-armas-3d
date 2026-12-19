# Controles e interfaz en horizontal

## 4.11 Controles e interfaz en horizontal (R1)

| Gesto | Acción |
|---|---|
| Un dedo, arrastrar | Mover el mapa |
| Dos dedos | Acercar y girar la cámara |
| Tocar tropa o héroe | Elegir. El héroe elige a todo su ejército |
| Mantener y arrastrar | Elegir varias tropas con un recuadro |
| Tocar suelo | Avanzar luchando |
| Doble toque en el suelo | Marchar sin pararse |
| Tocar un tramo de muralla propio | Subir los arqueros elegidos |
| Tocar un edificio | Abrir su panel |

- Arriba, una barra fina: oro, comida, población, velocidad y pausa.
- Abajo a la izquierda, el minimapa. A la izquierda, los retratos de los héroes.
- Abajo a la derecha, las órdenes, al alcance del pulgar.
- Los paneles de edificio salen por la derecha y ocupan como mucho el 42 % del ancho. El mapa se sigue viendo.
- Botones de 44 px o más, texto de 14 px o más y respeto a las zonas seguras del móvil.
- `manifest.webmanifest` con `orientation: landscape` y `display: fullscreen`. Bloquea la orientación con la API solo tras entrar en pantalla completa, y captura el error si el móvil no lo permite.
- Todo en español. Nada de emojis como iconos.
