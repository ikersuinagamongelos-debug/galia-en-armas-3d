# Las dos nieblas

## 4.9 Las dos nieblas (R9)

- Tres estados por celda: no explorado, explorado y visible.
- **No explorado: negro total, opaco.** No se ve nada, tampoco en el minimapa. No salen nombres, carteles, árboles ni siluetas.
- **Explorado:** terreno y edificios tal como se vieron la última vez, en gris y sin tropas enemigas.
- La altura da más visión y las montañas tapan. El bosque oculta tropas hasta que están cerca.
- Se guarda en una textura de 256 × 256 que leen todos los materiales, con borde suave. La niebla se aplica **dentro de los materiales**, no como un plano encima.
- La IA respeta la misma niebla. No hace trampas.
