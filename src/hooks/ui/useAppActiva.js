// Archivo: src/hooks/ui/useAppActiva.js
// true mientras la app está en primer plano.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useAppActiva() {
  const [activa, setActiva] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const suscripcion = AppState.addEventListener('change', (nuevo) => setActiva(nuevo === 'active'));
    setActiva(AppState.currentState === 'active');
    return () => suscripcion.remove();
  }, []);
  return activa;
}
