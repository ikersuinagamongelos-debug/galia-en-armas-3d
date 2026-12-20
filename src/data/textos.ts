/** Todos los textos de la interfaz, en español. */
export const TROPA_NOMBRE: Record<string, [string, string]> = {
  infanteria: ['Legionario', 'Guerrero'], arquero: ['Arquero', 'Arquero'], lancero: ['Lancero', 'Lancero'], elite: ['Pretoriano', 'Guerrero del hacha'],
  caballeria: ['Jinete', 'Jinete'], sanador: ['Sacerdote', 'Druida'], heroe: ['Héroe', 'Héroe'], campesino: ['Campesino', 'Campesino'], mula: ['Mula', 'Mula'], ariete: ['Ariete', 'Ariete'],
};
export const TEXTOS = {
  oro: 'Oro', comida: 'Comida', poblacion: 'Gente', lealtad: 'Lealtad', vida: 'Vida', cola: 'En cola', vacia: 'Nada en cola',
  pausa: 'Pausa', seguir: 'Seguir', velocidad: 'Velocidad', menu: 'Menú', sonido: 'Sonido', silencio: 'Silencio', cerrar: 'Cerrar',
  reparar: 'Reparar', mejorar: 'Mejorar', cancelar: 'Quitar el último', reclutar: 'Reclutar',
  meter: 'Meter las elegidas', mula: 'Mulas', mulaSacar: 'Sacar una mula aquí', ruta: 'Ruta fija', sinRuta: 'Quitar ruta', destino: 'Destino', carga: 'Carga',
  muralla: 'Muralla', nivel: 'Nivel', puertaAbrir: 'Abrir puerta', puertaCerrar: 'Cerrar puerta',
  murallaMejorar: 'Mejorar toda', murallaReparar: 'Reparar muralla', alMaximo: 'Al máximo',
  ayudaMuralla: 'Elige arqueros y toca el tramo para subirlos.',
  armas: 'Armas', armaduras: 'Armaduras', comprarComida: 'Comprar comida', campesinos: 'Llamar campesinos',
  casa: 'Cada casa suma 10 al máximo de gente.', destruido: 'Destruido: no funciona hasta repararlo.',
  // Órdenes
  tropas: (n: number): string => (n === 1 ? '1 tropa' : `${n} tropas`),
  aguantar: 'Aguantar', capturar: 'Capturar', escalar: 'Escalas', romper: 'Romper muro', hechizo: 'Hechizo', retirar: 'Retirar',
  explorar: 'Explorar', soltar: 'Salir', formacion: 'Formación', soltarSeleccion: 'Soltar',
  formaciones: { linea: 'Línea', bloque: 'Bloque', alas: 'Alas' } as Record<string, string>,
  modo: {
    capturar: 'Toca el lugar que quieres capturar', escalar: 'Toca el tramo de muralla enemiga', romper: 'Toca la puerta o el tramo que quieres romper',
    hechizo: 'Toca dónde lanzar el hechizo',
  } as Record<string, string>,
  // Menú
  titulo: 'Galia en armas', nueva: 'Nueva partida', continuar: 'Continuar', roma: 'Jugar con Roma', galos: 'Jugar con los galos', facil: 'Fácil', normal: 'Normal', dificil: 'Difícil',
  semilla: 'Mapa', guardar: 'Guardar', guardado: 'Partida guardada', sinGuardar: 'No se ha podido guardar', volver: 'Volver al juego', salir: 'Salir al menú',
  ganas: '¡Victoria!', pierdes: 'Derrota', otra: 'Otra partida',
};
/** Consejos de los primeros 3 minutos: segundo de partida en que salen y texto. */
export const CONSEJOS: [number, string][] = [
  [2, 'Arrastra con un dedo para mover el mapa. Con dos dedos acercas y giras.'],
  [20, 'Toca a tu héroe: eliges a todo su ejército. Mantén el dedo y arrastra para elegir con un recuadro.'],
  [40, 'Con tropas elegidas, toca el suelo para avanzar luchando. Dos toques: marchar sin pararse.'],
  [65, 'Toca el cuartel de tu ciudad para reclutar. Cada soldado gasta oro y un habitante.'],
  [90, 'Elige arqueros y toca un tramo de tu muralla: suben al adarve y disparan mejor.'],
  [120, 'Las aldeas dan comida y las ciudades, oro. Desde el foro mandas mulas con carga.'],
  [150, 'Para tomar una ciudad: vacía su muralla, rompe la puerta con un ariete o usa escalas, y captura el foro.'],
];
