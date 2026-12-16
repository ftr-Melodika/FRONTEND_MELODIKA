// Archivo: src/api/encabezados.js
// Encabezados que lleva todo pedido al backend, también los que no pasan por axiosClient.

// Evita la página de advertencia de ngrok (si no, devuelve HTML en vez de JSON)
export const ENCABEZADO_NGROK = { 'ngrok-skip-browser-warning': 'true' };
