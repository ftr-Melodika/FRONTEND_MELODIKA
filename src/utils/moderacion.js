// Archivo: src/utils/moderacion.js
// Denuncias y bloqueos del chat, sin React.

// Los ids tienen que coincidir con los que acepta el backend
export const MOTIVOS_DENUNCIA = [
  { id: 'spam', titulo: 'Spam o publicidad' },
  { id: 'acoso', titulo: 'Acoso o insultos' },
  { id: 'odio', titulo: 'Discurso de odio' },
  { id: 'sexual', titulo: 'Contenido sexual' },
  { id: 'violencia', titulo: 'Violencia o amenazas' },
  { id: 'otro', titulo: 'Otro motivo' },
];

export const MAXIMO_DETALLE_DENUNCIA = 500;

// Al bloquear a alguien, sus mensajes desaparecen enseguida (el servidor ya no los manda)
export function quitarMensajesDe(mensajes, perfilId) {
  return mensajes.filter((m) => m.remitente?.id !== perfilId);
}

// Solo se denuncia o bloquea desde mensajes de otra persona que todavía existe
export function sePuedeModerar(mensaje) {
  return !!mensaje && !mensaje.esMio && !!mensaje.remitente && mensaje.tipo !== 'invitacion_ranking';
}
