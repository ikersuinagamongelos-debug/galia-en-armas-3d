# Mecánicas de base

Cómo funciona el modo estrategia de Imperivm, explicado con palabras propias a partir del manual de *Celtic Kings* (el nombre original del juego), y cómo se adapta aquí. Las reglas se pueden tomar como referencia. **Los textos, gráficos, nombres y sonidos son propios.**

"Original" es lo que dice el manual. "Aquí" es lo que hay que programar. Donde no pone "original", es decisión de este proyecto.

## Nivel A. Obligatorio

**A1. Dos recursos.** Las aldeas producen comida y las ciudades, oro, según su población.
- Aquí: aldea, 1 de comida cada 2 s por cada 10 habitantes. Ciudad, 1 de oro cada 2 s por cada 10 habitantes. Se ajusta con las partidas de prueba.

**A2. Almacén en cada lugar.** El oro y la comida se guardan en la ciudad, la aldea o el puesto donde están, y solo se gastan allí. No hay un total compartido.
- Aquí: la barra de arriba enseña lo que tiene la ciudad elegida y, en pequeño, la suma de todas.

**A3. Mulas.** Llevan oro o comida de un sitio a otro. Original: hasta 1.000 por mula, y si muere se pierde la carga.
- Aquí: se crean desde el foro o la aldea con 100, 500 o 1.000. Pueden seguir a un héroe y dar de comer a su ejército. Además, **ruta automática** de aldea a ciudad con un botón, para que en el móvil no sea pesado. El enemigo puede capturarlas.

**A4. Población y campesinos.** Reclutar un soldado gasta un campesino. Original: la ciudad tiene 50, 100 o 150 habitantes, cada casa suma 10 al máximo, y atacar casas baja la población.
- Aquí: empieza en 100. La población vuelve a crecer sola si hay comida. Se pueden llamar 5 campesinos de una aldea a la ciudad.

**A5. Comida de las tropas.** Cada soldado lleva su ración y la va gastando. Al acabarse, pierde vida poco a poco, hasta quedarse casi sin fuerza.
- Aquí: 20 por soldado, 1 cada 12 s. Repone en ciudades, aldeas y mulas cercanas. Dentro de un edificio come del almacén y se cura.

**A6. No se construyen edificios.** Se capturan, se dañan y se reparan. Las defensas sí se construyen y mejoran: es el añadido de Iker.

**A7. Lealtad y captura.** Cada lugar tiene lealtad de 0 a 100. Hay que bajarla a 0 con la orden de capturar. Sube sola si se deja de capturar o si hay defensores cerca.
- Original: quien controla el foro controla toda la ciudad. Aldeas y puestos neutrales se toman al llegar.
- Aquí: el botón Capturar sale al acercar tropas. Las aldeas neutrales caen en 3 s; las enemigas, en unos 15 s; un foro, en unos 40 s sin defensores.

**A8. Héroes y ejércitos.** Original: un héroe manda hasta 50 tropas, que reciben parte de su experiencia.
- Formaciones, solo con ventaja si el ejército está quieto. Números de la tercera entrega, como orientación: **línea**, +2 ataque, +2 armadura y +20 % de alcance; **bloque**, +6 armadura; **caballería**, +4 ataque y +20 % de alcance.
- Aquí: botón para unir y soltar tropas, y el ejército marcha al paso del más lento.

**A9. Niveles.** Tropas y héroes suben de nivel al luchar. Original: cada nivel da 5 de vida a la tropa y 20 al héroe, y el daño depende del nivel del atacante contra la defensa del rival. En la tercera entrega, un 4 % de ventaja por cada nivel de diferencia.

**A10. Las dos nieblas.** Negro para lo que nunca se ha visto. Bruma para lo visto antes: se ve el terreno y los edificios, pero no las tropas. Claro alrededor de lo tuyo.

**A11. Puestos avanzados.** Original: el de piedra, con 2.000 de oro guardado, da 8 de oro cada 2 s. El de madera cambia comida por oro. Los dos curan y protegen a quien está dentro, y disparan según cuánta gente haya. La primera captura da 500 de oro.

**A12. Tropas y especialidades.** Una especialidad por tipo, sencilla y visible.

| Tipo en el código | Roma | Galos | Especialidad |
|---|---|---|---|
| `infanteria` | Legionario | Guerrero | Barata y versátil |
| `arquero` | Arquero | Arquero | Daña también a los de al lado. Brilla en la muralla |
| `lancero` | Príncipe | Lancero | Resiste más si está quieto. Bueno contra caballería |
| `elite` | Pretoriano | Guerrero con hacha | Pretoriano: devuelve parte del daño. Hacha: golpe muy fuerte, débil contra arqueros |
| `caballeria` | Équite | Jinete | Carga: el primer golpe tras correr hace mucho más daño |
| `sanador` | Sacerdote | Druida | Cura |
| `heroe` | Héroe | Héroe | Manda, forma y da experiencia |

**A13. Curación y magia básica.** Sacerdotes y druidas curan. Una habilidad más por bando: la ira de Júpiter para Roma y la invisibilidad corta para los galos.

**A14. Neutrales y ruinas.** Campamentos germanos que defienden su zona y dan recompensa. Ruinas que un héroe con nivel suficiente puede explorar para conseguir un objeto.

**A15. Final de partida.** Gana quien elimina a los demás: sin ciudades y sin héroes, se pierde. Un bando sin ciudades no tiene dónde esconderse: sus tropas se ven siempre.

**A16. Órdenes.** Mover, atacar, capturar, aguantar la posición, patrullar, entrar en edificio, subir a la muralla, retirarse y explorar.

## Nivel B. Solo si sobra tiempo

- **B1.** Círculo de piedras con rituales. Dos para empezar: hambre al enemigo y lluvia de oro. Se cortan si mueren los que rezan.
- **B2.** Catapultas que montan los propios soldados en el sitio.
- **B3.** Cuevas que unen dos puntos del mapa.
- **B4.** Pozos que curan.
- **B5.** Objetos que se llevan, se pasan y se sueltan.
- **B6.** Contratar germanos en sus campamentos.
- **B7.** Germanos como tercer bando jugable.
- **B8.** Comerciar, pagar tributo y espectáculos en la arena.
- **B9.** Estaciones del año.
- **B10.** Barcos.

## Fortificación: el añadido de Iker

El manual del primer juego no habla de esto. En la tercera entrega hay centinelas en las murallas, y hay que vencerlos antes de capturar el foro. Aquí se va más allá: tres niveles de muralla, torres, puertas, foso, arqueros que el jugador sube al adarve y brechas. Las reglas están en `docs/diseno/ciudad.md`.

**Cómo se toma una ciudad:** vaciar la muralla de arqueros, abrir hueco con ariete o escalas, entrar, limpiar las calles y capturar el foro.
