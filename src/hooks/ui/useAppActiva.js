// Archivo: src/hooks/ui/useAppActiva.js
// false mientras la app está en segundo plano (o tapada por el sistema): para frenar lo que se repite solo.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useAppActiva() {
  const [activa, setActiva] = useState(() => AppState.currentState !== 'background');

  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (estado) => setActiva(estado === 'active'));
    return () => suscripcion.remove();
  }, []);

  return activa;
}
