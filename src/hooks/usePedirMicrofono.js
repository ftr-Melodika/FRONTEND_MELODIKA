// Archivo: src/hooks/usePedirMicrofono.js
// Para las pantallas que usan el micrófono: si falta el permiso, aparece la ventana que explica
// para qué es y lo pide, justo antes de usarlo por primera vez. `necesario` en false (por ejemplo,
// en la teoría o en las preguntas de una lección) no pide nada.
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { usePermisoMicrofonoGlobal } from '../context/PermisoMicrofonoContext';

export function usePedirMicrofono(necesario = true) {
  const { pedirSiFalta } = usePermisoMicrofonoGlobal();
  useFocusEffect(
    useCallback(() => {
      if (necesario) pedirSiFalta();
    }, [pedirSiFalta, necesario])
  );
}
