// Dirección del backend (SIEMPRE terminando en /api). En main va la publicada: es la que usa el build de la tienda.
// Para probar con el backend en la propia compu, activar una de las otras sin subir ese cambio: va la IP de la
// compu en la red wifi (el celular tiene que estar en la misma wifi).

const SERVER_URL = 'https://api.melodika.app/api'; // Producción (Render)
//const SERVER_URL = 'http://192.168.1.23:3000/api'; // Backend en la compu de Federico (wifi)
//const SERVER_URL = 'http://localhost:3000/api'; // Por cable USB: adb reverse tcp:3000 tcp:3000
//const SERVER_URL = 'http://192.168.0.232:3000/api'; // IP gasti
//const SERVER_URL = 'https://corroding-confused-polka.ngrok-free.dev/api'; // ngrok gasti
//const SERVER_URL = 'https://compile-upturned-greedily.ngrok-free.dev/api'; // Ngrok Juanma
//const SERVER_URL = 'https://national-retake-exquisite.ngrok-free.dev/api'; // IP IVO

export const BASE_URL = `${SERVER_URL}`;

// Página de términos y condiciones en la web
export const URL_TERMINOS = 'https://melodika.app/terminos';
// Política de privacidad (Google pide que se pueda leer también desde la app)
export const URL_PRIVACIDAD = 'https://melodika.app/privacidad';

// Dirección pública del proyecto de Supabase (no es un secreto): de acá sale la pantalla de Google
export const SUPABASE_URL = 'https://vfjyxlggrwqwavokuqfe.supabase.co';

export const ENDPOINTS = {
  // Cuentas
  // Página de Google (la sirve Supabase, no el backend): vuelve a la app en `redirectTo`
  autorizarGoogle: (redirectTo) => `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`,
  login: `${BASE_URL}/cuentas/login`,
  cuentaActual: `${BASE_URL}/cuentas/yo`,
  // GET: si la cuenta aceptó la versión vigente de los términos. POST { version }: aceptarlos
  terminos: `${BASE_URL}/cuentas/terminos`,
  refresh: `${BASE_URL}/cuentas/refresh`,
  logout: `${BASE_URL}/cuentas/logout`,
  register: `${BASE_URL}/cuentas/registrar`,
  // Manda de nuevo el mail para confirmar la cuenta (la página del link la sirve el backend)
  reenviarConfirmacion: `${BASE_URL}/cuentas/email/reenviar`,
  cambiarPassword: `${BASE_URL}/cuentas/yo/password`,
  // Manda el mail con el link para elegir una contraseña nueva (la página del link la sirve el backend)
  recuperarPassword: `${BASE_URL}/cuentas/password/recuperar`,
  eliminarCuenta: `${BASE_URL}/cuentas/yo`,

  // Perfiles
  crearPerfil: `${BASE_URL}/perfiles`,
  obtenerPerfiles: `${BASE_URL}/perfiles`,
  perfilPorId: (id) => `${BASE_URL}/perfiles/${id}`,
  racha: (id) => `${BASE_URL}/perfiles/${id}/racha`,
  mensajes: (id) => `${BASE_URL}/perfiles/${id}/mensajes`,

  // Social (id = perfil activo)
  perfilSocial: (id, otroId) => `${BASE_URL}/perfiles/${id}/social/${otroId}`,
  solicitudes: (id) => `${BASE_URL}/perfiles/${id}/solicitudes`,
  solicitudesConteo: (id) => `${BASE_URL}/perfiles/${id}/solicitudes/conteo`,
  solicitud: (id, amistadId) => `${BASE_URL}/perfiles/${id}/solicitudes/${amistadId}`,
  amistad: (id, amistadId) => `${BASE_URL}/perfiles/${id}/amistades/${amistadId}`,
  amigos: (id) => `${BASE_URL}/perfiles/${id}/amigos`,
  invitacion: (id) => `${BASE_URL}/perfiles/${id}/invitacion`,
  invitacionRegenerar: (id) => `${BASE_URL}/perfiles/${id}/invitacion/regenerar`,
  invitacionPorToken: (id, token) => `${BASE_URL}/perfiles/${id}/invitacion/${encodeURIComponent(token)}`,
  grupos: (id) => `${BASE_URL}/perfiles/${id}/grupos`,
  grupo: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}`,
  // Solo admins: agregar, sacar y nombrar o quitar admins
  grupoMiembros: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/miembros`,
  grupoMiembro: (id, grupoId, miembroId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/miembros/${miembroId}`,
  grupoMiembroAdmin: (id, grupoId, miembroId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/miembros/${miembroId}/admin`,
  grupoAjustes: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ajustes`,
  gruposMios: (id) => `${BASE_URL}/perfiles/${id}/grupos/mios`,
  grupoSalir: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/salir`,
  grupoMensajes: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/mensajes`,

  // Denunciar y bloquear (el bloqueo vale para toda la cuenta)
  denunciaMensaje: (id, grupoId, mensajeId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/mensajes/${mensajeId}/denuncia`,
  denunciaPerfil: (id, otroId) => `${BASE_URL}/perfiles/${id}/denuncias/${otroId}`,
  bloqueados: (id) => `${BASE_URL}/perfiles/${id}/bloqueados`,
  bloqueado: (id, otroId) => `${BASE_URL}/perfiles/${id}/bloqueados/${otroId}`,

  // Rankings: uno por grupo, al que cada miembro entra aceptando la invitación
  rankings: (id) => `${BASE_URL}/perfiles/${id}/rankings`,
  rankingGrupo: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ranking`,
  rankingAceptar: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ranking/aceptar`,
  rankingSalir: (id, grupoId) => `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ranking/salir`,
  rankingSolicitud: (id, grupoId, solicitanteId) =>
    `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ranking/solicitudes/${solicitanteId}`,
  rankingSolicitudAceptar: (id, grupoId, solicitanteId) =>
    `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ranking/solicitudes/${solicitanteId}/aceptar`,
  rankingParticipante: (id, grupoId, participanteId) =>
    `${BASE_URL}/perfiles/${id}/grupos/${grupoId}/ranking/participantes/${participanteId}`,

  // Cursos
  cursos: (perfilId) => `${BASE_URL}/cursos/perfil/${perfilId}`,
  progreso: (perfilId) => `${BASE_URL}/cursos/perfil/${perfilId}/progreso`,
  cursoDetalle:(perfilId, cursoId) => `${BASE_URL}/cursos/perfil/${perfilId}/curso/${cursoId}`,
  completarLeccion: (perfilId, cursoId, leccionId) =>
    `${BASE_URL}/cursos/perfil/${perfilId}/curso/${cursoId}/lecciones/${leccionId}/completar`,
  // Clases salteadas (o de cejilla que no salió) que quedan por hacer, y "Más tarde" en el aviso de Inicio
  pendientes: (perfilId) => `${BASE_URL}/cursos/perfil/${perfilId}/pendientes`,
  posponerPendiente: (perfilId, leccionId) => `${BASE_URL}/cursos/perfil/${perfilId}/pendientes/${leccionId}/posponer`,

  // Canciones de la sección Canciones (y de las clases finales de los cursos)
  canciones: `${BASE_URL}/canciones`,
  cancion: (id) => `${BASE_URL}/canciones/${encodeURIComponent(id)}`,
  // Canciones favoritas del perfil (GET: lista de ids; POST / DELETE sobre una canción)
  cancionesFavoritas: (perfilId) => `${BASE_URL}/canciones/perfil/${perfilId}/favoritas`,
  cancionFavorita: (perfilId, id) => `${BASE_URL}/canciones/perfil/${perfilId}/${encodeURIComponent(id)}/favorita`,
  // Estrellas (el mejor resultado) del perfil en cada canción
  cancionesEstrellas: (perfilId) => `${BASE_URL}/canciones/perfil/${perfilId}/estrellas`,
  cancionEstrellas: (perfilId, id) => `${BASE_URL}/canciones/perfil/${perfilId}/${encodeURIComponent(id)}/estrellas`,
};
