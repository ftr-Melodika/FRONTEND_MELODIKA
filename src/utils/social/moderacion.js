// Archivo: src/utils/social/moderacion.js
// Denuncias y bloqueos, sin React.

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
export const DIAS_COPIA_DENUNCIA = 90;

// Solo desde mensajes escritos por otra persona que todavía existe
export function sePuedeModerar(mensaje) {
  return !!mensaje && !mensaje.eliminado && !mensaje.esMio && !!mensaje.remitente && mensaje.tipo !== 'invitacion_ranking';
}

// Al bloquear a alguien sus mensajes se van enseguida (el servidor ya no los manda)
export function quitarMensajesDe(mensajes, perfilId) {
  return mensajes.filter((m) => m.remitente?.id !== perfilId);
}

// En la lista de bloqueados, un perfil eliminado llega sin nombre ni usuario
export function nombreDeBloqueado({ nombre, username }) {
  return nombre || (username ? `@${username}` : 'Perfil eliminado');
}
