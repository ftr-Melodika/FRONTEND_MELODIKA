// Archivo: src/utils/inicio.js
// Lo que muestra el Inicio: los grupos con charla más reciente, el avance en los cursos, el mejor puesto en los
// rankings, los logros conseguidos y el texto de las notificaciones. Lógica pura: se prueba en tests/utils/inicio.test.js.

import { preguntaDePendiente } from './leccion/cursos.js';
import { hayMensajeNuevo } from './social/gruposVistos.js';
import { vistaPrevia } from './social/mensajesChat.js';

export const GRUPOS_EN_INICIO = 3;

// El backend ya manda los grupos ordenados por el mensaje más nuevo (o por cuándo se creó el grupo, si no tiene
// mensajes): alcanza con quedarse con los primeros
export function gruposRecientes(grupos, cantidad = GRUPOS_EN_INICIO) {
  return Array.isArray(grupos) ? grupos.slice(0, cantidad) : [];
}

// Porcentaje de todas las clases de todos los cursos que ya hizo, o null si el resumen no trae los números
export function porcentajeProgreso(resumen) {
  const total = Number(resumen?.totalLecciones);
  const hechas = Number(resumen?.leccionesCompletadas);
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(hechas)) return null;
  return Math.round((Math.min(Math.max(hechas, 0), total) / total) * 100);
}

// El mejor puesto entre los rankings en los que participa: { puesto, nombre }, o null si no tiene ninguno
export function mejorPuesto(rankings) {
  if (!Array.isArray(rankings)) return null;
  let mejor = null;
  rankings.forEach((ranking) => {
    const puesto = Number(ranking?.miPosicion);
    if (!Number.isInteger(puesto) || puesto < 1) return;
    if (!mejor || puesto < mejor.puesto) mejor = { puesto, nombre: ranking.rankingNombre || ranking.grupoNombre || null };
  });
  return mejor;
}

// Cuántos logros consiguió de cuántos (la lista sale de armarLogros, en utils/logros.js)
export function logrosConseguidos(logros) {
  const lista = Array.isArray(logros) ? logros : [];
  return { conseguidos: lista.filter((logro) => logro?.conseguido).length, total: lista.length };
}

export const TIPOS_NOTIFICACION = { SOLICITUDES: 'solicitudes', MENSAJE: 'mensaje', PENDIENTE: 'pendiente' };

// La lista de la ventana de la campanita: primero las solicitudes, después los grupos con mensajes sin ver y
// al final las clases pendientes
export function armarNotificaciones({ cantidadSolicitudes, grupos, vistos, pendientes }) {
  const lista = [];
  if (cantidadSolicitudes > 0) {
    lista.push({ id: 'solicitudes', tipo: TIPOS_NOTIFICACION.SOLICITUDES, titulo: textoNotificaciones(cantidadSolicitudes) });
  }
  (Array.isArray(grupos) ? grupos : []).filter((grupo) => hayMensajeNuevo(grupo, vistos)).forEach((grupo) => {
    lista.push({
      id: `mensaje-${grupo.id}`, tipo: TIPOS_NOTIFICACION.MENSAJE, grupoId: grupo.id,
      titulo: grupo.nombre, detalle: vistaPrevia(grupo.ultimoMensaje),
    });
  });
  (Array.isArray(pendientes) ? pendientes : []).filter((p) => p?.leccionId && p.cursoId).forEach((pendiente) => {
    lista.push({
      id: `pendiente-${pendiente.leccionId}`, tipo: TIPOS_NOTIFICACION.PENDIENTE, pendiente,
      titulo: preguntaDePendiente(pendiente) ?? 'Tenés una clase pendiente', detalle: pendiente.cursoTitulo,
    });
  });
  return lista;
}

// El número de la campanita: cada solicitud, cada grupo con mensajes sin ver y cada clase pendiente
export function contarNotificaciones({ cantidadSolicitudes, grupos, vistos, pendientes }) {
  return Math.max(0, Number(cantidadSolicitudes) || 0) + armarNotificaciones({ grupos, vistos, pendientes }).length;
}

// El aviso de Inicio (solo cuenta las solicitudes de amistad recibidas)
export function textoNotificaciones(cantidad) {
  const n = Math.max(0, Math.floor(Number(cantidad) || 0));
  if (n === 0) return 'No tenés notificaciones nuevas';
  return n === 1 ? 'Tenés 1 solicitud de amistad' : `Tenés ${n} solicitudes de amistad`;
}
