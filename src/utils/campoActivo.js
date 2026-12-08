// Archivo: src/utils/campoActivo.js
// Qué campo de texto se está escribiendo, para que la barra del teclado muestre su contenido.
// Cada campo publica sus datos al tener el foco y los suelta al perderlo.

export const ALTO_BARRA_TECLADO = 44;

let campo = null;
const oyentes = new Set();

const cambiar = (nuevo) => {
  campo = nuevo;
  oyentes.forEach((oyente) => oyente());
};

export const leerCampoActivo = () => campo;

export function publicarCampo(id, { valor, placeholder, secreto }) {
  cambiar({ id, valor, placeholder, secreto });
}

// Solo suelta si sigue siendo el activo: al pasar de un campo a otro, el nuevo puede publicar antes
export function soltarCampo(id) {
  if (campo?.id === id) cambiar(null);
}

export function suscribirCampoActivo(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

// Lo que se lee en la barra: en un solo renglón, las contraseñas como puntos y, sin texto, la pista
export function vistaDelCampo({ valor, placeholder, secreto }) {
  if (!valor) return { texto: placeholder ?? '', vacio: true };
  const texto = secreto ? '•'.repeat(valor.length) : valor.replace(/\n+/g, ' ');
  return { texto, vacio: false };
}
