// Archivo: src/hooks/tutorial/useDeteccionSimulada.js
// Para la clase de muestra del tutorial: hace avanzar las notas solas, sin micrófono (ver notasSimuladas.js).
// Solo corre el tiempo mientras `activo` (fuera de la pausa). `reiniciar` vuelve a la primera nota.
import { useCallback, useEffect, useRef, useState } from 'react';
import { estadoSimulado } from '../../utils/tutorial/notasSimuladas';

const MS_TICK = 100;

export function useDeteccionSimulada(total, activo) {
  const [ms, setMs] = useState(0);
  const ultimo = useRef(null);

  useEffect(() => {
    if (!activo) return undefined;
    ultimo.current = Date.now();
    const intervalo = setInterval(() => {
      const ahora = Date.now();
      const paso = ahora - ultimo.current;
      ultimo.current = ahora;
      setMs((m) => m + paso);
    }, MS_TICK);
    return () => clearInterval(intervalo);
  }, [activo]);

  const reiniciar = useCallback(() => setMs(0), []);

  return { ...estadoSimulado(ms, total), reiniciar };
}
