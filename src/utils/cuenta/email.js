// Archivo: src/utils/cuenta/email.js
// Si un email tiene un formato válido (algo@algo.algo). Lógica pura, se prueba en email.test.js.
// No comprueba que la casilla exista: eso lo hace el backend al mandar el correo.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const esEmailValido = (email) => EMAIL_REGEX.test(String(email ?? '').trim());
