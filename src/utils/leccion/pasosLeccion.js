// Archivo: src/utils/leccion/pasosLeccion.js
// Qué pasos tiene una lección (video, teoría, práctica) y qué texto lleva la barra lateral en cada uno.
import { obtenerSecuencia } from '../musica/deteccionSonido.js';
import { obtenerAfinacion, obtenerCancion, obtenerQuiz } from './actividades.js';
import { obtenerRitmo } from '../musica/ritmo/ritmo.js';
import { armarNotasAlAzar, obtenerConsignas } from './consignas.js';

// Texto por defecto de la barra lateral según el tipo de paso
export const INSTRUCCION_POR_DEFECTO = {
  video: 'Mirá la técnica que usa el profe en el video antes de agarrar la guitarra.',
  teoria: 'Leé la teoría con atención. Acordate que la cuerda más fina es la 1ra.',
  practica: '¡A tocar! Posicioná tus dedos exactamente como marca el mástil.',
  quiz: 'Leé cada pregunta y elegí la respuesta correcta. Si hay una imagen, mirala con atención.',
  afinacion: 'Tocá cada cuerda al aire y girá su clavija hasta que la aguja quede en el centro.',
  ritmo: 'Tocá Empezar, esperá la cuenta y aplaudí con cada pulso (el clic o la luz). Marcá el pulso con el pie.',
  ritmoGuitarra: 'Tocá Empezar, esperá la cuenta y tocá con cada pulso (el clic o la luz). Marcá el pulso con el pie.',
  cancion: 'Armá cada acorde de la canción. En la última clase vas a tocarla entera, con los acordes avanzando por el mástil.',
  cancionTocar: 'Tocá Empezar y rasgueá cada acorde cuando llegue a la línea amarilla. ¡Es la prueba final del curso!',
};

// Armamos los pasos según lo que traiga la lección: si no tiene video, no mostramos ese paso, etc.
export function armarPasos(leccion) {
  const pasos = [];
  if (leccion.videoId) pasos.push('video');
  const hayTraste = leccion.trasteObjetivo !== null && leccion.trasteObjetivo !== undefined;
  const hayPractica = hayTraste || !!obtenerSecuencia(leccion) || !!obtenerQuiz(leccion) || !!obtenerAfinacion(leccion) || !!obtenerRitmo(leccion) || !!obtenerCancion(leccion) || !!obtenerConsignas(leccion) || !!armarNotasAlAzar(leccion.practica);
  // Sin texto de teoría, ese paso solo mostraría un mensaje genérico: si hay práctica, se saltea
  const hayTeoria = !!leccion.textoTeoria || !!leccion.textoDestacado;
  if (hayTeoria || !hayPractica) pasos.push('teoria');
  if (hayPractica) pasos.push('practica');
  return pasos;
}

// Clave de INSTRUCCION_POR_DEFECTO que le toca a la práctica de la lección
export function tipoDePractica(leccion) {
  if (obtenerRitmo(leccion)?.conGuitarra) return 'ritmoGuitarra';
  if (['quiz', 'afinacion', 'ritmo'].includes(leccion.practica?.tipo)) return leccion.practica.tipo;
  if (obtenerCancion(leccion)) return leccion.practica.fase === 'tocar' ? 'cancionTocar' : 'cancion';
  return 'practica';
}
