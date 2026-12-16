// Archivo: src/utils/codigosError.js
// Qué significa un error del backend. Si la respuesta trae `codigo`, manda el código; si no (servidor
// actual, que todavía no lo manda), se lee el texto como respaldo.

export const CODIGO_LECCION_YA_COMPLETADA = 'LECCION_YA_COMPLETADA';
export const CODIGO_NO_SOS_MIEMBRO = 'NO_SOS_MIEMBRO';

const TEXTO_LECCION_YA_COMPLETADA = /ya hab[ií]as reclamado|ya fue registrado/i;
// "Tenés que unirte al grupo para ver y enviar mensajes." Otros 403 de las mismas rutas
// ("No tienes permisos para modificar este perfil.", "Acceso denegado") no son una expulsión.
const TEXTO_NO_SOS_MIEMBRO = /unirte al grupo|no sos miembro/i;

// error: el que lanza pedir() ({ message, status, codigo })
export function esExpulsionDeGrupo(error) {
  if (error?.status !== 403) return false;
  if (error.codigo) return error.codigo === CODIGO_NO_SOS_MIEMBRO;
  return TEXTO_NO_SOS_MIEMBRO.test(error.message ?? '');
}

export function esLeccionYaCompletada(error) {
  if (error?.codigo) return error.codigo === CODIGO_LECCION_YA_COMPLETADA;
  return TEXTO_LECCION_YA_COMPLETADA.test(error?.message ?? '');
}
