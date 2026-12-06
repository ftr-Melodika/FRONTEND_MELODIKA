// Archivo: src/utils/social/mensajesChat.js
// Lógica pura del chat de grupos (sin React): unir listas de mensajes y mostrar la hora.

export const SOLICITUD_ENVIADA = 'Solicitud enviada. Falta que la acepte quien creó el ranking.';

// Cuando el servidor todavía no contestó (o falló) la consulta del ranking
export const SIN_RANKING = { activo: false, unido: false, participantes: [] };

// Agrega mensajes sin repetir: uno recién enviado también puede llegar en la consulta periódica
export function combinar(actuales, nuevos) {
  const ids = new Set(actuales.map((m) => m.id));
  return [...actuales, ...nuevos.filter((m) => !ids.has(m.id))];
}

// Une lo que ya está en pantalla con una página que trajo el servidor, sin repetir y en orden de fecha
// (así, al volver al chat, no se pierden los mensajes anteriores que ya se habían cargado)
export function unirOrdenado(actuales, pagina) {
  const todos = combinar(actuales, pagina);
  return todos
    .map((m, i) => ({ m, i }))
    .sort((a, b) => (new Date(a.m.createdAt) - new Date(b.m.createdAt)) || (a.i - b.i))
    .map(({ m }) => m);
}

// "09:05" a partir de una fecha; texto vacío si la fecha no sirve
export function horaDe(fecha) {
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
