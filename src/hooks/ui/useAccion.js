// Archivo: src/hooks/ui/useAccion.js
// Para ejecutar desde un botón algo que va al servidor: saber si está ocupado y guardar el error.
import { useCallback, useState } from 'react';

// `onError` (opcional, tiene que ser estable): guarda el error donde ya se muestran otros, en vez de acá.
export function useAccion(onError) {
  const [enCurso, setEnCurso] = useState(null);
  const [error, setErrorPropio] = useState(null);
  const setError = onError ?? setErrorPropio;

  // Devuelve true si salió bien.
  // - clave: para saber cuál de varios botones está ocupado (queda en `enCurso`).
  // - quedaOcupado: si sale bien sigue ocupado, porque la pantalla se está cerrando.
  const ejecutar = useCallback(async (accion, { clave = true, quedaOcupado = false } = {}) => {
    setEnCurso(clave);
    setError(null);
    let salioBien = false;
    try {
      await accion();
      salioBien = true;
    } catch (e) {
      setError(e.message);
    }
    if (!salioBien || !quedaOcupado) setEnCurso(null);
    return salioBien;
  }, [setError]);

  return { ocupado: enCurso !== null, enCurso, error, setError, ejecutar };
}
