// Archivo: src/utils/cuenta/terminos.js
// Si hay que pedirle a la cuenta que acepte los términos, según lo que dice el servidor y lo último que se
// guardó en el celular. Lo usa hooks/cuenta/useTerminos.js.

export const ESTADOS_TERMINOS = { CARGANDO: 'cargando', PEDIR: 'pedir', ERROR: 'error', PASAR: 'pasar' };

export const claveTerminos = (cuentaId) => `terminosAceptados:${cuentaId}`;

// datos: lo que respondió el servidor ({ aceptados, versionVigente }) o undefined
// guardado: true si en este celular ya constaba que aceptó; undefined mientras se lee
// fallo: true si el pedido al servidor falló
export function decidirTerminos({ datos, guardado, fallo }) {
  // La respuesta del servidor manda: con una versión nueva de los términos se vuelven a pedir
  if (datos) return datos.aceptados ? ESTADOS_TERMINOS.PASAR : ESTADOS_TERMINOS.PEDIR;
  if (guardado === undefined) return ESTADOS_TERMINOS.CARGANDO;
  // Sin internet o con el servidor caído, quien ya aceptó entra igual
  if (guardado) return ESTADOS_TERMINOS.PASAR;
  return fallo ? ESTADOS_TERMINOS.ERROR : ESTADOS_TERMINOS.CARGANDO;
}
