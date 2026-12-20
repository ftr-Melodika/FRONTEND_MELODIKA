// Archivo: src/hooks/useRacha.js
// mostrarRacha(rachaAnterior, rachaActual) desde cualquier pantalla: dispara la animación de la llama
// (ver RachaContext). Quien decide si la racha subió es el backend; acá solo se muestra.
import { useContext } from 'react';
import { RachaContext } from '../context/RachaContext';

export function useRacha() {
  const racha = useContext(RachaContext);
  if (!racha) throw new Error('useRacha se usa adentro de RachaProvider (App.js)');
  return racha;
}
