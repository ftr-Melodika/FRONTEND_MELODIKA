// Archivo: src/hooks/ui/useAutoTerminar.js
// En una lección, al lograrlo se termina sola (un instante después, para que se vea el acierto).
// Si `listo` deja de ser true antes (o la pantalla se va), no se termina.
import { useEffect } from 'react';

const MS_AUTO_TERMINAR = 1200;

export function useAutoTerminar(listo, onFinish) {
  useEffect(() => {
    if (!listo) return undefined;
    const espera = setTimeout(() => onFinish(), MS_AUTO_TERMINAR);
    return () => clearTimeout(espera);
    // Solo depende de `listo`: `onFinish` cambia en cada render y reiniciaría la espera
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo]);
}
