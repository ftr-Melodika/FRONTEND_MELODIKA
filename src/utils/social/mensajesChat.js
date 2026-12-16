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

// Une lo que ya está en pantalla con una página que trajo el servidor, sin repetir y en orden de fecha
// (así, al volver al chat, no se pierden los mensajes anteriores que ya se habían cargado)
export function unirOrdenado(actuales, pagina) {
  const todos = combinar(actuales, pagina);
  return todos
    .map((m, i) => ({ m, i }))
    .sort((a, b) => (new Date(a.m.createdAt) - new Date(b.m.createdAt)) || (a.i - b.i))
    .map(({ m }) => m);
}

const LIMITE_NUEVOS = 100; // El máximo que entrega el backend por pedido
const MAXIMO_PAGINAS = 20; // Tope por tanda: lo que falte lo trae la consulta siguiente

// Todo lo que llegó después de un mensaje. El backend no avisa si quedan más, así que se sigue pidiendo
// mientras la página venga llena. pedirPagina(params) devuelve la lista de mensajes (de viejo a nuevo).
export async function traerPosteriores(pedirPagina, despuesDe, { limite = LIMITE_NUEVOS, maximoPaginas = MAXIMO_PAGINAS } = {}) {
  const todos = [];
  let marcador = despuesDe;
  for (let pagina = 0; pagina < maximoPaginas; pagina += 1) {
    const mensajes = await pedirPagina({ despues: marcador, limit: limite });
    todos.push(...mensajes);
    if (mensajes.length < limite) break;
    marcador = mensajes[mensajes.length - 1].id;
  }
  return todos;
}

export const hayInvitacionARanking = (mensajes) => mensajes.some((m) => m.tipo === 'invitacion_ranking');

// Qué queda en la caja de texto cuando el servidor confirma el envío.
// siguioDesdeLoEnviado: mientras se enviaba solo se agregó texto al final (no se borró ni se reescribió):
// se quita lo ya enviado. Si no, lo que hay es un mensaje nuevo y queda entero.
export function textoTrasEnviar(actual, enviado, siguioDesdeLoEnviado) {
  return siguioDesdeLoEnviado ? actual.slice(enviado.length).trimStart() : actual;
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
