// Archivo: src/utils/social/mensajesChat.js
// Lógica pura del chat de grupos (sin React): unir listas de mensajes, textos y la hora.
import { clasificarError, TIPOS_ERROR } from '../errorUtils.js';

export const SOLICITUD_ENVIADA = 'Solicitud enviada. Falta que la acepte quien creó el ranking.';

// Cuando el servidor todavía no contestó (o falló) la consulta del ranking
export const SIN_RANKING = { activo: false, unido: false, participantes: [] };

// Agrega mensajes sin repetir: uno recién enviado también puede llegar en la consulta periódica
export function combinar(actuales, nuevos) {
  const ids = new Set(actuales.map((m) => m.id));
  return [...actuales, ...nuevos.filter((m) => !ids.has(m.id))];
}

// Lo que se muestra en el lugar de un mensaje de quien eliminó su cuenta o su perfil. El backend
// conserva el mensaje (eliminado: true) pero sin autor ni texto.
export const USUARIO_ELIMINADO = 'Usuario eliminado';
export const MENSAJE_ELIMINADO = 'Mensaje eliminado';

// El renglón del último mensaje en la lista de grupos
export function vistaPrevia(ultimoMensaje) {
  if (!ultimoMensaje) return 'Todavía no hay mensajes';
  if (ultimoMensaje.eliminado) return `${USUARIO_ELIMINADO}: ${MENSAJE_ELIMINADO}`;
  return `${ultimoMensaje.remitenteNombre || 'Usuario'}: ${ultimoMensaje.contenido}`;
}

// El backend responde 403 con codigo NO_SOS_MIEMBRO al pedir un grupo (o sus mensajes) del que ya no sos
// miembro. Los otros 403 de esas rutas (permisos de admin, chat cerrado) no son una expulsión.
export const CODIGO_NO_SOS_MIEMBRO = 'NO_SOS_MIEMBRO';
export const esExpulsion = (error) => error?.codigo === CODIGO_NO_SOS_MIEMBRO;

// El aviso chico arriba del chat cuando falla la consulta periódica (se sigue intentando sola).
// Solo dice "sin conexión" si de verdad no hubo conexión: si el que falla es el servidor, lo dice distinto.
export const AVISO_CHAT_SIN_CONEXION = 'Sin conexión: reintentando...';
export const AVISO_CHAT_SIN_ACTUALIZAR = 'No pudimos actualizar el chat: reintentando...';
export const avisoFallaConsulta = (error) =>
  clasificarError(error) === TIPOS_ERROR.CONEXION ? AVISO_CHAT_SIN_CONEXION : AVISO_CHAT_SIN_ACTUALIZAR;

// "09:05" a partir de una fecha; texto vacío si la fecha no sirve
export function horaDe(fecha) {
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
