// Archivo: src/utils/musica/acordes.js
// Cómo se agrupan los acordes que se tocan en una práctica, también cuerda por cuerda.
// Es lógica pura: se prueba en acordes.test.js.

// Para tocar un acorde cuerda por cuerda: en cada paso de nota suelta, la forma del acorde al que
// pertenece (el próximo acorde de la secuencia que tiene esa misma cuerda y traste), o null.
// Así el mástil muestra el acorde entero y remarca solo la cuerda que hay que tocar.
// `secuencia` es una lista de objetivos (ver obtenerSecuencia). Devuelve una lista del mismo largo.
export function acordesDeContexto(secuencia) {
  return secuencia.map((paso, i) => {
    if (paso?.tipo !== 'nota') return null;
    const { cuerda, traste } = paso.posiciones[0];
    const incluye = (posiciones) => posiciones.some((p) => Number(p.cuerda) === Number(cuerda) && Number(p.traste) === Number(traste));
    // Cuando el acorde no está en la secuencia (viene de otra consigna), la nota trae su forma
    if (paso.formaAcorde && incluye(paso.formaAcorde)) return paso.formaAcorde;
    const acorde = secuencia.slice(i + 1).find((otro) => otro?.tipo === 'acorde');
    return acorde && incluye(acorde.posiciones) ? acorde.posiciones : null;
  });
}

// Las consignas que ve el alumno. Un acorde tocado cuerda por cuerda es UNA sola consigna (sus
// cuerdas son pasos adentro de ella); cada nota suelta o acorde solo es una consigna.
// Devuelve [{ desde, hasta }] con los índices de `secuencia` (hasta incluido), en orden.
// `contextos` (opcional) es el resultado de acordesDeContexto(secuencia), si ya se calculó.
// ¿La consigna `i` es un acorde y la siguiente es el mismo acorde? (tocarlo varias veces seguidas)
const posicionesIguales = (a, b) => {
  const clave = (posiciones) => posiciones.map((p) => `${Number(p.cuerda)}-${Number(p.traste)}`).sort().join(',');
  return Array.isArray(a) && Array.isArray(b) && clave(a) === clave(b);
};
export function repiteAcorde(secuencia, i) {
  const actual = secuencia[i];
  const siguiente = secuencia[i + 1];
  return actual?.tipo === 'acorde' && siguiente?.tipo === 'acorde' && posicionesIguales(actual.posiciones, siguiente.posiciones);
}

export function agruparConsignas(secuencia, contextos = acordesDeContexto(secuencia)) {
  const grupos = [];
  let desde = 0;
  secuencia.forEach((_, i) => {
    const sigueElAcorde = contextos[i] !== null;
    if (sigueElAcorde) return; // Una cuerda del acorde: el grupo se cierra en el acorde
    grupos.push({ desde, hasta: i });
    desde = i + 1;
  });
  // Notas sueltas pendientes al final (no deberían quedar: un acorde siempre las cierra)
  if (desde < secuencia.length) grupos.push({ desde, hasta: secuencia.length - 1 });
  return grupos;
}
