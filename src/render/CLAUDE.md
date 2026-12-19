# src/render: lo que se ve
- Lee el mundo y los eventos. **Nunca** cambia la partida.
- Todo lo que se repite va instanciado. Presupuesto en `docs/ARQUITECTURA.md`: 400.000 triángulos y 150 dibujos.
- Las tropas usan `tropas/hornear.ts` y `tropas/multitud.ts`, ya probados. No crees un `SkinnedMesh` por soldado.
- `WebGLRenderer`, no `WebGPURenderer`.
- La niebla se aplica dentro de los materiales con la función común de `niebla/`. Todo material nuevo la lleva.
- Libera geometrías, texturas y materiales al cambiar de partida.
- Después de tocar algo aquí: `npm run shot` y abre la captura.
