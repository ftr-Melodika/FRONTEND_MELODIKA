// Archivo: src/utils/musica/microfono/medicionPrevia.js
// La medición del ruido justo antes de un ejercicio, cuando no hay una vigente (ver ruidoAmbiente.js):
// con el micrófono recién abierto, y antes de evaluar nada, se escucha un par de segundos de silencio.
// Es lógica pura: se prueba en medicionPrevia.test.js.
import { crearMedidorRuido } from '../deteccionSonido.js';
import { guardarRuido } from './ruidoAmbiente.js';

export const MS_MEDICION_PREVIA = 2000;
export const MS_MEDICION_PREVIA_MAXIMA = 4000; // Si no se pudo medir en este tiempo, se sigue igual
export const AVISO_MIDIENDO = 'Quedate en silencio un momento: estamos midiendo el ruido del lugar 🎧';

export function crearMedicionPrevia(medidor = crearMedidorRuido()) {
  let inicio = null;
  return {
    // Devuelve true cuando terminó. `ahora` en ms (Date.now()).
    agregarBuffer(entrada, canales, sampleRate, ahora) {
      if (inicio === null) inicio = ahora;
      medidor.agregarBuffer(entrada, canales, sampleRate, ahora);
      const transcurrido = ahora - inicio;
      const ruido = medidor.ruidoRenovado();
      if (ruido && transcurrido >= MS_MEDICION_PREVIA) {
        guardarRuido(ruido, ahora);
        return true;
      }
      return transcurrido >= MS_MEDICION_PREVIA_MAXIMA;
    },
  };
}
