// Archivo: src/utils/musica/consejos.js
// Qué consejo darle a la persona cuando falla varias veces la misma nota o acorde, según lo que
// escuchó el detector. La detección no es perfecta: los textos dicen "parece que…".
// Es lógica pura: se prueba en consejos.test.js.
import { midiDePosicion, nombreDeMidi } from './deteccionSonido.js';
import { cuerdasARevisar } from './acordes.js';

const CUERDAS = [1, 2, 3, 4, 5, 6];
const CUERDA_MAS_GRAVE = 6;
// Hasta cuántos trastes de distancia se supone que el dedo quedó corrido en la misma cuerda
const TRASTES_CORRIDO_MAXIMO = 3;
// Hasta qué traste se busca otra cuerda donde suene la misma nota
const TRASTE_MAXIMO_CONSEJO = 12;
const SEMITONOS_POR_OCTAVA = 12;

export const CONSEJO_GENERAL = 'Tocá un poco más fuerte y acercá el celular a la guitarra.';
export const CONSEJO_OTRO_TRASTE = 'Parece que estás en otro traste.';
export const CONSEJO_OTRO_TRASTE_Y_CUERDA = 'Parece que estás en otro traste y otra cuerda.';
export const CONSEJO_OTRA_CUERDA = 'Parece que estás en otra cuerda.';
export const CONSEJO_OTRA_NOTA = 'Parece que suena otra nota: fijate en el mástil qué cuerda y qué traste hay que tocar.';
export const CONSEJO_CORRIDA = 'Apretá con la punta del dedo, justo detrás del alambre del traste. Si sigue sonando raro, revisá la afinación con el afinador.';

const midiDeFrecuencia = (frecuencia) => Math.round(69 + SEMITONOS_POR_OCTAVA * Math.log2(frecuencia / 440));

// "3", "3 y 2", "4, 3 y 2"
function listar(numeros) {
  if (numeros.length <= 1) return numeros.join('');
  return `${numeros.slice(0, -1).join(', ')} y ${numeros[numeros.length - 1]}`;
}

// La nota que sonó, como número MIDI. Con la frecuencia es exacta; si solo se sabe el nombre, se
// toma el traste de la misma cuerda con ese nombre más cercano al pedido. null si no se sabe.
function midiOido(lectura, { cuerda, traste }) {
  if (Number.isFinite(lectura.frecuencia) && lectura.frecuencia > 0) return midiDeFrecuencia(lectura.frecuencia);
  if (!lectura.notaDetectada) return null;
  let mejor = null;
  for (let t = 0; t <= TRASTE_MAXIMO_CONSEJO; t++) {
    const midi = midiDePosicion(cuerda, t);
    if (midi === null || nombreDeMidi(midi) !== lectura.notaDetectada) continue;
    if (mejor === null || Math.abs(t - traste) < Math.abs(mejor.traste - traste)) mejor = { traste: t, midi };
  }
  return mejor ? mejor.midi : null;
}

// ¿Lo que sonó sale de la misma cuerda, con el dedo corrido unos pocos trastes (o al aire)?
function mismaCuerdaCorrida(oido, { cuerda, traste }) {
  const tocado = oido - midiDePosicion(cuerda, 0);
  return tocado !== traste && tocado >= 0 && Math.abs(tocado - traste) <= TRASTES_CORRIDO_MAXIMO;
}

// ¿En qué otra cuerda puede sonar esa nota? 'mismoTraste' si suena en otra cuerda pisando el mismo
// traste (el dedo en la cuerda de al lado), 'otroTraste' si suena en otra cuerda en otro traste, o null.
function otraCuerda(oido, { cuerda, traste }) {
  const otras = CUERDAS.filter((c) => c !== cuerda);
  if (otras.some((c) => midiDePosicion(c, traste) === oido)) return 'mismoTraste';
  const enOtroTraste = otras.some((c) => {
    const t = oido - midiDePosicion(c, 0);
    return t >= 0 && t <= TRASTE_MAXIMO_CONSEJO;
  });
  return enOtroTraste ? 'otroTraste' : null;
}

// Sin números de traste (decisión del usuario): solo si parece otro traste, otra cuerda, o las dos cosas
function consejoDeNota(objetivo, lectura) {
  const posicion = objetivo.posiciones[0];
  if (lectura.afinacion) return CONSEJO_CORRIDA;

  const oido = midiOido(lectura, posicion);
  if (oido === null) return null;

  // La nota pedida en otra octava no puede salir de la misma cuerda corrida unos trastes
  if (!lectura.registro && mismaCuerdaCorrida(oido, posicion)) return CONSEJO_OTRO_TRASTE;
  const otra = otraCuerda(oido, posicion);
  if (otra === 'mismoTraste') return CONSEJO_OTRA_CUERDA;
  if (otra === 'otroTraste') return CONSEJO_OTRO_TRASTE_Y_CUERDA;
  return CONSEJO_OTRA_NOTA;
}

// Cuerdas graves que el acorde no usa (6ta, 5ta…): si sobra una nota, suelen ser ellas
function gravesSinUsar(posiciones) {
  const masGraveUsada = Math.max(...posiciones.map((p) => Number(p.cuerda)));
  const sinUsar = [];
  for (let c = CUERDA_MAS_GRAVE; c > masGraveUsada; c--) sinUsar.push(c);
  return { sinUsar, desde: masGraveUsada };
}

function consejoDeAcorde(objetivo, lectura) {
  const posiciones = objetivo.posiciones ?? [];

  const apagadas = cuerdasARevisar(lectura.faltantes ?? [], posiciones);
  if (apagadas.length > 0) {
    const varias = apagadas.length > 1;
    return varias
      ? `Revisá las cuerdas ${listar(apagadas)}: puede que algún dedo las esté apagando. Apretá con la punta y arqueá los dedos.`
      : `Revisá la cuerda ${apagadas[0]}: puede que un dedo la esté apagando. Apretá con la punta y arqueá los dedos.`;
  }

  if (lectura.sobrantes?.length && posiciones.length > 0) {
    const { sinUsar, desde } = gravesSinUsar(posiciones);
    if (sinUsar.length > 0) {
      const cuales = sinUsar.length > 1 ? `las cuerdas ${listar(sinUsar)}` : `la cuerda ${sinUsar[0]}`;
      return `No rasguees ${cuales}: empezá desde la ${desde}.`;
    }
    return 'Parece que suena una nota de más: revisá que cada dedo esté en su traste.';
  }

  const corridas = cuerdasARevisar(lectura.desafinadas ?? [], posiciones);
  if (corridas.length > 0) {
    const cuales = corridas.length > 1 ? `las cuerdas ${listar(corridas)}` : `la cuerda ${corridas[0]}`;
    return `Revisá ${cuales}: parece que suena corrida. Apretá con la punta del dedo, justo detrás del alambre del traste.`;
  }
  return null;
}

// El consejo para el último intento fallido. `objetivo`: como los de obtenerObjetivo
// ({ tipo, nombre, posiciones, midis }); `lectura`: la del intento fallido (ver crearDetector).
// Devuelve un texto o null si no hay objetivo. Si lo que se oyó no alcanza para algo puntual,
// da un consejo general.
export function consejoDeFallo(objetivo, lectura) {
  if (!objetivo || !Array.isArray(objetivo.posiciones) || objetivo.posiciones.length === 0) return null;
  if (!lectura) return CONSEJO_GENERAL;
  const consejo = objetivo.tipo === 'acorde' ? consejoDeAcorde(objetivo, lectura) : consejoDeNota(objetivo, lectura);
  return consejo ?? CONSEJO_GENERAL;
}
