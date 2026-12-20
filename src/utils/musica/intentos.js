// Archivo: src/utils/musica/intentos.js
// Cuenta los intentos fallidos en una práctica con micrófono: cada vez que la persona toca algo
// que no es lo pedido y lo deja sonar. Es lógica pura: se prueba en intentos.test.js.

// Un sonido mal tiene que durar este rato para contar como intento (un golpe de púa suelto no)
const MS_MINIMO_INTENTO = 450;
// Sin sonido durante este rato termina el intento: lo próximo que suene es otro intento
const MS_SILENCIO_ENTRE_INTENTOS = 300;
// Casi nadie calla la guitarra entre intento e intento: también empieza otro intento si se vuelve a
// pulsar (el volumen salta a este múltiplo de lo más bajo que se oyó desde el intento anterior) o si
// en una nota cambia lo que suena (el dedo se movió y sigue mal).
const FACTOR_NUEVO_GOLPE = 2;

// `resultado` es cada lectura de crearDetector (deteccionSonido.js).
// agregar devuelve { fallo: true, lectura } en la lectura en que se cuenta un intento nuevo,
// y { fallo: false } en cualquier otra. Un mismo intento cuenta una sola vez: dejarlo sonar no suma
// más. Termina con silencio, con lo correcto, con un golpe nuevo o (en notas) si suena otra nota.
export function crearContadorIntentos({
  msMinimo = MS_MINIMO_INTENTO, msSilencio = MS_SILENCIO_ENTRE_INTENTOS, factorNuevoGolpe = FACTOR_NUEVO_GOLPE,
} = {}) {
  let malDesde = null; // Desde cuándo suena algo mal sin cortarse
  let contado = false; // Si el intento actual ya se contó
  let silencioDesde = null;
  let nivelMasBajo = null; // Lo más bajo que se oyó desde que se contó el intento (el sonido se apaga)
  let notaContada = null; // La nota que sonaba al contar el intento (solo en notas sueltas)

  const terminarIntento = () => {
    malDesde = null;
    contado = false;
    nivelMasBajo = null;
    notaContada = null;
  };

  // Con el intento ya contado, ¿empezó otro sin silencio de por medio?
  const empezoOtro = (resultado) => {
    const nivel = Number(resultado.nivel);
    const golpe = Number.isFinite(nivel) && nivelMasBajo !== null && nivel >= nivelMasBajo * factorNuevoGolpe;
    if (Number.isFinite(nivel)) nivelMasBajo = nivelMasBajo === null ? nivel : Math.min(nivelMasBajo, nivel);
    const otraNota = notaContada !== null && !!resultado.notaDetectada && resultado.notaDetectada !== notaContada;
    return golpe || otraNota;
  };

  return {
    agregar(resultado, ahora) {
      if (!resultado) return { fallo: false };
      if (resultado.correcta) {
        terminarIntento();
        silencioDesde = null;
        return { fallo: false };
      }

      const haySonido = Array.isArray(resultado.fundamentales) && resultado.fundamentales.length > 0;
      if (!haySonido) {
        if (silencioDesde === null) silencioDesde = ahora;
        if (ahora - silencioDesde >= msSilencio) terminarIntento();
        else malDesde = null; // Un hueco corto no termina el intento, pero corta lo que se venía midiendo
        return { fallo: false };
      }
      silencioDesde = null;

      // Suena algo, pero todavía no es estable (una lectura corrida suelta): no suma tiempo
      if (!resultado.hayNota) {
        malDesde = null;
        return { fallo: false };
      }

      if (contado && empezoOtro(resultado)) terminarIntento();
      if (malDesde === null) malDesde = ahora;
      if (contado || ahora - malDesde < msMinimo) return { fallo: false };
      contado = true;
      nivelMasBajo = Number.isFinite(Number(resultado.nivel)) ? Number(resultado.nivel) : null;
      notaContada = resultado.notaDetectada ?? null;
      return { fallo: true, lectura: resultado };
    },

    reiniciar() {
      terminarIntento();
      silencioDesde = null;
    },
  };
}
