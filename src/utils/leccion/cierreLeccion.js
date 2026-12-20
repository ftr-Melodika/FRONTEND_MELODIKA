// Archivo: src/utils/leccion/cierreLeccion.js
// Qué se le muestra al alumno al terminar una lección y cómo queda la lección en la lista del curso.
// Lógica pura (sin React): LeccionScreen solo junta los datos y muestra el resultado.

export const AVISO_RACHA_FALLIDA = ' No pudimos actualizar tu racha de hoy.';

// Cartel de cierre. Datos:
// - quedoOmitida: la lección se salteó (no suma XP)
// - noMeSale: se salteó con el botón "No me sale"; acordePrevio: nombre del acorde ya aprendido (o null)
// - acordeDestino: "No me sale" lleva a la clase de cambios con ese acorde (ver destinoNoMeSale), o null
// - yaCompletada: ya estaba completada antes, no suma XP de nuevo
// - cursoCompletado: con esta lección se aprobó el curso (se desbloquea el siguiente)
// - conPendientes: el curso quedó aprobado pero con clases salteadas por hacer
// - xpGanada: XP que informó el backend; xpLeccion: XP que vale la lección (por si el backend no informó)
// - avisoRacha: texto extra si la racha no se pudo actualizar
// - deMuestra: lección de respaldo, que no existe en el backend y no guarda nada
export function cierreDeLeccion({
  quedoOmitida = false, noMeSale = false, acordePrevio = null, acordeDestino = null,
  yaCompletada = false, cursoCompletado = false, conPendientes = false,
  xpGanada = 0, xpLeccion = 0, avisoRacha = '', deMuestra = false,
}) {
  if (deMuestra) {
    return { titulo: '¡Bien tocado!', icono: 'check', mensaje: 'Esta es una lección de muestra: no suma XP ni queda guardada.' };
  }
  if (noMeSale && acordeDestino) {
    return { titulo: '¡Tranqui!', icono: 'adelante', mensaje: `No pasa nada: la cejilla lleva tiempo y a todos les cuesta al principio. Seguí practicando los cambios con el ${acordeDestino} que ya te sale y volvé a esta clase otro día: te la vamos a recordar en Inicio.` };
  }
  if (quedoOmitida && noMeSale) {
    const sigue = acordePrevio ? `Seguís con el ${acordePrevio} que ya te sale` : 'Seguís con el curso';
    return { titulo: '¡Tranqui!', icono: 'adelante', mensaje: `Esta forma lleva práctica. ${sigue}, y cuando quieras volvé a intentarla para ganar el XP: te la vamos a recordar en Inicio.` };
  }
  if (quedoOmitida) {
    return { titulo: 'Lección salteada', icono: 'adelante', mensaje: 'Queda pendiente: no sumó XP, pero si volvés y la tocás bien lo ganás. Te la vamos a recordar en Inicio.' };
  }
  if (yaCompletada) {
    return { titulo: '¡Bien repasado!', icono: 'check', mensaje: `Ya habías completado esta lección, así que no suma XP de nuevo.${avisoRacha}` };
  }
  if (cursoCompletado && conPendientes) {
    return { titulo: '¡Curso aprobado!', mensaje: `Ganaste ${xpGanada} XP y se desbloqueó el siguiente curso. Te quedan clases pendientes en este: te las vamos a recordar.${avisoRacha}`, cursoCompletado };
  }
  if (cursoCompletado) {
    return { titulo: '¡Curso completado!', mensaje: `Ganaste ${xpGanada} XP y terminaste el curso. ¡Se desbloqueó el siguiente!${avisoRacha}`, cursoCompletado };
  }
  return { titulo: '¡Lección completada!', mensaje: `Ganaste ${xpGanada || xpLeccion || 0} XP.${avisoRacha}` };
}

// Cómo queda la lección en la lista que se le pasa a la siguiente (null = no cambió).
// Pedir saltear una lección que ya estaba completada no la cambia.
export function estadoAlTerminar({ quedoOmitida, omitida }) {
  if (quedoOmitida) return { estado: 'completada', omitida: true };
  if (omitida) return null;
  return { estado: 'completada', omitida: false };
}
