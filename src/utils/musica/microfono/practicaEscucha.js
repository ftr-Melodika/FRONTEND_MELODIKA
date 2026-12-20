// Archivo: src/utils/musica/microfono/practicaEscucha.js
// ¿La práctica de una lección usa el micrófono? Sirve para pedir el permiso recién cuando hace falta.
// Es lógica pura: se prueba en practicaEscucha.test.js.
import { obtenerAfinacion, obtenerCancion } from '../../leccion/actividades.js';
import { armarNotasAlAzar, obtenerConsignas } from '../../leccion/consignas.js';
import { obtenerSecuencia } from '../deteccionSonido.js';
import { obtenerRitmo } from '../ritmo/ritmo.js';

export function practicaEscucha(leccion) {
  const consignas = obtenerConsignas(leccion);
  if (consignas) return consignas.some(practicaEscucha);
  // Un quiz no escucha; un rasgueo sin puntaje tampoco
  if (leccion?.practica?.tipo === 'quiz') return false;
  const ritmo = obtenerRitmo(leccion);
  if (ritmo) return !ritmo.sinPuntaje;
  return !!(obtenerAfinacion(leccion) || obtenerCancion(leccion) || armarNotasAlAzar(leccion?.practica) || obtenerSecuencia(leccion));
}
