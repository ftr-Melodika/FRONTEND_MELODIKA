// Archivo: src/utils/errorUtils.js
// Convierte cualquier error (de axios o de la app) en un texto claro para el alumno, en voseo y sin datos
// técnicos (códigos, rutas, stacks). Es lógica pura y se prueba en errorUtils.test.js.
//
// Criterio "mixto":
// - Sin conexión, servidor caído (5xx, páginas HTML, timeouts) → siempre un texto nuestro.
// - Errores "de negocio" (4xx, por ej. "Ese usuario no existe") → el mensaje del backend, si es apto
//   para mostrar; si parece técnico o no viene, un texto nuestro según el código.

export const TIPOS_ERROR = {
  CONEXION: 'conexion',
  SERVIDOR: 'servidor',
  NEGOCIO: 'negocio',
  DESCONOCIDO: 'desconocido',
};

export const MENSAJES_ERROR = {
  conexion: 'No pudimos conectarnos. Revisá tu conexión a internet y probá de nuevo.',
  servidor: 'Tuvimos un problema de nuestro lado. Probá de nuevo en un rato.',
  desconocido: 'Algo salió mal. Probá de nuevo.',
  // 4xx que llegan sin un mensaje que se pueda mostrar
  400: 'No pudimos completar la acción. Revisá los datos y probá de nuevo.',
  401: 'Tu sesión se cerró. Iniciá sesión de nuevo.',
  403: 'No tenés permiso para hacer esto.',
  404: 'No encontramos lo que buscabas. Puede que ya no exista.',
  409: 'Eso ya estaba hecho. Actualizá la pantalla para ver los cambios.',
  429: 'Hiciste muchos intentos seguidos. Esperá un momento y probá de nuevo.',
};

const LARGO_MAXIMO_MENSAJE = 200;

// Pistas de que un texto es técnico y no está pensado para el alumno
const PATRONES_TECNICOS = [
  /<\s*(!doctype|html)/i,
  /network error/i,
  /timeout of \d+/i,
  /request failed with status/i,
  /status code \d{3}/i,
  /\b(econn\w*|enotfound|etimedout)\b/i,
  /cannot read propert/i,
  /is not a function|is not defined|undefined|\bnull\b/i,
  /\b(sql|postgres|supabase|prisma|jwt|json|stack|exception|violates|duplicate key|syntax)\b/i,
  /\/api\/|https?:\/\//i,
  /\[object object\]/i,
  /^\s*(error|typeerror|referenceerror)\s*:/i,
  /\b[a-z]+[A-Z][a-zA-Z]*\b/, // nombres de campos internos (refreshToken, esPrivado, destinoId)
  /\b(true|false)\b|'[a-z]+'/, // validaciones pensadas para quien programa ("debe ser true o false", 'aceptar')
  /unexpected token|entity too large/i, // textos en inglés de Express
];

export function esMensajeApto(texto) {
  if (typeof texto !== 'string') return false;
  const limpio = texto.trim();
  if (!limpio || limpio.length > LARGO_MAXIMO_MENSAJE) return false;
  return !PATRONES_TECNICOS.some((patron) => patron.test(limpio));
}

// Quién sabe si el celular tiene internet (queryClient.js registra NetInfo). Este archivo no lo importa
// para seguir siendo lógica pura; sin detector registrado, una falta de respuesta cuenta como "sin conexión".
let detectorInternet = null;
export function registrarDetectorInternet(detector) {
  detectorInternet = typeof detector === 'function' ? detector : null;
}
const hayInternet = () => detectorInternet?.() === true;

const esHtml = (data) => typeof data === 'string' && /<\s*(!doctype|html)/i.test(data);

// 'conexion' | 'servidor' | 'negocio' | 'desconocido'
export function clasificarError(error) {
  if (!error) return TIPOS_ERROR.DESCONOCIDO;
  if (error.tipo && Object.values(TIPOS_ERROR).includes(error.tipo)) return error.tipo; // Ya clasificado (ver crearErrorApp)
  const { response } = error;
  if (response) {
    if (response.status >= 500 || esHtml(response.data)) return TIPOS_ERROR.SERVIDOR;
    if (response.status >= 400) return TIPOS_ERROR.NEGOCIO;
    return TIPOS_ERROR.DESCONOCIDO;
  }
  // Pidió pero nunca llegó respuesta: sin internet, servidor apagado o timeout.
  // Si el celular tiene internet, el problema es el servidor y no la conexión del alumno.
  if (error.request || error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
    return hayInternet() ? TIPOS_ERROR.SERVIDOR : TIPOS_ERROR.CONEXION;
  }
  return TIPOS_ERROR.DESCONOCIDO;
}

const mensajeDelBackend = (data) => {
  if (!data || typeof data !== 'object') return null;
  if (esMensajeApto(data.message)) return data.message.trim();
  if (esMensajeApto(data.error)) return data.error.trim();
  return null;
};

export const getErrorMessage = (error) => {
  const tipo = clasificarError(error);
  if (tipo === TIPOS_ERROR.CONEXION || tipo === TIPOS_ERROR.SERVIDOR) return MENSAJES_ERROR[tipo];
  if (tipo === TIPOS_ERROR.NEGOCIO) {
    const status = error.response?.status;
    return mensajeDelBackend(error.response?.data) || MENSAJES_ERROR[status] || MENSAJES_ERROR[400];
  }
  // Errores de la app (los services tiran textos propios, ya pensados para el alumno)
  return esMensajeApto(error?.message) ? error.message.trim() : MENSAJES_ERROR.desconocido;
};

// El Error que lanzan los services: texto listo para mostrar y, aparte, lo que la app necesita para decidir
// (status HTTP, tipo de error y el código que manda el backend, ej. EMAIL_NO_CONFIRMADO)
export function crearErrorApp(error) {
  if (error?.esErrorApp) return error;
  return Object.assign(new Error(getErrorMessage(error)), {
    esErrorApp: true,
    tipo: clasificarError(error),
    status: error?.response?.status ?? error?.status,
    codigo: error?.response?.data?.codigo ?? error?.codigo,
  });
}

// El nombre con el que lo usa api/pedir.js
export const errorDeServidor = crearErrorApp;

// Para React Query: no reintenta lo que va a volver a fallar igual (los 4xx), sí la conexión y el servidor
export const MAX_REINTENTOS = 1;
export function debeReintentar(cantidadFallos, error) {
  if (cantidadFallos >= MAX_REINTENTOS) return false;
  return clasificarError(error) !== TIPOS_ERROR.NEGOCIO;
}
