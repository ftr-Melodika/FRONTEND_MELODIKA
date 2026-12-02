// Archivo: src/hooks/usePedirMicrofono.js
// Para las pantallas que usan el micrófono: cada vez que se entra, si falta el permiso,
// aparece la ventana que explica para qué es y lo pide.
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { usePermisoMicrofonoGlobal } from '../context/PermisoMicrofonoContext';

export function usePedirMicrofono() {
  const { pedirSiFalta } = usePermisoMicrofonoGlobal();
  useFocusEffect(
    useCallback(() => {
      pedirSiFalta();
    }, [pedirSiFalta])
  );
}
