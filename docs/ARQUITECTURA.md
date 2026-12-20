# Arquitectura

## La idea

```
 jugador ─┐                      ┌─> render  (dibuja)
          ├─ Orden ─> sim ─> Evento ─> ui      (informa)
 IA ──────┘      (reglas)        └─> sonido
```

- **`sim` manda.** Tiene todas las reglas y no sabe que existe una pantalla.
- El jugador y la IA hacen lo mismo: mandar órdenes. La IA no tiene atajos.
- `render` y `ui` leen y nunca cambian la partida.
- Si un día se pasa a otro motor, `sim`, `gen` y `data` sirven tal cual.

## Quién puede importar a quién

| Carpeta | Puede usar |
|---|---|
| `data` | nada |
| `sim` | `data` |
| `gen` | `data`, `sim/azar`, `sim/nav` |
| `render` | `data`, `sim`, `gen` |
| `ui` | `data`, `sim` |
| `juego` | todo: es quien lo une |

`npm run revisar` lo comprueba, también antes de publicar.

## Tamaño de los archivos

- TypeScript y CSS: **300 líneas como máximo**. Lo normal es entre 80 y 200.
- Python: 350.
- Un archivo, una responsabilidad. Si al describirlo hace falta una "y", son dos.
- Se divide por responsabilidad, no por longitud: nada de `combate2.ts` ni de `utilidades.ts` donde cabe todo.
- Primero se divide y después se añade.

## Mapa de archivos

Es la guía. Se puede cambiar si hay un motivo, apuntándolo en `DECISIONES.md`.

```
src/
  main.ts                  arranque y poco más
  juego/
    partida.ts             une mundo, dibujo e interfaz
    bucle.ts               paso fijo a 20 por segundo e interpolación
    guardar.ts             guardado con número de versión
    control.ts             toques → elegir, abrir paneles u órdenes
    seleccion.ts           qué hay bajo el dedo (tropa, muralla, edificio, suelo)
    portada.ts             escena del juego detrás del menú de inicio
  data/
    tropas.ts  edificios.ts  muralla.ts  bandos.ts  formaciones.ts
    economia.ts  ia.ts (dificultad)  textos.ts
  gen/
    mapa.ts                llama a las fases en orden
    relieve.ts  erosion.ts  rios.ts  canones.ts  bosques.ts  caminos.ts
    emplazamientos.ts      puntúa dónde poner cada ciudad
    ciudad/  trazado.ts  muralla.ts  parcelas.ts  nivelar.ts
    validar.ts  trabajador.ts
  sim/
    mundo.ts  ordenes.ts  eventos.ts  paso.ts  azar.ts      ya creados
    crear.ts               mundo inicial a partir del mapa
    aplicar.ts             comprueba y reparte cada orden
    obras.ts               mejorar y reparar la muralla (R4)
    vecinos.ts             índice espacial
    nav/  rejilla.ts  campo.ts  capas.ts  cambios.ts        suelo, adarve, puertas y brechas
    sistemas/
      movimiento.ts  separacion.ts  objetivos.ts  combate.ts  flechas.ts
      racion.ts  produccion.ts  poblacion.ts  mulas.ts  reclutar.ts  mejoras.ts
      captura.ts  experiencia.ts  heroes.ts  formacion.ts  curar.ts
      defensas.ts  asedio.ts  escalas.ts  vision.ts  neutrales.ts  victoria.ts
    ia/  cerebro.ts (reparte tropas, explora, defiende)  conocer.ts (lo que sabe)  estado.ts (memoria y dificultad)
         economia.ts (reclutas, mulas, taberna)  ejercito.ts (crecer, reunir, marchar, asedio, tomar)
  render/
    escena.ts  camara.ts  luz.ts  calidad.ts  recursos.ts
    terreno/  malla.ts  material.ts      agua/  rio.ts
    vegetacion/  arboles.ts  hierba.ts   niebla/  textura.ts  aplicar.ts
    ciudad/  muralla.ts  edificios.ts (modelo o cajas)  modelosEdificios.ts (carga edificios.glb)  danos.ts  escalas.ts
    tropas/  hornear.ts  multitud.ts     ya creados y probados
             modelos.ts (carga los GLB)  material.ts (color de bando y metal)
             estado.ts (animación y nivel de detalle)  soldados.ts (dibuja todas)  marcas.ts
             monturas.ts (caballos con patas al trote y arietes con tronco que golpea)
    efectos/  flechas.ts  anillos.ts (tropas elegidas)  particulas.ts (fuego, humo, polvo, rayo)
  ui/
    interfaz.ts (lo junta todo)  contexto.ts (lo que la interfaz lee y manda)  dom.ts  iconos.ts
    barra.ts  minimapa.ts  aviso.ts  menu.ts  consejos.ts  sonido.ts  estilo.css
    entrada/  gestos.ts
    paneles/  lateral.ts (panel derecho)  edificio.ts (los 9 edificios)  mulas.ts  muralla.ts  cuentas.ts
              ordenes.ts (abajo a la derecha)  heroes.ts (retratos)
tests/        una prueba por mecánica y por sistema
tools/        blender/ (edificios.py + obra.py: los 18 edificios)  shots/  revisar.mjs
```

## Reglas de código

- Nombres en español y sin abreviar, como en los archivos ya creados.
- Funciones sueltas mejor que clases. Clase solo si guarda recursos de la tarjeta gráfica.
- Los números del juego, en `data`. Un sistema no lleva números sueltos.
- Cada sistema se prueba solo, con un mundo pequeño hecho a mano.
- Nada de crear objetos por tropa en cada paso o fotograma.

## Rendimiento

| Medida | Máximo |
|---|---|
| Triángulos en pantalla | 400.000 |
| Llamadas de dibujo | 150 |
| Tropas en el mapa | 250 |
| Resolución | `devicePixelRatio` limitado a 1,5 |
| Sombras | Un mapa de 1024, o 2048 en calidad alta |
| Descarga inicial | 25 MB |

Tres calidades: baja, media y alta. Empieza en media y baja sola si la media de FPS cae de 25 durante 5 segundos.

- El mapa se genera en un Web Worker.
- Campos de rutas: uno por fotograma como mucho, y se guardan los 60 últimos.
- La visión se recalcula 4 veces por segundo, y la IA, una vez cada 1 o 2 segundos.
