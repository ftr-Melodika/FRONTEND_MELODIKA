// Archivo: src/utils/social/ranking.js
// Lógica pura de los rankings de grupo.

export const MAXIMO_NOMBRE_RANKING = 40;

// Lo que hay que mandar al editar: solo lo que cambió, o null si no cambió nada.
// Un nombre vacío va como null: el ranking vuelve a mostrar el nombre del grupo.
export function cambiosDelRanking(actual, nombre, esPrivado) {
  const cambios = {};
  const nombreLimpio = nombre.trim();
  if (nombreLimpio !== (actual.nombre ?? '')) cambios.nombre = nombreLimpio || null;
  if (esPrivado !== actual.esPrivado) cambios.esPrivado = esPrivado;
  return Object.keys(cambios).length > 0 ? cambios : null;
}
