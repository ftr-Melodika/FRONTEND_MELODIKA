// Archivo: src/utils/tutorial/posicionCartelito.js
// Dónde va el cartelito del tutorial: al lado de lo iluminado (el "hueco"), del lado donde entre,
// sin salirse de la pantalla. Todo en puntos de pantalla, con el origen arriba a la izquierda.
// Se prueba en posicionCartelito.test.js.

export const MARGEN_BORDE = 10; // Distancia mínima del cartelito a los bordes de la pantalla
export const SEPARACION = 14; // Del hueco al cartelito (ahí va la flechita)
export const RELLENO_HUECO = 6; // Cuánto se agranda el hueco alrededor del objetivo
const MARGEN_FLECHA = 18; // La flechita no llega a las esquinas redondeadas del cartelito

// Lados en orden de preferencia: la app es apaisada y casi todo está arriba (encabezado) o en el medio
const LADOS = ['abajo', 'arriba', 'derecha', 'izquierda'];

const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), Math.max(minimo, maximo));

// El hueco un poco más grande que el objetivo, sin salirse de la pantalla
export function agrandarHueco(hueco, pantalla, relleno = RELLENO_HUECO) {
  const x = Math.max(0, hueco.x - relleno);
  const y = Math.max(0, hueco.y - relleno);
  return {
    x,
    y,
    ancho: Math.min(pantalla.ancho, hueco.x + hueco.ancho + relleno) - x,
    alto: Math.min(pantalla.alto, hueco.y + hueco.alto + relleno) - y,
  };
}

function centrado(pantalla, cartelito) {
  return {
    left: Math.max(MARGEN_BORDE, (pantalla.ancho - cartelito.ancho) / 2),
    top: Math.max(MARGEN_BORDE, (pantalla.alto - cartelito.alto) / 2),
    lado: null,
    flecha: null,
  };
}

function entra(lado, hueco, pantalla, cartelito) {
  const necesario = (lado === 'abajo' || lado === 'arriba' ? cartelito.alto : cartelito.ancho) + SEPARACION + MARGEN_BORDE;
  const espacio = {
    abajo: pantalla.alto - (hueco.y + hueco.alto),
    arriba: hueco.y,
    derecha: pantalla.ancho - (hueco.x + hueco.ancho),
    izquierda: hueco.x,
  }[lado];
  return espacio >= necesario;
}

// hueco: { x, y, ancho, alto } o null (sin objetivo: el cartelito va al centro, sin flecha)
// pantalla y cartelito: { ancho, alto }
// Devuelve { left, top, lado, flecha }: `lado` es dónde queda el cartelito respecto del hueco y
// `flecha`, a qué distancia del borde del cartelito va la flechita que apunta al hueco.
export function posicionCartelito({ hueco, pantalla, cartelito }) {
  if (!hueco) return centrado(pantalla, cartelito);
  const lado = LADOS.find((l) => entra(l, hueco, pantalla, cartelito));
  if (!lado) return centrado(pantalla, cartelito);

  const centroX = hueco.x + hueco.ancho / 2;
  const centroY = hueco.y + hueco.alto / 2;

  if (lado === 'abajo' || lado === 'arriba') {
    const left = limitar(centroX - cartelito.ancho / 2, MARGEN_BORDE, pantalla.ancho - cartelito.ancho - MARGEN_BORDE);
    const top = lado === 'abajo' ? hueco.y + hueco.alto + SEPARACION : hueco.y - SEPARACION - cartelito.alto;
    return { left, top, lado, flecha: limitar(centroX - left, MARGEN_FLECHA, cartelito.ancho - MARGEN_FLECHA) };
  }

  const top = limitar(centroY - cartelito.alto / 2, MARGEN_BORDE, pantalla.alto - cartelito.alto - MARGEN_BORDE);
  const left = lado === 'derecha' ? hueco.x + hueco.ancho + SEPARACION : hueco.x - SEPARACION - cartelito.ancho;
  return { left, top, lado, flecha: limitar(centroY - top, MARGEN_FLECHA, cartelito.alto - MARGEN_FLECHA) };
}

// Para los pasos sin oscuro (se mira la pantalla entera): el cartelito va abajo a la derecha, sin flecha
export function posicionEnEsquina({ pantalla, cartelito }) {
  return {
    left: Math.max(MARGEN_BORDE, pantalla.ancho - cartelito.ancho - MARGEN_BORDE),
    top: Math.max(MARGEN_BORDE, pantalla.alto - cartelito.alto - MARGEN_BORDE),
    lado: null,
    flecha: null,
  };
}
