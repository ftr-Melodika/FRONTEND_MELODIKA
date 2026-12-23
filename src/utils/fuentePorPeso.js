// Archivo: src/utils/fuentePorPeso.js
// Elige qué archivo de Montserrat usar según el grosor (`fontWeight`) de un estilo de React Native.
// Cada grosor de Montserrat es un archivo aparte con su propio nombre de familia: si se pidiera
// "Montserrat" con fontWeight 'bold', Android e iOS inventarían una negrita falsa. Por eso el componente
// `Texto` traduce el grosor al nombre de la familia que corresponde.

export const MONTSERRAT_REGULAR = 'Montserrat-Regular';
export const MONTSERRAT_MEDIUM = 'Montserrat-Medium';
export const MONTSERRAT_SEMIBOLD = 'Montserrat-SemiBold';
export const MONTSERRAT_BOLD = 'Montserrat-Bold';
export const MONTSERRAT_EXTRABOLD = 'Montserrat-ExtraBold';

export const FAMILIAS_MONTSERRAT = [
  MONTSERRAT_REGULAR,
  MONTSERRAT_MEDIUM,
  MONTSERRAT_SEMIBOLD,
  MONTSERRAT_BOLD,
  MONTSERRAT_EXTRABOLD,
];

const PESO_NORMAL = 400;
const PESO_NEGRITA = 700;
const PESO_MEDIUM = 500;
const PESO_SEMIBOLD = 600;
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

export function fuentePorPeso(fontWeight) {
  const peso = pesoNumerico(fontWeight);
  if (peso < PESO_MEDIUM) return MONTSERRAT_REGULAR;
  if (peso < PESO_SEMIBOLD) return MONTSERRAT_MEDIUM;
  if (peso < PESO_NEGRITA) return MONTSERRAT_SEMIBOLD;
  if (peso < PESO_EXTRABOLD) return MONTSERRAT_BOLD;
  return MONTSERRAT_EXTRABOLD;
}

export function esFamiliaMontserrat(fontFamily) {
  return FAMILIAS_MONTSERRAT.includes(fontFamily);
}
