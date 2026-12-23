// Archivo: src/utils/fuentePorPeso.js
// Elige qué archivo de letra usar según el grosor (`fontWeight`) de un estilo de React Native.
// La app usa dos letras: Montserrat en los títulos y Lato en el resto de los textos.
// Cada grosor es un archivo aparte con su propio nombre de familia: si se pidiera "Lato" con
// fontWeight 'bold', Android e iOS inventarían una negrita falsa. Por eso el componente `Texto` traduce
// el grosor al nombre de la familia que corresponde.

export const MONTSERRAT_SEMIBOLD = 'Montserrat-SemiBold';
export const MONTSERRAT_BOLD = 'Montserrat-Bold';

// Lato no tiene grosores 500, 600 ni 800: se usa el más parecido de estos tres
export const LATO_REGULAR = 'Lato-Regular';
export const LATO_BOLD = 'Lato-Bold';
export const LATO_BLACK = 'Lato-Black';

const FAMILIAS_TITULO = [MONTSERRAT_SEMIBOLD, MONTSERRAT_BOLD];

const PESO_NORMAL = 400;
const PESO_SEMIBOLD = 600;
const PESO_NEGRITA = 700;
const PESO_EXTRABOLD = 800;

const PESOS_CON_NOMBRE = { normal: PESO_NORMAL, bold: PESO_NEGRITA };

// Pasa el fontWeight (undefined, 'normal', 'bold', '100'…'900' o número) a un número.
// Lo que no se entiende se toma como normal.
function pesoNumerico(fontWeight) {
  if (fontWeight === undefined || fontWeight === null) return PESO_NORMAL;
  if (typeof fontWeight === 'string' && PESOS_CON_NOMBRE[fontWeight] !== undefined) {
    return PESOS_CON_NOMBRE[fontWeight];
  }
  const numero = Number(fontWeight);
  return Number.isFinite(numero) ? numero : PESO_NORMAL;
}

// La letra de los textos (Lato)
export function fuentePorPeso(fontWeight) {
  const peso = pesoNumerico(fontWeight);
  if (peso < PESO_SEMIBOLD) return LATO_REGULAR;
  if (peso < PESO_EXTRABOLD) return LATO_BOLD;
  return LATO_BLACK;
}

// La letra de los títulos (Montserrat): negrita, salvo que se pida un grosor menor
export function fuenteTituloPorPeso(fontWeight) {
  if (fontWeight === undefined || fontWeight === null) return MONTSERRAT_BOLD;
  return pesoNumerico(fontWeight) < PESO_NEGRITA ? MONTSERRAT_SEMIBOLD : MONTSERRAT_BOLD;
}

export function esFamiliaTitulo(fontFamily) {
  return FAMILIAS_TITULO.includes(fontFamily);
}
