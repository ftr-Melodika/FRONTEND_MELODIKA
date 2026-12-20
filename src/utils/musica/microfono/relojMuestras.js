// Archivo: src/utils/musica/microfono/relojMuestras.js
// El reloj del micrófono: el tiempo de cada muestra sale de contar las muestras recibidas, sin los
// saltos de cuándo llega cada buffer a JavaScript. No se usa el `timestamp` de expo-audio: en iOS lo
// calcula mal (trata el reloj de la máquina como si fueran nanosegundos y en un iPhone da tiempos
// ~40 veces más chicos) y en Android es la hora de llegada.
// Para pasarlo a Date.now() se usa el buffer que llegó más rápido (el que menos esperó).
// Si el micrófono se corta, las muestras dejan de avanzar y el reloj queda atrasado: hay que
// reiniciarlo antes de volver a escuchar. Es lógica pura: se prueba en relojMuestras.test.js.
export function crearRelojDeMuestras() {
  let muestras = 0;
  let desfase = null; // Reloj del micrófono -> Date.now()
  return {
    reiniciar() {
      muestras = 0;
      desfase = null;
    },
    // `cantidad` de muestras (por canal) de un buffer que llegó en `llegada` (Date.now()).
    // Devuelve inicio y fin en el reloj del micrófono (ms) y `ahora`: el fin en la escala de Date.now()
    agregar(cantidad, sampleRate, llegada) {
      const inicio = (muestras / sampleRate) * 1000;
      muestras += cantidad;
      const fin = (muestras / sampleRate) * 1000;
      if (desfase === null || llegada - fin < desfase) desfase = llegada - fin;
      return { inicio, fin, ahora: fin + desfase };
    },
    aHoraReal: (t) => t + (desfase ?? 0),
  };
}
