// Archivo: src/utils/leccion/cambios.js
// Las prácticas de cambios de acordes (A, B, A, B, A): se aprueban con pasadas "perfectas".
// Una pasada es la secuencia entera sin ningún intento fallido y con cada cambio (de un acorde aprobado
// al siguiente aprobado) en MS_MAXIMO_CAMBIO o menos; el primer acorde de la pasada no tiene límite.
// Si algo sale mal, la pasada vuelve a empezar y las pasadas limpias vuelven a 0.
// Funciones puras: cada una recibe el seguimiento y devuelve uno nuevo, sin modificar el anterior.

export const MS_MAXIMO_CAMBIO = 3000;
export const PASADAS_NECESARIAS = 2;

// Qué pasó con lo último registrado
export const EVENTO = {
  SIGUE: 'sigue', // acierto en el medio de la pasada
  PASADA: 'pasada', // pasada limpia, pero faltan más
  APROBADO: 'aprobado', // ya están todas las pasadas
  REINICIA: 'reinicia', // la pasada vuelve a empezar (ver `motivo`)
};
export const MOTIVO = { LENTO: 'lento', ERROR: 'error' };

// Todos los pasos son acordes, hay al menos dos distintos y nunca dos iguales seguidos
export function esPracticaDeCambios(secuencia) {
  if (!Array.isArray(secuencia) || secuencia.length < 2) return false;
  if (!secuencia.every((paso) => paso?.tipo === 'acorde')) return false;
  if (new Set(secuencia.map((paso) => paso.nombre)).size < 2) return false;
  return secuencia.every((paso, i) => i === 0 || paso.nombre !== secuencia[i - 1].nombre);
}

export function crearSeguimientoCambios({ msMaximoCambio = MS_MAXIMO_CAMBIO, pasadasNecesarias = PASADAS_NECESARIAS } = {}) {
  return {
    msMaximoCambio,
    pasadasNecesarias,
    pasadasLimpias: 0,
    pasadasFalladas: 0,
    ultimoAciertoEn: null, // null: todavía no se aprobó ningún acorde de esta pasada
    aprobado: false,
    evento: null,
    motivo: null, // { tipo: MOTIVO.LENTO, segundos } o { tipo: MOTIVO.ERROR }
  };
}

function reiniciar(seguimiento, motivo) {
  return {
    ...seguimiento,
    pasadasLimpias: 0,
    pasadasFalladas: seguimiento.pasadasFalladas + 1,
    ultimoAciertoEn: null,
    evento: EVENTO.REINICIA,
    motivo,
  };
}

// Se aprobó el paso `indice` (de `total`) en el momento `ahora` (ms)
export function registrarAcierto(seguimiento, { indice, total, ahora }) {
  if (seguimiento.aprobado) return seguimiento;
  const { ultimoAciertoEn, msMaximoCambio } = seguimiento;
  if (indice > 0 && ultimoAciertoEn !== null && ahora - ultimoAciertoEn > msMaximoCambio) {
    return reiniciar(seguimiento, { tipo: MOTIVO.LENTO, segundos: redondearSegundos(ahora - ultimoAciertoEn) });
  }
  if (indice < total - 1) return { ...seguimiento, ultimoAciertoEn: ahora, evento: EVENTO.SIGUE, motivo: null };
  const pasadasLimpias = seguimiento.pasadasLimpias + 1;
  const aprobado = pasadasLimpias >= seguimiento.pasadasNecesarias;
  return {
    ...seguimiento,
    pasadasLimpias,
    ultimoAciertoEn: null,
    aprobado,
    evento: aprobado ? EVENTO.APROBADO : EVENTO.PASADA,
    motivo: null,
  };
}

// Un intento fallido (el acorde no sonó bien): la pasada vuelve a empezar
export function registrarFallo(seguimiento) {
  if (seguimiento.aprobado) return seguimiento;
  return reiniciar(seguimiento, { tipo: MOTIVO.ERROR });
}

// Con un decimal, para que "3,2 s" no se lea como "3 s" (que sí estaría dentro del límite)
function redondearSegundos(ms) {
  return Math.round(ms / 100) / 10;
}

// El aviso que se muestra según lo último que pasó (null si no hay nada que decir)
export function textoDelSeguimiento(seguimiento) {
  const { evento, motivo, pasadasLimpias, pasadasNecesarias } = seguimiento;
  if (evento === EVENTO.REINICIA && motivo?.tipo === MOTIVO.LENTO) {
    return `Ese cambio tardó ${String(motivo.segundos).replace('.', ',')} s: probá de nuevo`;
  }
  if (evento === EVENTO.REINICIA) return 'Ese acorde no sonó bien: empezamos la pasada otra vez';
  if (evento === EVENTO.PASADA) {
    const faltan = pasadasNecesarias - pasadasLimpias;
    return `¡Pasada ${pasadasLimpias} de ${pasadasNecesarias} limpia! ${faltan === 1 ? 'Otra más' : `Faltan ${faltan}`}`;
  }
  return null;
}
