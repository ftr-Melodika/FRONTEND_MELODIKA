// Archivo: src/utils/tutorial/hueco.js
// La forma de lo oscuro del tutorial: toda la pantalla menos un "hueco" con esquinas redondeadas sobre lo que
// se explica, y por dónde pasa el hueco cuando se desliza de un objetivo al siguiente.
// Todo en puntos de pantalla, con el origen arriba a la izquierda. Se prueba en hueco.test.js.

// El hueco a mitad de camino entre `desde` y `hacia` (avance de 0 a 1)
export function interpolarHueco(desde, hacia, avance) {
  if (!desde) return hacia;
  const medio = (k) => desde[k] + (hacia[k] - desde[k]) * avance;
  return { x: medio('x'), y: medio('y'), ancho: medio('ancho'), alto: medio('alto') };
}

// El dibujo (un "path" de SVG) de la pantalla con el hueco recortado: se rellena con fillRule="evenodd", así lo
// que queda adentro del rectángulo redondeado no se pinta. Es una sola figura: no hay uniones entre piezas por
// donde se cuele la luz mientras el hueco se mueve.
export function caminoConHueco(pantalla, hueco, radio) {
  const { ancho: W, alto: H } = pantalla;
  const pantallaEntera = `M0 0H${W}V${H}H0Z`;
  if (!hueco) return pantallaEntera;
  const { x, y, ancho, alto } = hueco;
  const r = Math.max(0, Math.min(radio, ancho / 2, alto / 2));
  const esquina = (aX, aY) => `A${r} ${r} 0 0 1 ${aX} ${aY}`;
  return pantallaEntera
    + `M${x + r} ${y}H${x + ancho - r}${esquina(x + ancho, y + r)}`
    + `V${y + alto - r}${esquina(x + ancho - r, y + alto)}`
    + `H${x + r}${esquina(x, y + alto - r)}`
    + `V${y + r}${esquina(x + r, y)}Z`;
}
