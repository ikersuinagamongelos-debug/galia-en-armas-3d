# src/ui: interfaz táctil en horizontal
- HTML y CSS normales encima del lienzo. Sin librerías de interfaz.
- Un panel por archivo en `paneles/`. Los gestos, en `entrada/`.
- Para actuar, manda una `Orden`. Si la simulación devuelve un motivo, enséñalo.
- Botones de 44 px o más, texto de 14 px o más, zonas seguras del móvil. Debe caber en 740×360.
- Textos en español y en `src/data/textos.ts`. Nada de emojis como iconos: SVG propio.
- Actualiza el DOM 4 veces por segundo como mucho, y solo lo que cambia.
