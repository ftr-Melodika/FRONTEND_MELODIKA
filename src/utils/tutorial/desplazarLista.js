// Archivo: src/utils/tutorial/desplazarLista.js
// Cuánto desplazar una lista (el menú lateral) para que se vea entera la opción que explica el tutorial.
// Si ya se ve, no se mueve; si no, se mueve lo justo. Se prueba en desplazarLista.test.js.

export const MARGEN_LISTA = 12; // Aire entre la opción y el borde de la lista (ahí va el marco del hueco)

// opcion: { y, alto } dentro del contenido. altoLista: lo visible. actual: cuánto está desplazada ahora.
// altoContenido (opcional): el alto de todo el contenido; la lista no puede bajar más que eso.
// Devuelve el desplazamiento nuevo, o null si no hace falta mover la lista.
export function desplazamientoParaVer({ opcion, altoLista, actual, altoContenido = Infinity }) {
  const arriba = opcion.y - MARGEN_LISTA;
  const abajo = opcion.y + opcion.alto + MARGEN_LISTA;
  if (arriba >= actual && abajo <= actual + altoLista) return null;
  if (arriba < actual) return Math.max(0, arriba);
  return Math.max(0, Math.min(abajo - altoLista, altoContenido - altoLista));
}
