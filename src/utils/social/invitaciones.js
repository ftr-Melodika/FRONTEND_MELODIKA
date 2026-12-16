// Archivo: src/utils/social/invitaciones.js
// Links de invitación de amistad: melodika://invitar/<token>
// (en Expo Go llega como exp://host/--/invitar/<token>, por eso solo buscamos el tramo "invitar/<token>").

const PATRON_TOKEN = /(?:^|\/)invitar\/([A-Za-z0-9_-]{16,64})(?:[/?#]|$)/;

// Devuelve el token del link, o null si la URL no es una invitación.
export function extraerTokenInvitacion(url) {
  if (typeof url !== 'string') return null;
  return url.match(PATRON_TOKEN)?.[1] ?? null;
}

// Al llegar un link primero se elige quién está usando el celular. Si la elección de perfil ya está
// en el historial (con o sin otra pantalla encima, ej. creando un perfil) no hace falta moverse.
export function hayQueVolverAElegirPerfil(nombresDePantallas) {
  return nombresDePantallas.length > 0 && !nombresDePantallas.includes('SelectUser');
}

// Historial después de elegir el perfil: Inicio y, si había una invitación esperando, la invitación encima
export function estadoTrasElegirPerfil(token, paramsInicio) {
  const routes = [{ name: 'Home', params: paramsInicio }];
  if (token) routes.push({ name: 'InvitacionAmigo', params: { token } });
  return { index: routes.length - 1, routes };
}

// Texto para compartir por WhatsApp, etc.
export function mensajeInvitacion(nombre, url) {
  return `${nombre} te invita a ser su amigo en Melodika. Abrí este link: ${url}`;
}
