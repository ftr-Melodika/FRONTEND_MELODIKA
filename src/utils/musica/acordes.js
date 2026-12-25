// Archivo: src/utils/musica/acordes.js
// Cómo se agrupan los acordes que se tocan en una práctica, también cuerda por cuerda.
// Es lógica pura: se prueba en acordes.test.js.
import { midiDePosicion, nombreDeMidi } from './deteccionSonido.js';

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
  return juntarCambios(secuencia, grupos);
}

// Cuántos acordes seguidos hacen falta para que sea un cambio de ida y vuelta (A B A)
const MINIMO_DE_UN_CAMBIO = 3;

// Junta en un solo grupo (con `cambio: ['Em', 'Am']`) los acordes sueltos que van y vienen entre dos:
// aunque se repita varias veces, para el alumno es una sola consigna
function juntarCambios(secuencia, grupos) {
  const acordeSolo = (grupo) => (grupo && grupo.desde === grupo.hasta && secuencia[grupo.desde].tipo === 'acorde' ? secuencia[grupo.desde].nombre : null);
  const resultado = [];
  let i = 0;
  while (i < grupos.length) {
    const a = acordeSolo(grupos[i]);
    const b = acordeSolo(grupos[i + 1]);
    let fin = i + 1;
    if (a && b && a !== b) {
      while (acordeSolo(grupos[fin]) === ((fin - i) % 2 === 0 ? a : b)) fin += 1;
    }
    if (fin - i >= MINIMO_DE_UN_CAMBIO) {
      resultado.push({ desde: grupos[i].desde, hasta: grupos[fin - 1].hasta, cambio: [a, b] });
      i = fin;
    } else {
      resultado.push(grupos[i]);
      i += 1;
    }
  }
  return resultado;
}

// Qué cuerdas revisar cuando a un acorde le faltan notas o suenan desafinadas.
// `notas`: nombres de nota (como `faltantes` o `desafinadas` de compararAcorde, ej. ['La']).
// `posiciones`: la forma del acorde ([{ cuerda, traste }]).
// Una misma nota puede sonar en varias cuerdas (en el Fa con cejilla, el Fa está en la 6ta, la 4ta
// y la 1ra): se devuelven todas, de la más grave a la más aguda, sin repetir.
export function cuerdasARevisar(notas, posiciones) {
  if (!Array.isArray(notas) || !Array.isArray(posiciones) || notas.length === 0) return [];
  const cuerdas = posiciones
    .filter((p) => {
      const midi = midiDePosicion(p?.cuerda, p?.traste);
      return midi !== null && notas.includes(nombreDeMidi(midi));
    })
    .map((p) => Number(p.cuerda));
  return [...new Set(cuerdas)].sort((a, b) => b - a);
}
