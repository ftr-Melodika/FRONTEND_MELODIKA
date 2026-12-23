// Archivo: src/utils/social/gruposVistos.js
// Lógica pura del puntito de "mensaje nuevo" en la lista de grupos. Se guarda, por grupo, la fecha del último
// mensaje que esta persona ya vio en el chat ({ [grupoId]: fecha }); un grupo tiene algo nuevo si su último
// mensaje es más reciente que esa fecha. Se prueba en gruposVistos.test.js.

const aMs = (fecha) => Date.parse(fecha);

// La primera vez (o con un perfil que nunca guardó nada) lo que ya hay se da por visto: si no, todos los
// grupos con mensajes mostrarían el puntito de golpe
export function lineaBase(grupos) {
  const vistos = {};
  (Array.isArray(grupos) ? grupos : []).forEach((grupo) => {
    if (grupo?.ultimoMensaje?.createdAt) vistos[grupo.id] = grupo.ultimoMensaje.createdAt;
  });
  return vistos;
}

// El mapa con el mensaje visto de ese grupo. Solo avanza: nunca vuelve a una fecha más vieja
export function marcarVisto(vistos, grupoId, createdAt) {
  const actuales = vistos ?? {};
  const anterior = actuales[grupoId];
  if (!createdAt || Number.isNaN(aMs(createdAt))) return actuales;
  if (anterior && aMs(anterior) >= aMs(createdAt)) return actuales;
  return { ...actuales, [grupoId]: createdAt };
}

// ¿El grupo tiene un mensaje que todavía no viste? Sin mapa todavía (cargando) no se avisa nada
export function hayMensajeNuevo(grupo, vistos) {
  if (!vistos) return false;
  const ultimo = grupo?.ultimoMensaje;
  if (!ultimo?.createdAt || ultimo.eliminado) return false;
  const visto = vistos[grupo.id];
  if (!visto) return true;
  return aMs(ultimo.createdAt) > aMs(visto);
}
