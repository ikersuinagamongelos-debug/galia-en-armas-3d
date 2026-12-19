# src/sim: las reglas del juego
- Solo datos y funciones. Sin Three.js, sin navegador, sin reloj y sin `Math.random`: usa el azar con semilla del mundo.
- Un sistema por archivo en `sistemas/`, con la forma `(m, ev) => void`. Se registra en `paso.ts`.
- Todo el estado vive en `Mundo`. Nada de variables globales que cambien.
- El jugador y la IA solo actúan con órdenes (`ordenes.ts`). Nadie toca `Mundo` desde fuera.
- Los números van en `src/data`, nunca dentro de un sistema.
- Cada mecánica de `docs/MECANICAS.md` tiene su prueba en `tests/`, con su código en el nombre: `A5 la tropa sin ración pierde vida`.
- Nada de crear objetos por tropa en cada paso. Buscar vecinos, siempre con el índice espacial.
