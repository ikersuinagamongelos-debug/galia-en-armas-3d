# Mapa, terreno y emplazamientos

## 4.1 Escala

- 1 unidad = 1 metro. Mapa de 512 × 512 m.
- Altura: rejilla de 513 × 513. Navegación: rejilla de 256 × 256 (2 m).
- Las tropas se dibujan a 1,35 de su tamaño real para que se lean bien.

## 4.2 Terreno procedural (R6)

1. Ruido fractal para colinas y ruido de crestas para montañas.
2. Erosión hidráulica ligera.
3. Ríos: nacen en lo alto, siguen la bajada y **excavan** su cauce. Entre 1 y 3 por mapa, con vados y puentes.
4. Cañones: corte profundo con paredes casi verticales y paso estrecho por el fondo.
5. Bosques según humedad, altura y pendiente. El bosque denso frena a la caballería y oculta a las tropas.
6. Pendiente de más de 38° y agua profunda: no se pasa.

**Validación de cada semilla:** hay camino entre todas las ciudades y aldeas; la ventaja de recursos entre bandos no pasa del 15 %; las capitales están a más de 220 m. Si falla, prueba la semilla siguiente, hasta 20 veces.

## 4.3 Ciudades que se adaptan al terreno (R7)

Puntúa emplazamientos por defensa natural, agua cercana, suelo llano para construir y control de caminos. Tipos:

| Tipo | Dónde | Cómo cambia la ciudad |
|---|---|---|
| Oppidum de colina | Cima con laderas | La muralla sigue la curva de nivel. Una o dos puertas |
| Meandro | Curva de río | El río cierra parte del perímetro y hace de foso |
| Puerta del cañón | Boca de un paso | Muralla corta y alta de pared a pared. Dos puertas |
| Llano | Cruce de caminos | Planta regular, foso excavado y más torres |

Trazado: polígono de muralla de 12 a 20 tramos, puertas mirando a los caminos, calle principal de la puerta a la plaza, parcelas para edificios a los lados. Nivela el suelo de calles y parcelas con suavidad. **Los cimientos nunca flotan ni se hunden:** la muralla baja en escalones con la pendiente.
