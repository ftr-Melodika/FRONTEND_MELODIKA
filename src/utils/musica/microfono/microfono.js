// Archivo: src/utils/musica/microfono/microfono.js
// Los estados en los que el micrófono no se puede usar (ver useMicrofono) y lo que se dice en cada uno.
// Es lógica pura: se prueba en microfono.test.js.

const ESTADOS_CAIDOS = ['sin-permiso', 'no-disponible', 'error'];

// Sin permiso, sin soporte o con falla: sin micrófono no hay forma de aprobar un ejercicio
export const microfonoCaido = (estado) => ESTADOS_CAIDOS.includes(estado);

export const AVISO_ABRIENDO_MICROFONO = 'Abriendo el micrófono…';
export const MENSAJE_NO_DISPONIBLE = 'En este dispositivo no podemos usar el micrófono.';
export const MENSAJE_NO_SE_PUDO_ABRIR = 'No pudimos abrir el micrófono.';

// El mensaje de cada estado caído en un ejercicio. `queEscucha`: 'tus notas', 'tus golpes'…
// Con `puedePreguntar` el celular todavía deja pedir el permiso: no hace falta mandar a los ajustes.
export const mensajesDeEjercicio = (queEscucha, { puedePreguntar = false } = {}) => ({
  'sin-permiso': `Necesitamos el micrófono para escuchar ${queEscucha}.${puedePreguntar ? '' : ' Activalo en los ajustes del celular.'}`,
  'no-disponible': MENSAJE_NO_DISPONIBLE,
  error: `${MENSAJE_NO_SE_PUDO_ABRIR} Probá salir y volver a entrar.`,
});
