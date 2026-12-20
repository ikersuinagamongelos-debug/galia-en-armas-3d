/** IA enemiga (docs/diseno/ia.md). Tiempos en segundos de juego. */
export type Dificultad = 'facil' | 'normal' | 'dificil';
export const DIFICULTADES: Dificultad[] = ['facil', 'normal', 'dificil'];
export const DIFICULTAD: Record<Dificultad, { ingresos: number; primerAtaque: number; ejercito: number; prudencia: number }> = {
  // ingresos: oro y comida de más (o de menos); ejercito: tropas que reúne antes de salir; prudencia: se retira al bajar de esta parte de su fuerza.
  facil: { ingresos: -0.25, primerAtaque: 360, ejercito: 22, prudencia: 0.5 },
  normal: { ingresos: 0, primerAtaque: 240, ejercito: 18, prudencia: 0.35 },
  dificil: { ingresos: 0.25, primerAtaque: 180, ejercito: 16, prudencia: 0.2 },
};
export const IA = {
  cada: 40, // piensa cada 2 s (pasos)
  guarnicion: 4, // arqueros en la muralla de cada ciudad
  reserva: 60, // oro que guarda sin gastar
  defensa: 70, // metros alrededor de una ciudad propia en los que acude a defender
  insistir: 20, // segundos antes de repetir una orden a un grupo que no avanza
  expandir: 180, // metros como mucho para ir a tomar aldeas y puestos al principio
  explorar: 30, // segundos entre salidas del explorador
  distanciaAsalto: 36, // metros delante de la puerta donde espera el ejército: fuera del alcance de las torres
  cadaMula: 60, // segundos entre mulas de comida para el ejército
  comidaDeseada: 1200, reservaComida: 250, // compra comida con el oro que pasa de la reserva hasta tener esta
  porFracaso: 8, // tropas de más que reúne tras cada ataque fallido
  fallosParaDescartar: 2, // ataques fallidos a la misma ciudad antes de dejarla
  descartar: 600, // segundos que la deja antes de volver a probar
};
