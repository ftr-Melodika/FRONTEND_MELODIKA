// Archivo: src/utils/social/ranking.js
// Lógica pura de los rankings de grupo.

export const MAXIMO_NOMBRE_RANKING = 40;

// Orden en que se dibuja el podio, de izquierda a derecha
const LUGARES_PODIO = [2, 1, 3];

export const nombreDeParticipante = (p) => p.username || p.nombre || 'Jugador';

// Los tres primeros como van en el podio (2°, 1°, 3°). `participantes` llega ordenado del backend.
// Un lugar sin nadie queda con `participante: null`.
export function armarPodio(participantes) {
  return LUGARES_PODIO.map((lugar) => ({ lugar, participante: participantes[lugar - 1] ?? null }));
}

// La frase sobre cómo venís respecto de quien tenés al lado. null si no estás en el ranking.
export function fraseDeDistancia(participantes, miId) {
  const indice = participantes.findIndex((p) => !!p.id && p.id === miId);
  if (indice < 0) return null;
  if (participantes.length === 1) return 'Por ahora sos la única persona en este ranking.';
  const primero = indice === 0;
  const otro = participantes[primero ? 1 : indice - 1];
  const diferencia = Math.abs((otro.xp ?? 0) - (participantes[indice].xp ?? 0));
  const nombre = `@${nombreDeParticipante(otro)}`;
  if (diferencia === 0) return `Empatás en XP con ${nombre}.`;
  if (primero) return `¡Vas primero! Le llevás ${diferencia} XP a ${nombre}.`;
  const posicion = participantes[indice].posicion ?? indice + 1;
  return `Vas #${posicion}: te separan ${diferencia} XP de ${nombre}.`;
}

// Lo que hay que mandar al editar: solo lo que cambió, o null si no cambió nada.
// Un nombre vacío va como null: el ranking vuelve a mostrar el nombre del grupo.
export function cambiosDelRanking(actual, nombre, esPrivado) {
  const cambios = {};
  const nombreLimpio = nombre.trim();
  if (nombreLimpio !== (actual.nombre ?? '')) cambios.nombre = nombreLimpio || null;
  if (esPrivado !== actual.esPrivado) cambios.esPrivado = esPrivado;
  return Object.keys(cambios).length > 0 ? cambios : null;
}
