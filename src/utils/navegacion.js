// Archivo: src/utils/navegacion.js
// Cómo queda el historial de pantallas (lo que recorre "atrás"). Lógica pura: se prueba en navegacion.test.js.

const PANTALLA_INICIO = 'Home';

// Al ir a una pantalla desde el menú lateral (o desde un logro) queda Inicio + esa pantalla: así
// "atrás" siempre lleva a Inicio. Si Inicio ya estaba abierto se conserva (con el curso que se veía).
export function estadoDesdeMenu(rutas, destino, params) {
  const inicio = rutas.find((ruta) => ruta.name === PANTALLA_INICIO) ?? { name: PANTALLA_INICIO };
  const routes = destino === PANTALLA_INICIO ? [inicio] : [inicio, { name: destino, params }];
  return { index: routes.length - 1, routes };
}
