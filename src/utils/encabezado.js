// Archivo: src/utils/encabezado.js
// Dónde va el título de un encabezado: al centro de la pantalla, sin importar cuánto ocupen los botones de cada
// lado. Si en un celular angosto no entra justo en el centro sin tapar los botones, se corre lo mínimo hacia el
// lado con más lugar. Todo en puntos, medido desde el borde izquierdo de la barra. Se prueba en encabezado.test.js.

const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), Math.max(minimo, maximo));

// ancho: el de la barra entera
// izquierda: lo mínimo que ocupa el lado izquierdo (el botón del menú; un saludo al lado se puede achicar)
// derecha: lo que ocupa el lado derecho (sus botones no se achican)
// centro: lo que ocupa el título (ya limitado a `anchoMaximo`)
// separacion: el espacio mínimo entre el título y cada lado
// Devuelve { anchoMaximo, left, anchoIzquierda }: el máximo que puede ocupar el título, dónde empieza y cuánto
// puede ocupar como mucho el lado izquierdo sin meterse debajo del título.
export function ubicarTitulo({ ancho, izquierda, derecha, centro, separacion }) {
  const anchoMaximo = Math.max(0, ancho - izquierda - derecha - 2 * separacion);
  const enElCentro = (ancho - centro) / 2;
  const left = limitar(enElCentro, izquierda + separacion, ancho - derecha - separacion - centro);
  return { anchoMaximo, left, anchoIzquierda: Math.max(izquierda, left - separacion) };
}
