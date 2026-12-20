// Archivo: src/utils/musica/cejilla.js
// Detecta las cejillas de un acorde para dibujarlas como una barra en el mástil.
// También arma la revisión cuerda por cuerda de un acorde con cejilla (ver RevisionCuerdas).
// Es lógica pura: se prueba en cejilla.test.js.
import { midiDePosicion, nombreDeMidi } from './deteccionSonido.js';

// Hay cejilla cuando un mismo dedo (indicado en los datos, no sugerido) aprieta 2 o más cuerdas
// en el mismo traste. La barra va desde la cuerda más grave hasta la más aguda que aprieta ese dedo:
// las del medio también quedan apretadas, aunque otro dedo las pise más arriba.
// Si alguna cuerda del medio se toca al aire, no puede ser una cejilla (la barra la apagaría).
// Devuelve [{ dedo, traste, desde, hasta }], con desde = cuerda más grave (número mayor).
export function detectarCejillas(posiciones) {
  if (!Array.isArray(posiciones)) return [];
  const grupos = new Map();
  posiciones.forEach((p) => {
    const traste = Number(p?.traste);
    const cuerda = Number(p?.cuerda);
    if (!p?.dedo || !traste || !cuerda) return;
    const clave = `${p.dedo}@${traste}`;
    if (!grupos.has(clave)) grupos.set(clave, { dedo: p.dedo, traste, cuerdas: [] });
    grupos.get(clave).cuerdas.push(cuerda);
  });

  const alAire = new Set(posiciones.filter((p) => Number(p?.traste) === 0).map((p) => Number(p.cuerda)));

  return [...grupos.values()]
    .filter((g) => g.cuerdas.length >= 2)
    .map((g) => ({ dedo: g.dedo, traste: g.traste, desde: Math.max(...g.cuerdas), hasta: Math.min(...g.cuerdas) }))
    .filter((c) => ![...alAire].some((cuerda) => cuerda < c.desde && cuerda > c.hasta));
}

// Cejillas de una lección (lista de consignas de obtenerSecuencia), para mostrarlas también en los
// pasos de nota suelta. Salen de sus acordes; si la lección no tiene acordes pero todas sus notas
// las aprieta el mismo dedo en el mismo traste (un ejercicio de cejilla nota por nota), de esas notas.
// No se juntan las notas sueltas de cualquier lección: en una escala un mismo dedo pisa el mismo
// traste en varias cuerdas y eso no es una cejilla.
export function cejillasDeSecuencia(secuencia) {
  if (!Array.isArray(secuencia)) return [];
  const acordes = secuencia.filter((paso) => paso?.tipo === 'acorde');
  if (acordes.length > 0) {
    const vistas = new Map();
    acordes.forEach((paso) => detectarCejillas(paso.posiciones).forEach((c) => vistas.set(`${c.dedo}@${c.traste}@${c.desde}@${c.hasta}`, c)));
    return [...vistas.values()];
  }
  const notas = secuencia.flatMap((paso) => (paso?.tipo === 'nota' ? paso.posiciones || [] : []));
  const cejillas = detectarCejillas(notas);
  const todasEnLaCejilla = cejillas.length === 1 && notas.every((p) => enCejilla(cejillas, Number(p.cuerda), p.traste));
  return todasEnLaCejilla ? cejillas : [];
}

// ¿Esta posición queda tapada por alguna cejilla? (mismo traste, dentro del rango de cuerdas)
export function enCejilla(cejillas, cuerda, traste) {
  return cejillas.some((c) => c.traste === Number(traste) && cuerda <= c.desde && cuerda >= c.hasta);
}

// ---- Revisión cuerda por cuerda (ver RevisionCuerdas) ----
// Cuando un acorde con cejilla no sale, se toca cada cuerda sola para encontrar la que suena apagada.

export const TEXTO_TODAS_BIEN = 'Todas las cuerdas suenan bien: el problema puede estar en rasguear todas juntas.';

// Las posiciones del acorde en el orden de la revisión: de la cuerda más grave (6) a la más aguda (1),
// una sola vez cada cuerda
export function ordenDeRevision(posiciones) {
  if (!Array.isArray(posiciones)) return [];
  const vistas = new Set();
  return posiciones
    .map((p) => ({ ...p, cuerda: Number(p?.cuerda), traste: Number(p?.traste) }))
    .filter((p) => Number.isInteger(p.cuerda) && p.cuerda >= 1 && p.cuerda <= 6 && Number.isInteger(p.traste) && p.traste >= 0)
    .sort((a, b) => b.cuerda - a.cuerda)
    .filter((p) => (vistas.has(p.cuerda) ? false : vistas.add(p.cuerda)));
}

// La nota que tiene que sonar al tocar sola la cuerda de esa posición (un objetivo tipo 'nota', como
// los de obtenerObjetivo). Null si la posición no es válida.
export function objetivoDeCuerda(posicion) {
  const midi = midiDePosicion(posicion?.cuerda, posicion?.traste);
  if (midi === null) return null;
  return { tipo: 'nota', nombre: nombreDeMidi(midi), posiciones: [posicion], midis: [midi] };
}

// El consejo para una cuerda que suena apagada, según quién la aprieta:
// al aire (algún dedo la roza), la cejilla (índice en el traste de la barra) u otro dedo
export function consejoDeCuerda(posicion, cejillas = []) {
  const cuerda = Number(posicion?.cuerda);
  const traste = Number(posicion?.traste);
  if (traste === 0) {
    return `La cuerda ${cuerda} al aire suena apagada: fijate que ningún dedo la esté rozando y arqueá más los dedos.`;
  }
  if (enCejilla(cejillas, cuerda, traste)) {
    return `La cuerda ${cuerda} suena apagada: apretá el índice más cerca del traste y girá un poco el dedo hacia el costado duro.`;
  }
  const dedo = posicion?.dedo ? `el dedo ${posicion.dedo}` : 'el dedo';
  return `La cuerda ${cuerda} suena apagada: apretá con la punta de ${dedo}, bien cerca del traste, y arquealo para no rozar las cuerdas de al lado.`;
}

// El resumen de la revisión. `resultados`: [{ cuerda, bien }] (en el orden en que se tocaron);
// `posiciones`: las del acorde entero (para saber dónde está la cejilla y qué dedo aprieta cada cuerda).
// Devuelve { todasBien, consejos: [texto…] }: un consejo por cada cuerda que sonó mal.
export function resumenRevision(resultados, posiciones) {
  const cejillas = detectarCejillas(posiciones);
  const ordenadas = ordenDeRevision(posiciones);
  const malas = (Array.isArray(resultados) ? resultados : []).filter((r) => r && r.bien === false);
  if (malas.length === 0) return { todasBien: true, consejos: [TEXTO_TODAS_BIEN] };
  const consejos = malas.map((r) => consejoDeCuerda(ordenadas.find((p) => p.cuerda === Number(r.cuerda)) ?? { cuerda: r.cuerda }, cejillas));
  return { todasBien: false, consejos };
}
